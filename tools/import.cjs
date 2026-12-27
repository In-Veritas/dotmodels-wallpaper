// Optional. Rebuild the offline resources from a local In:Veritas checkout.
const path=require('node:path'),fs=require('node:fs'),zlib=require('node:zlib');
const source=path.resolve(process.argv[2]||'../in-veritas');
const web=path.resolve(__dirname,'../package/contents/web');
global.window=global;
require(source+'/assets/js/model-catalog.js');
for(const f of fs.readdirSync(web+'/rigs')) require(web+'/rigs/'+f);
require(web+'/core.js');
const ids=[];
for (const {id,asset,original,molecular,coral,pdb} of IN_VERITAS_CATALOG.models) {
  ids.push(id);
  require(path.join(source,asset+'.js'));
  const r=DOTMODELS[id+':spaced-2'];
  const {pointCount,parts,motion,bounds,units}=r.meta;
  const m={id,original,molecular,coral,pdb,pointCount,parts,motion,bounds,units,lengths:{}};
  const arrays=['positions','normals','colors','sizes','triangles','colorOrder'].filter(k=>r[k]).map(k=>{
    const a=Buffer.from(r[k],'base64');
    m.lengths[k]=a.length/4;
    return a;
  });
  const pack=()=>{
    const meta=Buffer.from(JSON.stringify(m));
    const head=Buffer.alloc(4+Math.ceil(meta.length/4)*4);
    head.writeUInt32LE(meta.length); meta.copy(head,4);
    return Buffer.concat([head,...arrays]);
  };
  const b=pack();
  const rig=Ocean.rig(Ocean.fromBytes(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)));
  const period=molecular?300:rig.config.period;
  const steps=Math.max(100,Math.ceil(period*(molecular?3:12)));
  const start=performance.now();
  for(let i=0;i<steps;i++){
    const t=i*period/steps;
    rig.update(t);
    m.fit=Ocean.measure(rig.positions,Ocean.view(m,t),m.fit);
  }
  if(!m.fit.every(Number.isFinite))throw Error(id);
  const zipped=zlib.gzipSync(pack(),{level:6});
  fs.writeFileSync(web+'/models/'+id+'.js','Ocean.receive("'+id+'","'+zipped.toString('base64')+'");\n');
  console.log(id, ((performance.now()-start)/steps).toFixed(2)+' ms',m.fit.map(n=>n.toFixed(3)).join(' '));
}
fs.writeFileSync(web+'/catalog.js','Ocean.ids = '+JSON.stringify(ids,null,2)+';\n');
