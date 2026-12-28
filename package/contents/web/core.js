"use strict";
// Shared by the asset compiler, the desktop renderer and the offline tests.
window.Ocean = (() => {
  const interval = 300000;
  const distance = 16;
  const clamp = x => Math.max(0, Math.min(1, x));
  function fade(x) {
    x = clamp(x);
    return x*x*(3-2*x);
  }

  // Shuffle by absolute time, so separate monitors, suspend and hidden windows
  // agree without a ticker in the background. Swapping the first two entries can
  // keep round boundaries from repeating the same specimen.
  function deck(ids, round) {
    let seed = Math.imul(round+1, 0x9e3779b1);
    const rand = n => {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return Math.floor(seed/4294967296*n);
    };
    const list = [...ids];
    for (let i=list.length-1;i>0;i--) {
      const j=rand(i+1);
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  let cachedRound, cachedIds, list;
  function slot(ids, now) {
    const index=Math.floor(now/interval), round=Math.floor(index/ids.length);
    if (cachedRound!==round || cachedIds!==ids) {
      cachedIds=ids;
      cachedRound=round;
      list=deck(ids,round);
      if (ids.length>2 && list[0]===deck(ids,round-1).at(-1))
        [list[0],list[1]]=[list[1],list[0]];
    }
    const age=(now-index*interval)/1000;
    return {index, id:list[index%ids.length], age, opacity:fade((interval/1000-age)/6)};
  }

  function rig(m) {
    const kind = m.motion?.kind;
    const Type = m.original ? DotmodelsSwimming : ({
      'whale-shark':DotmodelsWhaleSharkMotion, xenia:DotmodelsXeniaMotion,
      coral:DotmodelsCoralMotion, protein:DotmodelsProteinMotion
    })[kind] || DotmodelsNewMotion;
    return new Type(m);
  }
  function view(m,t,dx=0,dy=0) {
    const shark=m.id==='whale-shark';
    const yaw=dx+(m.molecular ? t*Math.PI/28 : shark ? -.72 : m.original ? -.43 : -.34);
    const pitch=dy+(shark ? .17 : m.coral ? .295 : .33);
    const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
    return new Float32Array([c,-s*v,s*u,0, 0,u,v,0, -s,-c*v,c*u,0, 0,0,-distance,1]);
  }
  function measure(p,v,b=[Infinity,Infinity,-Infinity,-Infinity]) {
    for(let i=0;i<p.length;i+=3) {
      const x=p[i],y=p[i+1],z=p[i+2];
      const w=distance-v[2]*x-v[6]*y-v[10]*z;
      const a=(v[0]*x+v[8]*z)/w,h=(v[1]*x+v[5]*y+v[9]*z)/w;
      b[0]=Math.min(b[0],a); b[2]=Math.max(b[2],a);
      b[1]=Math.min(b[1],h); b[3]=Math.max(b[3],h);
    }
    return b;
  }
  function project(b,aspect,zoom=1) {
    // Reserve space on both sides of the full motion envelope for the
    // point radii and the desktop panel. Apply manual zoom afterwards.
    const margin=.1175;
    const sx=2*(1-2*margin)*zoom/Math.max(b[2]-b[0],(b[3]-b[1])*aspect),sy=sx*aspect;
    const ox=sx*(b[0]+b[2])/2,oy=sy*(b[1]+b[3])/2;
    return new Float32Array([sx,0,0,0, 0,sy,0,0, ox,oy,-1.25,-1, 0,0,-9,0]);
  }
  function fromBytes(bytes) {
    const header = new DataView(bytes).getUint32(0,true);
    const m=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,header)));
    let start=4+Math.ceil(header/4)*4;
    for(const [name,n] of Object.entries(m.lengths)) {
      const Type=name==='triangles'?Uint32Array:Float32Array;
      m[name]=new Type(bytes,start,n);
      start+=n*4;
    }
    return m;
  }
  return {interval,slot,rig,view,measure,project,fromBytes,fade};
})();
