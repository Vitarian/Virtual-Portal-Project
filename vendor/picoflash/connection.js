// Copyright (C) 2026 Piers Finlayson <piers@piers.rocks>
  
// MIT License

import { PicobootCmd, PicobootCmdId, PicobootStatusCmd } from './commands.js';
import { UsbError, ProtocolError, StatusError, ValidationError } from './errors.js';
import { REQUEST_RESET, REQUEST_GET_COMMAND_STATUS, RESPONSE_GET_COMMAND_STATUS_SIZE, DEFAULT_ENDPOINT_TIMEOUT, DEFAULT_RESET_TIMEOUT, FLASH_CHUNK_SIZE } from './constants.js';
import { Target } from './target.js';

   
                                                                            
                                                                          
                                                                     
                                 
                                 
                                                                   
                            
                          
   
async function withTimeout(connection, transfer, timeoutMs, operation) {
    if (!timeoutMs) {
        return await transfer;
    }

    let timer;
    let timedOut = false;
    const timeout = new Promise(resolve => {
        timer = setTimeout(() => {
            timedOut = true;
            resolve();
        }, timeoutMs);
    });

    try {
        const result = await Promise.race([transfer, timeout]);
        if (!timedOut) {
            return result;
        }
    } finally {
        clearTimeout(timer);
    }

    console.error(`${operation} timed out after ${timeoutMs}ms - closing device`);
    try {
        await connection.device.close();
    } catch (e) {
        console.error(`Failed to close device: ${e.message}`);
    }
    throw new UsbError(`${operation} timed out after ${timeoutMs}ms`, connection.target, null);
}

export class Connection {
       
                                
                             
                                         
                            
                           
                                        
                               
       
    constructor(device, target, usbInterface, outEp, inEp, inEpMaxPacketSize, timeouts) {
        this.device = device;
        this.target = target;
        this.interface = usbInterface;
        this.outEp = outEp;
        this.inEp = inEp;
        this.inEpMaxPacketSize = inEpMaxPacketSize;
        this.timeouts = timeouts;
        this.cmdToken = 1;
    }

       
                                            
       
    async getCommandStatus() {
        console.log('Getting command status');
        
        let result;
        try {
            result = await withTimeout(this, this.device.controlTransferIn({
                requestType: 'vendor',
                recipient: 'interface',
                request: REQUEST_GET_COMMAND_STATUS,
                value: 0,
                index: this.interface.interfaceNumber
            }, RESPONSE_GET_COMMAND_STATUS_SIZE), this.timeouts?.commandStatus, 'Get command status');
        } catch (e) {
            if (e instanceof UsbError) {
                throw e;
            }
            throw new UsbError(
                `Failed to get command status: ${e.message}`,
                this.target,
                e
            );
        }
        
        console.log(`Control transfer completed with status: ${result.status}`);
        if (result.status !== 'ok') {
            throw new StatusError(
                `Control transfer returned status: ${result.status}`,
                this.target,
                result.status
            );
        }
        
        const data = new Uint8Array(result.data.buffer);
        const status = new PicobootStatusCmd(data);
        
        console.log(`Command status: ${status.toString()}`);
        
        return status;
    }

       
                                                
                             
                                  
       
    async getHaltState(direction, ep_num) {
        const ep_addr = (direction === 'in' ? 0x80 : 0x00) | ep_num;
        const result = await this.device.controlTransferIn({
            requestType: 'standard',
            recipient: 'endpoint',
            request: 0x00,                    
            value: 0x0000,
            index: ep_addr
        }, 2);

        if (result.status !== 'ok') {
            throw new Error(`GET_STATUS failed: ${result.status}`);
        }
        const status = new DataView(result.data.buffer).getUint16(0, true);
                                                                       
        const halted = (status & 0x0001) !== 0;
        return halted;
    }

       
                               
       
    async resetInterface() {
        console.log('Resetting PICOBOOT interface');

                                                                         
                                                   
        console.log('Sending INTERFACE_RESET');
        try {
            await withTimeout(this, this.device.controlTransferOut({
                requestType: 'vendor',
                recipient: 'interface',
                request: REQUEST_RESET,
                value: 0,
                index: this.interface.interfaceNumber
            }), this.timeouts?.reset, 'Interface reset');
            console.log('Interface reset complete');
        } catch (e) {
            if (e instanceof UsbError) {
                throw e;
            }
            throw new UsbError(
                `Failed to reset PICOBOOT interface: ${e.message}`,
                this.target,
                e
            );
        }
    }

       
                               
                                
                                     
       
    async sendCmd(cmd, buf) {
        cmd.setToken(this.nextToken());
        
        const cmdBytes = cmd.toBytes();
        console.log(`Sending command ${PicobootCmdId.toString(cmd.id())} (token: ${cmd.token})`);
        
        await this.bulkWrite(cmdBytes, true);
        
        let result = new Uint8Array(0);
        
        if (cmd.isDataTransfer()) {
            if (cmd.direction() === 'IN') {
                result = await this.bulkRead(cmd.getTransferLen(), true);
            } else {
                if (!buf) {
                    throw new ProtocolError(
                        `Missing buffer for OUT data transfer command ${PicobootCmdId.toString(cmd.id())}`,
                        this.target
                    );
                }
                await this.bulkWrite(buf, true);
            }
        }
        
        if (cmd.direction() === 'IN') {
            await this.bulkWrite(new Uint8Array([0]), false);
        } else {
            await this.bulkRead(1, false);
        }
        
        return result;
    }

       
                                                                                         
                               
       
