// Copyright (C) 2025 Piers Finlayson <piers@piers.rocks>
  
// MIT License

import {
    PICOBOOT_VID,
    PICOBOOT_PID_RP2040,
    PICOBOOT_PID_RP2350,
    FLASH_START,
    SECTOR_SIZE,
    PAGE_SIZE,
    STACK_POINTER_RP2040,
    STACK_POINTER_RP2350,
} from './constants.js';

export class Target {
       
                                                             
                            
                            
       
    constructor(type, vid, pid) {
        this.type = type;
        if (type === 'CUSTOM') {
            this.vid = vid;
            this.pid = pid;
        } else {
            this.vid = PICOBOOT_VID;
            this.pid = type === 'RP2040' ? PICOBOOT_PID_RP2040 : PICOBOOT_PID_RP2350;
        }
    }

       
                                
                        
       
    static fromDevice(device) {
        const vid = device.vendorId;
        const pid = device.productId;
        
        if (vid === PICOBOOT_VID && pid === PICOBOOT_PID_RP2040) {
            return new Target('RP2040');
        } else if (vid === PICOBOOT_VID && pid === PICOBOOT_PID_RP2350) {
            return new Target('RP2350');
        } else {
            return new Target('CUSTOM', vid, pid);
        }
    }

       
                        
       
    getVid() {
        return this.vid;
    }

       
                        
       
    getPid() {
        return this.pid;
    }

       
                        
       
    flashStart() {
        return FLASH_START;
    }

       
                        
       
    flashSectorSize() {
        return SECTOR_SIZE;
    }

       
                        
       
    flashPageSize() {
        return PAGE_SIZE;
    }

       
                             
       
    defaultStackPointer() {
        switch (this.type) {
            case 'RP2040': return STACK_POINTER_RP2040;
            case 'RP2350': return STACK_POINTER_RP2350;
            default: return null;
        }
    }

       
                        
       
    toString() {
        if (this.type === 'CUSTOM') {
            return `${this.vid.toString(16).padStart(4, '0')}:${this.pid.toString(16).padStart(4, '0')}`;
        }
        return this.type;
    }
}
