// Stead: the place itself. Land, light, sky, mountains, camera and drawing.
import * as T from './three.module.min.js';
import { baby, objGeo, cropGeo, flowerOf, grassTuft, beast, person, crownGeo, butterfly, itemGeo, scaffold, rng } from './models.js';
import { houseX,topOf,famSign,roomGeo,windowsOf } from './rooms.js';
import { THINGS,NX,NZ,PS,HALF,WL,RIVER,riverX,river,px,pz,parcelOf } from './data.js';
export { HALF,parcelOf };

const S=(a,b,v)=>{ v=Math.min(1,Math.max(0,(v-a)/(b-a))); return v*v*(3-2*v) };
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const X1=NX-HALF, Z1=NZ-HALF, outside=(x,z)=>Math.max(-HALF-x,x-X1,-HALF-z,z-Z1); // how far past the edge of the map
const wet=(x,z)=>Math.min(Math.abs(x-riverX(z))-RIVER, Math.hypot((x+38)/1.35,(z+6))-7.5);   // <0 means water
export function ground(x,z){
  let h=.3*Math.sin(x*.13+1)*Math.cos(z*.11)+.18*Math.sin(x*.07-z*.09);
  const e=Math.hypot(Math.max(0,x-X1-1,-HALF-1-x),Math.max(0,Math.abs(z)-26));
  if(e>0) h+=S(0,36,e)*(3.6+2.6*Math.sin(x*.07+.6)*Math.cos(z*.061)+1.3*Math.sin(x*.17+z*.13));
  const w=wet(x,z); if(w<6) h=lerp(Math.max(h,-.06),h,S(1.5,6,w)); // banks stay above the water
  return w<0?lerp(WL,-1.05,S(0,1.2,-w)):w<1.3?lerp(WL,h,S(0,1.3,w)):h;
}
export const surface=(x,z)=>Math.max(ground(x,z),WL);
let deckFn=()=>null; export const setDeck=f=>deckFn=f;
export function standY(x,z){ const o=deckFn(Math.floor(x+HALF),Math.floor(z+HALF)); if(o&&THINGS[o.k].cross&&!o._hidden){ const c=centre(o),t=Math.min(1,Math.max(0,(x-c[0])/c[3]+.5)); return c[1]+THINGS[o.k].deck+THINGS[o.k].arch*Math.sin(t*Math.PI) } return Math.max(ground(x,z),WL-.2) }

// ---------------------------------------------------------------- shared shader pieces: the gentle curve of the world, wind, and evening glow
export const U={ uTime:{value:0}, uFwd:{value:new T.Vector2(0,-1)}, uTgt:{value:new T.Vector2()}, uBend:{value:.0066}, uNight:{value:0}, uWind:{value:1} };
const CURVE=`uniform vec2 uFwd,uTgt; uniform float uBend,uTime,uWind; float curve(vec2 p){ float d=max(0.,dot(p-uTgt,uFwd)); return uBend*d*d; }`;
function patch(m){ m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec2 aux; varying float vGl;\n${CURVE}`)
   .replace('#include <project_vertex>',`vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;
    #endif
    wp=modelMatrix*wp; if(aux.x>0.){ float ph=wp.x*.35+wp.z*.28; float g=.6+.4*sin(uTime*.35+wp.x*.06); wp.x+=aux.x*g*uWind*(sin(uTime*1.25+ph)*.055+sin(uTime*2.7+ph*2.3)*.018); wp.z+=aux.x*g*uWind*cos(uTime*1.05+ph)*.03; }
    wp.y-=curve(wp.xz); vGl=aux.y; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGl; uniform float uNight;');
  if(m.vertexColors&&s.fragmentShader.includes('#include <emissivemap_fragment>')) s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*vGl*(.12+uNight*.95);');
 }; return m }
export const curveAt=(x,z)=>{ const d=Math.max(0,(x-U.uTgt.value.x)*U.uFwd.value.x+(z-U.uTgt.value.y)*U.uFwd.value.y); return U.uBend.value*d*d };

let ren,scene,cam,sun,hemi,mat,ghostMat,W=1,H=1,canvas;
export const view={ x:0,z:2,D:27,yaw:.0,tilt:0, tx:0,tz:2,tD:27,tyaw:0,ttilt:0, vx:0,vz:0 };
export const time={ h:9.5, rain:0, rainT:0 };
const M4=new T.Matrix4(),Q=new T.Quaternion(),P3=new T.Vector3(),S3=new T.Vector3(),EU=new T.Euler();
const place=(x,y,z,ry=0,s=1,rx=0,rz=0,sy)=>M4.compose(P3.set(x,y,z),Q.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(s,sy??s,s));

// ---------------------------------------------------------------- batches: many copies, one draw
class Batch{
  constructor(geo,m=mat,cast=true,recv=true){ this.geo=geo;this.m=m;this.cast=cast;this.recv=recv;this.cap=0;this.n=0;this.mesh=null }
  need(n){ if(n<=this.cap) return; const cap=Math.max(8,Math.ceil(n*1.5)), old=this.mesh, me=new T.InstancedMesh(this.geo,this.m,cap); me.frustumCulled=false; me.castShadow=this.cast; me.receiveShadow=this.recv; me.instanceMatrix.setUsage(T.DynamicDrawUsage); if(old){ me.instanceMatrix.array.set(old.instanceMatrix.array.subarray(0,this.n*16)); scene.remove(old); old.dispose() } scene.add(me); this.mesh=me; this.cap=cap }
  begin(){ this.n=0 } push(m){ this.need(this.n+1); this.mesh.setMatrixAt(this.n++,m) }
  end(){ if(!this.mesh) return; this.mesh.count=this.n; this.mesh.visible=this.n>0; this.mesh.instanceMatrix.needsUpdate=true }
}

// scattered things: positions are fixed, and only those in view are drawn
class Field{
  constructor(geo,L,cast,tag={}){ Object.assign(this,tag); this.L=L; this.n=L.length; this.M=new Float32Array(this.n*16); this.on=new Uint8Array(this.n).fill(1); L.forEach(([x,z,a,s,dy],i)=>this.M.set(place(x,ground(x,z)+(dy||0),z,a,s).elements,i*16)); this.b=new Batch(geo,mat,cast,true); this.b.need(this.n) }
  cull(cx,cz,fx,fz,t,far){ const o=this.b.mesh.instanceMatrix.array,M=this.M; let n=0; for(let i=0;i<this.n;i++){ if(!this.on[i]) continue; const k=i*16,dx=M[k+12]-cx,dz=M[k+14]-cz,f=dx*fx+dz*fz; if(f<-4||f>far) continue; if(Math.abs(dx*fz-dz*fx)>(f+4)*t+4.5) continue; for(let j=0;j<16;j++) o[n*16+j]=M[k+j]; n++ } this.b.n=n; this.b.end() }
}
const fields=[]; let cullAt=[1e9,0,0,0];
// is a building anywhere near the picture? Generous at the edges, so long shadows and tall roofs never pop in.
const seen={far:0}, inView=(x,z)=>{ if(!seen.far) return true; const dx=x-seen.x,dz=z-seen.z,f=dx*seen.fx+dz*seen.fz; return f>-9&&f<seen.far&&Math.abs(dx*seen.fz-dz*seen.fx)<(Math.max(0,f)+4)*seen.t+9 };
function cullFields(){ const p=cam.position,v=view; if(Math.abs(p.x-cullAt[0])+Math.abs(p.z-cullAt[1])<1.6&&Math.abs(v.yaw-cullAt[2])<.04&&Math.abs(v.D-cullAt[3])<2) return; cullAt=[p.x,p.z,v.yaw,v.D]; const fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw),t=Math.tan(cam.fov*Math.PI/360)*cam.aspect*1.12; Object.assign(seen,{x:p.x,z:p.z,fx,fz,t,far:v.D*3.6+26}); for(const k of groups.keys()) dirty.add(k); for(const f of fields) f.cull(p.x,p.z,fx,fz,t,f.far?v.D*3.6+20:v.D*2.5+14) }

