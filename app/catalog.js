                                                        
(() => {
  'use strict';
  let cache=null,source='';
  const absPath=p=>String(p||'').replace(/\\/g,'/').replace(/^\.\//,'').replace(/^\/+/, '');
  function normalize(e,i){
    const x={...e};
    x.tag=String(x.tag||x.catalogId||`${x.franchise||'item'}:${x.path||x.name||i}`);
    x.catalogId=String(x.catalogId||x.tag);
    x.image=absPath(x.image||((x.path)?`library/${absPath(x.path)}/image.png`:''));
    if(/^idb:/i.test(x.image))x.image='';
    if(x.image&&!/^https?:|^data:|^blob:|^\//i.test(x.image))x.image=new URL(x.image,document.baseURI).pathname;
    if(Array.isArray(x.forms))x.forms=x.forms.map(f=>{
      const y={...f};let im=absPath(y.image||'');
      if(im&&!/^https?:|^data:|^blob:|^\//i.test(im))im=new URL(im,document.baseURI).pathname;
      y.image=im;return y;
    });
    x.storage='catalog';x.hasUserDump=false;
    return x;
  }
  async function fetchJson(url){const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error(`${r.status} ${url}`);return r.json()}
  async function tryList(url){
    try{const j=await fetchJson(url),a=Array.isArray(j)?j:(Array.isArray(j.entries)?j.entries:[]);return a.length?a:[]}catch(_){return []}
  }
  async function loadStatic(){source='catalog/catalog.json';return (await tryList(source)).map(normalize)}
  async function load(force=false){
    if(cache&&!force)return cache.map(x=>({...x}));
    let list=await loadStatic();
    const saved=await VPPLibraryDB.getAllEntries().catch(()=>[]);
    const savedMap=new Map(saved.map(e=>[String(e.tag),e]));
    const dumpKeys=new Set((await VPPLibraryDB.getKeys('dumps').catch(()=>[])).map(String));
    const imageKeys=new Set((await VPPLibraryDB.getKeys('images').catch(()=>[])).map(String));
    list=list.map((e,i)=>{
      const old=savedMap.get(String(e.tag))||{},x={...e};
                                                                                         
      for(const k of ['dumpStats','skyDumpStats','dbUpdatedAt','lastUsedAt','legoCurrentId'])if(old[k]!==undefined)x[k]=old[k];
      x.hasUserDump=dumpKeys.has(String(x.tag));
      x.hasImageOverride=imageKeys.has(String(x.tag));
      x.identityKey=window.VPPToyDump?.entryIdentityKey(x)||x.identityKey||'';
      return x;
    });
    cache=list;return list.map(x=>({...x}));
  }
  function invalidate(){cache=null}
  function getSource(){return source}
  function identityKeys(e){
    if(e?.franchise==='lego'&&Array.isArray(e.forms)&&e.forms.length){
      const type=String(e.legoType||e.identity?.type||((e.kind==='character')?'character':'vehicle'));
      const keys=e.forms.map(f=>Number(f?.id)).filter(Number.isFinite).map(id=>`lego:${type}:${id}`);
      const base=e.identityKey||window.VPPToyDump?.entryIdentityKey(e);if(base&&!keys.includes(base))keys.unshift(base);
      return keys;
    }
    const k=e?.identityKey||window.VPPToyDump?.entryIdentityKey(e);return [...new Set([k,...(e?.identityAliases||[])].filter(Boolean))];
  }
  function identityMap(list){
    const m=new Map();
    for(const e of list||[])for(const k of identityKeys(e))if(k&&!m.has(k))m.set(k,e);
    return m;
  }
  window.VPPCatalog={load,invalidate,getSource,identityMap,identityKeys,normalizePath:absPath};
})();
