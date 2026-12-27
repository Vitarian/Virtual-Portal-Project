import {parseUF2, validateESP} from './formats.js';

const $ = id => document.getElementById(id);
let busy = false;
let prepared = null;
const update = text => { $('status').textContent = text; };
function support() {
  const pico = $('board').value === 'pico';
  $('picoFields').hidden = !pico;
  $('espFields').hidden = pico;
  const available = isSecureContext && (pico || !!navigator.serial);
  $('support').textContent = available ? 'Ready. Select files from one matching build.' : 'Browser flashing requires HTTPS (or localhost), and Chrome or Edge with WebUSB/Web Serial support.';
  $('flash').disabled = busy || !available;
  $('flash').textContent = pico ? 'Download UF2' : prepared ? 'Choose device and flash' : 'Prepare firmware';
}
async function readFile(id) {
  const file = $(id).files[0];
  if (!file) throw new Error('Select the ' + $(id).previousElementSibling.textContent + ' file.');
  if (file.size > 8 * 1024 * 1024) throw new Error('The selected file is too large for this board.');
  return new Uint8Array(await file.arrayBuffer());
}
async function prepareFirmware() {
  if ($('board').value === 'pico') {
    const uf2=await readFile('uf2');parseUF2(uf2);return {uf2};
  }
  const buffers = await Promise.all(['bootloader', 'partitions', 'firmware'].map(readFile));
  validateESP(...buffers);
  update('Loading ESP32-S3 serial support…');
  const {ESPLoader, Transport} = await import('./vendor/esptool-js/bundle.js');
  return {buffers, ESPLoader, Transport};
}
async function picoDownload({uf2}) {
  const url=URL.createObjectURL(new Blob([uf2],{type:'application/octet-stream'})),link=document.createElement('a');
  link.href=url;link.download=$('uf2').files[0].name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  update('UF2 downloaded. Connect the Pico with BOOTSEL held and copy the file to RPI-RP2.');
}
async function espFlash({buffers, ESPLoader, Transport}) {
  let transport;
  try {
    update('Choose the ESP32-S3 serial port.');
    const port = await navigator.serial.requestPort();
    transport = new Transport(port, true);
    const loader = new ESPLoader({transport, baudrate:460800, terminal:{clean(){},writeLine(){},write(){}}});
    const chip = await loader.main();
    if (!String(chip).toLowerCase().includes('esp32-s3')) throw new Error('The selected device is not an ESP32-S3.');
    const addresses = [0, 0x8000, 0x10000];
    const fileArray = buffers.map((data, i) => ({data, address: addresses[i]}));
    const total = buffers.reduce((n, b) => n + b.length, 0);
    await loader.writeFlash({fileArray, flashMode:'dio', flashFreq:'40m', flashSize:'4MB', eraseAll:false, compress:true,
      reportProgress(index, written) {
        const prior = buffers.slice(0, index).reduce((n,b) => n+b.length,0);
        $('progress').value = Math.min(100,Math.round((prior+written)/total*100));
        update('Writing firmware… ' + $('progress').value + '%');
      }
    });
    $('progress').value = 100;
    try { await loader.after('hard_reset'); } catch {}
    update('Write complete. Restart the ESP32-S3 in normal mode.');
  } finally {
    try { await transport?.disconnect(); } catch {}
  }
}
for (const input of document.querySelectorAll('input, select')) input.addEventListener('change',()=>{
  prepared=null;
  update('Select files, then prepare the firmware.');
  support();
});
$('flash').addEventListener('click', async () => {
  if (busy) return;
  busy = true;
  $('board').disabled = true;
  for (const input of document.querySelectorAll('input')) input.disabled=true;
  $('progress').value = 0;
  support();
  try {
    if ($('board').value === 'pico') {await picoDownload(await prepareFirmware());prepared=null;} else if (!prepared) {
      prepared=await prepareFirmware();
      update('Firmware ready. Click Choose device and flash to select your board and write it.');
    } else {
      await espFlash(prepared);
      prepared=null;
    }
  }
  catch (error) { update(error.name === 'NotFoundError' ? 'No device was selected.' : 'Flashing stopped: ' + error.message); }
  finally {
    busy=false;
    $('board').disabled=false;
    for (const input of document.querySelectorAll('input')) input.disabled=false;
    support();
  }
});
if (location.hostname.endsWith('.github.io')) {
  const owner=location.hostname.split('.')[0];
  const repository=location.pathname.split('/').filter(Boolean)[0] || owner+'.github.io';
  const url='https://github.com/'+owner+'/'+repository;
  $('sourceLink').href=url;
  $('releaseLink').href=url+'/releases';
}
support();
