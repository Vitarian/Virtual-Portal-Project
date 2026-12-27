// Copyright (C) 2026 Piers Finlayson <piers@piers.rocks>
  
// MIT License

import { Target } from './target.js';
import { Connection } from './connection.js';
import { UsbError, NotFoundError, ProtocolError, ValidationError } from './errors.js';
import {
    PICOBOOT_VID,
    PICOBOOT_PID_RP2040,
    PICOBOOT_PID_RP2350,
    PICOBOOT_USB_CLASS,
    PICOBOOT_USB_SUBCLASS,
    DEFAULT_ENDPOINT_TIMEOUT,
    DEFAULT_COMMAND_STATUS_TIMEOUT,
    DEFAULT_RESET_TIMEOUT,
} from './constants.js';

async function deviceOperation(action,timeout,label,target){
    let timer;
    try{return await Promise.race([action(),new Promise((resolve,reject)=>{timer=setTimeout(()=>reject(new UsbError(label+' timed out. Reconnect the Pico while holding BOOTSEL, or use the UF2 download.',target)),timeout);})]);}
    finally{clearTimeout(timer);}
}

export class Picoboot {
       
                                
                             
                            
                            
                           
                                        
                               
       
    constructor(device, target, ifNum, outEp, inEp, inEpMaxPacketSize, timeouts) {
        this.device = device;
        this.target = target;
        this.ifNum = ifNum;
        this.outEp = outEp;
        this.inEp = inEp;
        this.inEpMaxPacketSize = inEpMaxPacketSize;
        this.timeouts = {
            connect: 15000,
            endpoint: DEFAULT_ENDPOINT_TIMEOUT,
            commandStatus: DEFAULT_COMMAND_STATUS_TIMEOUT,
            reset: DEFAULT_RESET_TIMEOUT,
            ...timeouts,
        };
        this.connection = null;
    }

       
                                
                                 
                          
       
    static fromDevice(device, timeouts) {
        const target = Target.fromDevice(device);
        console.log(`Creating Picoboot instance for ${target.toString()}`);
        
        let picobootInterface = null;
        let ifNum = null;
        
                                                                              
                                                                        
                                                                        
                                                                            
                                                                         
                                                                            
                                                                              
                                                                              
                             
        for (const config of device.configurations) {
                                                                         
            const startIndex = config.interfaces.length > 1 ? 1 : 0;
            console.log(`Found ${config.interfaces.length} interfaces in configuration ${config.configurationValue}, starting search at index ${startIndex}`);
            for (let i = startIndex; i < config.interfaces.length; i++) {
                const iface = config.interfaces[i];
                for (const alt of iface.alternates) {
                    if (alt.interfaceClass === PICOBOOT_USB_CLASS && 
                        alt.interfaceSubclass === PICOBOOT_USB_SUBCLASS) {
                        picobootInterface = alt;
                        ifNum = iface.interfaceNumber;
                        console.log(`Found PICOBOOT interface ${ifNum}`);
                        break;
                    }
                }
                if (picobootInterface) break;
            }
            if (picobootInterface) break;
        }
        
        if (!picobootInterface) {
            throw new ProtocolError(
                `No PICOBOOT interface found on device`,
                target
            );
        }
        
        let inEp = null;
        let inEpMaxPacketSize = 0;
        let outEp = null;
        
        for (const endpoint of picobootInterface.endpoints) {
            if (endpoint.type === 'bulk') {
                if (endpoint.direction === 'in') {
                    inEp = endpoint.endpointNumber;
                    inEpMaxPacketSize = endpoint.packetSize;
                } else if (endpoint.direction === 'out') {
                    outEp = endpoint.endpointNumber;
                }
            }
        }
        
        if (inEp === null || outEp === null) {
            throw new ProtocolError(
                `Failed to find bulk endpoints on PICOBOOT interface`,
                target
            );
        }
        
        console.log(`Found endpoints: IN=${inEp}, OUT=${outEp}, max_packet_size=${inEpMaxPacketSize}`);
        
        return new Picoboot(device, target, ifNum, outEp, inEp, inEpMaxPacketSize, timeouts);
    }

       
                                       
                                 
                                   
       
    static async requestDevice(targets, timeouts) {
        if (!('usb' in navigator)) {
            throw new UsbError('WebUSB is not supported by this browser', null);
        }

        const filters = [];
        
        if (targets && targets.length > 0) {
            for (const target of targets) {
                filters.push({
                    vendorId: target.getVid(),
                    productId: target.getPid(),
                });
            }
        } else {
            filters.push({ vendorId: PICOBOOT_VID, productId: PICOBOOT_PID_RP2040 });
            filters.push({ vendorId: PICOBOOT_VID, productId: PICOBOOT_PID_RP2350 });
        }
        
        console.log('Requesting USB device from user');

        try {
            const device = await navigator.usb.requestDevice({ filters });
            console.log(`User selected device: VID=${device.vendorId.toString(16)}, PID=${device.productId.toString(16)}`);
            return await Picoboot.fromDevice(device, timeouts);
        } catch (e) {
            if (e.name === 'NotFoundError') {
                throw new NotFoundError('Device request cancelled or no device selected');
            }
            throw new UsbError(`Failed to request device: ${e.message}`, null, e);
        }
    }

       
                                       
                                 
                                          
       
    static async getDevices(targets, timeouts) {
        const filters = [];
        
        if (targets && targets.length > 0) {
            for (const target of targets) {
                filters.push({
                    vendorId: target.getVid(),
                    productId: target.getPid(),
                });
            }
        } else {
            filters.push({ vendorId: PICOBOOT_VID, productId: PICOBOOT_PID_RP2040 });
            filters.push({ vendorId: PICOBOOT_VID, productId: PICOBOOT_PID_RP2350 });
        }
        
        console.log('Getting paired USB devices');
        
        try {
            const devices = await navigator.usb.getDevices();
            const picobootDevices = [];
            
            for (const device of devices) {
                const matchesFilter = filters.some(filter => 
                    device.vendorId === filter.vendorId && 
                    device.productId === filter.productId
                );
                
                if (matchesFilter) {
                    try {
                        const picoboot = Picoboot.fromDevice(device, timeouts);
                        picobootDevices.push(picoboot);
                    } catch (e) {
                        console.error(`Failed to create Picoboot from device: ${e.message}`);
                    }
                }
            }
            
            console.log(`Found ${picobootDevices.length} PICOBOOT devices`);
            return picobootDevices;
        } catch (e) {
            throw new UsbError(`Failed to get devices: ${e.message}`, null, e);
        }
    }

       
                                     
       
    async connect(onProgress = () => {}) {
        if (this.isConnected()) {
            console.log('Already connected, returning existing connection');
            return this.connection;
        }
        
        console.log(`Connecting to ${this.target.toString()}`);
        
        if (!this.device.opened) {
            try {
                onProgress('Opening Pico USB device…');
                await deviceOperation(()=>this.device.open(),this.timeouts.connect,'Opening Pico USB device',this.target);
                console.log('Device opened');
            } catch (e) {
                throw new UsbError(
                    `Failed to open device: ${e.message}`,
                    this.target,
                    e
                );
            }
        }
        
        try {
            if(this.device.configuration?.configurationValue!==1){
                onProgress('Selecting Pico USB configuration…');
                await deviceOperation(()=>this.device.selectConfiguration(1),this.timeouts.connect,'Selecting Pico USB configuration',this.target);
            }
            console.log('Configuration selected');
        } catch (e) {
            throw new UsbError(
                `Failed to select configuration: ${e.message}`,
                this.target,
                e
            );
        }
        
        try {
            onProgress('Claiming Pico BOOTSEL interface…');
            await deviceOperation(()=>this.device.claimInterface(this.ifNum),this.timeouts.connect,'Claiming Pico BOOTSEL interface',this.target);
            console.log(`Interface ${this.ifNum} claimed`);
        } catch (e) {
            throw new UsbError(
                `Failed to claim interface: ${e.message}`,
                this.target,
                e
            );
        }
        
        const usbInterface = this.device.configuration.interfaces.find(
            iface => iface.interfaceNumber === this.ifNum
        );
        
        this.connection = new Connection(
            this.device,
            this.target,
            usbInterface,
            this.outEp,
            this.inEp,
            this.inEpMaxPacketSize,
            this.timeouts
        );

        onProgress('Resetting Pico BOOTSEL interface…');
        await deviceOperation(()=>this.connection.resetInterface(),this.timeouts.connect,'Resetting Pico BOOTSEL interface',this.target);

        await deviceOperation(()=>this.detectChipType(),this.timeouts.connect,'Detecting Pico chip',this.target);

        console.log('Connection established');
        return this.connection;
    }

       
                                                                              
                                                                               
                                                                              
                                                                              
                        
      
                                                                              
                                          
                               
       
    async detectChipType() {
        if (this.target.type !== 'CUSTOM') {
            return;
        }

        try {
            await this.connection.readChipInfo();
        } catch (e) {
            console.log(`Device did not return chip info, chip type stays unknown: ${e.message}`);
            return;
        }

        console.log(`Device returned chip info - treating ${this.target.toString()} as RP2350`);
        this.target.type = 'RP2350';
    }

       
                                   
                                          
                               
       
    async disconnect() {
        
                                                             
        if (!this.device.opened) {
            this.connection = null;
            return;
        }
        
        console.log(`Disconnecting from ${this.target.toString()}`);
        
        try {
            if(this.connection)await deviceOperation(()=>this.device.releaseInterface(this.ifNum),2000,'Releasing Pico interface',this.target);
            console.log(`Interface ${this.ifNum} released`);
        } catch (e) {
            console.error(`Failed to release interface: ${e.message}`);
        }
        
        try {
            await deviceOperation(()=>this.device.close(),2000,'Closing Pico USB device',this.target);
            console.log('Device closed');
        } catch (e) {
            console.error(`Failed to close device: ${e.message}`);
        }
        
        this.connection = null;
    }

       
                               
       
    setTimeouts(timeouts) {
        this.timeouts = timeouts;
        if (this.connection) {
            this.connection.timeouts = timeouts;
        }
    }

       
                         
       
    isConnected() {
                                                 
        return this.connection !== null && this.device.opened;
    }

       
                                 
       
    getConnection() {
        return this.connection;
    }

       
                        
       
    getTarget() {
        return this.target;
    }

       
                        
       
    getInfo() {
        return `${this.device.vendorId.toString(16).padStart(4, '0').toUpperCase()}:${this.device.productId.toString(16).padStart(4, '0').toUpperCase()}`;
    }

       
                                  
                        
       