// ---------------------------------------------------------------- set up
export function init(cv){
  canvas=cv; ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}); ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFShadowMap; ren.toneMapping=T.NoToneMapping;
  scene=new T.Scene(); scene.fog=new T.Fog('#dcecf0',40,100); cam=new T.PerspectiveCamera(45,1,.3,900);
  mat=patch(new T.MeshLambertMaterial({vertexColors:true})); ghostMat=patch(new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.82}));
  sun=new T.DirectionalLight('#fff',2.8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0006; sun.shadow.normalBias=.035; scene.add(sun,sun.target); hemi=new T.HemisphereLight('#fff','#888',1.6); scene.add(hemi);
  sky(); terrain(); waterMesh(); extras(); resize();
}
let ratio=Math.min(2,self.devicePixelRatio||1);
export function resize(){ W=canvas.clientWidth||innerWidth; H=canvas.clientHeight||innerHeight; ren.setPixelRatio(ratio); ren.setSize(W,H,false); cam.aspect=W/H; cam.fov=W>H?36:45; cam.updateProjectionMatrix() }
let slow=0; export function pace(ms){ slow=ms>30?slow+1:Math.max(0,slow-2); if(slow>70&&ratio>1.1){ ratio=Math.max(1,ratio-.35); slow=0; resize() } }

