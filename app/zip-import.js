                                                                    
(() => {
  'use strict';
  const u16=(v,o)=>v.getUint16(o,true),u32=(v,o)=>v.getUint32(o,true);
  const td=new TextDecoder('utf-8');
  async function inflateRaw(bytes){
    if(!('DecompressionStream' in window))throw new Error('This browser does not support ZIP deflate decompression. Use a newer Chrome/Android WebView version.');
    const ds=new DecompressionStream('deflate-raw');
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer());
  }
  async function read(file){
    const b=new Uint8Array(await file.arrayBuffer()),v=new DataView(b.buffer,b.byteOffset,b.byteLength);
    let eocd=-1;for(let i=Math.max(0,b.length-65557);i<=b.length-22;i++)if(u32(v,i)===0x06054b50)eocd=i;
    if(eocd<0)throw new Error('ZIP central directory not found.');
    const count=u16(v,eocd+10),cdOff=u32(v,eocd+16);let p=cdOff;const out=[];
    for(let n=0;n<count;n++){
      if(u32(v,p)!==0x02014b50)throw new Error('Corrupt ZIP central directory.');
      const method=u16(v,p+10),comp=u32(v,p+20),uncomp=u32(v,p+24),nl=u16(v,p+28),el=u16(v,p+30),cl=u16(v,p+32),lo=u32(v,p+42);
      const name=td.decode(b.slice(p+46,p+46+nl));p+=46+nl+el+cl;
      if(name.endsWith('/')||name.includes('__MACOSX/'))continue;
      if(u32(v,lo)!==0x04034b50)continue;
      const lnl=u16(v,lo+26),lel=u16(v,lo+28),start=lo+30+lnl+lel,packed=b.slice(start,start+comp);
      let data;if(method===0)data=packed;else if(method===8)data=await inflateRaw(packed);else{out.push({name,error:`Unsupported ZIP compression: ${method}`});continue}
      if(uncomp&&data.length!==uncomp){out.push({name,error:`Size mismatch (${data.length}/${uncomp})`});continue}
      out.push({name,data});
    }
    return out;
  }
  window.VPPZip={read};
})();
