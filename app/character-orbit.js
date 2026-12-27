(function installOrbitStyles(){
 const style=document.createElement('style');
 style.id='vpp-orbit-cover-style';
 style.textContent=`
 .portal-character-orbit.vpp-orbit-cover {isolation:isolate;position:relative!important;aspect-ratio:1!important;min-width:0!important;min-height:0!important;max-width:100%!important;max-height:100%!important;flex:none!important;margin:0!important;align-self:center;justify-self:center;box-sizing:border-box}
 .sky-portal-ui .portal-character-orbit.vpp-orbit-cover {width:var(--sky-circle)!important;height:auto!important;grid-row:2;}
 .disney-portal-ui .portal-character-orbit.vpp-orbit-cover {width:var(--disney-main-size)!important;height:auto!important;}
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-center {position:absolute!important;inset:22%!important;width:auto!important;height:auto!important;transform:none!important;display:grid;place-items:center;}
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-center > .sky-character-card,
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-center > .disney-slot-shell {width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;margin:0!important;}
 .portal-character-orbit.vpp-orbit-cover > svg {position:absolute!important;inset:0!important;width:100%!important;height:100%!important;pointer-events:none;}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-history {position:absolute;left:var(--history-x);top:var(--history-y);transform:translate(-50%,-50%);width:10%;height:10%;display:grid;place-items:center;pointer-events:none;z-index:3;}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-history[hidden] {display:none!important;}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-history img {width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(1);opacity:.68;user-select:none;}
 #portal.portal-entering .portal-character-orbit.vpp-orbit-cover {animation:portalSlotPop .58s cubic-bezier(.18,.89,.32,1.25) both!important;animation-delay:calc(90ms + var(--orbit-enter-i,0)*65ms)!important;}
 #portal.portal-entering .sky-p2 .portal-character-orbit.vpp-orbit-cover {--orbit-enter-i:1;}
 #portal.portal-entering .disney-p2 .portal-character-orbit.vpp-orbit-cover {--orbit-enter-i:2;}
 #portal.portal-entering .portal-character-orbit.vpp-orbit-cover .portal-orbit-center .slot-wrap,
 #portal.portal-entering .portal-character-orbit.vpp-orbit-cover .portal-orbit-center .swap-orb-shell,
 #portal.portal-entering .portal-character-orbit.vpp-orbit-cover .portal-orbit-center .disney-slot-shell {animation:none!important;}
 @media (orientation:portrait) and (max-width:700px) { .disney-player-stack > .portal-character-orbit.vpp-orbit-cover {grid-column:1;grid-row:2;width:var(--disney-main-size)!important;} }
 @media(prefers-reduced-motion:reduce) { #portal.portal-entering .portal-character-orbit.vpp-orbit-cover {animation:none!important;} }
 html.minimal-animations #portal.portal-entering .portal-character-orbit.vpp-orbit-cover,body.minimal-animations #portal.portal-entering .portal-character-orbit.vpp-orbit-cover {animation:none!important;}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-outline {position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:4!important;pointer-events:none!important;overflow:visible}
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-center {z-index:5!important}
 .portal-character-orbit.vpp-orbit-cover .orbit-empty-hint {z-index:6!important;pointer-events:none}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-placeholder {position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-placeholder .vpp-orbit-art {opacity:.55}
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-recent {
   position:absolute; inset:0; width:100%; height:100%; padding:0;
   border:0; border-radius:0; background:transparent; overflow:hidden; z-index:2!important;
 }
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-art {
   position:absolute; display:grid; place-items:center; overflow:hidden;
   pointer-events:none; background-color:var(--panel,#101b29); background-size:cover; background-position:center; background-repeat:no-repeat;
 }
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-art img {
   position:absolute; inset:0; display:block; width:100%; height:100%;
   max-width:none; max-height:none; object-fit:cover; object-position:center;
   margin:0; padding:0; border-radius:0; pointer-events:none;
 }
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-art .orbit-initials[hidden] {display:none!important}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-caption {
   position:absolute; transform:translate(-50%,35%); max-width:18%;
   width:max-content; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
   color:white; background:#080d16c9; border-radius:4px; padding:2px 4px;
   font-size:clamp(7px,.8vw,11px); line-height:1.15; font-weight:700;
   text-shadow:0 1px 3px #000; pointer-events:none;
 }
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-recent[data-orbit-locked] {cursor:not-allowed!important;opacity:1!important;pointer-events:auto!important}
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-recent[data-orbit-locked] .vpp-orbit-art {filter:grayscale(1) brightness(.42)!important}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-lock {position:absolute;left:var(--history-x);top:var(--history-y);transform:translate(-50%,-50%);width:10%;height:10%;z-index:4;display:grid;place-items:center;pointer-events:none;color:white;filter:drop-shadow(0 1px 3px #000)}
 .portal-character-orbit.vpp-orbit-cover .vpp-orbit-lock svg {width:75%;height:75%;}
 .portal-character-orbit.vpp-orbit-cover .portal-orbit-recent:hover .vpp-orbit-art {filter:brightness(1.15)}
 `;
 document.head.appendChild(style);
})();

