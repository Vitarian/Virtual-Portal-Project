                                           
                                                                                               
                                                                                                      
   
(function(root){
  'use strict';

  const SIZE=1024, BLOCK=16, BLOCKS=64;
  const AREA_A0=0x080, AREA_A1=0x240, AREA_B0=0x110, AREA_B1=0x2D0;
  const COPYRIGHT=' Copyright (C) 2010 Activision. All Rights Reserved. ';
  const LEVEL_XP=[0,1000,2200,3800,6000,9000,13000,18200,24800,33000,42700,53900,66600,80800,96500,115735,134435,154635,176335,199535];
  const YEAR_NAMES=['Spyro\'s Adventure','Giants','SWAP Force','Trap Team','SuperChargers','Imaginators'];
  const HEROIC_NAMES=[
    'Chompy Chomp Down','This Bomb\'s For You','Jump For It!','Where Art Thou, Paintings','Lair of the Giant Spiders','Fight, Teleport, Fight!','The Three Teleporters','Stop, Sheep Thieves!',
    'Mining for Charms','Dungeoness Creeps','Mining is the Key','Mission Achomplished','Pod Gauntlet','Time\'s A-Wastin\'','Save the Purple Chompies!','Spawner Cave','Arachnid Antechamber','Hobson\'s Choice','Isle of the Automatons','You Break It, You Buy It!','Minefield Mishap','Lobs O\' Fun','Spell Punked!','Charm Hunt','Flip the Script','You\'ve Stolen My Hearts!','Bombs to the Walls','Operation: Sheep Freedom','Jailbreak!','Environmentally Unfriendly','Chemical Cleanup','Break the Cats',
    'Flame Pirates on Ice','Skylands Salute','S.A.B.R.I.N.A','The Sky is Falling','Nort\'s Winter Classic','Break the Fakes!','Baking with Batterson','Blobber\'s Folly','Unused Heroic 40','Unused Heroic 41','Unused Heroic 42','Unused Heroic 43','Unused Heroic 44','Unused Heroic 45','Unused Heroic 46','Unused Heroic 47','Unused Heroic 48','Unused Heroic 49','Unused Heroic 50','Unused Heroic 51','Unused Heroic 52','Unused Heroic 53','Unused Heroic 54','Unused Heroic 55'
  ];

  function u8(a,o){return a[o]||0}
  function u16(a,o){return (a[o]|(a[o+1]<<8))>>>0}
  function u24(a,o){return (a[o]|(a[o+1]<<8)|(a[o+2]<<16))>>>0}
  function u32(a,o){return (a[o]|(a[o+1]<<8)|(a[o+2]<<16)|(a[o+3]<<24))>>>0}
  function hex(n,width=2){return Number(n>>>0).toString(16).toUpperCase().padStart(width,'0')}
  function bytesHex(a,o,n,sep=''){return Array.from(a.slice(o,o+n),x=>hex(x)).join(sep)}
  function popcnt32(v){v>>>=0;let c=0;while(v){v&=v-1;c++}return c}
  function popcntBytes(a,o,n){let c=0;for(let i=0;i<n;i++)c+=popcnt32(a[o+i]);return c}
  function setBitIds(a,o,n,start=0){const out=[];for(let b=0;b<n*8;b++)if(a[o+(b>>3)]&(1<<(b&7)))out.push(start+b);return out}
  function readU64LE(a,o){let v=0n;for(let i=7;i>=0;i--)v=(v<<8n)|BigInt(a[o+i]);return v}
  function readBigLE(a,o,n){let v=0n;for(let i=n-1;i>=0;i--)v=(v<<8n)|BigInt(a[o+i]);return v}
  function readWchars(a,parts){const codes=[];for(const [o,count] of parts){for(let i=0;i<count;i++)codes.push(u16(a,o+i*2))}let s='';for(const c of codes){if(c===0)break;if(c>=32&&c!==0xFFFF)s+=String.fromCharCode(c)}return s.trim()}
  function readAsciiish(a,parts){const b=[];for(const [o,count] of parts)for(let i=0;i<count;i++)b.push(a[o+i]);while(b.length&&b[b.length-1]===0)b.pop();let s='';for(const x of b){if(!x)break;if(x>=32&&x<127)s+=String.fromCharCode(x)}return s.trim()}
  function date6(a,o){const minute=u8(a,o),hour=u8(a,o+1),day=u8(a,o+2),month=u8(a,o+3),year=u16(a,o+4);if(!year||year===0xFFFF||month>12||day>31||hour>23||minute>59)return null;return {year,month,day,hour,minute,iso:`${String(year).padStart(4,'0')}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`}}
  function buildDate(a,o){const y=u8(a,o),m=u8(a,o+1),d=u8(a,o+2);if(!y||m>12||d>31)return null;return {year:2000+y,month:m,day:d,iso:`${2000+y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}}
  function levelFromXp(xp){xp=Math.max(0,Number(xp)||0);let level=1;for(let i=1;i<LEVEL_XP.length;i++){if(xp>=LEVEL_XP[i])level=i+1;else break}return level}
  function levelProgress(xp){const level=levelFromXp(xp);const floor=LEVEL_XP[level-1]||0;const next=level<20?LEVEL_XP[level]:null;return {level,levelStartXp:floor,nextLevelXp:next,xpIntoLevel:Math.max(0,xp-floor),xpToNext:next===null?0:Math.max(0,next-xp)}}
  function formatPlatformBits(p11,p13){const out=[];const a=[['Wii',0],['Xbox 360',1],['PS3',2],['PC / macOS',3],['Nintendo 3DS',4]];for(const [n,b] of a)if(p11&(1<<b))out.push(n);const b=[['Android / Wii U',0],['Xbox One',1],['PS4',2],['iOS',3],['Nintendo Switch',6]];for(const [n,bit] of b)if(p13&(1<<bit))out.push(n);return out}

                          
  function crc16(a,start=0,len=a.length){let crc=0xFFFF;for(let i=start;i<start+len;i++){crc^=a[i]<<8;for(let b=0;b<8;b++)crc=(crc&0x8000)?((crc<<1)^0x1021)&0xFFFF:(crc<<1)&0xFFFF}return crc}

                                   
  const MD5_S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const MD5_K=Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*0x100000000)>>>0);
  function rol(x,n){return ((x<<n)|(x>>>(32-n)))>>>0}
  function md5(input){
    const n=input.length, bitLen=BigInt(n)*8n, total=((n+9+63)>>6)<<6, msg=new Uint8Array(total);msg.set(input);msg[n]=0x80;
    for(let i=0;i<8;i++)msg[total-8+i]=Number((bitLen>>BigInt(8*i))&255n);
    let a0=0x67452301,b0=0xEFCDAB89,c0=0x98BADCFE,d0=0x10325476;
    const m=new Uint32Array(16);
    for(let off=0;off<total;off+=64){for(let i=0;i<16;i++)m[i]=u32(msg,off+i*4);let A=a0,B=b0,C=c0,D=d0;
      for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|((~B)&D);g=i}else if(i<32){F=(D&B)|((~D)&C);g=(5*i+1)&15}else if(i<48){F=B^C^D;g=(3*i+5)&15}else{F=C^(B|(~D));g=(7*i)&15}const tmp=D;D=C;C=B;const sum=(A+F+MD5_K[i]+m[g])>>>0;B=(B+rol(sum,MD5_S[i]))>>>0;A=tmp}
      a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0;
    }
    const out=new Uint8Array(16),vals=[a0,b0,c0,d0];for(let j=0;j<4;j++){out[j*4]=vals[j]&255;out[j*4+1]=(vals[j]>>>8)&255;out[j*4+2]=(vals[j]>>>16)&255;out[j*4+3]=(vals[j]>>>24)&255}return out;
  }

                                               
  const SBOX=new Uint8Array([0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16]);
  const INV_SBOX=new Uint8Array(256);for(let i=0;i<256;i++)INV_SBOX[SBOX[i]]=i;
  const RCON=[0x00,0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1B,0x36];
  function aesExpand(key){const w=new Uint8Array(176);w.set(key);let bytes=16,r=1,t=new Uint8Array(4);while(bytes<176){for(let i=0;i<4;i++)t[i]=w[bytes-4+i];if(bytes%16===0){const q=t[0];t[0]=SBOX[t[1]]^RCON[r++];t[1]=SBOX[t[2]];t[2]=SBOX[t[3]];t[3]=SBOX[q]}for(let i=0;i<4;i++){w[bytes]=w[bytes-16]^t[i];bytes++}}return w}
  function gm(a,b){let p=0;for(let i=0;i<8;i++){if(b&1)p^=a;const hi=a&0x80;a=(a<<1)&255;if(hi)a^=0x1b;b>>=1}return p}
  function addKey(s,w,round){const o=round*16;for(let i=0;i<16;i++)s[i]^=w[o+i]}
  function invShiftRows(s){let t;s.set(s);t=s[13];s[13]=s[9];s[9]=s[5];s[5]=s[1];s[1]=t;t=s[2];s[2]=s[10];s[10]=t;t=s[6];s[6]=s[14];s[14]=t;t=s[3];s[3]=s[7];s[7]=s[11];s[11]=s[15];s[15]=t}
  function invSub(s){for(let i=0;i<16;i++)s[i]=INV_SBOX[s[i]]}
  function invMix(s){for(let c=0;c<4;c++){const i=c*4,a=s[i],b=s[i+1],d=s[i+2],e=s[i+3];s[i]=gm(a,14)^gm(b,11)^gm(d,13)^gm(e,9);s[i+1]=gm(a,9)^gm(b,14)^gm(d,11)^gm(e,13);s[i+2]=gm(a,13)^gm(b,9)^gm(d,14)^gm(e,11);s[i+3]=gm(a,11)^gm(b,13)^gm(d,9)^gm(e,14)}}
  function aesDecryptBlock(block,key){const s=new Uint8Array(block),w=aesExpand(key);addKey(s,w,10);for(let r=9;r>=1;r--){invShiftRows(s);invSub(s);addKey(s,w,r);invMix(s)}invShiftRows(s);invSub(s);addKey(s,w,0);return s}
  function subBytes(s){for(let i=0;i<16;i++)s[i]=SBOX[s[i]]}
  function shiftRows(s){let t;t=s[1];s[1]=s[5];s[5]=s[9];s[9]=s[13];s[13]=t;t=s[2];s[2]=s[10];s[10]=t;t=s[6];s[6]=s[14];s[14]=t;t=s[15];s[15]=s[11];s[11]=s[7];s[7]=s[3];s[3]=t}
  function mixColumns(s){for(let c=0;c<4;c++){const i=c*4,a=s[i],b=s[i+1],d=s[i+2],e=s[i+3];s[i]=gm(a,2)^gm(b,3)^d^e;s[i+1]=a^gm(b,2)^gm(d,3)^e;s[i+2]=a^b^gm(d,2)^gm(e,3);s[i+3]=gm(a,3)^b^d^gm(e,2)}}
  function aesEncryptBlock(block,key){const s=new Uint8Array(block),w=aesExpand(key);addKey(s,w,0);for(let r=1;r<=9;r++){subBytes(s);shiftRows(s);mixColumns(s);addKey(s,w,r)}subBytes(s);shiftRows(s);addKey(s,w,10);return s}

  function isPlainBlock(i){return i<8||((i+1)%4===0)}
  function decryptDump(enc){
    if(enc.length!==SIZE)throw new Error(`Skylanders dump size ${enc.length} B; expected ${SIZE} B`);
    const out=new Uint8Array(SIZE),hashIn=new Uint8Array(0x56);hashIn.set(enc.slice(0,0x20),0);
    for(let i=0;i<COPYRIGHT.length;i++)hashIn[0x21+i]=COPYRIGHT.charCodeAt(i);
    for(let i=0;i<BLOCKS;i++){const o=i*BLOCK,src=enc.slice(o,o+BLOCK);if(isPlainBlock(i)){out.set(src,o);continue}let sum=0;for(const b of src)sum+=b;if(sum===0)continue;hashIn[0x20]=i;out.set(aesDecryptBlock(src,md5(hashIn)),o)}return out;
  }

  function encryptDump(plain,original=null){
    if(plain.length!==SIZE)throw new Error(`Skylanders dump size ${plain.length} B; expected ${SIZE} B`);
    const orig=original&&original.length===SIZE?original:null,out=new Uint8Array(SIZE),hashIn=new Uint8Array(0x56);hashIn.set(plain.slice(0,0x20),0);
    for(let i=0;i<COPYRIGHT.length;i++)hashIn[0x21+i]=COPYRIGHT.charCodeAt(i);
    for(let i=0;i<BLOCKS;i++){const o=i*BLOCK,src=plain.slice(o,o+BLOCK);if(isPlainBlock(i)){out.set(src,o);continue}if(orig){let os=0,ps=0;for(let j=0;j<16;j++){os+=orig[o+j];ps+=src[j]}if(os===0&&ps===0){out.fill(0,o,o+16);continue}}hashIn[0x20]=i;out.set(aesEncryptBlock(src,md5(hashIn)),o)}return out;
  }
  function writeU16(a,o,v){v=Math.max(0,Math.min(0xFFFF,Number(v)||0))>>>0;a[o]=v&255;a[o+1]=(v>>>8)&255}
  function writeU24(a,o,v){v=Math.max(0,Math.min(0xFFFFFF,Number(v)||0))>>>0;a[o]=v&255;a[o+1]=(v>>>8)&255;a[o+2]=(v>>>16)&255}
  function writeU32(a,o,v){v=Math.max(0,Math.min(0xFFFFFFFF,Number(v)||0))>>>0;a[o]=v&255;a[o+1]=(v>>>8)&255;a[o+2]=(v>>>16)&255;a[o+3]=(v>>>24)&255}
  function writeWchars(a,parts,text){const codes=Array.from(String(text||'').slice(0,16),ch=>ch.charCodeAt(0));let n=0;for(const [o,count] of parts){for(let i=0;i<count;i++){const c=n<codes.length?codes[n++]:0;writeU16(a,o+i*2,c)}}}
  function writeAsciiish(a,parts,text){const bytes=Array.from(String(text||'').slice(0,32),ch=>{const c=ch.charCodeAt(0);return c>=32&&c<127?c:0x3F});let n=0;for(const [o,count] of parts){for(let i=0;i<count;i++)a[o+i]=n<bytes.length?bytes[n++]:0}}
  const PRIMARY_REGION_LAYOUT=Object.freeze([
    Object.freeze({destination:12,spans:[[16,48],[64,80]],length:48}),
    Object.freeze({destination:10,spans:[[80,112],[128,144]],length:272})
  ]);
  function primaryRegionCrc(bytes,base,layout){
    const message=new Uint8Array(layout.length);
    let position=0;
    for(const [begin,end] of layout.spans){
      const part=bytes.subarray(base+begin,base+end);
      message.set(part,position);
      position+=part.length;
    }
    return crc16(message);
  }
  function primaryHeaderCrc(bytes,base){
    const header=bytes.slice(base,base+16);
    new DataView(header.buffer,header.byteOffset,16).setUint16(14,5,true);
    return crc16(header);
  }
  function updatePrimaryChecksums(bytes){
    for(const base of [AREA_A0,AREA_A1]){
      bytes[base+9]=(bytes[base+9]+1)&255;
      for(const layout of PRIMARY_REGION_LAYOUT){
        writeU16(bytes,base+layout.destination,primaryRegionCrc(bytes,base,layout));
      }
      writeU16(bytes,base+14,primaryHeaderCrc(bytes,base));
    }
    writeU16(bytes,30,crc16(bytes.subarray(0,30)));
  }
  function verifyPrimaryChecksums(bytes){
    if(bytes.length!==SIZE||u16(bytes,30)!==crc16(bytes.subarray(0,30)))return false;
    return [AREA_A0,AREA_A1].every(base=>
      u16(bytes,base+14)===primaryHeaderCrc(bytes,base)&&
      PRIMARY_REGION_LAYOUT.every(layout=>u16(bytes,base+layout.destination)===primaryRegionCrc(bytes,base,layout))
    );
  }
  function computeType6Checksum(plain,base){const input=new Uint8Array(0x40);input.set(plain.slice(base,base+0x20),0);input.set(plain.slice(base+0x30,base+0x50),0x20);input[0]=0x06;input[1]=0x01;return crc16(input)}
  function updateLaterChecksums(plain){for(const base of [AREA_B0,AREA_B1]){plain[base+0x02]=(plain[base+0x02]+1)&255;writeU16(plain,base,computeType6Checksum(plain,base))}}
  function verifyLaterChecksums(plain){return [AREA_B0,AREA_B1].every(base=>u16(plain,base)===computeType6Checksum(plain,base))}
  function clearBytes(a,o,n){a.fill(0,o,o+n)}
  function xpForLevel(level){level=Math.max(1,Math.min(20,Math.round(Number(level)||1)));return LEVEL_XP[level-1]||0}
  function flagLevelMask(level){level=Math.max(0,Math.min(5,Math.round(Number(level)||0)));return level?((1<<level)-1):0}

  function newestArea(a,base0,base1,seqOff){const s0=u8(a,base0+seqOff),s1=u8(a,base1+seqOff);if(((s0+1)&255)===s1)return {base:base1,sequence:s1,otherSequence:s0};if(((s1+1)&255)===s0)return {base:base0,sequence:s0,otherSequence:s1};if(s0===s1)return {base:base0,sequence:s0,otherSequence:s1};const d01=(s1-s0+256)&255;return d01>0&&d01<128?{base:base1,sequence:s1,otherSequence:s0}:{base:base0,sequence:s0,otherSequence:s1}}
  function identity(enc){
    const variant=u16(enc,0x1C),trading=readU64LE(enc,0x14),storedCrc=u16(enc,0x1E),calcCrc=crc16(enc,0,0x1E),yearCode=(variant>>>12)&15;
    return {uidHex:bytesHex(enc,0,4,' '),serial:u32(enc,0),characterId:u24(enc,0x10),errorByte:u8(enc,0x13),tradingCardIdHex:'0x'+trading.toString(16).toUpperCase().padStart(16,'0'),variantId:variant,variantHex:'0x'+hex(variant,4),decoId:variant&255,superCharger:!!(variant&0x0100),lightCoreTechnology:!!(variant&0x0200),inGameVariant:!!(variant&0x0400),reposed:!!(variant&0x0800),yearCode,yearName:YEAR_NAMES[yearCode]||`Year ${yearCode}`,headerCrcStored:storedCrc,headerCrcCalculated:calcCrc,headerCrcValid:storedCrc===calcCrc};
  }
  function parseUpgrades(flags1,flags2){const bits=((flags2&0xF)<<10)|(flags1&0x3FF),onPath=!!(bits&1),path=onPath?((bits&2)?'bottom':'top'):null,labels=[];for(let i=0;i<4;i++)if(bits&(1<<(2+i)))labels.push(`Upgrade ${i+1}`);for(let i=0;i<3;i++)if(bits&(1<<(6+i)))labels.push(`Path upgrade ${i+1}`);if(bits&(1<<9))labels.push('Soul Gem');if(bits&(1<<10))labels.push('Wow Pow / Sky-Chi');for(let i=0;i<3;i++)if(bits&(1<<(11+i)))labels.push(`Alternate path upgrade ${i+1}`);return {raw:bits,onPath,path,purchased:labels,purchasedCount:labels.length}}
  function parseStandard(p){
    const A=newestArea(p,AREA_A0,AREA_A1,0x09),B=newestArea(p,AREA_B0,AREA_B1,0x02),a=A.base,b=B.base;
    const xp2011=u24(p,a),xp2012=u16(p,b+0x03),xp2013=u32(p,b+0x08),xp=xp2011+xp2012+xp2013,lp=levelProgress(xp);
    const flags1=u24(p,a+0x10),flags2=u16(p,b+0x06),up=parseUpgrades(flags1,flags2);
    const ssaHeroic=u32(p,a+0x56),giantsHeroic=u24(p,b+0x14),heroicIds=[];for(let i=0;i<32;i++)if(ssaHeroic&(2**i))heroicIds.push(i);for(let i=0;i<24;i++)if(giantsHeroic&(1<<i))heroicIds.push(32+i);
    const owner=readU64LE(p,a+0x18),bg=u32(p,b+0x10),p11=u8(p,a+0x13),p13=u8(p,a+0x17);
    return {type:'standard',saveArea:{regionA:A,regionB:B},xp:{total:xp,year2011:xp2011,year2012:xp2012,year2013:xp2013,...lp},gold:u16(p,a+0x03),playtimeSeconds:u32(p,a+0x05),nickname:readWchars(p,[[a+0x20,8],[a+0x40,8]]),flags:{flags1,flags2,regionCountId:u8(p,a+0x16),elementCollection:((flags1>>>10)&3)+((flags2>>>6)&7)+((flags2>>>11)&3),giantsAccoladeRank:(flags2>>>4)&3,swapForceAccoladeRank:(flags2>>>9)&3},upgrades:up,platforms:{raw2011:p11,raw2013:p13,names:formatPlatformBits(p11,p13)},owner:{idHex:owner?'0x'+owner.toString(16).toUpperCase().padStart(16,'0'):'',changes:u8(p,a+0x5F)},cosmetics:{hat2011:u16(p,a+0x14),hat2012:u8(p,b+0x05),hat2013_2014:u8(p,b+0x0C),hat2015:u8(p,b+0x0E)?u8(p,b+0x0E)+256:0,trinket:u8(p,b+0x0D)},lastPlaced:date6(p,a+0x50),lastReset:date6(p,a+0x60),lastGameBuild:buildDate(p,a+0x5C),hero:{points:u16(p,a+0x5A),ssaRaw:ssaHeroic,giantsRaw:giantsHeroic,completedCount:heroicIds.length,completedIds:heroicIds,completedNames:heroicIds.map(i=>HEROIC_NAMES[i]||`Heroic ${i}`)},quests:(()=>{const g=readBigLE(p,b+0x17,9),q=readBigLE(p,b+0x37,9),ex=(shift,mask)=>Number((q>>BigInt(shift))&BigInt(mask));return {giantsRawHex:'0x'+g.toString(16).toUpperCase().padStart(18,'0'),giantsActiveBits:popcntBytes(p,b+0x17,9),swapForceRawHex:'0x'+q.toString(16).toUpperCase().padStart(18,'0'),swapForceActiveBits:popcntBytes(p,b+0x37,9),swapForce:{badguyBasher:ex(0x00,0x3FF),fruitFrontiersman:ex(0x0A,0xF),flawlessChallenger:ex(0x0E,0x1),trueGladiator:ex(0x0F,0xF),totallyMaxedOut:ex(0x13,0x1),elementalist:ex(0x14,0x1FFF),elementalQuest1:ex(0x21,0xFF),elementalQuest2:ex(0x29,0x1FF),individualQuest:ex(0x32,0xFFFF)}}})(),battlegrounds:{raw:bg,portalMasterLevel:(bg>>>20)&0x3F,abilitySlotCount:((bg>>>18)&3)+1},technical:{prEvent:u16(p,a+0x66),wiiData:u32(p,a+0x68),xbox360Data:u32(p,a+0x6C)}};
  }
  function parseVehicle(p){const A=newestArea(p,AREA_A0,AREA_A1,0x09),B=newestArea(p,AREA_B0,AREA_B1,0x02),a=A.base,b=B.base,xp=u24(p,a),lp=levelProgress(xp),vf=u24(p,a+0x10),mf=u16(p,a+0x4E),p11=u8(p,a+0x13),p13=u8(p,a+0x17);let shield=0,weapon=0;for(let i=0;i<5;i++)if(vf&(1<<i))shield=i+1;for(let i=0;i<5;i++)if(vf&(1<<(5+i)))weapon=i+1;return {type:'vehicle',saveArea:{regionA:A,regionB:B},xp:{total:xp,year2011:xp,year2012:0,year2013:0,...lp},playtimeSeconds:u32(p,a+0x05),platforms:{raw2011:p11,raw2013:p13,names:formatPlatformBits(p11,p13)},flags:{vehicleRaw:vf,regionCountId:u8(p,a+0x16)},vehicle:{shieldLevel:shield,weaponLevel:weapon,decoration:u8(p,a+0x18),topper:u8(p,a+0x19),neon:u8(p,a+0x1A),shout:u8(p,a+0x1B),modFlags:mf,performanceMod:mf&15,specialtyMod:(mf>>>4)&15,horn:(mf>>>8)&15,gearbits:u16(p,b+0x08)},owner:{changes:u8(p,a+0x5F)},lastPlaced:date6(p,a+0x50),lastReset:date6(p,a+0x60),lastGameBuild:buildDate(p,a+0x5C),technical:{prEvent:u16(p,a+0x66),wiiData:u32(p,a+0x68),xbox360Data:u32(p,a+0x6C)}}}
  function trapRecord(p,a,index){
                                                                                 
                                                                                
                                                                              
                                      
    const r=a+0x10+(index*0x40);
    const villainId=u8(p,r),evolved=!!u8(p,r+1),hat=u8(p,r+2),trinket=u8(p,r+3);
    const nickname=readWchars(p,[[r+0x04,6],[r+0x10,8],[r+0x30,2]]);
    const nonZero=villainId||u8(p,r+1)||u8(p,r+2)||u8(p,r+3)||nickname;
    return {recordIndex:index,villainId,evolved,hat,trinket,nickname,present:!!nonZero,offset:r};
  }
  function parseTrap(p){
    const A=newestArea(p,AREA_A0,AREA_A1,0x09),a=A.base;
    const records=Array.from({length:6},(_,i)=>trapRecord(p,a,i));
    const storedRecords=records.filter(r=>r.present);
    const active=records[0];
    return {type:'trap',saveArea:{regionA:A},trap:{
      preTrappedVariant:!!u8(p,a),uniqueVillains:u8(p,a+1),variantVillainId:u8(p,a+7),
      currentVillainId:active.villainId,evolved:active.evolved,hat:active.hat,trinket:active.trinket,nickname:active.nickname,
      records,storedRecords
    }};
  }
  function parseCreationCrystal(p){const A=newestArea(p,AREA_A0,AREA_A1,0x09),a=A.base,p11=u8(p,a+0x13),p13=u8(p,a+0x17);return {type:'creation_crystal',saveArea:{regionA:A},gold:u16(p,a+0x03),playtimeSeconds:u32(p,a+0x05),nickname:readAsciiish(p,[[a+0x20,16],[a+0x40,16]]),platforms:{raw2011:p11,raw2013:p13,names:formatPlatformBits(p11,p13)},elementId:u8(p,a+0x19),owner:{changes:u8(p,a+0x5F)},lastPlaced:date6(p,a+0x50),lastReset:date6(p,a+0x60)}}
  function chooseType(kind){kind=String(kind||'').toLowerCase();if(kind==='trap')return 'trap';if(kind==='vehicle')return 'vehicle';if(kind==='creation_crystal'||kind==='creation crystal')return 'creation_crystal';if(kind==='item'||kind==='gadget'||kind.includes('adventure_pack')||kind.includes('mystery_chest')||kind.includes('trophy'))return 'item';return 'standard'}
  async function toBytes(input){if(input instanceof Uint8Array)return input;if(input instanceof ArrayBuffer)return new Uint8Array(input);if(ArrayBuffer.isView(input))return new Uint8Array(input.buffer,input.byteOffset,input.byteLength);if(input&&typeof input.arrayBuffer==='function')return new Uint8Array(await input.arrayBuffer());throw new TypeError('Unsupported dump input')}
  async function parse(input,opts={}){const enc=await toBytes(input);if(enc.length!==SIZE)throw new Error(`Invalid Skylanders dump size: ${enc.length} B (expected: 1024 B)`);const id=identity(enc),plain=decryptDump(enc),type=chooseType(opts.kind);let data={type:'item'};if(type==='standard')data=parseStandard(plain);else if(type==='vehicle')data=parseVehicle(plain);else if(type==='trap')data=parseTrap(plain);else if(type==='creation_crystal')data=parseCreationCrystal(plain);return {ok:true,format:'skylanders-mifare-1k',identity:id,...data}}
  async function edit(input,changes={},opts={}){
    const enc=await toBytes(input);if(enc.length!==SIZE)throw new Error(`Invalid Skylanders dump size: ${enc.length} B (expected: 1024 B)`);
    const before=await parse(enc,opts),plain=decryptDump(enc),type=before.type,A=newestArea(plain,AREA_A0,AREA_A1,0x09),a=A.base;
    const applied=[];
    const has=k=>Object.prototype.hasOwnProperty.call(changes,k);
    if(type==='standard'){
      if(has('xpTotal')){const later=(before.xp?.year2012||0)+(before.xp?.year2013||0),target=Math.max(0,Math.min(0xFFFFFF+later,Math.round(Number(changes.xpTotal)||0)));if(target<later)throw new Error(`XP cannot be reduced below ${later.toLocaleString('en-US')} in this safe editing mode because later-game save regions are not written.`);writeU24(plain,a,target-later);applied.push('xpTotal')}
      if(has('level')){const later=(before.xp?.year2012||0)+(before.xp?.year2013||0),target=xpForLevel(changes.level);if(target<later)throw new Error(`The XP for the selected level (${target})) is lower than XP already stored in later games (${later}).`);writeU24(plain,a,target-later);applied.push('level')}
      if(has('gold')){writeU16(plain,a+0x03,Math.min(65000,Math.max(0,Math.round(Number(changes.gold)||0))));applied.push('gold')}
      if(has('nickname')){writeWchars(plain,[[a+0x20,8],[a+0x40,8]],changes.nickname);applied.push('nickname')}
      if(has('heroPoints')){writeU16(plain,a+0x5A,Math.min(100,Math.max(0,Math.round(Number(changes.heroPoints)||0))));applied.push('heroPoints')}
      if(has('upgradePath')||has('upgradeBits')){
        let f=u24(plain,a+0x10);
        if(has('upgradePath')){f&=~3;const path=String(changes.upgradePath||'none');if(path==='top')f|=1;else if(path==='bottom')f|=3;applied.push('upgradePath')}
        if(has('upgradeBits')){const bits=Array.isArray(changes.upgradeBits)?changes.upgradeBits:[];for(let bit=2;bit<=9;bit++){f&=~(1<<bit);if(bits.includes(bit))f|=(1<<bit)}applied.push('upgradeBits')}
        writeU24(plain,a+0x10,f);
      }
    }else if(type==='vehicle'){
      if(has('xpTotal')){writeU24(plain,a,Math.max(0,Math.min(0xFFFFFF,Math.round(Number(changes.xpTotal)||0))));applied.push('xpTotal')}
      if(has('level')){writeU24(plain,a,xpForLevel(changes.level));applied.push('level')}
      if(has('shieldLevel')||has('weaponLevel')){let f=u24(plain,a+0x10);if(has('shieldLevel')){f=(f&~0x1F)|flagLevelMask(changes.shieldLevel);applied.push('shieldLevel')}if(has('weaponLevel')){f=(f&~0x3E0)|(flagLevelMask(changes.weaponLevel)<<5);applied.push('weaponLevel')}writeU24(plain,a+0x10,f)}
      if(has('performanceMod')||has('specialtyMod')||has('horn')){let f=u16(plain,a+0x4E);if(has('performanceMod')){f=(f&~0xF)|(Math.max(0,Math.min(15,Number(changes.performanceMod)||0))&15);applied.push('performanceMod')}if(has('specialtyMod')){f=(f&~0xF0)|((Math.max(0,Math.min(15,Number(changes.specialtyMod)||0))&15)<<4);applied.push('specialtyMod')}if(has('horn')){f=(f&~0xF00)|((Math.max(0,Math.min(15,Number(changes.horn)||0))&15)<<8);applied.push('horn')}writeU16(plain,a+0x4E,f)}
    }else if(type==='trap'){
      const writeTrapRecord=(index,c)=>{
        index=Math.max(0,Math.min(5,Math.round(Number(index)||0)));const r=a+0x10+(index*0x40);
        if(Object.prototype.hasOwnProperty.call(c,'villainId'))plain[r]=Math.max(0,Math.min(255,Math.round(Number(c.villainId)||0)));
        if(Object.prototype.hasOwnProperty.call(c,'evolved'))plain[r+1]=c.evolved?1:0;
        if(Object.prototype.hasOwnProperty.call(c,'hat'))plain[r+2]=Math.max(0,Math.min(255,Math.round(Number(c.hat)||0)));
        if(Object.prototype.hasOwnProperty.call(c,'trinket'))plain[r+3]=Math.max(0,Math.min(255,Math.round(Number(c.trinket)||0)));
        if(Object.prototype.hasOwnProperty.call(c,'nickname'))writeWchars(plain,[[r+0x04,6],[r+0x10,8],[r+0x30,2]],c.nickname);
      };
      const first={};if(has('currentVillainId'))first.villainId=changes.currentVillainId;if(has('evolved'))first.evolved=changes.evolved;if(has('nickname'))first.nickname=changes.nickname;if(has('hat'))first.hat=changes.hat;if(has('trinket'))first.trinket=changes.trinket;
      if(Object.keys(first).length){writeTrapRecord(0,first);applied.push(...Object.keys(first).map(k=>k==='villainId'?'currentVillainId':k))}
      if(has('villainRecords')&&Array.isArray(changes.villainRecords)){
        for(const c of changes.villainRecords){if(!c||c.recordIndex===undefined)continue;writeTrapRecord(c.recordIndex,c)}
        applied.push('villainRecords');
      }
    }else if(type==='creation_crystal'){
      if(has('gold')){writeU16(plain,a+0x03,Math.min(65000,Math.max(0,Math.round(Number(changes.gold)||0))));applied.push('gold')}
      if(has('nickname')){writeAsciiish(plain,[[a+0x20,16],[a+0x40,16]],changes.nickname);applied.push('nickname')}
    }else throw new Error('This Skylanders item has no supported editable save data.');
    if(!applied.length)throw new Error('No changes were made.');
    updatePrimaryChecksums(plain);if(!verifyPrimaryChecksums(plain))throw new Error('Internal checksum validation failed before saving.');
    const out=encryptDump(plain,enc),after=await parse(out,opts);
    if(after.identity.characterId!==before.identity.characterId||after.identity.variantId!==before.identity.variantId||after.identity.uidHex!==before.identity.uidHex)throw new Error('Identity validation failed; the modified dump will not be saved.');
    return {buffer:out.buffer,bytes:out,parsed:after,applied};
  }
  async function reset(input,opts={}){
    const enc=await toBytes(input);if(enc.length!==SIZE)throw new Error(`Invalid Skylanders dump size: ${enc.length} B (expected: 1024 B)`);
    const before=await parse(enc,opts),plain=decryptDump(enc),type=before.type;
    if(type==='item')throw new Error('This item has no resettable save data.');
                                                                                                       
    for(const a of [AREA_A0,AREA_A1]){
      if(type==='standard'){
        clearBytes(plain,a+0x00,0x09);                      
        clearBytes(plain,a+0x10,0x03);                      
        plain[a+0x13]=0;clearBytes(plain,a+0x14,0x02);plain[a+0x16]=0;plain[a+0x17]=0;
        clearBytes(plain,a+0x18,0x08);            
        clearBytes(plain,a+0x20,0x10);clearBytes(plain,a+0x40,0x10);            
        clearBytes(plain,a+0x50,0x06);clearBytes(plain,a+0x56,0x04);clearBytes(plain,a+0x5A,0x02);
        clearBytes(plain,a+0x5C,0x04);clearBytes(plain,a+0x60,0x06);                                 
      }else if(type==='vehicle'){
        clearBytes(plain,a+0x00,0x09);
        clearBytes(plain,a+0x10,0x0C);                                                          
        clearBytes(plain,a+0x4E,0x02);             
        clearBytes(plain,a+0x50,0x06);clearBytes(plain,a+0x5C,0x04);clearBytes(plain,a+0x60,0x06);
      }else if(type==='trap'){
                                                                                                          
        for(let i=0;i<6;i++){const r=a+0x10+i*0x40;clearBytes(plain,r,0x20);clearBytes(plain,r+0x30,0x10)}
      }else if(type==='creation_crystal'){
        clearBytes(plain,a+0x03,0x06);                                                       
        clearBytes(plain,a+0x20,0x10);clearBytes(plain,a+0x40,0x10);
        clearBytes(plain,a+0x50,0x06);clearBytes(plain,a+0x5C,0x04);clearBytes(plain,a+0x60,0x06);
      }
    }
    let touchedLater=false;
    if(type==='standard'){
      for(const b of [AREA_B0,AREA_B1]){
        clearBytes(plain,b+0x03,0x0C);                                     
        clearBytes(plain,b+0x10,0x0E);                                             
        clearBytes(plain,b+0x37,0x09);                         
      }
      touchedLater=true;
    }else if(type==='vehicle'){for(const b of [AREA_B0,AREA_B1])clearBytes(plain,b+0x08,0x02);touchedLater=true}
    updatePrimaryChecksums(plain);
    if(touchedLater)updateLaterChecksums(plain);
    if(!verifyPrimaryChecksums(plain))throw new Error('Internal checksum validation failed during reset.');
    if(touchedLater&&!verifyLaterChecksums(plain))throw new Error('Later save-region checksum validation failed.');
    const out=encryptDump(plain,enc),after=await parse(out,opts);
    if(after.identity.characterId!==before.identity.characterId||after.identity.variantId!==before.identity.variantId||after.identity.uidHex!==before.identity.uidHex)throw new Error('Identity validation failed; the reset dump will not be saved.');
    return {buffer:out.buffer,bytes:out,parsed:after};
  }
  function compact(parsed){if(!parsed||!parsed.ok)return null;const out={parserVersion:2,type:parsed.type,parsedAt:Date.now()};if(parsed.xp){out.level=parsed.xp.level;out.xp=parsed.xp.total;out.xpToNext=parsed.xp.xpToNext}if(Number.isFinite(parsed.gold))out.gold=parsed.gold;if(parsed.nickname)out.nickname=parsed.nickname;if(Number.isFinite(parsed.playtimeSeconds))out.playtimeSeconds=parsed.playtimeSeconds;return out}

  const api={SIZE,LEVEL_XP,parse,edit,reset,compact,decryptDump,encryptDump,levelFromXp,levelProgress,xpForLevel,crc16,verifyPrimaryChecksums,verifyLaterChecksums};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.VPPSkylandersDump=api;
})(typeof window!=='undefined'?window:globalThis);
