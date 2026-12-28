"use strict";
(() => {
  const O=Ocean,canvas=document.querySelector('canvas');
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!gl)throw Error('WebGL 2 unavailable');
  const options=new URLSearchParams(location.search);
  const fixed=O.ids.includes(options.get('model'))?options.get('model'):null;
  const offset=Number(options.get('offset'))||0;
  let renderer=O.renderer(gl),model,rig,current=-1,pending=false,covered=false;
  let yaw=0,pitch=0,zoom=1,frames=0,alarm=0,frame=0,started=0,lost=false;
  // Plasma reports maximization even for see-through windows.
  const pauseWhenCovered=false;
  const frameMs=1000/30;
  let nextTick=0;
  const active=()=>!covered&&!document.hidden&&!lost;
  const clock=()=>O.slot(O.ids,Date.now()-offset);
  const resize=()=>{
    const scale=Math.min(devicePixelRatio,Math.sqrt(2073600/(innerWidth*innerHeight)));
    if(!innerWidth||!innerHeight)return;
    canvas.width=Math.max(1,Math.round(innerWidth*scale));
    canvas.height=Math.max(1,Math.round(innerHeight*scale));
  };
  resize();
  addEventListener('resize',resize);

  function load(id) {
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='models/'+id+'.js';
      let received=false;
      script.onload=script.onerror=()=>{
        script.remove();
        if(!received)reject(Error('Missing asset '+id));
      };
      O.receive=async(key,data)=>{
        if(key!==id)return;
        received=true;
        try {
          const raw=Uint8Array.fromBase64?Uint8Array.fromBase64(data):
            Uint8Array.from(atob(data),c=>c.charCodeAt(0));
          const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
          const m=O.fromBytes(await new Response(stream).arrayBuffer());
          if(m.id!==id)throw Error('Incorrect model');
          resolve(m);
        } catch(error){ reject(error); }
      };
      document.head.append(script);
    });
  }
  async function change(slot) {
    pending=true;
    try {
      const m=await load(fixed||slot.id);
      if(lost){pending=false;return;}
      model=m;
      rig=O.rig(m);
      renderer.load(m);
      yaw=pitch=0; zoom=1;
      current=slot.index;
      started=performance.now();
      nextTick=0;
      pending=false;
      tick();
      console.info('Ready',m.id,canvas.width,canvas.height,'WebGL2',gl.getError());
    } catch(e) {
      console.error(String(e),e.stack);
      pending=false;
      if(active())alarm=setTimeout(tick,15000);
    }
  }
  function stop() {
    clearTimeout(alarm); cancelAnimationFrame(frame);
    nextTick=0;
  }
  function wake() {
    stop();
    if(active()&&!pending)tick();
  }
  // Pace against the display clock, keeping the deadline independent of
  // the time spent updating the rig. Skip missed frames after a long stall.
  function animate(now) {
    if(!active())return;
    if(now+1<nextTick) {
      frame=requestAnimationFrame(animate);
      return;
    }
    tick(now);
  }
  function tick(now=performance.now()) {
    if(pending||lost)return;
    const slot=clock();
    if(current!==slot.index) {change(slot);return;}
    const t=slot.age;
    const age=options.has('still')||!active()?20:(performance.now()-started)/1000+.25;
    rig.update(t);
    const v=O.view(model,t,yaw,pitch);
    // Keep a stable camera for a full gait. Re-frame manually rotated poses.
    const box=(yaw||pitch)?O.measure(rig.positions,v):model.fit;
    const projection=O.project(box,canvas.width/canvas.height,zoom);
    renderer.draw(model,rig,t,age,slot.opacity,v,projection,zoom);
    frames++;
    if(!active()||options.has('still'))return;
    nextTick=(nextTick && now-nextTick<frameMs ? nextTick : now)+frameMs;
    frame=requestAnimationFrame(animate);
  }
  O.covered=value=>{
    if(!pauseWhenCovered && !options.has('pauseWhenCovered')) {
      if(value)console.info('Continuing playback behind window',Math.round(1000/frameMs),'fps target');
      return;
    }
    if(covered===value)return;
    covered=value;
    wake();
  };
  O.move=(x,y,w)=>{
    if(!active())return;
    yaw=(yaw-x*.007)%(2*Math.PI);
    pitch=Math.max(-1.75,Math.min(1.15,pitch+y*.007));
    zoom=Math.max(.4,Math.min(4,zoom*Math.exp(w*.0014)));
  };
  O.reset=()=>{yaw=pitch=0;zoom=1;};
  O.stats=()=>JSON.stringify({frames,time:performance.now(),current,id:model?.id,playing:active(),yaw,pitch,zoom});
  canvas.addEventListener('pointerdown',e=>canvas.setPointerCapture(e.pointerId));
  canvas.addEventListener('pointermove',e=>{if(e.buttons===1)O.move(e.movementX,e.movementY,0);});
  canvas.addEventListener('wheel',e=>O.move(0,0,-e.deltaY));
  canvas.addEventListener('dblclick',O.reset);
  document.addEventListener('visibilitychange',wake);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stop();});
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer=O.renderer(gl);current=-1;lost=false;wake();
  });
  tick();
})();
