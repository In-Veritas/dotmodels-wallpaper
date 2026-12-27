"use strict";
(() => {
  const O=Ocean;
  const palette = {A:0x00deff,B:0xff4fa3,backbone:0x00deff,sidechain:0xff4fa3,
    disulfide:0xffd23f,water:0x91f55b,ion:0xb68aff,cofactor:0xffad55,ligand:0xff718d};
  function pigment(m) {
    if (!m.molecular) return m.colors;
    const c=new Float32Array(m.positions.length);
    for(const p of m.parts) {
      let key=p.category==='coordination'?'ion':p.category;
      if(m.id==='insulin' && ['backbone','sidechain'].includes(key)) key=p.chain;
      const color=palette[key]||0xeeeeee;
      for(let j=p.start*3;j<(p.start+p.count)*3;j+=3) {
        c[j]=(color>>16)/255; c[j+1]=((color>>8)&255)/255; c[j+2]=(color&255)/255;
      }
    }
    return c;
  }
  function compile(gl,vs,fs,names) {
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    const u={program};
    for (const n of names.split(' '))u[n]=gl.getUniformLocation(program,n);
    return u;
  }
  const positionGL=`
    layout(location=0) in vec3 position;
    uniform mat4 view,projection;
  `;
  // The mesh only occludes points on the reverse side. The tiny forward
  // offset keeps the front dots clear of their own triangles.
  const pointGL=positionGL+`
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 pigment;
    layout(location=3) in float radius;
    layout(location=4) in float birth;
    layout(location=5) in float order;
    uniform float t,diameter,opacity,age,mode;
    out vec4 light;
    void main() {
      vec4 p=view*vec4(position,1.);
      p.z+=.024;
      gl_Position=projection*p;
      vec3 n=mat3(view)*normal;
      float facing=dot(n,normalize(-p.xyz));
      float a=age-5.4*birth;
      if(facing<-.025 || a<=0.) {gl_Position=vec4(2.,2.,2.,1.);return;}
      float rim=1.-abs(facing);
      float diffuse=max(0.,dot(n,vec3(-.32,.60,.73)));
      float v=.53+.42*diffuse+.10*rim*rim;
      vec3 ink=vec3(v);
      if(mode==1.)ink*=.23+.77*pow(max(0.,dot(pigment,vec3(.2126,.7152,.0722))),.65);
      if(mode>=2.) {
        float timing=mode==2.?birth:order;
        float c=smoothstep(0.,1.6,age-5.9-timing*5.);
        ink=mix(ink,pigment*(.82+.19*diffuse),c);
      }
      float crest=1.-smoothstep(.1,.9,a);
      ink=mix(ink,vec3(1.),.45*crest);
      ink*=1.+.028*sin(t*.45+position.x*.65+position.z*.2);
      light=vec4(ink,opacity*smoothstep(0.,.55,a));
      gl_PointSize=clamp(diameter*radius*(1.+.22*crest),1.1,20.);
    }`;
  const fragment=`
    in vec4 light;
    out vec4 result;
    void main() {
      float r=length(gl_PointCoord*2.-1.);
      result=vec4(light.rgb,light.a*(1.-smoothstep(1.-min(.70,.68*fwidth(r)),1.02,r)));
    }`;
  const motesGL=`
    uniform float t,size;
    out vec4 light;
    void main() {
      float i=float(gl_VertexID);
      float depth=fract(i*.618+.2);
      float k=fract(i*.347+t/(19.+18.*depth));
      float y=fract(i*.773+.312)*1.95-.98+.03*sin(i+t*.45);
      gl_Position=vec4(k*2.15-1.08,y,depth*.8,1.);
      gl_PointSize=(1.35+3.1*(1.-depth))*size;
      light=vec4(.9,.95,1.,(.27+.25*(1.-depth))*smoothstep(0.,.15,min(k,1.-k)));
    }`;

  O.renderer=gl=>{
    const mesh=compile(gl,positionGL+'void main(){gl_Position=projection*(view*vec4(position,1.));}',
      'out vec4 f;void main(){f=vec4(0.);}', 'view projection');
    const points=compile(gl,pointGL,fragment,'view projection t diameter opacity age mode');
    const drift=compile(gl,motesGL,fragment,'t size');
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffers=Array.from({length:6},()=>gl.createBuffer());
    const faces=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,1);
    let mode;
    function load(m) {
      mode=m.molecular?2:m.coral?3:m.original?0:1;
      const birth=new Float32Array(m.pointCount);
      const v=O.view(m,0),p=m.positions;
      for(let i=0,j=0;i<birth.length;i++,j+=3) {
        const x=(p[j]*v[0]+p[j+2]*v[8])/(16-p[j]*v[2]-p[j+1]*v[6]-p[j+2]*v[10]);
        birth[i]=Math.max(0,Math.min(1,(x-m.fit[0])/(m.fit[2]-m.fit[0])));
      }
      const data=[p,m.normals,pigment(m),m.sizes,birth,m.colorOrder||birth];
      data.forEach((a,i)=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);
        gl.bufferData(gl.ARRAY_BUFFER,i<2?a.byteLength:a,i<2?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,i<3?3:1,gl.FLOAT,false,0,0);
      });
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.triangles,gl.STATIC_DRAW);
    }
    function draw(m,rig,t,age,opacity,view,projection,zoom) {
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const size=Math.max(.68,Math.min(1.25,Math.sqrt(w*h/2073600)));
      gl.viewport(0,0,w,h);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[0]);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,rig.positions);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[1]);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,rig.normals);
      const select=u=>{
        gl.useProgram(u.program);
        gl.uniformMatrix4fv(u.view,false,view);
        gl.uniformMatrix4fv(u.projection,false,projection);
      };
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      select(mesh);
      gl.colorMask(false,false,false,false);
      gl.drawElements(gl.TRIANGLES,m.triangles.length,gl.UNSIGNED_INT,0);
      gl.colorMask(true,true,true,true);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      select(points);
      gl.uniform1f(points.t,t);
      gl.uniform1f(points.mode,mode);
      gl.uniform1f(points.age,age);
      gl.uniform1f(points.opacity,opacity);
      const diameter=m.original?5.05:m.coral?4.0:m.molecular?4.0:4.8;
      gl.uniform1f(points.diameter,diameter*size*Math.sqrt(zoom));
      gl.drawArrays(gl.POINTS,0,m.pointCount);
      gl.useProgram(drift.program);
      gl.uniform1f(drift.t,(performance.now()/1000)%86400);
      gl.uniform1f(drift.size,size);
      gl.drawArrays(gl.POINTS,0,24);
    }
    return {load,draw};
  };
})();