    async setExclusiveAccess(exclusive) {
        console.log(`Setting exclusive access mode: ${exclusive}`);
        const cmd = PicobootCmd.exclusiveAccess(exclusive);
        await this.sendCmd(cmd, null);
    }

       
                                                                               
      
                                                                           
                                                                     
      
                                                                               
                                                                         
                       
      
                                                                             
                                                                          
                                                                            
                                                                          
              
                                                                                          
       
    async readChipInfo() {
        await this.resetInterface();

        const resp = await this.sendCmd(PicobootCmd.chipInfo(), null);
        const view = new DataView(resp.buffer, resp.byteOffset, resp.byteLength);
        const word = (i) => view.getUint32(i * 4, true);

        const count = resp.length >= 4 ? word(0) : 0;
        if (count < 3 || resp.length < (count + 1) * 4) {
            throw new ProtocolError(
                `GET_INFO returned ${resp.length} bytes with word count ${count} - too short`,
                this.target
            );
        }

        const first = count - 2;
        const chipInfo = {
            packageSel: word(first),
            deviceIdLow: word(first + 1),
            deviceIdHigh: word(first + 2),
        };
        console.log(`Chip info: package_sel=${chipInfo.packageSel}, device_id=${chipInfo.deviceIdHigh.toString(16).padStart(8, '0')}${chipInfo.deviceIdLow.toString(16).padStart(8, '0')}`);
        return chipInfo;
    }

       
                              
                               
       
    async reboot(delayMs) {
        console.log(`Rebooting device with ${delayMs}ms delay`);
        
        if (this.target.type === 'RP2040') {
            await this.rebootRp2040(0, this.target.defaultStackPointer(), delayMs);
        } else if (this.target.type === 'RP2350') {
            await this.rebootRp2350(0, 0, 0, delayMs);
        } else {
            throw new ProtocolError(
                'Reboot command not supported for custom targets',
                this.target
            );
        }
    }

       
                              
                               
       
    async rebootBootsel(delayMs) {
        console.log(`Rebooting device into BOOTSEL with ${delayMs}ms delay`);

        if (this.target.type === 'RP2350') {
            console.log('RP2350 Reboot to BOOTSEL');
            const flags = 0x0002;
            await this.rebootRp2350(flags, 0, 0, delayMs);
        } else if (this.target.type === 'RP2040') {
            throw new ProtocolError(
                'Reboot to BOOTSEL command not supported for RP2040 targets',
                this.target
            );
        } else {
            throw new ProtocolError(
                'Reboot to BOOTSEL command not supported for RP2custom targets',
                this.target
            );
        }
    }

       
                         
                         
                              
                               
       
    async rebootRp2040(pc, sp, delayMs) {
        if (this.target.type === 'RP2350') {
            throw new ProtocolError(
                'REBOOT command not supported on RP2350',
                this.target
            );
        }
        
        console.log(`Rebooting RP2040: pc=${pc.toString(16)}, sp=${sp.toString(16)}, delay=${delayMs}ms`);
        const cmd = PicobootCmd.reboot(pc, sp, delayMs);
        await this.sendCmd(cmd, null);
    }

       
                            
                         
                         
                              
                               
       
    async rebootRp2350(flags, p0, p1, delayMs) {
        if (this.target.type === 'RP2040') {
            throw new ProtocolError(
                'REBOOT2 command not supported on RP2040',
                this.target
            );
        }
        
        console.log(`Rebooting RP2350: flags=${flags}, p0=${p0}, p1=${p1}, delay=${delayMs}ms`);
        const cmd = PicobootCmd.reboot2(flags, p0, p1, delayMs);
        await this.sendCmd(cmd, null);
    }

       
                           
                               
       
