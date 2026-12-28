const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
global.window=global;
const web=path.resolve(__dirname,'../package/contents/web');
for(const f of fs.readdirSync(web+'/rigs'))require(web+'/rigs/'+f);
require(web+'/core.js');
require(web+'/catalog.js');
let last;
assert.equal(Ocean.interval,300000);
for(let round=0;round<1000;round++) {
  const ids=new Set();
  for(let i=0;i<Ocean.ids.length;i++) {
    const start=(round*Ocean.ids.length+i)*300000;
    const slot=Ocean.slot(Ocean.ids,start);
    assert.notEqual(slot.id,last);
    assert.equal(slot.id,Ocean.slot(Ocean.ids,start+299999).id);
    assert.equal(Ocean.slot(Ocean.ids,start+297000).opacity,.5);
    assert.equal(slot.opacity,1);
    ids.add(slot.id);
    last=slot.id;
  }
  assert.equal(ids.size,Ocean.ids.length);
}
Ocean.receive=(id,b64)=>{
  const raw=zlib.gunzipSync(Buffer.from(b64,'base64'));
  const m=Ocean.fromBytes(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
  assert.equal(m.id,id);
  assert.equal(m.pointCount*3,m.positions.length);
  const rig=Ocean.rig(m);
  let b;
  const n=m.coral?100:350;
  for(let i=0;i<n;i++) {
    const t=(i+.41)*300/n;
    rig.update(t);
    b=Ocean.measure(rig.positions,Ocean.view(m,t),b);
  }
  for(const ratio of [16/9,21/9,9/16,1,16/10]) {
    const matrix=Ocean.project(m.fit,ratio);
    const edge=Math.max(...b.map((v,i)=>Math.abs(v*matrix[(i%2)*5]-matrix[8+i%2])));
    assert(edge<=.783 && edge>.711,id+' '+ratio+' '+edge);
    const rotated=Ocean.measure(rig.positions,Ocean.view(m,3,1,.25));
    const manual=Ocean.project(rotated,ratio);
    const span=Math.max((rotated[2]-rotated[0])*manual[0],(rotated[3]-rotated[1])*manual[5]);
    assert(Math.abs(span/2-.765)<1e-6);
  }
  console.log('PASS',id,m.pointCount);
};
for(const id of Ocean.ids)require(web+'/models/'+id+'.js');
