                                    
                                                                                       
   
(() => {
  'use strict';

  async function toBytes(input){
    if(input instanceof Uint8Array)return input;
    if(input instanceof ArrayBuffer)return new Uint8Array(input);
    if(input instanceof Blob)return new Uint8Array(await input.arrayBuffer());
    if(ArrayBuffer.isView(input))return new Uint8Array(input.buffer,input.byteOffset,input.byteLength);
    throw new TypeError('Unsupported binary data.');
  }
  const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  const u32le=(b,o=0)=>(b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0;
  const u32be=(b,o=0)=>(((b[o]<<24)>>>0)|(b[o+1]<<16)|(b[o+2]<<8)|b[o+3])>>>0;
  const rotR=(x,n)=>((x>>>n)|(x<<(32-n)))>>>0;

                                                                            
  function legoUid(raw){
                                                                   
    return new Uint8Array([raw[0],raw[1],raw[2],raw[4],raw[5],raw[6],raw[7]]);
  }
  function legoKeyBytes(uid){
    const tmp=new Uint8Array([
      0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xB7,
      0xD5,0xD7,0xE6,0xE7,0xBA,0x3C,0xA8,0xD8,
      0x75,0x47,0x68,0xCF,0x23,0xE9,0xFE,0xAA
    ]);
    tmp.set(uid.slice(0,7),0);
    const round=(n,i,final)=>{
      const m=final ? ((0xAA000000|tmp[i]|(tmp[i+1]<<8)|(tmp[i+2]<<16))>>>0) : u32le(tmp,i);
      return (m + rotR(n,25) + rotR(n,10) - n)>>>0;
    };
    const out=new Uint8Array(16),dv=new DataView(out.buffer);
    let n=round(0,0,false);
    n=round(n,4,false); dv.setUint32(0,round(n,8,true),true);
    n=round(n,8,false); dv.setUint32(4,round(n,12,true),true);
    n=round(n,12,false); dv.setUint32(8,round(n,16,true),true);
    n=round(n,16,false); dv.setUint32(12,round(n,20,true),true);
    return out;
  }
  function teaDecryptLittle(block,keyBytes){
    let v0=u32le(block,0),v1=u32le(block,4);
    const k=[u32le(keyBytes,0),u32le(keyBytes,4),u32le(keyBytes,8),u32le(keyBytes,12)];
    const delta=0x9E3779B9>>>0;
    let sum=0xC6EF3720>>>0;
    for(let i=0;i<32;i++){
      v1=(v1-((((v0<<4)>>>0)+k[2] ^ (v0+sum)>>>0 ^ ((v0>>>5)+k[3])>>>0)>>>0))>>>0;
      v0=(v0-((((v1<<4)>>>0)+k[0] ^ (v1+sum)>>>0 ^ ((v1>>>5)+k[1])>>>0)>>>0))>>>0;
      sum=(sum-delta)>>>0;
    }
    const out=new Uint8Array(8),dv=new DataView(out.buffer);
    dv.setUint32(0,v0,true);dv.setUint32(4,v1,true);return out;
  }
  function parseLegoSync(raw){
    if(raw.length!==180)throw new Error(`Invalid LEGO Dimensions dump size: ${raw.length} B (expected: 180 B)`);
    const uid=legoUid(raw);
    const page26=raw.slice(0x26*4,0x26*4+4);
    const isVehicle=page26[0]===0&&page26[1]===1&&page26[2]===0&&page26[3]===0;
    if(isVehicle){
      const id=u32le(raw,0x24*4);
      if(!id || id>100000)throw new Error('The LEGO vehicle/gadget ID is invalid.');
      return {ok:true,family:'lego',format:'lego-dimensions-ntag213',kind:'vehicle',id,uid:hex(uid),identity:{type:'vehicle',id},identityKey:`lego:vehicle:${id}`};
    }
    const key=legoKeyBytes(uid);
    const plain=teaDecryptLittle(raw.slice(0x24*4,0x24*4+8),key);
    const a=u32le(plain,0),b=u32le(plain,4);
    if(!a || a!==b || a>100000)throw new Error('The LEGO character ID could not be decoded.');
    return {ok:true,family:'lego',format:'lego-dimensions-ntag213',kind:'character',id:a,uid:hex(uid),identity:{type:'character',id:a},identityKey:`lego:character:${a}`};
  }

  async function setLegoVehicleId(input,id){
    const src=await toBytes(input),n=Number(id);
    if(src.length!==180)throw new Error(`Invalid LEGO Dimensions dump size: ${src.length} B (expected: 180 B)`);
    if(!Number.isInteger(n)||n<=0||n>100000)throw new Error('Invalid LEGO vehicle/gadget ID.');
    const page26=src.slice(0x26*4,0x26*4+4);
    if(!(page26[0]===0&&page26[1]===1&&page26[2]===0&&page26[3]===0))throw new Error('This LEGO dump is a character tag, not a rebuildable vehicle/gadget tag.');
    const out=new Uint8Array(src);
    new DataView(out.buffer).setUint32(0x24*4,n,true);
    out.fill(0,0x25*4,0x25*4+4);
    out.set([0x00,0x01,0x00,0x00],0x26*4);
    return out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength);
  }

                                                                           
  const SBOX=new Uint8Array([0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16]);
  const INV=new Uint8Array(256);for(let i=0;i<256;i++)INV[SBOX[i]]=i;
  const RCON=[0,1,2,4,8,16,32,64,128,27,54];
  const gm=(a,b)=>{let p=0;for(let i=0;i<8;i++){if(b&1)p^=a;const hi=a&0x80;a=(a<<1)&255;if(hi)a^=0x1b;b>>>=1}return p};
  function expandKey(key){const w=new Uint8Array(176);w.set(key);let bytes=16,r=1,t=new Uint8Array(4);while(bytes<176){for(let i=0;i<4;i++)t[i]=w[bytes-4+i];if(bytes%16===0){const q=t[0];t[0]=SBOX[t[1]]^RCON[r++];t[1]=SBOX[t[2]];t[2]=SBOX[t[3]];t[3]=SBOX[q]}for(let i=0;i<4;i++){w[bytes]=w[bytes-16]^t[i];bytes++}}return w}
  function addKey(s,w,r){for(let i=0;i<16;i++)s[i]^=w[r*16+i]}
  function invShift(s){let t=s.slice();s[0]=t[0];s[4]=t[4];s[8]=t[8];s[12]=t[12];s[1]=t[13];s[5]=t[1];s[9]=t[5];s[13]=t[9];s[2]=t[10];s[6]=t[14];s[10]=t[2];s[14]=t[6];s[3]=t[7];s[7]=t[11];s[11]=t[15];s[15]=t[3]}
  function invSub(s){for(let i=0;i<16;i++)s[i]=INV[s[i]]}
  function invMix(s){for(let c=0;c<4;c++){const i=c*4,a=s[i],b=s[i+1],d=s[i+2],e=s[i+3];s[i]=gm(a,14)^gm(b,11)^gm(d,13)^gm(e,9);s[i+1]=gm(a,9)^gm(b,14)^gm(d,11)^gm(e,13);s[i+2]=gm(a,13)^gm(b,9)^gm(d,14)^gm(e,11);s[i+3]=gm(a,11)^gm(b,13)^gm(d,9)^gm(e,14)}}
  function aesDecryptBlock(block,key){const s=new Uint8Array(block),w=expandKey(key);addKey(s,w,10);for(let r=9;r>=1;r--){invShift(s);invSub(s);addKey(s,w,r);invMix(s)}invShift(s);invSub(s);addKey(s,w,0);return s}
  function fromHex(s){const a=new Uint8Array(s.length/2);for(let i=0;i<a.length;i++)a[i]=parseInt(s.slice(i*2,i*2+2),16);return a}
  async function sha1(parts){let n=0;for(const m of parts)n+=m.length;const b=new Uint8Array(n);let o=0;for(const m of parts){b.set(m,o);o+=m.length}return new Uint8Array(await crypto.subtle.digest('SHA-1',b))}
  async function disneyAesKey(uid){
    const FOO=fromHex('AF62D2EC0491968CC52A1A7165F865FE');
    const BAR=fromHex('286329204469736E65792032303133');
    const h=await sha1([FOO,BAR,uid]);
    const key=h.slice(0,16);
    for(let o=0;o<16;o+=4){const a=key[o],b=key[o+1];key[o]=key[o+3];key[o+1]=key[o+2];key[o+2]=b;key[o+3]=a}
    return key;
  }
  function disneyUid(raw){return raw.slice(0,7)}
  function plausibleDisneyModel(n){return Number.isInteger(n)&&n>=1&&n<10000000}
  async function parseDisney(raw){
    if(raw.length!==320)throw new Error(`Invalid Disney Infinity dump size: ${raw.length} B (expected: 320 B)`);
    const uid=disneyUid(raw);
    let plainModel=u32be(raw,16);
    if(plausibleDisneyModel(plainModel) && plainModel>=1000000){
      return {ok:true,family:'disney',format:'disney-infinity-mifare-mini',modelId:plainModel,uid:hex(uid),identity:{modelId:plainModel},identityKey:`disney:model:${plainModel}`,decryptedInput:true};
    }
    const key=await disneyAesKey(uid),plain=new Uint8Array(raw);
    for(let block=0;block<20;block++){
      if(block===0||block===18||block%4===3)continue;
      const o=block*16,src=raw.slice(o,o+16);let any=false;for(const x of src)if(x){any=true;break}if(!any)continue;
      plain.set(aesDecryptBlock(src,key),o);
    }
    const modelId=u32be(plain,16);
    if(!plausibleDisneyModel(modelId))throw new Error('The Disney Infinity Model ID could not be decoded.');
    return {ok:true,family:'disney',format:'disney-infinity-mifare-mini',modelId,uid:hex(uid),identity:{modelId},identityKey:`disney:model:${modelId}`,decryptedInput:false};
  }

  function entryIdentityKey(e){
    const x=e?.identity||{};
    if(e?.franchise==='skylanders'){
      const c=Number(x.characterId??e.characterId),v=Number(x.variantId??e.variantId);
      if(Number.isFinite(c)&&Number.isFinite(v))return `skylanders:${c}:${v}`;
    }
    if(e?.franchise==='lego'){
      const type=String(x.type||e.legoType||((e.kind==='character')?'character':((e.kind==='vehicle'||e.kind==='gadget')?'vehicle':'')));
      const id=Number(x.id??e.legoId??e.characterId??e.vehicleId);
      if(type&&Number.isFinite(id))return `lego:${type}:${id}`;
    }
    if(e?.franchise==='disney'){
      const m=Number(x.modelId??e.modelId??e.disneyModelId);
      if(Number.isFinite(m))return `disney:model:${m}`;
    }
    return '';
  }

  async function recognize(input,opts={}){
    const raw=await toBytes(input);
    if(raw.length===1024){
      if(!window.VPPSkylandersDump)throw new Error('The Skylanders parser is not loaded.');
      const p=await window.VPPSkylandersDump.parse(raw,opts);
      const c=Number(p.identity?.characterId),v=Number(p.identity?.variantId);
      return {ok:true,family:'skylanders',format:p.format,identity:p.identity,identityKey:`skylanders:${c}:${v}`,parsed:p,compact:window.VPPSkylandersDump.compact(p)};
    }
    if(raw.length===180)return parseLegoSync(raw);
    if(raw.length===320)return parseDisney(raw);
    throw new Error(`Unknown dump size: ${raw.length} B.`);
  }

  async function resetDisneyProgress(input){
    const raw=await toBytes(input),before=await parseDisney(raw),out=new Uint8Array(raw);
    if(before.modelId<1000000||before.modelId>=2000000)throw Error('Only Disney character figures can be reset.');
    let blank=new Uint8Array(16);
    if(!before.decryptedInput){
      const key=await crypto.subtle.importKey('raw',await disneyAesKey(disneyUid(raw)),{name:'AES-CBC'},false,['encrypt']);
      blank=new Uint8Array(await crypto.subtle.encrypt({name:'AES-CBC',iv:new Uint8Array(16)},key,blank)).slice(0,16);
    }
    for(const block of [4,5,8,9])out.set(blank,block*16);
    const after=await parseDisney(out);
    if(after.modelId!==before.modelId||after.uid!==before.uid)throw Error('Disney identity changed during reset.');
    return out;
  }
  window.VPPToyDump={resetDisneyProgress,recognize,parseLego:async x=>parseLegoSync(await toBytes(x)),setLegoVehicleId,parseDisney,entryIdentityKey,legoKeyBytes,teaDecryptLittle};
})();