    getUsbDeviceInfo() {
        return {
            vendorId: this.device.vendorId,
            productId: this.device.productId,
            productName: this.device.productName,
            manufacturerName: this.device.manufacturerName,
            serialNumber: this.device.serialNumber,
            deviceVersionMajor: this.device.deviceVersionMajor,
            deviceVersionMinor: this.device.deviceVersionMinor,
            deviceVersionSubminor: this.device.deviceVersionSubminor,
            usbVersionMajor: this.device.usbVersionMajor,
            usbVersionMinor: this.device.usbVersionMinor,
            usbVersionSubminor: this.device.usbVersionSubminor,
            deviceClass: this.device.deviceClass,
            deviceSubclass: this.device.deviceSubclass,
            deviceProtocol: this.device.deviceProtocol,
        };
    }

       
                            
                               
       
    async resetInterface() {
        try {
            await this.connection.resetInterface();

        } catch (e) {
            console.error(`Failed to perform hard reset: ${e.message}`);
            try {
                await deviceOperation(()=>this.device.close(),2000,'Closing Pico USB device',this.target);
                console.log('Device closed');
            } catch (e) {
                console.error(`Failed to close device: ${e.message}`);
            }
        }

        if (!this.connection) {
            throw new ProtocolError('Not connected');
        }
    }

       
                           
                           
                                     
       
    async flashRead(addr, size) {
        const wasConnected = this.isConnected();
        
        if (!wasConnected) {
            await this.connect();
        }
        
        try {
            await this.connection.resetInterface();

                                                           
            await this.connection.exitXip();

            const data = await this.connection.flashRead(addr, size);
            return data;
        } finally {
            if (!wasConnected) {
                await this.disconnect();
            }
        }
    }

       
                           
                              
                               
       
    async flashWrite(addr, buf) {
        const wasConnected = this.isConnected();
        
        if (!wasConnected) {
            await this.connect();
        }
        
        try {
            await this.connection.resetInterface();

                                                           
            await this.connection.exitXip();

            await this.connection.flashWrite(addr, buf);
        } finally {
            if (!wasConnected) {
                await this.disconnect();
            }
        }
    }

       
                           
                           
                               
       
    async flashErase(addr, size) {
        const wasConnected = this.isConnected();
        
        if (!wasConnected) {
            await this.connect();
        }
        
        try {
            await this.connection.resetInterface();

                                                           
            await this.connection.exitXip();

            await this.connection.flashErase(addr, size);
        } finally {
            if (!wasConnected) {
                await this.disconnect();
            }
        }
    }

       
                                                                         
                  
                           
                              
                               
       
    async flashEraseAndWrite(addr, buf) {
        const sectorSize = this.target.flashSectorSize();
        const pageSize = this.target.flashPageSize();
        
        if (addr % sectorSize !== 0 || addr % pageSize !== 0) {
            throw new ValidationError(
                `Address ${addr.toString(16)} must be aligned to both sector and page size`,
                this.target
            );
        }
        
        const eraseSize = Math.ceil(buf.length / sectorSize) * sectorSize;
        
        const wasConnected = this.isConnected();
        
        if (!wasConnected) {
            await this.connect();
        }
        
        try {
            await this.connection.resetInterface();

                                                           
            await this.connection.exitXip();

            await this.connection.flashErase(addr, eraseSize);
            await this.connection.flashWrite(addr, buf);
        } finally {
            if (!wasConnected) {
                await this.disconnect();
            }
        }
    }

       
                            
                         
                         
                              
                               
       
    async rebootRp2350(flags, p0, p1, delayMs) {
        const wasConnected = this.isConnected();

        if (!wasConnected) {
            await this.connect();
        }

        try {
            await this.connection.rebootRp2350(flags, p0, p1, delayMs);
        } finally {
            if (!wasConnected) {
                await this.disconnect();
            }
        }
    }
}
