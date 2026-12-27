                                                                       
(() => {
  const css=document.createElement('style');
  css.textContent=`#collection.virtual-collection{display:block;overflow-anchor:none;scrollbar-gutter:stable}
    .virtual-card-stage{position:relative;width:100%}
    #collection .virtual-card-cell{position:absolute;box-sizing:border-box}
    #collection .virtual-card-cell>.figure{box-sizing:border-box;width:100%;height:auto;margin:0}
    #collection.virtual-collection>.group-back{margin-bottom:10px}`;
  document.head.append(css);
  let current=null;
  window.setVirtualCollection=(items,render,header='',empty='No compatible items are available.')=>{
    current?.dispose();
    const root=document.getElementById('collection');root.classList.add('virtual-collection');
    root.innerHTML=header;root.scrollTop=0;
    if(!items.length){const el=document.createElement('div');el.className='empty-library';el.textContent=empty;root.append(el);current=null;return;}
    const stage=document.createElement('div');stage.className='virtual-card-stage';root.append(stage);
    const cells=new Map();let frame=0,columns=1,pitch=1,headerHeight=0,firstPaint=true,measureKey='',measuredHeight=0;
    function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
    function draw(){
      frame=0;if(!root.clientWidth||!root.clientHeight)return;
      const style=getComputedStyle(root),list=root.classList.contains('list-view');
      const width=root.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
      const size=list?width:Math.min(width,parseFloat(style.getPropertyValue('--picker-card-size'))||160);
      const gap=list?7:parseFloat(style.columnGap)||10;
      columns=list?1:Math.max(1,Math.floor((width+gap)/(size+gap)));
                                                                             
                                                        
      const key=[size,list,document.documentElement.dataset.theme,document.documentElement.dataset.buttonSize].join(':');
      if(key!==measureKey){
        const probe=document.createElement('div');probe.className='virtual-card-cell';
        Object.assign(probe.style,{width:size+'px',visibility:'hidden',pointerEvents:'none'});stage.append(probe);
        measuredHeight=1;
        for(const item of items.slice(0,24)){
          probe.innerHTML=render(item);
          const figure=probe.querySelector('.figure'),meta=figure?.querySelector('.figure-meta');
                                                                                 
          if(document.body.dataset.family!=='skylanders'&&figure&&meta&&!figure.classList.contains('catalog-category-card')&&!figure.querySelector('.figure-variant')){const variant=document.createElement('div');variant.className='figure-variant';variant.textContent='Original';meta.before(variant);}
          measuredHeight=Math.max(measuredHeight,probe.getBoundingClientRect().height);
        }
        probe.remove();measureKey=key;
      }
      const height=Math.ceil(measuredHeight);pitch=height+gap;
      headerHeight=stage.getBoundingClientRect().top-root.getBoundingClientRect().top+root.scrollTop;
      const rows=Math.ceil(items.length/columns);
      stage.style.height=Math.max(0,rows*pitch-gap)+'px';
      const start=Math.max(0,Math.floor((root.scrollTop-headerHeight)/pitch)-2);
      const end=Math.min(rows,Math.ceil((root.scrollTop+root.clientHeight-headerHeight)/pitch)+2);
      const lo=start*columns,hi=Math.min(items.length,end*columns);
      for(const [i,cell] of cells){
                                                                                  
        if((i<lo||i>=hi)&&!cell.contains(document.activeElement)){cell.remove();cells.delete(i);}
      }
      const left=Math.max(0,(width-(columns*size+(columns-1)*gap))/2);
      for(let i=lo;i<hi;i++){
        if(!cells.has(i)){
          const cell=document.createElement('div');cell.className='virtual-card-cell';cell.dataset.virtualIndex=i;
          cell.innerHTML=render(items[i]);
          const figure=cell.querySelector('.figure');if(figure&&figure.tabIndex<0)figure.tabIndex=0;
          const following=Array.from(stage.children).find(node=>Number(node.dataset.virtualIndex)>i);
          stage.insertBefore(cell,following||null);cells.set(i,cell);
          if(firstPaint&&!document.documentElement.classList.contains('minimal-animations')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
            cell.animate?.([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,delay:Math.min((i-lo)*18,180),fill:'backwards',easing:'ease-out'});
          }
        }
      }
      for(const [i,cell] of cells){
        Object.assign(cell.style,{left:(left+(i%columns)*(size+gap))+'px',top:(Math.floor(i/columns)*pitch)+'px',width:size+'px',height:height+'px'});
      }
      firstPaint=false;
    }
    function keydown(e){
      const cell=e.target.closest('.virtual-card-cell');if(!cell||e.target!==cell.querySelector('.figure'))return;
      const i=Number(cell.dataset.virtualIndex);
      const next=({ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+columns,ArrowUp:i-columns,Home:0,End:items.length-1})[e.key];
      if(next===undefined)return;e.preventDefault();
      const target=Math.max(0,Math.min(items.length-1,next));
      root.scrollTop=headerHeight+Math.floor(target/columns)*pitch;
      if(frame){cancelAnimationFrame(frame);frame=0;}draw();cells.get(target)?.querySelector('.figure')?.focus({preventScroll:true});
    }
    const resize=new ResizeObserver(schedule);resize.observe(root);
    const attributes=new MutationObserver(schedule);attributes.observe(root,{attributes:true,attributeFilter:['class','style']});
    root.addEventListener('scroll',schedule,{passive:true});stage.addEventListener('keydown',keydown);
    current={dispose(){cancelAnimationFrame(frame);resize.disconnect();attributes.disconnect();root.removeEventListener('scroll',schedule);stage.removeEventListener('keydown',keydown);}};
    draw();
  };
})();
