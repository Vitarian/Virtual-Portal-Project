(() => {
  if (!window.PortalAndroid) return;
  const styles = document.createElement('link'); styles.rel = 'stylesheet'; styles.href = '/android-wrapper.css'; document.head.append(styles);
  document.getElementById('fullscreenSwitch')?.closest('.settings-row')?.remove();
  const nfcIcon = "<svg fill=\"currentColor\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" height=\"24\" viewBox=\"0 0 24 24\" width=\"24\"><path d=\"M0 0h24v24H0z\" fill=\"none\"/><path d=\"M4 20h16V4H4v16z\" fill=\"none\"/><path d=\"M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H4V4h16v16zM18 6h-5c-1.1 0-2 .9-2 2v2.28c-.6.35-1 .98-1 1.72 0 1.1.9 2 2 2s2-.9 2-2c0-.74-.4-1.38-1-1.72V8h3v8H8V8h2V6H6v12h12V6z\"/></svg>";
  const cutoutRow=document.createElement('div');cutoutRow.className='settings-row';
  cutoutRow.innerHTML='<div class="settings-row-icon"><img class="material-icon" src="assets/icons/ui/screenshot.svg" alt=""></div><div class="settings-row-main"><span class="row-label">Avoid camera cutout</span><small>Keep the interface outside the camera area.</small></div><button id="avoidCutoutSwitch" class="setting-switch" type="button" aria-label="Avoid camera cutout"></button>';
  const cutoutSwitch=cutoutRow.querySelector('button');
  cutoutSwitch.setAttribute('aria-pressed',String(PortalAndroid.getAvoidCutout?.()||false));
  cutoutSwitch.onclick=()=>{const enabled=cutoutSwitch.getAttribute('aria-pressed')!=='true';cutoutSwitch.setAttribute('aria-pressed',String(enabled));PortalAndroid.setAvoidCutout(enabled)};
  document.getElementById('minimalAnimationsSwitch')?.closest('.settings-row')?.after(cutoutRow);
  const nfcDialog = document.createElement('dialog'); nfcDialog.className = 'nfc-dialog';
  nfcDialog.setAttribute('aria-labelledby','nfc-title');
  nfcDialog.innerHTML = '<p class="nfc-kicker">Your collection · Connected</p><div class="nfc-orbit">'+nfcIcon+'</div><h2 id="nfc-title">Ready to scan</h2><p id="nfc-detail" role="status" aria-live="polite"></p><div class="nfc-actions"><button class="btn primary" id="nfc-retry" hidden>Try again</button><button class="btn" id="nfc-cancel">Cancel</button></div>';
  document.body.append(nfcDialog);
  function cancelNfc(){PortalAndroid.cancelScan();if(nfcDialog.open)nfcDialog.close();}
  nfcDialog.addEventListener('cancel',ev=>{ev.preventDefault();cancelNfc()});
  nfcDialog.querySelector('#nfc-cancel').onclick=cancelNfc;
  nfcDialog.querySelector('#nfc-retry').onclick=()=>{window.portalNfcState('waiting');PortalAndroid.scanToy()};
  window.portalNfcState=(state,detail='')=>{
    if(state==='cancelled'){if(nfcDialog.open)nfcDialog.close();return;}
    nfcDialog.dataset.state=state;
    nfcDialog.querySelector('#nfc-title').textContent=({waiting:'Bring your toy closer',reading:'Reading your toy',success:'Toy detected',error:'Let’s try again'})[state]||'NFC';
    nfcDialog.querySelector('#nfc-detail').textContent=detail||({waiting:'Hold any supported toy near your phone’s NFC antenna. Its world is detected automatically.',reading:'Keep your toy still while its data is read.'})[state]||'';
    nfcDialog.querySelector('#nfc-retry').hidden=state!=='error';
    nfcDialog.querySelector('#nfc-cancel').textContent=state==='error'?'Close':'Cancel';
    if(!nfcDialog.open)nfcDialog.showModal();
  };
  window.portalAndroidResume=()=>{if(!portalModeSwitchRunning&&!connectionGateActive&&apiBase){stopPicoEvents();connectPico(true)}};
  async function saveBlob(blob, name) {
    if (!PortalAndroid.beginExport()) { toast('Another export is still open.', 'bad'); return; }
    try {
      for (let offset = 0; offset < blob.size; offset += 98304) {
        const bytes = new Uint8Array(await blob.slice(offset, offset + 98304).arrayBuffer());
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        if (!PortalAndroid.exportChunk(btoa(binary))) throw Error('Export failed or exceeds 256 MB.');
      }
      PortalAndroid.finishExport(name);
    } catch (error) { PortalAndroid.abortExport(); toast(error.message, 'bad'); }
  }
  window.downloadBlobFile = saveBlob;
  window.downloadBlob = saveBlob;
  const offline = document.createElement('button');
  offline.className = 'btn'; offline.textContent = 'Browse library offline';
  offline.onclick = async () => {
    fillGames(); await ensureInitialLibrary(); appView = 'family'; render(); hideConnectionGate();
  };
  document.querySelector('.connection-card')?.append(offline);
  const gateDescription = document.querySelector('.connection-card p');
  if (gateDescription) gateDescription.textContent = 'Connect to play, or browse and import your collection offline.';
  let nfcImportRunning = false;
  window.portalNfcImport = async (base64, family) => {
    if (nfcImportRunning || libraryImportRunning || busy) { window.portalNfcState('error','Finish the current operation, then scan again.'); return; }
    nfcImportRunning = true;
    try {
      const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
      const recognized = await VPPToyDump.recognize(bytes);
      if (recognized.family !== family) throw Error('The tag does not match the selected toy family.');
      if(nfcDialog.open){window.portalNfcState('success','Recognized: '+({skylanders:'Skylanders',disney:'Disney Infinity',lego:'LEGO Dimensions'})[family]);await new Promise(r=>setTimeout(r,450));nfcDialog.close();}
      await importUserDumpFiles([new File([bytes], 'NFC-' + family + (family === 'skylanders' ? '.sky' : '.bin'), {type: 'application/octet-stream'})]);
    } catch (error) { window.portalNfcState('error',error.message); }
    finally { nfcImportRunning = false; }
  };
  window.portalAndroidBack = () => {
    if(window.vppDismissSelect?.())return true;
    if(window.vppDismissDialog?.())return true;
    if(nfcDialog.open){cancelNfc();return true;}
    if (document.querySelector('.open') || pickerOpened) {
      document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'})); return true;
    }
    if (appView !== 'family') { navigateBack(); return true; }
    return false;
  };
  const scan = document.createElement('button');
  scan.className = 'chrome-btn chrome-icon-btn nfc-button'; scan.innerHTML = nfcIcon; scan.title = 'Read a physical toy into the library'; scan.setAttribute('aria-label','Scan toy with NFC');
  scan.onclick = () => {
    if (busy || libraryImportRunning || nfcImportRunning) { toast('Finish the current operation first.', 'bad'); return; }
    window.portalNfcState('waiting'); PortalAndroid.scanToy();
  };
  document.getElementById('quickDumpImportButton')?.after(scan);

})();
