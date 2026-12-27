export function parseUF2(bytes) {
  if (!bytes.length || bytes.length % 512) throw new Error('Invalid UF2 file length.');
  const blocks=[];
  const seen=new Set();
  const count=bytes.length/512;
  for (let i=0;i<count;i++) {
    const view=new DataView(bytes.buffer,bytes.byteOffset+i*512,512);
    if (view.getUint32(0,true)!==0x0a324655 || view.getUint32(4,true)!==0x9e5d5157 || view.getUint32(508,true)!==0x0ab16f30) throw new Error('Invalid UF2 header.');
    const flags=view.getUint32(8,true),address=view.getUint32(12,true),size=view.getUint32(16,true),number=view.getUint32(20,true);
    if (flags!==0x2000 || view.getUint32(28,true)!==0xe48bff56) throw new Error('Select an RP2040 Pico W UF2.');
    if (view.getUint32(24,true)!==count || number>=count || seen.has(number)) throw new Error('Incomplete or duplicate UF2 blocks.');
    seen.add(number);
    if (size!==256 || address<0x10000000 || address+size>0x101fd000 || address%256) throw new Error('UF2 would overwrite reserved flash or has an invalid address.');
    blocks.push({address,data:bytes.slice(i*512+32,i*512+32+size)});
  }
  blocks.sort((a,b)=>a.address-b.address);
  let next=0x10000000;
  for (const block of blocks) {
    if (block.address!==next) throw new Error('UF2 contains gaps or overlapping addresses.');
    next+=block.data.length;
  }
  const length=Math.ceil((next-0x10000000)/4096)*4096;
  if (length>0x1fd000) throw new Error('Firmware overlaps saved configuration.');
  const result=new Uint8Array(length).fill(255);
  for (const block of blocks) result.set(block.data,block.address-0x10000000);
  return result;
}
export function validateESP(boot,part,app) {
  for (const [data,max] of [[boot,0x8000],[app,0x400000-0x10000]]) {
    if (data.length<24 || data.length>max || data[0]!==0xe9) throw new Error('Invalid ESP image or image size.');
    const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
    if (view.getUint16(12,true)!==9) throw new Error('Firmware is not for ESP32-S3.');
  }
  if (part.length<32 || part.length>0x1000 || part[0]!==0xaa || part[1]!==0x50) throw new Error('Invalid partition-table.bin.');
  let appPartition=false;
  const ranges=[];
  for(let off=0;off+32<=part.length;off+=32){
    if(part[off]!==0xaa || part[off+1]!==0x50) break;
    const view=new DataView(part.buffer,part.byteOffset+off,32);
    const start=view.getUint32(4,true),size=view.getUint32(8,true);
    if(!size || start<0x9000 || start+size>0x400000) throw new Error('Partition is outside supported flash.');
    if(ranges.some(r=>start<r[1]&&start+size>r[0])) throw new Error('Partitions overlap.');
    ranges.push([start,start+size]);
    if(part[off+2]===0 && start===0x10000 && app.length<=size) appPartition=true;
  }
  if(!appPartition) throw new Error('The partition table has no matching application at 0x10000.');
}
