(() => {
  const isCharacter=e=>['character','swap_top','swap_bottom','creation_crystal'].includes(e.kind);
  const series=e=>e.franchise==='skylanders'?e.releaseGame:e.franchise==='disney'?e.releaseVersion:e.universe||e.legoFranchise||'LEGO Dimensions';
  const seriesLabel=e=>e.franchise==='skylanders'?(SKYNAME[series(e)]||series(e)):e.franchise==='disney'?'Disney Infinity '+series(e):series(e);
  let running=false;
  function dialog(){
    let m=document.getElementById('bulkResetModal');if(m)return m;
    m=document.createElement('div');m.id='bulkResetModal';m.className='settings-modal';
    m.innerHTML=`<div class="settings-card"><div class="settings-head"><h3>Reset characters</h3><button class="btn" onclick="closeBulkReset()">Close</button></div><div class="settings-body"><p>Reset imported character saves in your library. Identity and artwork are preserved. A restorable backup is saved before any changes.</p><label>Game family<select id="resetFamily" class="settings-select" onchange="refreshResetSeries()"><option value="all">All games</option><option value="skylanders">Skylanders</option><option value="disney">Disney Infinity</option><option value="lego">LEGO Dimensions</option></select></label><label>Series / release<select id="resetSeries" class="settings-select" onchange="updateResetSummary()"></select></label><label>Universe<select id="resetUniverse" class="settings-select" onchange="updateResetSummary()"></select></label><p class="tiny">Skylanders: supported progress fields. Creation Crystals: gold, nickname and play time only; their battle class and created character are preserved. Disney: figure XP and skills; console save data and ownership are not reset. LEGO characters: no supported progression reset; these are reported as skipped.</p><p id="resetSummary" role="status" aria-live="polite"></p><button id="runBulkReset" class="btn danger" onclick="runBulkReset()">Reset selected characters</button><button id="undoBulkReset" class="btn" onclick="restoreBulkReset()">Restore last reset backup</button><pre id="resetResult" style="white-space:pre-wrap;font-size:12px" role="status" aria-live="polite"></pre></div></div>`;
    document.body.append(m);return m;
  }
  function selection(){
    const family=$('resetFamily').value,release=$('resetSeries').value,universe=$('resetUniverse').value;
    return manifest.filter(e=>isCharacter(e)&&(family==='all'||e.franchise===family)&&(!release||e.franchise+'|'+series(e)===release)&&(!universe||(e.universe||e.legoFranchise||'')===universe));
  }
  window.refreshResetSeries=()=>{
    const family=$('resetFamily').value,entries=manifest.filter(e=>isCharacter(e)&&(family==='all'||e.franchise===family));
    const releases=new Map(entries.map(e=>[e.franchise+'|'+series(e),seriesLabel(e)]));
    $('resetSeries').innerHTML='<option value="">All series</option>'+[...releases].sort((a,b)=>a[1].localeCompare(b[1],undefined,{numeric:true})).map(([key,label])=>`<option value="${esc(key)}">${esc(label)}</option>`).join('');
    $('resetUniverse').innerHTML='<option value="">All universes</option>'+[...new Set(entries.map(e=>e.universe||e.legoFranchise).filter(Boolean))].sort().map(x=>`<option>${esc(x)}</option>`).join('');
    updateResetSummary();
  };
  window.updateResetSummary=()=>{const entries=selection(),onlyLego=entries.length>0&&entries.every(e=>e.franchise==='lego');$('resetSummary').textContent=onlyLego?'LEGO character progression cannot be reset with this tool. No tag data will be changed.':entries.length+' catalog characters selected. Only imported dumps will be changed.';$('runBulkReset').disabled=running||onlyLego||!entries.length;};
  window.openBulkReset=()=>{dialog().classList.add('open');$('resetFamily').value=currentFamily;refreshResetSeries();};
  window.closeBulkReset=()=>{if(!running)dialog().classList.remove('open');};
  function lock(value){running=value;setBusy(value);dialog().querySelectorAll('button,select').forEach(e=>e.disabled=value);if(!value)updateResetSummary();}
  async function bytes(input){return new Uint8Array(input instanceof Blob?await input.arrayBuffer():input);}
  async function resetEntry(e,input){
    if(e.franchise==='skylanders')return new Uint8Array((await VPPSkylandersDump.reset(input,{kind:e.kind})).buffer);
    if(e.franchise==='disney')return VPPToyDump.resetDisneyProgress(await bytes(input));
    throw Error('LEGO character progression is not supported by this reset.');
  }
  function liveSlots(tags){return portalReadyForLibrary()?status.slots.filter(s=>s.loaded&&tags.has(String(slotEntry(s.slot)?.tag))).map(s=>s.slot):[];}
  async function detach(slots){for(const i of slots){const response=await picoFetch('/api/slot/'+i,{method:'DELETE'});if(!response.ok)throw Error('Could not remove slot '+(i+1));setLocalSlotLoaded(i,false);rememberSlot(i,null);}refreshPortalView();}
  window.runBulkReset=async()=>{
    if(running||busy||autosaveRunning)return;
    const chosen=selection();
    if(!await vppConfirm(`Reset imported saves for these ${chosen.length} catalog characters?\n\nThis removes supported progress. Affected figures on the connected portal will be removed. LEGO character tags will be skipped. A backup will be kept for restoration.`))return;
    const result=$('resetResult');let changed=0,skipped=0;
    try{
      lock(true);result.textContent='Checking dumps and preparing backups…';
      const tags=new Set(chosen.map(e=>String(e.tag))),slots=liveSlots(tags);
      for(const i of slots)if(!await saveBack(i))throw Error('Could not save the active figure in slot '+(i+1));
      const prepared=[];
      for(const e of chosen){
        const input=await VPPLibraryDB.getDump(e.tag);
        if(!input||e.franchise==='lego'){skipped++;continue;}
        const original=await bytes(input),output=await resetEntry(e,original);
        prepared.push({tag:String(e.tag),name:entryDisplayName(e),data:Array.from(original),output,stats:e.dumpStats||null});
        result.textContent=`Prepared ${prepared.length} • skipped ${skipped}`;await new Promise(r=>setTimeout(r,0));
      }
      if(!prepared.length){result.textContent=`Nothing reset. ${skipped} entries had no imported dump or no supported reset.`;return;}
      const key='bulk-reset:'+Date.now(),backup=prepared.map(({output,...item})=>item);
      await VPPLibraryDB.setMeta(key,{createdAt:Date.now(),entries:backup});await VPPLibraryDB.setMeta('bulk-reset:last',key);
      const affected=new Set(prepared.map(p=>p.tag));await detach(liveSlots(affected));
      for(const item of prepared){
        await VPPLibraryDB.putDump(item.tag,item.output.buffer,{source:'bulk-reset',backupKey:key});
        const e=entryByTag(item.tag);if(e?.franchise==='skylanders')await refreshSkyDumpStats(e,item.output.buffer,true);
        changed++;result.textContent=`Reset ${changed}/${prepared.length} • skipped ${skipped}`;
        await new Promise(r=>setTimeout(r,0));
      }
      result.textContent+= '\nBackup saved. Reload figures when ready. Console saves may retain their own progress.';
    }catch(err){result.textContent=`Stopped: ${err.message}\nChanged ${changed}; skipped ${skipped}. Any saved reset backup remains available.`;}finally{lock(false);}
  };
  window.restoreBulkReset=async()=>{
    if(running||busy||autosaveRunning)return;
    const key=await VPPLibraryDB.getMeta('bulk-reset:last'),backup=key?await VPPLibraryDB.getMeta(key):null;
    if(!backup?.entries?.length){$('resetResult').textContent='No bulk-reset backup exists.';return;}
    if(!await vppConfirm(`Restore ${backup.entries.length} figure dumps from ${new Date(backup.createdAt).toLocaleString()}? Current progress for these figures will be replaced.`))return;
    try{
      lock(true);await detach(liveSlots(new Set(backup.entries.map(e=>e.tag))));
      for(const item of backup.entries){const buffer=Uint8Array.from(item.data).buffer;await VPPLibraryDB.putDump(item.tag,buffer,{source:'bulk-reset-restore'});const e=entryByTag(item.tag);if(e?.franchise==='skylanders')await refreshSkyDumpStats(e,buffer,true);}
      $('resetResult').textContent='Backup restored. Reload figures when ready.';
    }catch(err){$('resetResult').textContent='Restore stopped: '+err.message;}finally{lock(false);}
  };
  window.VPPBulkReset={isCharacter,series,resetEntry};
})();
