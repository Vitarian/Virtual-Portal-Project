(() => {
  const rgb=s=>({r:Number(s.r)||0,g:Number(s.g)||0,b:Number(s.b)||0});
  const mix=(a,b,t)=>({r:Math.round(a.r+(b.r-a.r)*t),g:Math.round(a.g+(b.g-a.g)*t),b:Math.round(a.b+(b.b-a.b)*t)});
  function hash(n){n=Math.imul(n+1,2654435761)>>>0;n^=n>>>13;return {r:n&255,g:(n>>>8)&255,b:(n>>>16)&255};}
  function sample(s,elapsed){
    const target=rgb(s),from=rgb({r:s.fromR,g:s.fromG,b:s.fromB});
    const time=Math.max(0,elapsed),duration=Math.max(1,Number(s.speedTicks)||1)*16;
    const count=Number(s.count)||0,finite=count>0&&count!==255;
    if(s.mode==='flash'){
      const on=Math.max(1,Number(s.onTicks)||1)*16,off=Math.max(1,Number(s.offTicks)||1)*16,cycle=on+off;
      if(finite&&time/cycle>=count)return target;
      return time%cycle<on?target:{r:0,g:0,b:0};
    }
    if(s.mode==='fade'){
      if(!count)return from;
      if(finite&&time/duration>=count)return count%2?target:from;
      return Math.floor(time/duration)%2?mix(target,from,time%duration/duration):mix(from,target,time%duration/duration);
    }
    if(s.mode==='random'){
      const step=Math.floor(time/duration);
      if(finite&&step>=count)return hash(count);
      return mix(step?hash(step):target,hash(step+1),time%duration/duration);
    }
    return target;
  }
  function transition(previous,incoming,now){
    const state={...incoming};
    const signature=JSON.stringify([state.mode||'solid',state.r,state.g,state.b,state.speedTicks,state.onTicks,state.offTicks,state.count]);
    if(previous&&previous.signature===signature)return previous;
    if(previous&&state.mode==='fade'){
      const current=sample(previous.state,now-previous.started);
      state.fromR=current.r;state.fromG=current.g;state.fromB=current.b;
    }
    return {state,signature,started:now};
  }
  globalThis.VPPLegoLights={sample,transition};
})();