    async flashEraseStart(size) {
        const sectorSize = this.target.flashSectorSize();
        const alignedSize = Math.ceil(size / sectorSize) * sectorSize;
        console.log(`Erasing flash from start, size rounded to ${alignedSize} bytes`);
        await this.flashErase(this.target.flashStart(), alignedSize);
    }

       
                           
                           
                               
       
    async flashErase(addr, size) {
        const sectorSize = this.target.flashSectorSize();
        
        if (addr % sectorSize !== 0) {
            throw new ValidationError(
                `Erase address ${addr.toString(16)} must be aligned to sector size ${sectorSize}`,
                this.target
            );
        }
        
        if (size % sectorSize !== 0) {
            throw new ValidationError(
                `Erase size ${size} must be a multiple of sector size ${sectorSize}`,
                this.target
            );
        }
        
        for (let offset = 0; offset < size; offset += FLASH_CHUNK_SIZE) {
            const len = Math.min(FLASH_CHUNK_SIZE, size - offset);
            console.log(`Erasing flash: addr=0x${(addr + offset).toString(16)}, size=${len}`);
            await this.sendCmd(PicobootCmd.flashErase(addr + offset, len), null);
        }
    }

       
                              
                               
       
    async flashWriteStart(buf) {
        await this.flashWrite(this.target.flashStart(), buf);
    }

       
                           
                              
                               
       
    async flashWrite(addr, buf) {
        const pageSize = this.target.flashPageSize();
        
        if (addr % pageSize !== 0) {
            throw new ValidationError(
                `Write address ${addr.toString(16)} must be aligned to page size ${pageSize}`,
                this.target
            );
        }
        
        for (let offset = 0; offset < buf.length; offset += FLASH_CHUNK_SIZE) {
            const chunk = buf.subarray(offset, offset + FLASH_CHUNK_SIZE);
            console.log(`Writing flash: addr=0x${(addr + offset).toString(16)}, size=${chunk.length}`);
            await this.sendCmd(PicobootCmd.flashWrite(addr + offset, chunk.length), chunk);
        }
    }

       
                           
                                     
       