function orbitCount(){const n=Number(localStorage.getItem('vppOrbitCount:v1')??6);if(!Number.isFinite(n))return 6;const v=Math.round(n);return v<=4?0:Math.min(10,v);}
function setOrbitCount(value){localStorage.setItem('vppOrbitCount:v1',String(Math.max(4,Math.min(10,Math.round(Number(value)||6)))));syncOrbitSetting();if(appView==='portal')render();}
function syncOrbitSetting(){const input=document.getElementById('orbitCount'),output=document.getElementById('orbitCountValue');if(input){input.min=4;input.max=10;input.step=1;input.value=orbitCount()||4;const hint=input.closest('.orbit-setting')?.querySelector('small');if(hint)hint.textContent='Show recent characters around the active figure. Choose 5–10 characters, or 4 to turn off.';}if(output)output.textContent=orbitCount()?String(orbitCount()):'Off';}
function orbitSlotEligible(i){return ['skylanders','disney'].includes(currentFamily)&&targetKinds(i).some(k=>['character','swap_top','swap_bottom','creation_crystal'].includes(k));}
function orbitCandidates(i){const active=String(slotEntry(i)?.tag||'');return recentEntries(40,i).filter(e=>e.franchise===currentFamily&&String(e.tag)!==active&&compatible(e)&&targetKinds(i).includes(e.kind)&&entryHasUsableDump(e)&&!hiddenEntries.has(String(e.tag))).slice(0,orbitCount());}
function orbitPolar(radius,angle){return [50+radius*Math.cos(angle),50+radius*Math.sin(angle)];}
const ORBIT_GAP_PX=5;
function orbitGeometry(index,count,size=300){
 const halfGap=ORBIT_GAP_PX*50/Math.max(1,size);
 const start=-Math.PI/2+(index-.5)*Math.PI*2/count,end=start+Math.PI*2/count;
 const outerInset=Math.asin(Math.min(.99,halfGap/49)),innerInset=Math.asin(Math.min(.99,halfGap/30));
 const a=start+outerInset,b=end-outerInset,c=start+innerInset,d=end-innerInset;
 const p=orbitPolar(49,a),q=orbitPolar(49,b),u=orbitPolar(30,d),v=orbitPolar(30,c),points=[];
 for(let j=0;j<=40;j++)points.push(orbitPolar(49,a+(b-a)*j/40));
 for(let j=40;j>=0;j--)points.push(orbitPolar(30,c+(d-c)*j/40));
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
 return {left,top,width,height,path:`M ${p} A 49 49 0 0 1 ${q} L ${u} A 30 30 0 0 0 ${v} Z`,arc:`M ${p} A 49 49 0 0 1 ${q}`,clip:'polygon('+points.map(([x,y])=>x+'% '+y+'%').join(',')+')'};
}
function updateOrbitGeometry(wheel){
 const size=wheel.clientWidth,count=Number(wheel.dataset.orbitCount);
 if(!size||!count||wheel._orbitGeometrySize===size)return;
 wheel._orbitGeometrySize=size;
 for(let j=0;j<count;j++){
  const g=orbitGeometry(j,count,size);
  wheel.querySelectorAll(`[data-orbit-path="${j}"]`).forEach(el=>el.setAttribute('d',g.path));
  wheel.querySelector(`[data-orbit-arc="${j}"]`)?.setAttribute('d',g.arc);
  const sector=wheel.querySelector(`[data-orbit-sector="${j}"]`);
  if(sector){sector.style.clipPath=g.clip;const art=sector.querySelector('.vpp-orbit-art');if(art)Object.assign(art.style,{left:g.left+'%',top:g.top+'%',width:g.width+'%',height:g.height+'%'});}
 }
}
(function watchOrbitGeometry(){
 const selector='.portal-character-orbit.vpp-orbit-cover';
 const resize=new ResizeObserver(records=>records.forEach(r=>updateOrbitGeometry(r.target)));
 function visit(node,fn){if(node.nodeType!==1)return;if(node.matches(selector))fn(node);node.querySelectorAll(selector).forEach(fn);}
 function attach(node){visit(node,el=>{resize.observe(el);updateOrbitGeometry(el);});}
 function detach(node){visit(node,el=>{if(!el.isConnected)resize.unobserve(el);});}
 new MutationObserver(records=>{for(const r of records){r.removedNodes.forEach(detach);r.addedNodes.forEach(attach);}}).observe(document.documentElement,{childList:true,subtree:true});
 attach(document.documentElement);
})();
function orbitBottomLocked(topSlot,bottomSlot){
 if(currentFamily!=='skylanders'||bottomSlot===null||!skyGameUsesSplitSlots())return false;
 const topEntry=slotEntry(topSlot);
 return slotUiLoaded(topSlot)&&!slotUiLoaded(bottomSlot)&&!!topEntry&&topEntry.kind!=='swap_top';
}
function portalOrbitHtml(i,center,label='',bottomSlot=null){
 if(!orbitCount()||!orbitSlotEligible(i))return center;
 const entries=orbitCandidates(i);if(bottomSlot!==null){const seen=new Set(entries.map(e=>String(e.tag)));for(const e of orbitCandidates(bottomSlot))if(!seen.has(String(e.tag))){entries.push(e);seen.add(String(e.tag));}const ranks=recentRankMap([i,bottomSlot]);entries.sort((a,b)=>(ranks.get(String(a.tag))??999)-(ranks.get(String(b.tag))??999));entries.length=Math.min(entries.length,orbitCount());}
 const bottomLocked=orbitBottomLocked(i,bottomSlot);
 const count=orbitCount(),colors=['#5aaeff','#65d5b3','#e6bd64','#dd8bd4','#ac99f0','#73cde8','#f49e7c','#b6d676','#f0a3bc','#91b7e9'];
 let sectors='',buttons='',outlines='';
 for(let j=0;j<count;j++){
  const e=entries[j],geometry=orbitGeometry(j,count),color=currentFamily==='skylanders'&&e?elementRingColor(e):colors[j%colors.length];
  const files=SLOT_BACKGROUND_FILES.filter(Boolean);
  const background=files.length?files[((i*3+j)%files.length+files.length)%files.length]:'';
  const artStyle=`left:${geometry.left}%;top:${geometry.top}%;width:${geometry.width}%;height:${geometry.height}%;${background?`background-image:url(${esc(JSON.stringify(background))})`:''}`;
  sectors+=`<path data-orbit-path="${j}" d="${geometry.path}" fill="var(--panel,#101b29)"/>`;
  outlines+=`<path data-orbit-path="${j}" d="${geometry.path}" fill="none" stroke="var(--line,#31445f)" stroke-opacity=".8" stroke-width=".5" vector-effect="non-scaling-stroke"/><path data-orbit-arc="${j}" d="${geometry.arc}" fill="none" stroke="${color}" stroke-opacity="${e?'1':'.45'}" stroke-width=".9"/>`;
  const angle=-Math.PI/2+j*Math.PI*2/count,[x,y]=orbitPolar(39.5,angle);
  const historyIcon=(hidden=false)=>`<span class="vpp-orbit-history" style="--history-x:${x}%;--history-y:${y}%" ${hidden?'hidden':''}><img src="assets/icons/ui/history.svg" alt=""></span>`;
  if(!e){buttons+=`<div class="vpp-orbit-placeholder" data-orbit-sector="${j}" style="clip-path:${geometry.clip}" aria-hidden="true"><span class="vpp-orbit-art" style="${artStyle}"></span>${historyIcon()}</div>`;continue;}
  const name=entryDisplayName(e),variant=entryVariant(e),destination=bottomSlot!==null&&e.kind==='swap_bottom'?bottomSlot:i;
  const locked=bottomLocked&&e.kind==='swap_bottom';
  const lockIcon=locked?`<span class="vpp-orbit-lock" style="--history-x:${x}%;--history-y:${y}%" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/></svg></span>`:'';
  const fullName=name+(variant&&!['Original','Standard'].includes(variant)?' · '+variant:'');
  const art=entryHasImage(e)?`<img ${libraryImageAttrs(e)} alt="" onerror="this.style.display='none';this.closest('button').querySelector('.vpp-orbit-history').hidden=false">`:'';
  buttons+=`<button class="portal-orbit-recent" data-orbit-sector="${j}" style="clip-path:${geometry.clip};--orbit-color:${color}" onclick="chooseOrbitCharacter(${destination},${esc(JSON.stringify(String(e.tag)))})" title="${esc(locked?fullName+' — Select a SWAP top first':fullName)}" aria-label="${esc(locked?fullName+' — locked until a SWAP top is selected':'Load '+fullName+' into '+(label||slotDisplayLabel(destination)))}" ${locked?'data-orbit-locked aria-disabled="true"':''} ${portalReadyForLibrary()&&!locked?'':'disabled'}><span class="vpp-orbit-art" style="${artStyle}">${art}</span>${locked?lockIcon:historyIcon(!!art)}<span class="vpp-orbit-caption" style="left:${x}%;top:${y}%">${esc(fullName)}</span></button>`;
 }
 return `<div class="portal-character-orbit vpp-orbit-cover" data-orbit-slot="${i}" data-orbit-count="${count}" aria-label="${esc(label||'Character')} and recent figures"><svg viewBox="0 0 100 100" aria-hidden="true">${sectors}</svg>${buttons}<svg class="vpp-orbit-outline" viewBox="0 0 100 100" aria-hidden="true">${outlines}</svg><div class="portal-orbit-center">${center}</div></div>`;
}
async function chooseOrbitCharacter(i,tag){
 if(busy||autosaveRunning||pickerOpened||!portalReadyForLibrary())return;
 const entry=orbitCandidates(i).find(e=>String(e.tag)===String(tag));if(!entry)return;
 if(entry.kind==='swap_bottom'&&[1,3].includes(i)&&orbitBottomLocked(i-1,i))return;
 target=i;pickerRestore=null;await choose(tag);
}
