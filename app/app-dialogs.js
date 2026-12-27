                                                                              
(() => {
  const style=document.createElement('style');
  style.textContent=`
    .vpp-dialog{pointer-events:auto;color:#f5f7fb;background:#101620;border:1px solid #33425a;border-radius:22px;padding:24px;width:min(440px,calc(100vw - 32px));max-height:85dvh;overflow:auto;box-sizing:border-box;box-shadow:0 24px 80px #0008}
    .vpp-dialog::backdrop{background:#040810bb;backdrop-filter:blur(5px)}
    .vpp-dialog h2{margin:0 0 14px;font-size:22px}.vpp-dialog p{white-space:pre-wrap;overflow-wrap:anywhere;color:#b5bfd0;line-height:1.5}
    .vpp-dialog input{box-sizing:border-box;width:100%;padding:12px;color:inherit;background:#080b12;border:1px solid #33425a;border-radius:12px;font:inherit}
    .vpp-dialog-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:22px;flex-wrap:wrap}.vpp-dialog .btn{min-height:44px}
  `;
  document.head.append(style);
  let queue=Promise.resolve(),active=null;
  function ask(message,initial){
    const result=queue.then(()=>new Promise(resolve=>{
      const previous=document.activeElement,dialog=document.createElement('dialog');
      dialog.className='vpp-dialog';dialog.setAttribute('aria-labelledby','vpp-dialog-title');
      dialog.setAttribute('aria-describedby','vpp-dialog-message');
      const title=document.createElement('h2');title.id='vpp-dialog-title';title.textContent=initial===undefined?'Confirm action':'Save preset';
      const text=document.createElement('p');text.id='vpp-dialog-message';text.textContent=message;
      const actions=document.createElement('div');actions.className='vpp-dialog-actions';
      const cancel=document.createElement('button');cancel.type='button';cancel.className='btn';cancel.textContent='Cancel';
      const ok=document.createElement('button');ok.type='button';ok.className='btn primary';ok.textContent=initial===undefined?'Confirm':'Save';
      let input,done=false;
      function finish(accepted){
        if(done)return;done=true;active=null;
        const value=initial===undefined?accepted:accepted?input.value:null;
        dialog.close();dialog.remove();if(previous?.isConnected)previous.focus();resolve(value);
      }
      dialog.append(title,text);
      if(initial!==undefined){input=document.createElement('input');input.value=initial;input.setAttribute('aria-label','Preset name');dialog.append(input);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();finish(true)}});}
      cancel.onclick=()=>finish(false);ok.onclick=()=>finish(true);
      dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false)});
      dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
      actions.append(cancel,ok);dialog.append(actions);document.body.append(dialog);
      active=()=>finish(false);dialog.showModal();(input||cancel).focus();input?.select();
    }));
    queue=result.catch(()=>{});return result;
  }
  window.vppConfirm=message=>ask(message);
  window.vppPrompt=(message,initial='')=>ask(message,initial);
  window.vppDismissDialog=()=>{if(!active)return false;active();return true;};
})();