// ---------------------------------------------------------------- sky and mountains. They always sit on the curved horizon.
const HOR=[0]; let back,skyM,mtU;
function sky(){
  skyM=new T.ShaderMaterial({ side:T.BackSide, depthWrite:false, depthTest:false, fog:false, uniforms:{ top:{value:new T.Color()},hor:{value:new T.Color()},sunC:{value:new T.Color()},sunD:{value:new T.Vector3()},slope:{value:0},uNight:U.uNight,uTime:U.uTime,rain:{value:0} },
    vertexShader:`varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }`,
    fragmentShader:`varying vec3 d; uniform vec3 top,hor,sunC,sunD; uniform float slope,uNight,uTime,rain; float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
     void main(){ vec3 n=normalize(d); float e=n.y/length(n.xz)+slope; vec3 c=mix(hor,top,smoothstep(0.,.62,e)); vec2 sd=normalize(sunD.xz); float az=dot(normalize(n.xz),sd); c+=sunC*pow(max(az,0.),14.)*exp(-abs(e-.06)*7.)*.32*(1.-uNight)*(1.-rain);
      float a=atan(n.x,n.z); vec2 g=vec2(a*46.,e*46.); vec2 id=floor(g); float r=hs(id); float st=smoothstep(.16,.0,length(fract(g)-.5-.3*vec2(hs(id+3.)-.5,hs(id+7.)-.5)))*step(.88,r)*(.55+.45*sin(uTime*(1.+r*2.)+r*40.)); c+=st*uNight*(1.-rain)*smoothstep(.02,.2,e)*vec3(1.,.97,.88);
      gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
     }` });
  const dome=new T.Mesh(new T.SphereGeometry(10,32,20),skyM); dome.frustumCulled=false; dome.renderOrder=-10; scene.add(dome);
  back=new T.Group(); scene.add(back); mtU={ sunD:{value:new T.Vector3()},sunC:{value:new T.Color()},amb:{value:new T.Color()},haze:{value:new T.Color()} };
  // [radius, base height, extra height, haze, rock, light rock, snow line, seed]
  [[330,40,66,.36,'#6f7fb0','#a39cc4',.55,3],[262,17,34,.26,'#6c7fa0','#a994b4',.97,11],[205,8,15,.1,'#5d8a62','#93b46c',9,23]].forEach(([rad,b0,b1,hz,c0,c1,snow,seed],li)=>{
    const seg=li===2?300:330, rows=li===2?5:11, ridge=[], r=rng(seed), f=a=>{ const n=k=>Math.sin(a*k+seed*k*1.7); const v=li<2?.42+.3*n(5)+.3*(1-2*Math.abs(n(9)))+.16*(1-2*Math.abs(n(21)))+.07*n(47):.5+.26*n(6)+.2*n(13)+.1*n(29); return b0+b1*Math.max(0,v)*(li<2?1:.8) };
    const pos=[],col=[],nor=[],V=[]; for(let i=0;i<=seg;i++){ const a=i/seg*Math.PI*2, hh=f(i===seg?0:a)*(1+(li<2?.1:.06)*(hash1(i%seg+seed)-.5)); V.push([]); for(let j=0;j<=rows;j++){ const t=j/rows, w=(j===0||j===rows)?0:(hash1((i%seg)*7+j*31+seed)-.5), aa=a+w*.014, sp=Math.abs(Math.sin(a*(li<2?17:11)+seed+1.6*Math.sin(t*2.6+a*5)))+.5*Math.abs(Math.sin(a*41+seed*2-t*3.1)), rr=rad*(1-(1-t)*(.2+.09*sp)+.012*w); V[i].push([Math.sin(aa)*rr,hh*Math.pow(t,1.15)+(t>0&&t<1?w*hh*.16:0),Math.cos(aa)*rr,t]) } }
    const C0=new T.Color(c0),C1=new T.Color(c1),SN=new T.Color('#fbfbff'),c=new T.Color(),A=new T.Vector3(),Bv=new T.Vector3(),Cc=new T.Vector3();
    const tri=(p,q,s)=>{ A.set(...p.slice(0,3));Bv.set(...q.slice(0,3));Cc.set(...s.slice(0,3)); const n=Bv.clone().sub(A).cross(Cc.clone().sub(A)).normalize(); if(n.x*A.x+n.z*A.z>0) n.negate(); const y=(p[1]+q[1]+s[1])/3, t=y/(b0+b1); c.copy(C0).lerp(C1,clamp(t*1.5+(r()-.5)*.3,0,1)); if(t+(r()-.5)*.13>snow) c.copy(SN).multiplyScalar(.93+r()*.07); [p,q,s].forEach(v=>{ pos.push(v[0],v[1],v[2]); nor.push(n.x,n.y,n.z); col.push(c.r,c.g,c.b) }) };
    for(let i=0;i<seg;i++) for(let j=0;j<rows;j++){ const p=V[i][j],q=V[i+1][j],s=V[i+1][j+1],u=V[i][j+1]; tri(p,q,s); tri(p,s,u) }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new T.Float32BufferAttribute(nor,3)); g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const m=new T.ShaderMaterial({ side:T.DoubleSide, fog:false, uniforms:{...mtU,hz:{value:hz},hh:{value:b0+b1}}, vertexShader:`attribute vec3 color; varying vec3 c,n; varying float y; void main(){ c=color; n=normal; y=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:`varying vec3 c,n; varying float y; uniform vec3 sunD,sunC,amb,haze; uniform float hz,hh; void main(){ vec3 l=c*(amb+sunC*max(0.,dot(normalize(n),sunD))*.9); float k=clamp(hz+.55*(1.-smoothstep(0.,hh*.55,y)),0.,.94); gl_FragColor=vec4(mix(l,haze,k),1.);
#include <colorspace_fragment>
      }` });
    const me=new T.Mesh(g,m); me.frustumCulled=false; me.renderOrder=-9+li; me.userData.rad=rad; back.add(me);
  });
  // slow clouds
  const cg=new T.IcosahedronGeometry(1,2), cm=new T.MeshBasicMaterial({color:'#fff',fog:false}); clouds=new T.InstancedMesh(cg,cm,60); clouds.frustumCulled=false; clouds.renderOrder=-8.5; back.add(clouds);
}
let clouds; const hash1=n=>{ const s=Math.sin(n*127.1)*43758.5453; return s-Math.floor(s) };

// ---------------------------------------------------------------- land
let land,landCol,ownedSet=new Set();
function terrain(){
  const n=220,R=112,f=u=>R*(.42*u+.58*u*u*u),P=[],I=[]; for(let j=0;j<=n;j++) for(let i=0;i<=n;i++){ const x=f(i/n*2-1)+10,z=f(j/n*2-1); P.push(x,ground(x,z),z) }
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1; (i+j)%2?I.push(a,c,b,b,c,d):I.push(a,c,d,a,d,b) }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('color',new T.BufferAttribute(new Float32Array(P.length),3)); land=new T.Mesh(g,mat); land.receiveShadow=true; land.frustumCulled=false; scene.add(land); paint();
}
function paint(){
  const p=land.geometry.attributes.position,c=land.geometry.attributes.color,A=new T.Color('#8cbf5c'),A2=new T.Color('#aed070'),Wd=new T.Color('#7dae58'),Wd2=new T.Color('#a5c468'),Hz=new T.Color('#a98bb0'),Sd=new T.Color('#cdbf94'),Mu=new T.Color('#6d8f78'),k=new T.Color();
  for(let i=0;i<p.count;i++){ const x=p.getX(i),z=p.getZ(i); const own=ownedSet.has(parcelOf(Math.floor(x+HALF),Math.floor(z+HALF)));
    const n1=.5+.5*Math.sin(x*.31+Math.sin(z*.23)*1.7)*Math.cos(z*.27+Math.sin(x*.17)*1.4), n2=.5+.5*Math.sin(x*1.1+z*.7)*Math.sin(z*1.3-x*.4);
    if(own) k.copy(A).lerp(A2,n1*.75+n2*.25); else { k.copy(Wd).lerp(Wd2,n1*.7+n2*.3); const e=outside(x,z)+25; const hz=S(.62,.9,.5+.5*Math.sin(x*.09+2)*Math.cos(z*.083+1)+.12*n2)*S(24,40,e)*.62; k.lerp(Hz,hz) }
    const w=wet(x,z); if(w<1) k.lerp(Sd,(1-S(.1,1,w))*.85); if(w<-.1) k.lerp(Mu,.75); c.setXYZ(i,k.r,k.g,k.b) }
  c.needsUpdate=true;
}
export function setOwned(list){ ownedSet=new Set(list); if(land) paint(); scatterShow() }
function waterMesh(){
  const m=patch(new T.MeshLambertMaterial({color:'#fff',vertexColors:true,transparent:true,opacity:.9})); const old=m.onBeforeCompile; m.onBeforeCompile=s=>{ old(s); s.vertexShader=s.vertexShader.replace('varying float vGl;','varying float vGl; varying vec2 vW;').replace('vGl=aux.y;','vGl=0.; vW=wp.xz;'); s.fragmentShader=s.fragmentShader.replace('varying float vGl;','varying float vGl; varying vec2 vW; uniform float uTime;').replace('#include <color_fragment>','#include <color_fragment>\n float rp=sin(vW.y*1.5-uTime*1.5+sin(vW.x*1.9+uTime*.3)*1.5)*sin(vW.x*2.3+sin(vW.y*.5-uTime*.4)*1.8); diffuseColor.rgb+=smoothstep(.72,.98,rp)*.3;') };
  const P=[],C=[],I=[],deep=new T.Color('#5a9fb0'),pale=new T.Color('#a5d2cf'),q=(a,b,c=deep)=>{ P.push(a,WL,b); C.push(c.r,c.g,c.b) }; for(let i=0;i<=200;i++){ const z=-100+i; [-2.15,-1.1,1.1,2.15].forEach((o,k)=>q(riverX(z)+o,z,k%3?deep:pale)); if(i<200) for(let k=0;k<3;k++){ const a=i*4+k; I.push(a,a+4,a+1,a+1,a+4,a+5) } }
  const s=P.length/3; q(-38,-6); for(let i=0;i<=40;i++){ const a=i/40*Math.PI*2; q(-38+Math.cos(a)*9.6*1.35,-6+Math.sin(a)*9.6); if(i<40) I.push(s,s+2+i,s+1+i) }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('color',new T.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals(); const me=new T.Mesh(g,m); me.frustumCulled=false; me.receiveShadow=true; scene.add(me);
}

// ---------------------------------------------------------------- wild things: flowers, grass and trees that grow by themselves
const scat=[]; let busyFn=()=>false;
function extras(){
  const r=rng(77); const kinds=[['daisy',0],['poppy',0],['lupine','heather'],['lupine','rose'],['pinky','heather'],['butter',0],['bell',0],['pinky','rose']];
  const field=(x,z,i)=>.5+.5*Math.sin(x*.21+i*1.9)*Math.cos(z*.19+i*2.7); // each kind has its own drifts
  kinds.forEach(([k,c],i)=>{ const L=[]; let t=0; while(L.length<820&&t++<19000){ const near=r()<.62, x=(r()-.5)*(near?78:132)+10, z=(r()-.5)*(near?58:112); if(r()>Math.pow(field(x,z,i),2.6)) continue; if(wet(x,z)<.6) continue; L.push([x,z,r()*6.3,.8+r()*.55]) } scat.push(new Field(flowerOf(k,i+2,c||undefined),L,false,{flower:1})) });
  for(let v=0;v<2;v++){ const L=[]; while(L.length<2100){ const x=(r()-.5)*80+10,z=(r()-.5)*60; if(wet(x,z)<.5) continue; L.push([x,z,r()*6.3,.7+r()*.5]) } scat.push(new Field(grassTuft(v+1,.17,5),L,false,{short:1})) }
  for(let v=0;v<2;v++){ const L=[]; while(L.length<2200){ const x=(r()-.5)*116+10,z=(r()-.5)*96; if(wet(x,z)<.3) continue; L.push([x,z,r()*6.3,.8+r()*.7]) } scat.push(new Field(grassTuft(v+5,.36,6,'#7d9c50','#cdd68c'),L,false,{tall:1})) }
  // trees on the hills
  const F={pine:[],birch:[],rowan:[],boulder:[],heather:[]}; let g=0; while(g++<1000){ const x=(r()-.5)*200+10,z=(r()-.5)*190; if(outside(x,z)<2.5||wet(x,z)<1.4) continue; const dens=.5+.5*Math.sin(x*.12+1)*Math.cos(z*.1+.4); if(r()>dens*1.05) continue; const k=r()<.55?'pine':r()<.45?'birch':r()<.4?'rowan':r()<.4?'boulder':'heather'; F[k].push([x,z,r()*6.3,(k==='heather'?1.7:1)*(1+r()*.75)]) }
  for(const k in F) fields.push(new Field(objGeo(k,k==='heather'?'heather':''),F[k].map(q=>[...q,-.05]),k!=='heather',{far:1})); fields.push(...scat);
  // reeds and stones by the water
  const RK=[]; for(let i=0;i<70;i++){ const z=(r()<.5?-1:1)*(27+r()*50),s=r()<.5?-1:1,x=riverX(z)+s*(1.6+r()*1.3); RK.push([x,z,r()*6,.35+r()*.6,-.12]) } fields.push(new Field(objGeo('boulder'),RK,true));
  // glow pools under lights
  glowM=new T.ShaderMaterial({ transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U}, vertexShader:`${CURVE} varying vec2 u; void main(){ u=uv*2.-1.; vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); wp.y-=curve(wp.xz); gl_Position=projectionMatrix*viewMatrix*wp; gl_Position.z-=.4/gl_Position.w; }`, fragmentShader:`varying vec2 u; uniform float uNight; void main(){ float d=1.-min(1.,length(u)); gl_FragColor=vec4(vec3(1.,.66,.3)*d*d*.62*uNight,1.); }` });
  glow=new Batch(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),glowM,false,false);
  // floating seeds by day, fireflies by night
  const n=70,pp=[],sd=[]; for(let i=0;i<n;i++){ pp.push(r()*34,r()*4.2+.3,r()*34); sd.push(r()) } const pg=new T.BufferGeometry(); pg.setAttribute('position',new T.Float32BufferAttribute(pp,3)); pg.setAttribute('sd',new T.Float32BufferAttribute(sd,1));
  motes=new T.Points(pg,new T.ShaderMaterial({ transparent:true,depthWrite:false,uniforms:{...U,px:{value:1}}, vertexShader:`${CURVE} attribute float sd; uniform float px,uNight; varying float a; void main(){ vec3 p=position; p.x+=uTime*(.25+.3*sd)*(1.-uNight*.8)+sin(uTime*.6+sd*40.)*.6; p.z+=sin(uTime*.45+sd*70.)*.9; p.y=mix(p.y+sin(uTime*.5+sd*20.)*.5,.4+p.y*.35+sin(uTime*.7+sd*30.)*.25,uNight); vec2 o=mod(vec2(p.x,p.z)-uTgt+17.,34.)-17.; vec4 wp=vec4(o.x+uTgt.x,p.y,o.y+uTgt.y,1.); wp.y-=curve(wp.xz); vec4 mv=viewMatrix*wp; gl_Position=projectionMatrix*mv; a=mix(.55,.35+.65*pow(.5+.5*sin(uTime*1.6+sd*60.),3.),uNight); gl_PointSize=min(px*mix(26.+20.*sd,60.,uNight)/-mv.z,px*mix(5.,12.,uNight)); a*=smoothstep(3.,8.,-mv.z); }`, fragmentShader:`varying float a; uniform float uNight; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; vec3 c=mix(vec3(1.),vec3(1.,.86,.42),uNight); gl_FragColor=vec4(c,a*mix(smoothstep(1.,.2,d),pow(1.-d,2.)*1.5,uNight));
#include <colorspace_fragment>
  }` })); motes.frustumCulled=false; scene.add(motes);
  // rain
  const rp=[]; for(let i=0;i<420;i++){ const x=r()*36,y=r()*16,z=r()*36; rp.push(x,y,z,x-.05,y-.42,z) } const rg=new T.BufferGeometry(); rg.setAttribute('position',new T.Float32BufferAttribute(rp,3)); const tp=[]; for(let i=0;i<420;i++) tp.push(0,1); rg.setAttribute('e',new T.Float32BufferAttribute(tp,1));
  rain=new T.LineSegments(rg,new T.ShaderMaterial({ transparent:true,depthWrite:false,uniforms:{...U,k:{value:0}}, vertexShader:`${CURVE} attribute float e; varying float a; void main(){ vec3 p=position; float y0=p.y+e*.42; float y=mod(y0-uTime*9.,16.)-e*.42; vec2 o=mod(vec2(p.x+e*.05,p.z)-uTgt+18.,36.)-18.; o.x-=e*.05; vec4 wp=vec4(o.x+uTgt.x,y,o.y+uTgt.y,1.); wp.y-=curve(wp.xz); a=1.-e*.7; gl_Position=projectionMatrix*viewMatrix*wp; }`, fragmentShader:`varying float a; uniform float k; void main(){ gl_FragColor=vec4(.86,.93,1.,a*.5*k); }` })); rain.frustumCulled=false; rain.visible=false; scene.add(rain);
  // chimney smoke
  smoke=new T.InstancedMesh(new T.IcosahedronGeometry(.1,2),patch(new T.MeshBasicMaterial({color:'#fffdf8',transparent:true,opacity:.3,depthWrite:false})),48); smoke.frustumCulled=false; scene.add(smoke);
  // butterflies
  ['#f0b23c','#8fb4dc','#f7f3e6','#d98aa0'].forEach((c,i)=>{ const b=new Batch(butterfly(c),mat,false,false); for(let k=0;k<3;k++) flies.push({b,x:(r()-.5)*24,z:(r()-.5)*24,a:r()*6,t:r()*50}); flyB.push(b) });
  gridM=patch(new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.5})); sheenM=patch(new T.MeshBasicMaterial({color:'#fffbe0',transparent:true,opacity:.17,depthWrite:false})); tileM=patch(new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.5,depthWrite:false})); tile=new T.Mesh(new T.PlaneGeometry(1,1,3,3).rotateX(-Math.PI/2),tileM); tile.visible=false; tile.frustumCulled=false; tile.renderOrder=2; scene.add(tile);
}
let sheen,sheenM,glowM,glow,motes,rain,smoke,gridM,grid,tileM,tile; const flies=[],flyB=[];
export function setBusy(fn){ busyFn=fn } // tells the meadow which tiles are taken
export function scatterShow(){ for(const s of scat) s.L.forEach(([x,z],i)=>{ const ix=Math.floor(x+HALF),iz=Math.floor(z+HALF),p=parcelOf(ix,iz),own=ownedSet.has(p); s.on[i]=!((s.tall&&own)||(s.short&&p>=0&&!own)||(p>=0&&busyFn(ix,iz))||(s.flower&&own&&hash1(x*31+z)>.42)) }); cullAt[0]=1e9 }

// ---------------------------------------------------------------- objects on the land
const groups=new Map(), dirty=new Set(), objs=new Set(), pops=new Set(); let nowT=0;
export const sizeOf=(k,r)=>{ const d=THINGS[k]; return r%2?[d.d,d.w]:[d.w,d.d] };
export function centre(o){ const [w,d]=sizeOf(o.k,o.r||0); const x=o.x-HALF+w/2,z=o.z-HALF+d/2; const on=THINGS[o.k].on; let y; if(!on) y=ground(x,z); else if(on==='water') y=WL; else if(on==='across') y=(ground(x-w/2+.3,z)+ground(x+w/2-.3,z))/2; else { const s=(o.v?1:-1)*(w/2-.4); y=Math.max(ground(x+s,z),ground(x+s,z-d/2+.5),ground(x+s,z+d/2-.5)) } return [x,y,z,w,d] }
const lvl=o=>THINGS[o.k].mark?o.st||0:THINGS[o.k].up?o.lv||1:undefined, keyOf=o=>[o.k,o.c||'',o.c2||'',o.v||0,lvl(o)??''].join('|');
const flat=new Set(['path','gravel','boards']);
export function show(o,pop){ const k=keyOf(o); if(o._k!==k){ if(o._k) hide(o); o._k=k; let g=groups.get(k); if(!g){ g={b:new Batch(objGeo(o.k,o.c,o.c2,o.v,lvl(o)),mat,!flat.has(o.k)),L:new Set()}; groups.set(k,g) } g.L.add(o) } objs.add(o); dirty.add(k); if(pop){ o._t=nowT; pops.add(o) } }
export function hide(o){ const g=groups.get(o._k); if(g){ g.L.delete(o); dirty.add(o._k) } o._k=null; objs.delete(o) }
export function clear(){ for(const o of [...objs]) hide(o) }
export function touch(o){ if(o._k) dirty.add(o._k) }
function popScale(o){ if(o._t==null) return 1; const t=(nowT-o._t)/.55; if(t>=1){ o._t=null; pops.delete(o); return 1 } return 1+Math.sin(t*Math.PI*2.2)*.14*(1-t)-(1-t)**4*.5 }
function flush(){ for(const [k,g] of groups) if(g.L.size&&/^(rowboat|floatlight)/.test(k)) dirty.add(k); for(const o of pops) dirty.add(o._k); for(const k of dirty){ const g=groups.get(k); if(!g) continue; g.b.begin(); for(const o of g.L){ if(o._hidden) continue; const [x,y,z]=centre(o); if(!inView(x,z)) continue; const s=popScale(o),j=o.j||1; const fl=THINGS[o.k].on==='water'&&(o.k==='rowboat'||o.k==='floatlight'); g.b.push(place(x,y+(fl?Math.sin(nowT*1.1+x*3)*.025:0),z,-(o.r||0)*Math.PI/2+(o.a||0)+(fl?Math.sin(nowT*.5+z)*.06:0),s*j,0,fl?Math.sin(nowT*.9+x)*.045:0)) } g.b.end() } dirty.clear() }
// crops
const cropB=new Map(); export function drawCrops(beds){ for(const b of cropB.values()) b.begin(); for(const o of beds){ if(!o.crop||o._hidden) continue; const s=o.g>=1?2:o.g>=.42?1:0, t=s===2?1:s===1?.72+.28*(o.g-.42)/.58:.55+.45*o.g/.42, k=o.crop+s; let b=cropB.get(k); if(!b){ b=new Batch(cropGeo(o.crop,s),mat,true); cropB.set(k,b); b.begin() } const [x,y,z]=centre(o); b.push(place(x,y,z,-(o.r||0)*Math.PI/2,1,0,0,t)) } for(const b of cropB.values()) b.end() }
// little things to find in the grass
const findB=new Map(); export function drawFinds(L){ for(const b of findB.values()) b.begin(); for(const f of L){ let b=findB.get(f.k); if(!b){ b=new Batch(itemGeo(f.k),mat,true); findB.set(f.k,b); b.begin() } const x=f.x-HALF+.5,z=f.z-HALF+.5; b.push(place(x,ground(x,z)-.02,z,f.x,.85+.05*Math.sin(nowT*2+f.x))) } for(const b of findB.values()) b.end() }
// signposts for meadows you could open next
let signB; export function drawSigns(L){ signB=signB||new Batch(objGeo('sign'),mat,true); signB.begin(); L.forEach(([x,z])=>signB.push(place(x,ground(x,z),z,0,1.35))); signB.end() }

// ---------------------------------------------------------------- people and animals: drawn together, part by part
const parts=new Map(); const pushPart=(g,m)=>{ let b=parts.get(g); if(!b){ b=new Batch(g,mat,true); parts.set(g,b) } b.push(m) };
const G=new T.Matrix4(),A=new T.Matrix4(),X=new T.Matrix4(); const rotAt=(p,rx,ry=0,rz=0,s=1)=>A.compose(P3.set(p[0],p[1],p[2]),Q.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(s,s,s));
export function drawActors(list){
  for(const b of parts.values()) b.begin();
  for(const a of list){ if(a.hidden||!inView(a.x,a.z)) continue; const y=(a.wild||a.wet?WL:standY(a.x,a.z))+(a.up||0), sc=a.size||1, mv=a.mv||0, ph=a.ph||0;
    if(a.kind==='person'){ const g=person(a.look), bob=Math.abs(Math.sin(ph))*.03*mv, w=a.work||0, sit=a.sit?1:0;
      G.compose(P3.set(a.x,y+bob-(sit*.2),a.z),Q.setFromEuler(EU.set(w*.22,a.dir,Math.sin(ph)*.03*mv,'YXZ')),S3.set(sc,sc,sc));
      pushPart(g.body,G); pushPart(g.head,X.multiplyMatrices(G,rotAt([0,.89,0],Math.sin(nowT*.7+a.seed)*.05+w*.15,Math.sin(nowT*.4+a.seed*3)*.22*(1-mv),0,a.big||1)));
      [-1,1].forEach((s,i)=>{ pushPart(g.arm,X.multiplyMatrices(G,rotAt(g.arms[i],-Math.sin(ph)*s*.6*mv-w*(.9+.45*Math.sin(nowT*7+i)) -(a.wave&&i?2.6+Math.sin(nowT*9)*.25:0)-(a.carry?1.1:0),0,s*(.16+(a.wave&&i?.25:0))))); pushPart(g.leg,X.multiplyMatrices(G,rotAt(g.legs[i],Math.sin(ph)*s*.62*mv-(sit?1.4:0)))) });
      if(a.carry) { X.multiplyMatrices(G,rotAt([0,.5,.26],0,0,0,.62)); pushPart(itemGeo(a.carry),X) }
      continue }
    const g=beast(a.kind,a.coat), sl=a.sleep||0, hp=a.hop||0, gz=a.graze||0; const lift=(g.hop?Math.abs(Math.sin(ph*.5))*.12*mv:0)+hp*.16*Math.abs(Math.sin(nowT*8)); const drop=g.legs[0][1]*.72*sl;
    G.compose(P3.set(a.x,y+lift-drop,a.z),Q.setFromEuler(EU.set(g.hop?-Math.sin(ph*.5)*.18*mv:(a.pitch||0),a.dir,(a.roll||0)+(g.bob?Math.sin(ph)*.09*mv:0),'YXZ')),S3.set(sc,sc*(1+.012*Math.sin(nowT*1.8+a.seed)),sc));
    pushPart(g.body.g,G); const hr=g.bob?Math.sin(ph*2)*.05*mv:0;
    rotAt([g.head.p[0],g.head.p[1]-sl*.02,g.head.p[2]+hr],gz*(.75+.08*Math.sin(nowT*5+a.seed))+sl*.45+Math.sin(ph*2)*.04*mv,Math.sin(nowT*.5+a.seed*2)*.3*(1-gz)*(1-sl)*(1-mv),sl*.12); const Hm=X.multiplyMatrices(G,A).clone(); pushPart(g.head.g,Hm);
    if(a.crown){ pushPart(crownGeo(),X.multiplyMatrices(Hm,rotAt([g.top[0],g.top[1],g.top[2]],-.12,0,0,g.top[3]/.2))) }
    g.legs.forEach((p,i)=>pushPart(g.leg.g,X.multiplyMatrices(G,rotAt(p,Math.sin(ph+(i===0||i===3?0:Math.PI))*.55*mv-sl*1.35*(i<2?1:-1)))));
    if(g.wings&&(g.show||a.fl)) for(const q of [1,-1]) pushPart(g.wings.g,X.multiplyMatrices(G,rotAt([g.wings.p[0]*q,g.wings.p[1],g.wings.p[2]],0,q>0?0:Math.PI,a.fl?Math.sin(nowT*g.fs+a.seed)*.75+.1:.35+.3*Math.sin(nowT*2+a.seed))));
    if(g.tail) pushPart(g.tail.g,X.multiplyMatrices(G,rotAt(g.tail.p,0,g.wag?Math.sin(nowT*(9+hp*8))*.55*(1-sl):Math.sin(nowT*1.3+a.seed)*.25,Math.sin(nowT*1.1+a.seed)*.12)));
  }
  for(const b of parts.values()) b.end();
}
// moving pieces of buildings
const movers=new Map(); function mover(k,g){ let b=movers.get(k); if(!b){ b=new Batch(g(),mat,true); movers.set(k,b) } return b }
function drawMovers(){ for(const b of movers.values()) b.begin(); glow.begin(); const em=[];
  for(const o of objs){ if(o._hidden) continue; const d=THINGS[o.k]; if(!d) continue; const [x,y,z]=centre(o); if(!inView(x,z)&&o.k!=='balloon') continue; const ry=-(o.r||0)*Math.PI/2, c=Math.cos(ry),s=Math.sin(ry), at=(a,b)=>[x+a*c+b*s,z-a*s+b*c];
    if(o.k==='windmill'){ const [ax,az]=at(0,.62); mover('s'+o.c2,()=>objGeo('sails',o.c2)).push(place(ax,y+2.55,az,ry,1,0,nowT*.35)) }
    if(o.k==='watermill'){ const m=o.v?-1:1,wx=x+m*.95; mover('mw',()=>objGeo('millwheel')).push(place(wx,y+.12,z,0,1,-nowT*.55)); for(let i=0;i<4;i++){ const t=(nowT*.5+i/4)%1; mover('foam',()=>objGeo('foam')).push(place(wx+Math.sin(i*2.4)*.18,WL+.03,z+.45+t*1.5,i,(.5+t*.6)*(1-t*t))) } em.push([x-m*.95,y+2.35,z-.3,.5]) }
    if(o.k==='wheel'){ const m=o.v?-1:1,wx=x+m*.98; mover('ww',()=>objGeo('wheelturn')).push(place(wx,y+.16,z,0,1,-nowT*.5)); for(let i=0;i<4;i++){ const t=(nowT*.5+i/4)%1; mover('foam',()=>objGeo('foam')).push(place(wx+Math.sin(i*2.4)*.2,WL+.03,z+.5+t*1.6,i,(.5+t*.6)*(1-t*t))) } }
    if(o.k==='carousel') mover('cr'+o.c,()=>objGeo('carouseltop',o.c)).push(place(x,y,z,nowT*.32));
    if(o.k==='balloon'){ const t=(nowT/150+hash1(o.id||1))%1, up=t<.55?0:Math.sin((t-.55)/.45*Math.PI), far=up*up; mover('bl'+o.c+o.c2,()=>objGeo('balloontop',o.c,o.c2)).push(place(x+Math.sin(t*9)*far*9,y+.1+up*7+(up?Math.sin(nowT*.6)*.12:Math.abs(Math.sin(nowT*.7))*.03),z-Math.cos(t*7)*far*7,nowT*.04,1,0,Math.sin(nowT*.5)*.025)) }
    if(o.up&&!o.up.nice) mover('sc'+[d.w,d.d,d.h],()=>scaffold(d.w,d.d,Math.min(3.4,d.h))).push(place(x,Math.max(y,ground(x,z)),z,ry));
    if(o.k==='kiln') em.push([x,y+2.05,z,o.q&&o.q.length?1.3:.4]); if(o.k==='forge'){ const [ax,az]=at(-.45,-.15); em.push([ax,y+2.35,az,o.q&&o.q.length?1.3:.4]) } if(o.k==='lodge'){ const [ax,az]=at(.85,-.3); em.push([ax,y+2.7,az,.8]) } if(o.k==='tearoom'){ const [ax,az]=at(-.95,-.3); em.push([ax,y+2.35,az,.6]) }
    if(o.k==='cascade') for(let i=0;i<7;i++){ const t=(nowT*.55+i/7)%1; mover('foam',()=>objGeo('foam')).push(place(x+((i*.61)%1-.5)*2.3,WL+.03,z+.42+t*1.2,i,(.6+t*.5)*(1-t*t))) }
    if(o.k==='firepit'){ const f=1+.14*Math.sin(nowT*9+x)+.08*Math.sin(nowT*17); mover('f',()=>objGeo('flame')).push(place(x,y+.05,z,nowT*.6,1.35,0,0,f*1.4)); em.push([x,y+.6,z,.6]) }
    if(o.k==='cottage'){ const [ax,az]=at(.75+houseX(o.v),-.35); em.push([ax,y+(o.v?topOf(o.v)+.55:2.6)+.055*((o.lv||1)-1)*2,az,1]) } if(o.k==='family'){ const [ax,az]=at(-.25,-.35); em.push([ax,y+topOf(famSign(o.lv||1))+.5+.055*((o.lv||1)-1)*2,az,.8]) } if(o.k==='bakehouse'){ const [ax,az]=at(.5,-.2); em.push([ax,y+2.25,az,o.q&&o.q.length?1.2:.7]) } if(o.k==='tub'){ em.push([x,y+.6,z,.8]) } if(o.k==='yurt'){ const [ax,az]=at(-.5,-.4); em.push([ax,y+1.75,az,.6]) }
    if(U.uNight.value>.05){ if(d.light) glow.push(place(x,y+.06,z,0,o.k==='floatlight'?1.5:o.k==='tent'?2.6:o.k==='lantern'?2.1:2.7)); else if(o.k==='cottage'||d.fam||d.beds||d.shop||o.k==='barn'||o.k==='storehouse'||(d.mark&&o.st>2&&o.k!=='reservoir')||(o.lv>2&&d.up!=='bed')){ const [ax,az]=at(o.k==='cottage'?houseX(o.v):d.fam?-1:0,d.d/2+.1); glow.push(place(ax,ground(ax,az)+.06,az,0,2.1)) } } }
  for(const b of movers.values()) b.end(); glow.end();
  let i=0; for(const [x,y,z,k] of em){ for(let j=0;j<5&&i<48;j++){ const t=((nowT*.22+j/5+hash1(x+z))%1); smoke.setMatrixAt(i++,place(x+t*.7+Math.sin(t*6+x)*.08,y+t*1.5*k,z+Math.sin(t*4+j)*.1,j,(.25+t*1.35)*k*(t>.8?(1-t)*5:1))) } } smoke.count=i; smoke.instanceMatrix.needsUpdate=true;
}

// ---------------------------------------------------------------- placing
export function showGrid(on){ if(grid){ scene.remove(grid,sheen); grid.geometry.dispose(); sheen.geometry.dispose(); grid=null } if(!on) return; const Q=[]; for(const p of ownedSet){ const X=px(p)*PS-HALF,Z=pz(p)*PS-HALF; for(let a=0;a<PS;a++) for(let b=0;b<PS;b++){ const v=(i,j)=>Q.push(X+a+i,surface(X+a+i,Z+b+j)+.04,Z+b+j); v(0,0);v(0,1);v(1,0);v(1,0);v(0,1);v(1,1) } } const sg=new T.BufferGeometry(); sg.setAttribute('position',new T.Float32BufferAttribute(Q,3)); sheen=new T.Mesh(sg,sheenM); sheen.frustumCulled=false; sheen.renderOrder=1; scene.add(sheen); const P=[]; const pt=(a,b)=>P.push(a-HALF,surface(a-HALF,b-HALF)+.05,b-HALF); for(let x=0;x<=NX;x++) for(let z=0;z<=NZ;z++){ const o=(a,b)=>ownedSet.has(parcelOf(a,b)); if(z<NZ&&(o(x,z)||o(x-1,z))){ pt(x,z); pt(x,z+1) } if(x<NX&&(o(x,z)||o(x,z-1))){ pt(x,z); pt(x+1,z) } } const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); grid=new T.LineSegments(g,gridM); grid.frustumCulled=false; scene.add(grid) }
let ghost; export function setGhost(o,ok){ if(ghost){ scene.remove(ghost); ghost=null } tile.visible=false; if(!o) return; ghost=new T.Mesh(objGeo(o.k,o.c,o.c2,o.v,lvl(o)),ghostMat); ghost.frustumCulled=false; ghost.castShadow=true; const [x,y,z,w,d]=centre(o); ghost.position.set(x,y+.05,z); ghost.rotation.y=-(o.r||0)*Math.PI/2; scene.add(ghost); const p=tile.geometry.attributes.position; for(let i=0;i<p.count;i++){ const a=x+((i%4)/3-.5)*w,b=z+(((i/4)|0)/3-.5)*d; p.setXYZ(i,a,surface(a,b)+.07,b) } p.needsUpdate=true; tileM.color.set(ok?'#ffffff':'#f0a05a'); tileM.opacity=ok?.5:.7; tile.visible=true }

// ---------------------------------------------------------------- light through the day
const KEY=[ [0,'#1b2750','#52639a','#a9bdf2',1.15,'#6d80bd','#40524f',1.45,1],[5,'#26345f','#8a86b4','#a9bdf2',.9,'#7d8cc4','#4a5a52',1.45,.95],[6.3,'#7d9dd0','#f8cba8','#ffd0a6',2.3,'#cdd6ee','#94966f',1.85,.3],[8.2,'#78b2e6','#dcecee','#ffeccb',2.7,'#d3e4f5','#93a066',1.85,0],[13,'#6faee9','#d6edf4','#fff3da',3,'#d8e9fa','#98a56b',1.85,0],[17.4,'#7eaedd','#fae3bf','#ffdcaa',3,'#dadfee','#a3a56c',1.85,0],[19.3,'#8d93d2','#fbc0a4','#ffc7a2',2.7,'#d9cdec','#9a9a78',1.95,.3],[20.6,'#39427c','#9a83ae','#c9a8c8',.6,'#8c8fc6','#56615c',1.45,.85],[21.6,'#1f2b58','#5c6aa0','#a9bdf2',1.1,'#7284c0','#435550',1.45,1],[24,'#1b2750','#52639a','#a9bdf2',1.15,'#6d80bd','#40524f',1.45,1] ].map(k=>k.map((v,i)=>i&&typeof v==='string'?new T.Color(v):v));
const cT=new T.Color(),cH=new T.Color(),cS=new T.Color(),sd=new T.Vector3(),grey=new T.Color('#aebcc4'),grey2=new T.Color('#8499a8'),cW=new T.Color('#fff');
function light(dt){ const h=((time.h%24)+24)%24; let i=0; while(i<KEY.length-2&&KEY[i+1][0]<=h) i++; const a=KEY[i],b=KEY[i+1],t=S(0,1,(h-a[0])/(b[0]-a[0])),mixc=(o,n)=>o.copy(a[n]).lerp(b[n],t); mixc(cT,1);mixc(cH,2);mixc(cS,3); const r=time.rain; let si=lerp(a[4],b[4],t); const day=h>5.6&&h<20.4; if(day){ const u=(h-5.6)/14.8*Math.PI; sd.set(Math.cos(u)*.95,.3+Math.sin(u)*.85,.5) } else sd.set(-.45,.85,.45); sd.normalize(); si*=Math.min(1,Math.abs(h-5.6)/.5,Math.abs(h-20.4)/.5)*.9+.1; si*=1-r*.55;
  const nt=lerp(a[8],b[8],t); U.uNight.value=nt; cT.lerp(grey2,r*.6*(1-nt*.7)); cH.lerp(grey,r*.6*(1-nt*.7)); sun.color.copy(cS); sun.intensity=si; mixc(hemi.color,5); mixc(hemi.groundColor,6); hemi.intensity=lerp(a[7],b[7],t)*(1+.12*r);
  skyM.uniforms.top.value.copy(cT); skyM.uniforms.hor.value.copy(cH); skyM.uniforms.sunC.value.copy(cS); skyM.uniforms.sunD.value.copy(sd); skyM.uniforms.rain.value=r; scene.fog.color.copy(cH); mtU.haze.value.copy(cH); mtU.sunD.value.copy(sd); mtU.sunC.value.copy(cS).multiplyScalar(si*.34); mtU.amb.value.copy(hemi.color).multiplyScalar(.42*hemi.intensity/1.6); clouds.material.color.copy(cH).lerp(cW,.62*(1-nt)) }

// ---------------------------------------------------------------- camera
const tiltOf=D=>{ const t=clamp(Math.log(D/8)/Math.log(62/8),0,1); return lerp(20,50,t) };
export function updateCam(dt){ const v=view,k=1-Math.exp(-dt*9); v.tD=clamp(v.tD,8,62); v.tx=clamp(v.tx,-HALF-2,X1+2); v.tz=clamp(v.tz,-HALF-2,Z1+2); v.ttilt=clamp(v.ttilt,-14,26); v.x+=(v.tx-v.x)*k; v.z+=(v.tz-v.z)*k; v.D+=(v.tD-v.D)*k; v.yaw+=(v.tyaw-v.yaw)*k; v.tilt+=(v.ttilt-v.tilt)*k;
  const ti=clamp(tiltOf(v.D)+v.tilt,12,72)*Math.PI/180, gy=ground(v.x,v.z)+.6, hx=Math.cos(ti)*v.D, hy=Math.sin(ti)*v.D; const cx=v.x+Math.sin(v.yaw)*hx, cz=v.z+Math.cos(v.yaw)*hx; const cy=Math.max(gy+hy,ground(cx,cz)+1.2); cam.position.set(cx,cy,cz); cam.lookAt(v.x,gy,v.z); cam.updateMatrixWorld();
  U.uTgt.value.set(v.x,v.z); U.uFwd.value.set(-Math.sin(v.yaw),-Math.cos(v.yaw)); const bk=.2/v.D*(cam.fov/45); U.uBend.value=bk; const Hh=cy-ground(v.x,v.z), d=-hx+Math.sqrt(hx*hx+Hh/bk), slope=2*bk*d; HOR[0]=slope; skyM.uniforms.slope.value=slope;
  back.position.set(cx,cy,cz); back.children.forEach(m=>{ if(m.userData.rad) m.position.y=-m.userData.rad*(slope+.012) }); scene.fog.near=v.D*1.25; scene.fog.far=v.D*3.1+12;
  const s=clamp(v.D*.8,13,46); const sc=sun.shadow.camera; if(Math.abs(sc.right-s)>.5){ sc.left=sc.bottom=-s; sc.right=sc.top=s; sc.near=1; sc.far=160; sc.updateProjectionMatrix() } const tx=v.x-Math.sin(v.yaw)*s*.25,tz=v.z-Math.cos(v.yaw)*s*.25,sn=2*sc.right/2048*8; sun.target.position.set(Math.round(tx/sn)*sn,0,Math.round(tz/sn)*sn); sun.position.copy(sun.target.position).addScaledVector(sd,70); sun.target.updateMatrixWorld();
  motes.material.uniforms.px.value=ratio*H/844;
}
const V=new T.Vector3(); export function screen(x,y,z){ V.set(x,y-curveAt(x,z),z).project(cam); return [(V.x*.5+.5)*W,(-V.y*.5+.5)*H,V.z<1] }
export const perPixel=()=>view.D*2*Math.tan(cam.fov*Math.PI/360)/H;
const ray=new T.Raycaster(),nd=new T.Vector2(); export function rayAt(px,py){ nd.set(px/W*2-1,-(py/H*2-1)); ray.setFromCamera(nd,cam); return ray.ray }
export function hitGround(px,py){ const r=rayAt(px,py),o=r.origin,d=r.direction,f=t=>{ const x=o.x+d.x*t,z=o.z+d.z*t; return o.y+d.y*t-(surface(x,z)-curveAt(x,z)) }; let t=0,st=view.D/40; for(let i=0;i<260;i++){ const n=t+st; if(f(n)<0){ let a=t,b=n; for(let j=0;j<14;j++){ const m=(a+b)/2; f(m)<0?b=m:a=m } return [o.x+d.x*a,o.z+d.z*a,a] } t=n } return null }
export function hitBox(r,x,y,z,hw,h,hd){ y-=curveAt(x,z); let a=0,b=1e9; const go=(o,d,l,u)=>{ if(Math.abs(d)<1e-6) return o>=l&&o<=u; let t0=(l-o)/d,t1=(u-o)/d; if(t0>t1)[t0,t1]=[t1,t0]; a=Math.max(a,t0); b=Math.min(b,t1); return a<=b }; return go(r.origin.x,r.direction.x,x-hw,x+hw)&&go(r.origin.y,r.direction.y,y-.05,y+h)&&go(r.origin.z,r.direction.z,z-hd,z+hd)?a:null }

// ---------------------------------------------------------------- each frame
let indoors=null; export const goIn=f=>{ indoors=f; if(!f) cullAt[0]=1e9 }, stage=()=>({ren,W,H,blind:view.blind}), hours=()=>((time.h%24)+24)%24;
export function frame(dt){ nowT+=dt; U.uTime.value=nowT; U.uWind.value=1+time.rain*.7; light(dt); if(indoors) return indoors(dt,time.rain); updateCam(dt); cullFields(); flush(); drawMovers(); rain.visible=time.rain>.02; rain.material.uniforms.k.value=time.rain;
  for(const b of flyB) b.begin(); const dayl=1-U.uNight.value; if(dayl>.4&&time.rain<.3) for(const f of flies){ f.t+=dt; f.a+=Math.sin(f.t*.9)*dt*1.6; const sp=.7; f.x+=Math.sin(f.a)*sp*dt; f.z+=Math.cos(f.a)*sp*dt; if(Math.hypot(f.x-view.x,f.z-view.z)>20){ f.x=view.x+(hash1(f.t)-.5)*26; f.z=view.z+(hash1(f.t+3)-.5)*26 } const y=ground(f.x,f.z)+.75+.3*Math.sin(f.t*1.7), fl=Math.sin(f.t*16)*.95; f.b.push(place(f.x,y,f.z,f.a,1.35,0,fl)); f.b.push(M4.compose(P3.set(f.x,y,f.z),Q.setFromEuler(EU.set(0,f.a+Math.PI,-fl,'YXZ')),S3.set(1.35,1.35,-1.35)) && place(f.x,y,f.z,f.a+Math.PI,1.35,0,-fl)) } for(const b of flyB) b.end();
  let n=0; const slope=HOR[0]; for(let c=0;c<9;c++){ const a=c/9*Math.PI*2+nowT*.0022*(1+c%3*.3),R=280,el=.3+.2*hash1(c+5),s=.9+.9*hash1(c+9); for(let j=0;j<6;j++){ const o=(j-2.5)*.031*s; clouds.setMatrixAt(n++,place(Math.sin(a+o)*R,(el-slope)*R+Math.sin(j*1.9+c)*1.4*s,Math.cos(a+o)*R,a,(8.6-Math.abs(j-2.5)*1.7)*s,0,0,(3.9-Math.abs(j-2.5)*.95)*s)) } } clouds.count=n; clouds.instanceMatrix.needsUpdate=true;
  if(!view.blind) ren.render(scene,cam) }
export const heavy=()=>{ const L=[]; scene.traverse(m=>{ if(m.isInstancedMesh&&m.visible&&m.count){ const n=m.geometry.attributes.position.count/3; let k='?'; for(const [q,g] of groups) if(g.b.mesh===m) k=q; for(const [g,b] of parts) if(b.mesh===m) k='actor'; for(const f of fields) if(f.b.mesh===m) k='field'; for(const [q,b] of movers) if(b.mesh===m) k='mover '+q; L.push([k,Math.round(n),m.count,Math.round(n*m.count)]) } }); return L.sort((a,b)=>b[3]-a[3]) };
export const info=()=>({draws:ren.info.render.calls,tris:ren.info.render.triangles,ratio});
export const night=()=>U.uNight.value;

// ---------------------------------------------------------------- small pictures of things, for buttons and cards
const panes=new Map(), paneGeo=(w,h)=>{ const k=w+'x'+h; let g=panes.get(k); if(!g){ g=new T.PlaneGeometry(w,h); g.setAttribute('color',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[.62,.83,.9]),3)); panes.set(k,g) } return g };
let ir,is,ic,im; const pics=new Map();
function studio(){ const c=document.createElement('canvas'); c.width=c.height=176; ir=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true}); ir.setSize(176,176,false); is=new T.Scene(); const s=new T.DirectionalLight('#fff4e0',2.7); s.position.set(-2.2,3.4,3); is.add(s,new T.HemisphereLight('#eaf1fb','#b9b48c',1.95)); ic=new T.OrthographicCamera(-1,1,1,-1,.1,50); im=new T.MeshLambertMaterial({vertexColors:true}) }
function shoot(add,yaw=.5,pitch=.42,crop){ if(!ir) studio(); const g=new T.Group(); add((geo,p,r,s)=>{ const m=new T.Mesh(geo,im); if(p) m.position.set(...p); if(r) m.rotation.set(...r,'YXZ'); if(s) m.scale.setScalar(s); g.add(m) }); is.add(g); g.updateMatrixWorld(true); const bx=new T.Box3().setFromObject(g); if(crop) bx.min.y=lerp(bx.min.y,bx.max.y,crop); const c=bx.getCenter(new T.Vector3()); ic.position.set(c.x+Math.sin(yaw)*Math.cos(pitch)*12,c.y+Math.sin(pitch)*12,c.z+Math.cos(yaw)*Math.cos(pitch)*12); ic.lookAt(c); ic.updateMatrixWorld(); const v=new T.Vector3(); let e=0; for(let i=0;i<8;i++){ v.set(i&1?bx.max.x:bx.min.x,i&2?bx.max.y:bx.min.y,i&4?bx.max.z:bx.min.z).applyMatrix4(ic.matrixWorldInverse); e=Math.max(e,Math.abs(v.x),Math.abs(v.y)) } e*=.97; ic.left=ic.bottom=-e; ic.right=ic.top=e; ic.updateProjectionMatrix(); ir.render(is,ic); is.remove(g); return ir.domElement.toDataURL() }
const beastPose=(add,k,c,crown)=>{ const g=beast(k,c); add(g.body.g); add(g.head.g,g.head.p); g.legs.forEach(p=>add(g.leg.g,p)); if(g.tail) add(g.tail.g,g.tail.p); if(g.wings&&g.show) for(const q of [1,-1]) add(g.wings.g,[g.wings.p[0]*q,g.wings.p[1],g.wings.p[2]],[0,q>0?0:Math.PI,.45]); if(crown){ const t=g.top; add(crownGeo(),[g.head.p[0]+t[0],g.head.p[1]+t[1],g.head.p[2]+t[2]],[-.12,0,0],t[3]/.2) } };
const personPose=(add,l,big)=>{ const g=person(l); add(g.body); add(g.head,[0,big?.9:.89,0],null,big||1); [0,1].forEach(i=>{ add(g.arm,g.arms[i],[0,0,i?.2:-.2]); add(g.leg,g.legs[i]) }) };
export function pic(id){ let u=pics.get(id); if(u) return u; const [t,a,b,c,d,vv]=id.split(':'), T1=THINGS[a]||{}, L=d?+d:T1.mark?3:T1.up?1:undefined;
  if(t==='item') u=shoot(add=>add(itemGeo(a)),.45,.45); else if(t==='obj') u=shoot(add=>{ add(objGeo(a,b||undefined,c||undefined,T1.fence?10:a==='apple'?1:vv||0,L)); if(a==='wheel') add(objGeo('wheelturn'),[.98,.16,0]); if(a==='carousel') add(objGeo('carouseltop',b)); if(a==='balloon') add(objGeo('balloontop',b,c),[0,.1,0]); if(a==='windmill') add(objGeo('sails',c),[0,2.55,.62],[0,0,.4]); if(a==='watermill') add(objGeo('millwheel'),[.95,.12,0]); if(a==='bed') add(cropGeo('lavender',2)); if(a==='firepit') add(objGeo('flame'),[0,.05,0]) },.55,.5);
  else if(t==='room') u=shoot(add=>{ add(roomGeo(a,+b||1,c||'grass')); for(const [x,y,w,h] of windowsOf(a)) add(paneGeo(w,h),[x,y+h/2,-1.12]) },.16,.2); else if(t==='beast') u=shoot(add=>beastPose(add,a,b,c==='1'),.62,.26); else if(t==='person'){ const l=JSON.parse(id.slice(7)); u=shoot(add=>personPose(add,l),.35,.12,.46) } else if(t==='kid'){ const l=JSON.parse(id.slice(4)); u=shoot(add=>personPose(add,l,1.28),.35,.12,.4) } else if(t==='full'){ const l=JSON.parse(id.slice(5)); u=shoot(add=>personPose(add,l),.3,.1) } else if(t==='baby'){ const l=JSON.parse(id.slice(5)); u=shoot(add=>add(baby(l)),.3,.15) } else if(t==='look'){ const l=JSON.parse(id.slice(5)); return shoot(add=>personPose(add,l),.35,.12) }
  if(pics.size>400) pics.clear(); pics.set(id,u); return u }
// a bigger portrait for the app icon
export function portrait(w,fn){ if(!ir) studio(); ir.setSize(w,w,false); const u=fn(shoot,beastPose); ir.setSize(176,176,false); return u }
