                                                                                   
(() => {
  if (!window.PortalBluetooth) return;
  const nativeFetch=window.fetch.bind(window), NativeEvents=window.EventSource;
  let ready=false, connecting=null, resolveConnection=null, rejectConnection=null;
  let sequence=0, queue=Promise.resolve(), selected=false, switching=false;
  const pending=new Map(), streams=new Set();
  let closeWaiter=null, recoveryTimer=null, recovering=false, connectionEpoch=0, recoveryAttempts=0, recoveryStopped=false;
  function markLost(message){
    if(!selected||switching)return;
    status=null;stopPicoEvents();
    if(portalModeSwitchRunning||recoveryStopped)return;
    recovering=true;
    $('connDot').className='dot bad';$('connTitle').textContent='Portal disconnected';$('connDetail').textContent=message;
    renderStatus();showConnectionGate(message,'bad');
    clearTimeout(recoveryTimer);
    if(recoveryAttempts>=3){recovering=false;recoveryStopped=true;setGateMessage('Automatic reconnect stopped. Tap Connect to retry.','bad');return;}
    recoveryTimer=setTimeout(async()=>{if(!selected||switching||!recovering)return;recoveryAttempts++;await connectFromGate();if(recovering)markLost('Portal unavailable. Reconnecting…')},5000);
  }
  function closeConnection(){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{closeWaiter=null;reject(new Error('Bluetooth did not close. Please retry.'))},4000);
      closeWaiter=()=>{clearTimeout(timer);closeWaiter=null;resolve()};PortalBluetooth.close();
    });
  }
  const bleUrl=url=>{try{return new URL(String(url),location.href).hostname.endsWith('.vpp-ble.invalid')}catch{return false}};
  const encoder=new TextEncoder(), decoder=new TextDecoder();
  const encode=bytes=>{let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s)};
  function rejectAll(message){for(const p of pending.values()){clearTimeout(p.timer);p.reject(new TypeError(message))}pending.clear()}
  function ensureConnection(start=()=>PortalBluetooth.reconnect()){
    if(ready)return Promise.resolve();
    if(connecting)return connecting;
    const promise=new Promise((resolve,reject)=>{resolveConnection=resolve;rejectConnection=reject});
    const timer=setTimeout(()=>{PortalBluetooth.close();rejectConnection?.(new Error('Bluetooth connection timed out.'))},100000);
    connecting=promise.finally(()=>{clearTimeout(timer);connecting=null;resolveConnection=null;rejectConnection=null});
    start();return connecting;
  }
  async function send(url,opts={}){
    await ensureConnection();
    if(opts.signal?.aborted)throw new DOMException('Aborted','AbortError');
    const u=new URL(url),body=opts.body==null?new Uint8Array():new Uint8Array(await new Response(opts.body).arrayBuffer());
    const headers=new Headers(opts.headers);headers.set('Content-Length',String(body.length));
    let head=`${opts.method||'GET'} ${u.pathname+u.search} HTTP/1.1\r\n`;
    for(const [key,value] of headers){const name=key==='content-length'?'Content-Length':key;head+=`${name}: ${value}\r\n`}
    const prefix=encoder.encode(head+'\r\n'),packet=new Uint8Array(prefix.length+body.length);packet.set(prefix);packet.set(body,prefix.length);
    if(packet.length>3071)throw new Error('Bluetooth request is too large.');
    const raw=await new Promise((resolve,reject)=>{
      const id=String(++sequence);
      const timer=setTimeout(()=>{pending.delete(id);PortalBluetooth.close();reject(new TypeError('Bluetooth request timed out.'))},opts.bleTimeout||22000);
      pending.set(id,{resolve,reject,timer});PortalBluetooth.request(id,encode(packet));
    });
    if(opts.signal?.aborted)throw new DOMException('Aborted','AbortError');
    let split=-1;for(let i=0;i<raw.length-3;i++)if(raw[i]===13&&raw[i+1]===10&&raw[i+2]===13&&raw[i+3]===10){split=i;break}
    if(split<0)throw new TypeError('Malformed Bluetooth response.');
    const lines=decoder.decode(raw.slice(0,split)).split('\r\n'),statusCode=Number(lines.shift().split(' ')[1]),responseHeaders=new Headers();
    for(const line of lines){const i=line.indexOf(':');if(i>0)responseHeaders.append(line.slice(0,i),line.slice(i+1).trim())}
    return new Response(statusCode===204?null:raw.slice(split+4),{status:statusCode,headers:responseHeaders});
  }
  function request(url,opts={}){
    const epoch=connectionEpoch;const task=queue.then(()=>{if(epoch!==connectionEpoch)throw new TypeError('Bluetooth connection changed. Retry the operation.');return send(url,opts)});queue=task.catch(()=>{});return task;
  }
  window.fetch=(input,opts)=>bleUrl(input instanceof Request?input.url:input)?request(String(input instanceof Request?input.url:input),opts):nativeFetch(input,opts);
  class BleEvents extends EventTarget {
    constructor(url){super();this.url=url;this.closed=false;this.readyState=0;streams.add(this);this.open()}
    async open(){
      if(this.closed||this.opening)return;this.opening=true;
      try{const r=await request(this.url);if(!r.ok)throw Error(await r.text());if(this.closed)return;this.readyState=1;this.dispatchEvent(new Event('open'))}
      catch(e){if(!this.closed){this.readyState=0;this.dispatchEvent(new Event('error'));this.retry=setTimeout(()=>this.open(),2000)}}
      finally{this.opening=false}
    }
    lost(){if(this.closed)return;this.readyState=0;this.dispatchEvent(new Event('error'));clearTimeout(this.retry);this.retry=setTimeout(()=>this.open(),2000)}
    close(){if(this.closed)return;this.closed=true;this.readyState=2;clearTimeout(this.retry);streams.delete(this);if(ready)request(this.url.replace('/api/events','/api/events/close')).catch(()=>{})}
  }
  window.EventSource=function(url,options){return bleUrl(url)?new BleEvents(url):new NativeEvents(url,options)};
  Object.assign(window.EventSource,{CONNECTING:0,OPEN:1,CLOSED:2});
  const css=document.createElement('link');css.rel='stylesheet';css.href='/bluetooth-transport.css';document.head.append(css);
  const picker=document.createElement('dialog');picker.className='nfc-dialog bluetooth-dialog';picker.id='bluetoothPicker';picker.setAttribute('aria-labelledby','bluetoothTitle');
  picker.innerHTML='<p class="nfc-kicker">Your portal · Bluetooth</p><h2 id="bluetoothTitle">Connect your VPP Device</h2><p id="bluetoothHint" role="status" aria-live="polite">Choose your VPP Device once. Next time, it connects automatically.</p><div id="bluetoothDevices" class="bluetooth-devices"></div><div class="bluetooth-actions"><button class="btn primary" id="bluetoothScan" type="button">Search nearby</button><button class="btn" id="bluetoothSettings" type="button">Android settings</button><button class="btn ghost" id="bluetoothCancel" type="button">Cancel</button></div>';
  document.body.append(picker);
  const hint=picker.querySelector('#bluetoothHint'),list=picker.querySelector('#bluetoothDevices'),scanButton=picker.querySelector('#bluetoothScan');
  let picking=false,scanning=false,returningFromSettings=false;
  function openPicker(){closeSettings();if(!picker.open)picker.showModal()}
  function pickerMessage(message){hint.textContent=message}
  function stopPicker(){PortalBluetooth.stopDiscovery();scanning=false;scanButton.disabled=false;if(picker.open)picker.close()}
  function cancelPicker(){stopPicker();if(picking){picking=false;PortalBluetooth.close()}setGateMessage('Bluetooth connection cancelled.','')}
  picker.addEventListener('cancel',e=>{e.preventDefault();cancelPicker()});
  picker.querySelector('#bluetoothCancel').onclick=cancelPicker;
  picker.querySelector('#bluetoothSettings').onclick=()=>{returningFromSettings=true;stopPicker();PortalBluetooth.openSettings()};
  scanButton.onclick=()=>{scanButton.disabled=true;pickerMessage('Searching for nearby VPP devices…');PortalBluetooth.choose()};
  function renderDevices(message){
    scanning=message.scanning;scanButton.disabled=scanning;scanButton.textContent=scanning?'Searching…':'Search again';list.replaceChildren();
    for(const device of message.devices||[]){
      const button=document.createElement('button');button.type='button';button.className='bluetooth-device';button.dataset.address=device.address;
      const name=document.createElement('strong');name.textContent=device.name||'VPP Device';
      const detail=document.createElement('span');detail.textContent=(device.paired?'Paired':'Nearby')+' · '+device.address;
      button.append(name,detail);button.onclick=async()=>{
        if(picking)return;picking=true;ready=false;PortalBluetooth.stopDiscovery();pickerMessage(device.paired?'Connecting…':'Confirm the Android pairing request.');
        list.querySelectorAll('button').forEach(b=>b.disabled=true);
        try{await ensureConnection(()=>PortalBluetooth.select(device.address));stopPicker();await connectFromGate()}
        catch(error){pickerMessage(error.message);list.querySelectorAll('button').forEach(b=>b.disabled=false)}
        finally{picking=false;scanButton.disabled=false}
      };list.append(button);
    }
    if(!picking)pickerMessage((message.devices||[]).length?'Select your VPP Device. Paired devices reconnect without searching.':scanning?'Searching… Keep your VPP Device powered and nearby.':'No VPP Device found. Check its power, or pair it in Android settings.');
  }
  window.portalBluetoothEvent=message=>{
    switch(message.type){
      case 'ready':{
        ready=true;
        if(selected){const host=message.address.replaceAll(':','').toLowerCase()+'.vpp-ble.invalid';localStorage.vppBleAddress=host;localStorage.vppPico=normApi(host);$('pico').value=host;$('gatePico').value=host;syncControls()}
        resolveConnection?.();break;
      }
      case 'connecting':
        setGateMessage(message.message||'Connecting Bluetooth…','');if(picker.open)pickerMessage(message.message||'Connecting…');break;
      case 'selection':
        if(portalModeSwitchRunning||recoveryStopped){rejectConnection?.(new Error('VPP Device unavailable.'));break;}
        rejectConnection?.(Object.assign(new Error(message.message),{selection:true}));openPicker();pickerMessage(message.message);break;
      case 'devices':renderDevices(message);break;
      case 'response':{
        const p=pending.get(message.id);if(!p)return;pending.delete(message.id);clearTimeout(p.timer);
        if(message.error)p.reject(new TypeError(message.error));else p.resolve(Uint8Array.from(atob(message.data),c=>c.charCodeAt(0)));break;
      }
      case 'event':
        for(const block of message.data.split('\n\n')){const name=block.match(/^event: (.+)$/m)?.[1],data=block.match(/^data: (.*)$/m)?.[1];if(name&&data!==undefined)for(const stream of streams)if(!stream.closed)stream.dispatchEvent(new MessageEvent(name,{data}))}break;
      case 'closed':
      case 'disconnected':
        ready=false;rejectAll(message.message);rejectConnection?.(new TypeError(message.message));
        connectionEpoch++;
        if(message.type==='closed')closeWaiter?.();
        if(selected&&!switching)markLost(message.message||'Bluetooth connection lost.');
        else for(const stream of streams)stream.lost();
        if(picker.open&&!scanning)pickerMessage(message.message);
        break;
      case 'error':
        ready=false;rejectConnection?.(new Error(message.message));setGateMessage(message.message,'bad');if(picker.open){pickerMessage(message.message);scanButton.disabled=false}syncControls();break;
    }
  };
  const controls=[];
  function syncControls(){
    for(const {select,button} of controls){select.value=selected?'bluetooth':'wi-fi';button.hidden=!selected}
    for(const id of ['pico','gatePico'])$(id).closest('.address-field').style.display=selected?'none':'';
    const settingsRow=$('pico').closest('.settings-row');settingsRow.classList.add('portal-connection-row');
    settingsRow.querySelector('label').textContent=selected?'Bluetooth portal':'Wi-Fi portal address';
    settingsRow.querySelector('.settings-action').onclick=()=>connectFromGate();
    settingsRow.querySelector('.settings-action img').style.display=selected?'none':'';
  }
  async function switchMode(mode,choose=false){
    if(switching){syncControls();return}
    if(busy||autosaveRunning||portalModeSwitchRunning){toast('Finish the current operation first.','bad');syncControls();return}
    switching=true;recovering=false;clearTimeout(recoveryTimer);
    try {
      if(picoStatusRequest)await picoStatusRequest.catch(()=>{});
      while(gateConnectRunning)await delay(25);
      if(mode==='bluetooth'&&!selected&&!bleUrl(normApi($('pico').value)))localStorage.vppWifiAddress=$('pico').value;
      stopPicoEvents();await queue;closeSettings();stopPicker();
      await closeConnection();ready=false;status=null;
      selected=mode==='bluetooth';localStorage.vppTransport=mode;syncControls();
      showConnectionGate(selected?'Connecting Bluetooth…':'Connect over Wi-Fi.');
      if(selected){
        apiBase='';$('pico').value='';$('gatePico').value='';
        if(choose){openPicker();PortalBluetooth.choose()}
        else await connectFromGate();
      } else {
        const host=localStorage.vppWifiAddress||'vpp.local';$('pico').value=host;$('gatePico').value=host;localStorage.vppPico=normApi(host);apiBase=normApi(host);
      }
    }catch(error){setGateMessage(error.message,'bad');toast(error.message,'bad')}
    finally{switching=false;syncControls()}
  }
  for(const id of ['gatePico','pico']){
    const row=document.createElement('div');row.className='bluetooth-connection-controls';
    const select=document.createElement('select');select.className='settings-input';select.setAttribute('aria-label','Connection type');select.innerHTML='<option value="bluetooth">Bluetooth</option><option value="wi-fi">Wi-Fi</option>';
    const button=document.createElement('button');button.className='btn';button.textContent='Devices';button.type='button';
    select.onchange=()=>switchMode(select.value);button.onclick=()=>switchMode('bluetooth',true);
    row.append(select,button);$(id).closest('.address-field').before(row);controls.push({select,button});
  }
  selected=localStorage.vppTransport!=='wi-fi';localStorage.vppTransport=selected?'bluetooth':'wi-fi';syncControls();
  const originalConnect=connectFromGate;
  let autoConnecting=false;
  connectFromGate=async()=>{
    if(!selected)return originalConnect();
    if(portalModeSwitchRunning)return false;
    if(!recovering){recoveryStopped=false;recoveryAttempts=0;}
    if(autoConnecting)return;autoConnecting=true;
    try{setGateMessage('Connecting Bluetooth…','');await ensureConnection();const ok=await originalConnect();if(ok!==false&&!connectionGateActive){recovering=false;recoveryAttempts=0;clearTimeout(recoveryTimer)}return ok}
    catch(error){if(!error.selection)setGateMessage(error.message,'bad')}
    finally{autoConnecting=false}
  };
                                                                              
                                                                                     
  setInterval(()=>{if(selected&&ready&&!portalModeSwitchRunning&&!switching&&!connecting&&pending.size===0&&document.visibilityState==='visible')request('http://'+localStorage.vppBleAddress+'/api/status',{bleTimeout:8000}).catch(()=>{})},5000);
  window.vppBeginModeReconnect=()=>{recovering=false;recoveryStopped=false;recoveryAttempts=0;clearTimeout(recoveryTimer);};
  window.vppEndModeReconnect=success=>{
    recovering=false;clearTimeout(recoveryTimer);recoveryStopped=!success;
    if(!success&&selected){ready=false;connectionEpoch++;rejectAll('Mode change timed out.');rejectConnection?.(new Error('Mode change timed out.'));PortalBluetooth.close();}
  };
  const originalResume=window.portalAndroidResume;
  window.portalAndroidResume=()=>{
    if(!recoveryStopped&&!portalModeSwitchRunning&&selected&&(returningFromSettings||(connectionGateActive&&!picker.open))){returningFromSettings=false;connectFromGate()}
    else originalResume?.();
  };
  const originalBack=window.portalAndroidBack;
  window.portalAndroidBack=()=>{if(window.vppDismissSelect?.())return true;if(window.vppDismissDialog?.())return true;if(picker.open){cancelPicker();return true}return originalBack?.()||false};
  if(selected&&localStorage.vppBleAddress)localStorage.vppPico=normApi(localStorage.vppBleAddress);
  if(!selected&&bleUrl(localStorage.vppPico))localStorage.vppPico=normApi(localStorage.vppWifiAddress||'vpp.local');
})();
