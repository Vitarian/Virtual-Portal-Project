                                                                                
(() => {
  let hideNames=false;
  try{hideNames=localStorage.getItem('vppHideSelectNames')==='1';}catch{}
  function applyNameSetting(){
    document.documentElement.classList.toggle('hide-select-names',hideNames);
    document.getElementById('hideSelectNamesSwitch')?.setAttribute('aria-pressed',String(hideNames));
  }
  window.toggleSelectNames=()=>{
    hideNames=!hideNames;
    try{localStorage.setItem('vppHideSelectNames',hideNames?'1':'0');}catch{}
    applyNameSetting();
  };
  applyNameSetting();
  document.addEventListener('DOMContentLoaded',applyNameSetting,{once:true});
  const style=document.createElement('style');
  style.textContent=`select.vpp-select-native{display:none!important}
    .vpp-select-button{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-width:0;max-width:100%;min-height:44px;padding:9px 12px;border:1px solid var(--line,#31445f);border-radius:11px;background:var(--panel,#101b29);color:var(--text,#f5f7fb);font:inherit;text-align:left;cursor:pointer}
    .vpp-select-button>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}
    .vpp-select-button::after{content:none}
    .vpp-select-button:disabled{opacity:.45;cursor:default}.vpp-select-button:focus-visible{outline:2px solid var(--accent,#66a8ff);outline-offset:2px}
    .bluetooth-connection-controls>.vpp-select-button{height:44px;width:100%}.picker-tools>.vpp-select-button{width:100%}
    .vpp-select-menu{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(620px,calc(100vw - 24px));max-width:calc(100vw - 24px);max-height:85dvh;padding:18px;border:1px solid var(--line,#31445f);border-radius:20px;background:var(--panel,#101b29);color:var(--text,#f5f7fb);box-shadow:0 18px 60px #0009;overflow:auto;overscroll-behavior:contain}
    .vpp-select-menu::backdrop{background:#040810bb;backdrop-filter:blur(5px)}
    .vpp-select-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}.vpp-select-heading h2{font-size:20px;margin:0}.vpp-select-heading button{width:40px;height:40px;flex:none;border:1px solid var(--line,#31445f);border-radius:10px;background:transparent;color:inherit;font-size:24px;cursor:pointer}
    .vpp-select-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:10px}
    .vpp-select-grid>button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;width:100%;min-height:100px;border:1px solid var(--line,#31445f);border-radius:14px;background:color-mix(in srgb,var(--panel,#101b29) 85%,#000);color:inherit;text-align:center;padding:16px 12px;font:inherit;font-size:13px;cursor:pointer;overflow-wrap:anywhere}
    .vpp-select-grid>button[aria-selected=true]{border-color:var(--accent,#66a8ff);background:color-mix(in srgb,var(--accent,#66a8ff) 18%,var(--panel,#101b29))}
    .vpp-select-grid>button[aria-selected=true]::after{content:'✓';position:absolute;top:6px;right:9px;color:var(--accent,#66a8ff)}
    .vpp-select-grid>button:focus-visible,.vpp-select-grid>button:hover{outline:2px solid var(--accent,#66a8ff);outline-offset:1px}
    .vpp-select-grid>button:disabled{opacity:.4;cursor:default}.vpp-select-grid>button[hidden]{display:none}
    .vpp-select-group{grid-column:1/-1;padding:10px 0 4px;font-size:11px;opacity:.65;font-weight:700}
    .vpp-choice-icon{width:30px;height:30px;object-fit:contain;color:var(--accent,#66a8ff)}.vpp-choice-size{font-weight:800;line-height:30px;height:30px}.vpp-choice-swatch{width:30px;height:30px;border-radius:50%;border:2px solid #ffffff70;box-shadow:0 0 0 4px #ffffff09}
    .vpp-select-search{box-sizing:border-box;width:100%;min-height:44px;padding:10px 12px;margin-bottom:14px;border:1px solid var(--line,#31445f);border-radius:10px;background:var(--bg,#080b12);color:inherit;font:inherit}
    @media(max-width:700px){.picker-tools>.vpp-select-button{grid-column:1}}
    .vpp-select-grid{grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr));align-items:start}
    .vpp-select-grid>button{min-height:44px;padding:10px;border-radius:12px;gap:8px}
    .vpp-select-grid>button.choice-compact{min-height:44px;align-self:stretch;border-radius:11px}
    .vpp-choice-caption,.lego-ability-name{box-sizing:border-box;width:100%;height:46px;flex:none;padding:5px 6px;display:flex;align-items:center;justify-content:center;text-align:center;border-radius:8px;background:color-mix(in srgb,var(--text,#f5f7fb) 6%,transparent);border:1px solid color-mix(in srgb,var(--text,#f5f7fb) 10%,transparent);font-size:12px;font-weight:700;line-height:1.3;overflow:hidden}
    .vpp-choice-caption>span,.lego-ability-name>span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
    html.hide-select-names .vpp-select-grid>button.has-art>.vpp-choice-caption,
    html.hide-select-names .vpp-select-grid>button.choice-theme>.vpp-choice-caption,
    html.hide-select-names .lego-ability-choice:not(.no-ability-art)>.lego-ability-name{position:absolute;width:1px;height:1px;padding:0;margin:-1px;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    html.hide-select-names .lego-ability-choice{grid-template-rows:auto auto}
    .vpp-choice-art{position:relative;border-radius:12px;display:grid;place-items:center;width:100%;height:auto;aspect-ratio:256/156;overflow:hidden;flex:none}
    .vpp-choice-art img{position:absolute;inset:0;border-radius:12px;width:100%;height:100%;max-height:none;object-fit:contain}
    .vpp-select-grid>button.choice-square .vpp-choice-art{aspect-ratio:1;border-radius:12px}
    .vpp-theme-preview{width:100%;height:auto;aspect-ratio:256/156;flex:none;display:flex;gap:7px;padding:8px;border-radius:12px;background:var(--preview-bg);border:1px solid var(--preview-line);box-sizing:border-box}
    .preview-nav{width:20%;background:var(--preview-panel);border-top:8px solid var(--preview-accent);border-radius:3px}
    .preview-content{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:5px}
    .preview-content b{grid-column:1/-1;height:5px;background:var(--preview-text);width:70%;border-radius:3px}
    .preview-content em{background:var(--preview-panel);border:1px solid var(--preview-line);border-bottom:4px solid var(--preview-accent);border-radius:4px}
    .lego-ability-panel{border-radius:20px!important;border-color:var(--line)!important;background:var(--panel)!important}
    .lego-ability-choice{border-radius:12px!important;border:1px solid var(--line)!important;background:color-mix(in srgb,var(--panel) 85%,#000)!important;padding:10px!important}
    .lego-ability-choice.active{border-color:var(--accent)!important;background:color-mix(in srgb,var(--accent) 18%,var(--panel))!important}
    .lego-ability-choice:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
    .lego-ability-grid{grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr));gap:10px}
    .lego-ability-choice{grid-template-rows:auto auto auto}
    .lego-ability-choice.no-ability-art{grid-template-rows:auto auto;align-self:start}
    .lego-ability-art{height:auto;aspect-ratio:256/156;border-radius:12px}
    .lego-ability-art img{position:absolute;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;border-radius:12px}
    .lego-ability-panel>.panel-head{padding:18px}.lego-ability-panel>.panel-body{padding:18px}
    .lego-ability-panel>.panel-head h3{font-size:20px}
    .lego-ability-panel>.panel-head>.btn{width:40px;height:40px;min-width:40px;padding:8px;justify-content:center}
    .vpp-select-button[hidden]{display:none!important}
    @media(max-width:700px){.picker-head.compact-filters:not(.filters-expanded) #gameClassFilter+.vpp-select-button{display:none}}
  `;
  document.head.append(style);
  const entries=new Map();let active=null,serial=0,queued=false;
  function close(restore=true){
    if(!active)return;const {menu,button,cleanup}=active;active=null;cleanup();menu.close();menu.remove();button.setAttribute('aria-expanded','false');
    if(restore&&button.isConnected&&!button.disabled)button.focus();
  }
  window.vppDismissSelect=()=>{if(!active)return false;close();return true;};
  function label(select){return select.getAttribute('aria-label')||Array.from(select.labels||[]).map(l=>l.textContent.trim()).join(' ')||({gameClassFilter:'Filter items',cropTargetSelect:'Image target',legoRebuildSelect:'Current form'})[select.id]||'Choose an option';}
  function sync(select,button){
    const text=Array.from(select.selectedOptions).map(o=>window.vppSelectLabel?.(select,o)||o.label).join(', ')||'Choose…';
    if(button.firstChild.textContent!==text)button.firstChild.textContent=text;
    const name=label(select)+': '+text;if(button.getAttribute('aria-label')!==name)button.setAttribute('aria-label',name);
    if(button.disabled!==select.disabled)button.disabled=select.disabled;
    const hidden=select.hidden||select.classList.contains('hidden');if(button.hidden!==hidden)button.hidden=hidden;
    if(active?.select===select&&select.disabled)close();
  }
  function open(select,button){
    if(select.disabled)return;close(false);
    const menu=document.createElement('dialog');menu.className='vpp-select-menu';menu.dataset.source=select.id;menu.id='vpp-select-menu-'+(++serial);
    menu.setAttribute('aria-label',label(select));
    const heading=document.createElement('div');heading.className='vpp-select-heading';
    const title=document.createElement('h2');title.textContent=label(select);
    const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='×';dismiss.setAttribute('aria-label','Close');dismiss.onclick=()=>close();heading.append(title,dismiss);menu.append(heading);
    const list=document.createElement('div');list.className='vpp-select-grid';list.setAttribute('role','listbox');list.setAttribute('aria-label',label(select));
    if(select.multiple)list.setAttribute('aria-multiselectable','true');
    let group=null;const choices=[];
    for(const option of select.options){
      if(option.hidden||option.parentElement.hidden)continue;
      const parent=option.parentElement;
      if(parent.tagName==='OPTGROUP'&&group!==parent){group=parent;const title=document.createElement('div');title.className='vpp-select-group';title.textContent=parent.label;list.append(title);}
      const item=document.createElement('button');item.dataset.value=option.value;item.type='button';item.setAttribute('role','option');item.title=option.label;item.setAttribute('aria-label',option.label);const caption=document.createElement('span');caption.className='vpp-choice-caption';const captionText=document.createElement('span');captionText.textContent=option.label;caption.append(captionText);
      const visual=window.vppSelectVisual?.(select,option);
      if(select.id==='appThemeSelect'){
        const preview=document.createElement('span');preview.className='vpp-theme-preview';preview.setAttribute('aria-hidden','true');
        const selector='html[data-theme="'+option.value+'"]';let palette;
        for(const sheet of document.styleSheets){try{for(const rule of sheet.cssRules){if(rule.selectorText===selector){palette=rule.style;break;}}}catch{}if(palette)break;}
        for(const key of ['bg','panel','text','accent','line'])preview.style.setProperty('--preview-'+key,palette?.getPropertyValue('--'+key).trim()||getComputedStyle(document.documentElement).getPropertyValue('--'+key));
        preview.innerHTML='<i class="preview-nav"></i><i class="preview-content"><b></b><em></em><em></em></i>';item.classList.add('choice-theme');item.append(preview);
      }else if(visual?.html){
        const art=document.createElement('span');art.className='vpp-choice-art';art.innerHTML=visual.html;item.classList.add('has-art');if(visual.game)item.classList.add('choice-game');if(visual.square)item.classList.add('choice-square');item.append(art);
      }else item.classList.add('choice-compact');
      item.append(caption);
      item.setAttribute('aria-selected',String(option.selected));item.disabled=option.disabled||(parent.tagName==='OPTGROUP'&&parent.disabled);
      item.onclick=()=>{
        if(select.multiple){option.selected=!option.selected;item.setAttribute('aria-selected',String(option.selected));}
        else{select.selectedIndex=option.index;close();}
        sync(select,button);select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));
      };
      list.append(item);if(!item.disabled)choices.push(item);
      window.applySelectArtwork?.(select,option,item);
    }
    menu.append(list);document.body.append(menu);
    active={select,button,menu,cleanup(){}};
    button.setAttribute('aria-controls',menu.id);button.setAttribute('aria-expanded','true');
    menu.addEventListener('cancel',e=>{e.preventDefault();close();});
    menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
    let query='',lastKey=0;
    menu.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.stopPropagation();return;}
      const visible=choices.filter(c=>!c.hidden),i=visible.indexOf(document.activeElement);let next;
      if(e.key==='ArrowDown')next=(i+1)%visible.length;
      else if(e.key==='ArrowUp')next=(i-1+visible.length)%visible.length;
      else if(e.key==='Home')next=0;else if(e.key==='End')next=visible.length-1;
      else if(e.key==='Tab')return;
      else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&e.key!==' '){query=Date.now()-lastKey<700?query+e.key:e.key;lastKey=Date.now();next=visible.findIndex(c=>c.textContent.toLowerCase().startsWith(query.toLowerCase()));}
      if(next!==undefined&&visible[next]){e.preventDefault();visible[next].focus();}
    });
    menu.showModal();
    (choices.find(c=>c.getAttribute('aria-selected')==='true')||choices[0])?.focus();
  }
  function enhance(select){
    const button=document.createElement('button');button.type='button';button.className=select.className+' vpp-select-button';
    button.style.cssText=select.style.cssText;button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');button.append(document.createElement('span'));
    select.after(button);select.classList.add('vpp-select-native');entries.set(select,button);
    button.onclick=()=>open(select,button);button.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(select,button);}};
    select.addEventListener('change',()=>sync(select,button));
                                                                            
    for(const property of ['value','selectedIndex']){
      const descriptor=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,property);
      Object.defineProperty(select,property,{configurable:true,get(){return descriptor.get.call(this)},set(value){descriptor.set.call(this,value);sync(this,button);}});
    }
    sync(select,button);
  }
  function refresh(){
    queued=false;
    for(const [select,button] of entries){if(!select.isConnected){if(active?.select===select)close(false);button.remove();entries.delete(select);}else sync(select,button);}
    document.querySelectorAll('select').forEach(select=>{if(!entries.has(select))enhance(select);});
  }
  new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(refresh);}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled','hidden','selected','label','aria-label','class']});
  document.addEventListener('reset',()=>setTimeout(refresh,0));
  document.addEventListener('vpp-select-labels-ready',refresh);
  document.addEventListener('click',e=>{const target=e.target.closest('label[for]');const select=target&&document.getElementById(target.htmlFor);if(entries.has(select)){e.preventDefault();entries.get(select).focus();}});
  refresh();
})();
