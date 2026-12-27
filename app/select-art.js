                                                                                 
(() => {
  const directory='assets/selects/';
  const catalog=fetch(directory+'index.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
  let labels={};
  function selectId(select){const id=select.id||'connectionType';return id.startsWith('skyTrapRecEvolved_')?'skyEditEvolved':id;}
  window.vppSelectLabel=(select,option)=>labels[selectId(select)]?.[String(option.dataset?.artKey||option.value)]||option.label||option.value;
  const labelsReady=fetch(directory+'labels.json').then(r=>r.ok?r.json():{}).catch(()=>({})).then(data=>{
    labels=data;document.dispatchEvent(new Event('vpp-select-labels-ready'));
  });
  window.applySelectArtwork=async(select,option,card)=>{
    const [groups]=await Promise.all([catalog,labelsReady]);
    const id=selectId(select);
    if(!card.isConnected)return;
    const customName=labels[id]?.[String(option.dataset?.artKey||option.value)];
    if(customName){
      const caption=card.querySelector('.vpp-choice-caption>span,.lego-ability-name>span');
      if(caption)caption.textContent=customName;
      card.title=customName;card.setAttribute('aria-label',customName);
    }
    const asset=groups[id]?.[String(option.dataset?.artKey||option.value)];
    if(!asset||!card.isConnected)return;
                                                                             
                                                                   
    const image=new Image();image.alt='';let svg=false;
    image.onload=()=>{
      if(!card.isConnected)return;
      card.querySelector('.vpp-choice-art,.vpp-theme-preview,.lego-ability-art')?.remove();
      const art=document.createElement('span');art.className=card.classList.contains('lego-ability-choice')?'lego-ability-art':'vpp-choice-art';art.append(image);card.prepend(art);
      card.classList.remove('choice-compact','no-ability-art');card.classList.add('has-art');
    };
    image.onerror=()=>{if(!svg){svg=true;image.src=directory+asset+'.svg';}};
    image.src=directory+asset+'.png';
  };
})();