    async flashReadStart(size) {
        return await this.flashRead(this.target.flashStart(), size);
    }

       
                           
                           
                                     
       
    async flashRead(addr, size) {
        const data = new Uint8Array(size);
        for (let offset = 0; offset < size; offset += FLASH_CHUNK_SIZE) {
            const len = Math.min(FLASH_CHUNK_SIZE, size - offset);
            console.log(`Reading flash: addr=0x${(addr + offset).toString(16)}, size=${len}`);
            data.set(await this.sendCmd(PicobootCmd.flashRead(addr + offset, len), null), offset);
        }
        return data;
    }

       
                               
       
    async enterXip() {
        console.log('Entering XIP mode');
        const cmd = PicobootCmd.enterXip();
        await this.sendCmd(cmd, null);
    }

       
                               
       
    async exitXip() {
        console.log('Exiting XIP mode');
        const cmd = PicobootCmd.exitXip();
        await this.sendCmd(cmd, null);
    }

       
                             
                                                   
                                                        
                                                                                   
                                     
       
    async otpRead(rowIndex, rowCount, ecc) {
        if (this.target.type !== 'RP2350') {
            throw new ProtocolError(
                'OTP read command is only supported on RP2350 targets',
                this.target
            );
        }

        console.log(`Reading OTP: rowIndex=${rowIndex}, rowCount=${rowCount}, ecc=${ecc}`);
        const cmd = PicobootCmd.otpRead(rowIndex, rowCount, ecc);
        return await this.sendCmd(cmd, null);
    }

       
                              
                                                    
                                               
                                                                                         
                               
       
    async otpWrite(rowIndex, data, ecc) {
        throw new ValidationError('OTP write command is currently disabled for safety reasons', this.target);

        if (this.target.type !== 'RP2350') {
            throw new ProtocolError(
                'OTP write command is only supported on RP2350 targets',
                this.target
            );
        }

        if (ecc && (data.length % 2 !== 0)) {
            throw new ValidationError('OTP data length must be multiple of 2 bytes when writing with ECC', this.target);
        }
        if (!ecc && (data.length % 4 !== 0)) {
            throw new ValidationError('OTP data length must be multiple of 4 bytes when writing without ECC', this.target);
        }

        console.log(`Writing OTP: rowIndex=${rowIndex}, rowCount=${data.length / (ecc ? 2 : 4)}, ecc=${ecc}`);
        const cmd = PicobootCmd.otpWrite(rowIndex, data, ecc);
        await this.sendCmd(cmd, data);
    }
    
       
                        
       
    getTarget() {
        return this.target;
    }

       
                                                
                                
                                   
       
    async isEndpointHalted(direction, epAddress) {
        const index = direction === 'in' 
            ? epAddress | 0x80 
            : epAddress & ~0x80;
        
        const result = await this.device.controlTransferIn({
            requestType: 'standard',
            recipient: 'endpoint',
            request: 0x00,                   
            value: 0x0000,
            index: index
        }, 2);
        
        const status = new Uint16Array(result.data.buffer)[0];
        return (status & 0x0001) !== 0;                          
    }

       
                               
       
    async checkAndClearHalts() {
        try {
            if (this.isEndpointHalted('in', this.inEp)) {
                console.warn('Endpoint is halted, attempting to clear halt condition');

                await this.device.clearHalt('in', this.inEp);
                console.log('Halt condition cleared');
            }
            if (this.isEndpointHalted('out', this.outEp)) {
                console.warn('OUT Endpoint is halted, attempting to clear halt condition');

                await this.device.clearHalt('out', this.outEp);
                console.log('OUT Halt condition cleared');
            }
        } catch (e) {
            console.error('Error while checking/clearing halt condition:', e);
        }
    }

       
                              
                             
                                     
       
    async bulkRead(bufSize, check) {
        const maxPacketSize = this.inEpMaxPacketSize;
        const transferSize = Math.ceil(bufSize / maxPacketSize) * maxPacketSize;
        
        try {
            console.log(`Performing bulk read: requested=${bufSize}, transferSize=${transferSize}`);
            const result = await withTimeout(this, this.device.transferIn(this.inEp, transferSize),
                this.timeouts?.endpoint, 'Bulk read');
            console.log('Bulk read completed');
            
            if (result.status === 'stall') {
                              
                                                                              
                                                                            
                                                                            
                                                     
                await this.device.clearHalt('in', this.inEp);
            }
            if (result.status !== 'ok') {
                throw new Error(`Transfer status: ${result.status}`);
            }
            
            const data = new Uint8Array(result.data.buffer);
            
            if (check && data.length < bufSize) {
                throw new Error(`Read size mismatch: expected ${bufSize}, got ${data.length}`);
            }
            
            return data.slice(0, bufSize);
        } catch (e) {
            console.error('Bulk read error:', e);
            if (e instanceof UsbError) {
                throw e;
            }
                                 
                                              
            throw new UsbError(
                `Error from device (${e.message})`,
                this.target,
                e
            );
        }
    }

       
                               
                             
                                 
       
    async bulkWrite(data, check) {
        try {
            const result = await withTimeout(this, this.device.transferOut(this.outEp, data),
                this.timeouts?.endpoint, 'Bulk write');
            
            if (result.status === 'stall') {
                              
                                                                              
                                                                            
                                                                            
                                                     
                await this.device.clearHalt('out', this.outEp);
            }
            if (result.status !== 'ok') {
                throw new Error(`Transfer status: ${result.status}`);
            }
            
            if (check && result.bytesWritten !== data.length) {
                throw new Error(`Write size mismatch: expected ${data.length}, wrote ${result.bytesWritten}`);
            }

                                                                                                                                                                      
       
            return result.bytesWritten;
        } catch (e) {
            console.error('Bulk write error:', e);
            if (e instanceof UsbError) {
                throw e;
            }
                                 
                                              
            throw new UsbError(
                `Error from device (${e.message})`,
                this.target,
                e
            );
        }
    }

       
                        
       
    nextToken() {
        const token = this.cmdToken;
        this.cmdToken++;
        return token;
    }
}
