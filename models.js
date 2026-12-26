// Stead: every shape in the game, built from simple forms. No image files.
import * as T from './three.module.min.js';
import { PAL } from './data.js';

const TAU = Math.PI*2, R = Math.PI/180;
export const hex = c => PAL[c] || c;
export function rng(seed){ let s=(seed*2654435761)>>>0||1; return ()=>{ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296 } }
const hash = (x,y,z)=>{ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s) };
const mix = (a,b,t)=> '#'+new T.Color(hex(a)).lerp(new T.Color(hex(b)),t).getHexString();
export const shade = (c,k)=>{ const o=new T.Color(hex(c)); const h={}; o.getHSL(h); o.setHSL(h.h,h.s,Math.max(0,Math.min(1,h.l*k))); return '#'+o.getHexString() };

function mat(o){
  const m=new T.Matrix4();
  m.compose(new T.Vector3(o.x||0,o.y||0,o.z||0), new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')), new T.Vector3((o.s||1)*(o.sx||1),(o.s||1)*(o.sy||1),(o.s||1)*(o.sz||1)));
  return m;
}
function smooth(g){ // shared normals by position, so nothing shows a seam
  g=g.index?g.toNonIndexed():g; g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal,m=new Map(),k=i=>`${Math.round(p.getX(i)*500)},${Math.round(p.getY(i)*500)},${Math.round(p.getZ(i)*500)}`;
  for(let i=0;i<p.count;i++){const q=k(i),v=m.get(q)||[0,0,0];v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);m.set(q,v)}
  for(let i=0;i<p.count;i++){const v=m.get(k(i)),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}
  return g;
}

export class B {
  constructor(){ this.P=[];this.N=[];this.C=[];this.A=[];this.M=[new T.Matrix4()] }
  at(o,fn){ this.M.push(this.M[this.M.length-1].clone().multiply(mat(o))); fn(this); this.M.pop(); return this }
  // o: x y z rx ry rz s sx sy sz | top (colour at the top) sway glow flat bump j ao
  add(g,col,o={}){
    g=g.index?g.toNonIndexed():g.clone();
    if(o.bump){ const p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(hash(Math.round(x*50),Math.round(y*50)+(o.seed||0),Math.round(z*50))-.5)*o.bump; p.setXYZ(i,x*k,y*k,z*k) } }
    g.applyMatrix4(mat(o));
    if(o.flat) g.computeVertexNormals(); else if(o.bump||o.soft) g=smooth(g);
    const p=g.attributes.position; let lo=1e9,hi=-1e9; for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<lo)lo=y;if(y>hi)hi=y}
    const ao=o.ao??.82, c0=new T.Color(hex(col)), c1=new T.Color(hex(o.top||col)), c=new T.Color();
    g.applyMatrix4(this.M[this.M.length-1]);
    const n=g.attributes.normal, sw=o.sway||0, gl=o.glow||0;
    const p0=[]; // sway grows with height inside the part
    for(let i=0;i<p.count;i++){
      const wy=p.getY(i); this.P.push(p.getX(i),wy,p.getZ(i)); this.N.push(n.getX(i),n.getY(i),n.getZ(i)); p0.push(wy);
    }
    // gradient uses local height again
    lo=Math.min(...p0); hi=Math.max(...p0); const span=(hi-lo)||1;
    for(let i=0;i<p.count;i++){
      const t=o.flatcol?1:(p0[i]-lo)/span;
      c.copy(c0).lerp(c1,t); let k=ao+(1.06-ao)*t; if(o.j) k*=1+(hash((i/36)|0,this.P.length,7)-.5)*o.j;
      if(gl) k=1; this.C.push(c.r*k,c.g*k,c.b*k); this.A.push(sw,gl);
    }
    return this;
  }
  box(w,h,d,c,o={}){ const g=new T.BoxGeometry(w,h,d); g.translate(0,h/2,0); return this.add(g,c,o) }
  cyl(rt,rb,h,c,o={}){ const g=new T.CylinderGeometry(rt,rb,h,o.seg||10,1,!!o.open); g.translate(0,h/2,0); return this.add(g,c,o) }
  cone(r,h,c,o={}){ const g=new T.CylinderGeometry(0,r,h,o.seg||10,1,!(Math.abs(o.rx||0)>2||o.cap)); g.translate(0,h/2,0); return this.add(g,c,o) }
  ball(r,c,o={}){ return this.add(new T.IcosahedronGeometry(r,o.det??2),c,o) }
  blob(w,h,d,c,o={}){ const g=new T.SphereGeometry(1,o.seg||14,o.rows||10),p=g.attributes.position,e=o.e||.72; for(let i=0;i<p.count;i++){const f=v=>Math.sign(v)*Math.pow(Math.abs(v),e); p.setXYZ(i,f(p.getX(i))*w/2,f(p.getY(i))*h/2,f(p.getZ(i))*d/2)} return this.add(g,c,{soft:1,...o}) }
  torus(r,t,c,o={}){ return this.add(new T.TorusGeometry(r,t,o.ts||6,o.seg||14,o.arc||TAU),c,o) }
  lathe(pts,c,o={}){ return this.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),o.seg||14),c,{soft:1,...o}) }
  star(r1,r2,n,h,c,o={}){ const P=[]; const v=(i,y)=>{ const a=i/(n*2)*TAU,r=i%2?r2:r1; return [Math.cos(a)*r,y+(i%2?0:h*.5),Math.sin(a)*r] }; for(let i=0;i<n*2;i++){ const p=v(i,0),q=v(i+1,0); P.push(0,0,0,...q,...p) } const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.computeVertexNormals(); return this.add(g,c,o) }
  // a flat outline (z,y) pulled along x
  extr(pts,len,c,o={}){ const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false}); g.translate(0,0,-len/2); g.rotateY(-Math.PI/2); return this.add(g,c,{flat:1,...o}) }
  tri(a,b,c2,c,o={}){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c2,...a,...c2,...b],3)); g.computeVertexNormals(); return this.add(g,c,o) }
  geo(){ const g=new T.BufferGeometry(); const f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s)); f('position',this.P,3);f('normal',this.N,3);f('color',this.C,3);f('aux',this.A,2); g.computeBoundingSphere(); g.computeBoundingBox(); return g }
}

// ------------------------------------------------------------------ small natural things
const LEAF='#5f8f47', LEAF2='#86ad58';
export const flowerHead = {
  daisy(b,o){ b.at(o,()=>{ b.star(.062,.026,8,.014,'white',{ao:.97,sway:.5}); b.cone(.024,.02,'#f0b93a',{y:.012,seg:5,sway:.5,ao:.95}) }) },
  poppy(b,o){ b.at(o,()=>{ b.cyl(.065,.018,.055,'#d4452f',{seg:6,flat:1,top:'#ee6a4c',open:1,sway:.5}); b.cyl(.05,.015,.03,'#c23c2a',{seg:6,flat:1,sway:.5}); b.cone(.02,.02,'#3a2f35',{y:.03,seg:4,sway:.5}) }) },
  lupine(b,o,c='heather'){ b.at(o,()=>{ for(let i=0;i<5;i++) b.cyl(.05-.008*i,.058-.008*i,.045,c,{y:i*.05,seg:6,flat:1,top:mix(c,'white',.12+.1*i),sway:.5+.08*i}); b.cone(.018,.05,mix(c,'white',.5),{y:.25,seg:5,sway:1}) }) },
  bell(b,o){ b.at(o,()=>{ for(let i=0;i<3;i++) b.cone(.028,.05,'#6f86cf',{x:(i-1)*.03,y:-.01-.02*i,seg:6,flat:1,top:'#9fb0e6',sway:.6}) }) },
  butter(b,o){ b.at(o,()=>{ b.cyl(.045,.012,.03,'#f2c53d',{seg:6,flat:1,top:'#ffe07a',sway:.5}) }) },
  pinky(b,o,c='rose'){ b.at(o,()=>{ b.cyl(.052,.014,.03,c,{seg:6,flat:1,top:mix(c,'white',.4),sway:.5}); b.cone(.018,.02,'#f4d46a',{y:.022,seg:4,sway:.5}) }) }
};
const stem=(b,x,z,h,lean=0,c=LEAF)=>b.cyl(.006,.01,h,c,{x,z,seg:3,rz:lean,sway:.25,open:1});
export function flowerOf(kind,seed=1,c){ // one small wild plant, used for the meadow scatter
  const b=new B(),r=rng(seed);
  const n=kind==='lupine'?2:3;
  for(let i=0;i<n;i++){
    const a=r()*TAU,d=.03+r()*.1,x=Math.cos(a)*d,z=Math.sin(a)*d,h=(kind==='lupine'?.2:.16)+r()*.12;
    stem(b,x,z,h); flowerHead[kind](b,{x,y:h,z,rx:.25*(r()-.3)+.2,ry:r()*6,s:.85+r()*.4},c);
    b.cone(.022,.1,LEAF,{x:x+.02,z,rz:-.7,seg:3,sway:.2});
  }
  return b.geo();
}
export function grassTuft(seed,h=.22,n=5,c0='#6f9a4b',c1='#b3cc78'){ const b=new B(),r=rng(seed);
  for(let i=0;i<n;i++){ const a=r()*TAU,d=r()*.09,x=Math.cos(a)*d,z=Math.sin(a)*d,hh=h*(.6+r()*.7),l=.05+r()*.1,w=.014+r()*.008,yaw=r()*TAU,cx=Math.cos(yaw)*w,cz=Math.sin(yaw)*w;
    const g=new T.BufferGeometry(); const tip=[x+Math.cos(a)*l,hh,z+Math.sin(a)*l]; g.setAttribute('position',new T.Float32BufferAttribute([x-cx,0,z-cz,x+cx,0,z+cz,...tip, x+cx,0,z+cz,x-cx,0,z-cz,...tip],3)); g.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([0,1,0]).flat(),3)); b.add(g,c0,{top:c1,ao:.9,sway:.7}) }
  return b.geo() }

const foliage=(b,list,c0,c1,o={})=>list.forEach(([x,y,z,r,sq],i)=>b.ball(r,c0,{x,y,z,sy:sq||.86,det:1,bump:.22,seed:i*3+1,flat:1,top:c1,ao:.7,sway:.22+y*.1,...o}));

const Trees = {
  pine(b){ b.cyl(.07,.1,.5,'#7a5a42',{seg:6,flat:1}); [[.62,.95,.36],[.52,.85,.86],[.4,.75,1.36],[.26,.62,1.86]].forEach(([r,h,y],i)=>b.cone(r,h,'#3f6b4a',{y,seg:9,flat:1,bump:.12,seed:i,top:'#7ba567',ao:.72,ry:i*.4,sway:.1+i*.09})) },
  birch(b){ b.cyl(.045,.075,1.5,'#efece2',{seg:7,flat:1,ao:.9}); [[.3,.4],[.62,2],[.95,4],[1.2,1]].forEach(([y,a])=>b.box(.07,.03,.03,'#5a5550',{y,x:Math.cos(a)*.04,z:Math.sin(a)*.05,ry:-a})); b.cyl(.02,.03,.5,'#e6e2d6',{x:.05,y:1,rz:-.6,seg:5}); foliage(b,[[0,1.75,0,.52,1.1],[.3,1.5,.08,.32],[-.26,1.45,-.06,.34],[.02,2.2,0,.34,1.1]],'#7ba24b','#c0d27a') },
  rowan(b){ b.cyl(.05,.08,.95,'#84705d',{seg:6,flat:1}); foliage(b,[[0,1.35,0,.56],[.36,1.15,.12,.36],[-.35,1.2,.02,.38],[.02,1.75,-.05,.36]],'#517f46','#92b85c'); const r=rng(5); for(let i=0;i<11;i++){const a=r()*TAU,y=1+r()*.75; b.ball(.055,'#d8502f',{x:Math.cos(a)*.5,y,z:Math.sin(a)*.46,det:0,top:'#f08048',sway:.35})} },
  blossom(b,c='rose'){ b.cyl(.05,.085,.95,'#6d5348',{seg:6,flat:1}); b.cyl(.025,.04,.5,'#6d5348',{y:.75,rz:.7,seg:5}); b.cyl(.025,.04,.5,'#6d5348',{y:.7,rz:-.7,seg:5}); foliage(b,[[0,1.5,0,.55],[.42,1.25,.1,.38],[-.42,1.28,-.02,.38],[.04,1.92,0,.36],[-.1,1.2,.35,.3]],mix(c,'plum',.12),mix(c,'white',.55),{ao:.86}) },
  apple(b,_,__,v){ b.cyl(.06,.1,.75,'#7c6250',{seg:6,flat:1}); foliage(b,[[0,1.2,0,.62],[.38,1.02,.14,.36],[-.38,1.05,.05,.38],[0,1.62,-.05,.38]],'#55853f','#a3c261'); if(v){ [[.38,1.02,.48],[-.36,1.12,.44],[.02,1.3,.6],[.55,1.25,.2],[-.6,1,.12],[.18,.88,.5],[-.2,1.62,.36]].forEach(p=>b.ball(.085,'#c93a30',{x:p[0],y:p[1],z:p[2],det:1,top:'#ee7350',ao:.9})) } },
  willow(b){ b.cyl(.11,.2,1.4,'#7d6a55',{seg:7,flat:1}); foliage(b,[[0,2.1,0,.8,.7],[.5,1.95,.2,.5,.7],[-.5,1.95,-.1,.5,.7]],'#7ea04e','#c3d67f'); for(let i=0;i<22;i++){const a=i/22*TAU,rr=.78+.12*Math.sin(i*5); b.cone(.09,1.25+.3*Math.sin(i*3.1),'#7ea04e',{x:Math.cos(a)*rr,z:Math.sin(a)*rr,y:2.05,rx:Math.PI,seg:4,flat:1,sz:.5,ry:-a,top:'#b9cf74',ao:.8,sway:.6})} }
};

function bush(b,o,c0='#5f8a4a',c1='#9abb63'){ b.ball(o.r||.2,c0,{sy:.8,det:1,bump:.25,flat:1,top:c1,ao:.7,sway:.2,...o}) }
function rock(b,r,o,c='#9d9c92'){ b.ball(r,c,{det:1,bump:.35,flat:1,sy:.7,top:'#c9c8bd',ao:.68,...o}) }

// ------------------------------------------------------------------ building pieces
function roof(b,{w,d,h,y,ov=.16,c,seed=3}){ // ridge runs along x
  const hw=w/2+ov, a=Math.atan2(h,d/2), L=Math.hypot(h,d/2)+ov;
  const natural=c==='turf'||c==='thatch';
  [1,-1].forEach(s=>{
    b.at({y:y+h,rx:s*a,ry:0},()=>{
      if(natural){
        b.box(hw*2,.15,L,c==='turf'?'#7b6147':shade(c,.8),{y:-.02,z:s*L/2,flat:1,ao:.85});
        b.box(hw*2+.03,.07,L+.02,c,{y:.12,z:s*L/2,flat:1,ao:.92});
        const r=rng(seed+s+5);
        if(c==='turf'){ for(let i=0;i<26*w*.5;i++){ const x=(r()-.5)*hw*1.9,z=s*(r()*L*.94+.03); b.cone(.03,.12+r()*.07,'#6f9a4b',{x,y:.17,z,seg:3,top:'#b8cf7c',rx:-s*a*.6,sway:.4}); }
          for(let i=0;i<11*w*.5;i++){ const x=(r()-.5)*hw*1.8,z=s*(r()*L*.85+.08); const k=['daisy','pinky','butter'][i%3]; b.at({x,y:.19,z,s:1.15},()=>flowerHead[k](b,{y:.06},'heather')) } }
        else for(let i=1;i<4;i++) b.box(hw*2+.05,.03,.05,shade(c,.86),{y:.18,z:s*L*i/4,flat:1});
      } else {
        const n=Math.max(3,Math.round(L/.24));
        b.box(hw*2-.04,.06,L,shade(c,.7),{y:0,z:s*L/2,flat:1});
        for(let i=0;i<n;i++) b.box(hw*2+.02*(i%2),.06,L/n+.05,i%2?c:shade(c,1.08),{y:.045,z:s*(L*(i+.5)/n),rx:s*.12,flat:1,ao:.9});
      }
    });
  });
  if(natural) b.cyl(.09,.09,hw*2+.02,c==='turf'?'#7fa350':shade(c,.92),{x:hw+.01,y:y+h+.11,rz:Math.PI/2,seg:7,flat:1,ao:.9});
  else b.cyl(.06,.06,hw*2+.04,shade(c,.82),{x:hw+.02,y:y+h+.05,rz:Math.PI/2,seg:6,flat:1});
}
function windowBox(b,o,frame='bark',flowers=true){ b.at(o,()=>{ b.box(.42,.44,.05,frame,{y:0,z:.0}); b.box(.34,.36,.03,'#f7dfa0',{y:.04,z:.025,glow:1,flatcol:1}); b.box(.03,.36,.05,frame,{y:.04,z:.025}); b.box(.34,.03,.05,frame,{y:.2,z:.025});
  if(flowers){ b.box(.46,.09,.13,frame,{y:-.09,z:.08}); for(let i=0;i<6;i++) b.ball(.045,['#d98aa0','#f2d06b','#f7f5ee','#9a78b5'][i%4],{x:-.18+i*.072,y:.03+(i%2)*.02,z:.1,det:0,sway:.1}); for(let i=0;i<4;i++) b.ball(.04,LEAF,{x:-.16+i*.11,y:-.01,z:.13,det:0}) } }) }
function doorway(b,o,c='teal',w=.44,h=.78){ b.at(o,()=>{ b.box(w+.1,h+.06,.06,'bark',{}); b.box(w,h,.05,c,{z:.025}); for(let i=1;i<4;i++) b.box(.012,h-.06,.055,shade(c,.75),{x:-w/2+i*w/4,z:.026}); b.ball(.025,'honey',{x:w*.33,y:h*.48,z:.06,det:1}); b.box(w+.12,.05,.2,'stone',{z:.12,y:-.04}) }) }
function vine(b,pts,c='rose'){ pts.forEach(([x,y,z],i)=>{ b.ball(.075,LEAF,{x,y,z,det:0,top:LEAF2,sway:.08}); if(i%2) b.ball(.045,c,{x:x+.03,y:y+.03,z:z+.05,det:0,top:mix(c,'white',.4),sway:.08}) }) }
function walls(b,w,h,d,c,y=.12,gh=0){ b.box(w+.12,y,d+.12,'stone',{flat:1,ao:.75}); b.box(w,h,d,c,{y,ao:.86}); if(gh) b.extr([[-d/2,0],[d/2,0],[0,gh]],w,c,{y:y+h,ao:.95}) }
function jarShape(b,c,o={}){ b.at(o,()=>{ b.cyl(.15,.16,.26,c,{seg:12,soft:1,top:mix(c,'white',.25)}); b.cyl(.13,.15,.05,'#e8eae2',{y:.26,seg:12}); b.cyl(.15,.16,.05,'linen',{y:.3,seg:9,flat:1}); b.box(.16,.11,.02,'white',{y:.07,z:.155}) }) }
function milkcan(b,o){ b.at(o,()=>b.lathe([[0,0],[.13,0],[.14,.22],[.08,.3],[.08,.36],[.11,.38],[.11,.41],[0,.42]],'#c9cdcb',{seg:10,ao:.75})) }
function crate(b,o,fill){ b.at(o,()=>{ b.box(.36,.2,.3,'wood',{flat:1}); b.box(.31,.02,.25,'cocoa',{y:.19}); fill&&fill(b) }) }
function lantern(b,o){ b.at(o,()=>{ b.cyl(.05,.06,.02,'ink',{seg:6}); b.cyl(.045,.045,.1,'#ffd98a',{y:.02,seg:6,glow:1.6,flatcol:1}); b.cone(.075,.06,'ink',{y:.12,seg:6,flat:1}) }) }
const cush=(b,x,z,c,o={})=>b.blob(.3,.13,.3,c,{x,z,y:.09,...o});

// ------------------------------------------------------------------ everything you can place. (b, colour1, colour2, variant)
const Obj = {
  ...Trees,
  bed(b,c='wood'){ const r=rng(4); b.box(1.86,.13,1.86,'#6e5140',{y:0,flat:1,ao:.9}); b.box(1.7,.06,1.7,'#8a6750',{y:.1,flat:1,top:'#7d5b45'});
    for(let i=0;i<3;i++) b.box(1.62,.05,.36,'#7a5742',{y:.13,z:(i-1)*.55,flat:1,top:'#946f56'});
    [[0,.92,1.94,.12],[0,-.92,1.94,.12],[.92,0,.12,1.94],[-.92,0,.12,1.94]].forEach(([x,z,w,d])=>b.box(w,.2,d,c,{x,z,flat:1}));
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([x,z])=>b.cyl(.075,.08,.27,shade(c,.86),{x:x*.92,z:z*.92,seg:7,flat:1}));
    for(let i=0;i<5;i++) rock(b,.05,{x:(r()-.5)*1.4,z:(r()-.5)*1.4,y:.15}) },
  well(b,c='clay'){ b.cyl(.4,.42,.42,'stone',{seg:12,flat:1,j:.18,ao:.75}); b.cyl(.31,.31,.02,'#5e93a0',{y:.41,seg:12,top:'#7fb4bd'}); b.torus(.36,.05,'#bdbcb0',{y:.43,rx:Math.PI/2}); [-.36,.36].forEach(x=>b.box(.06,.85,.06,'bark',{x,y:.35})); b.cyl(.03,.03,.74,'wood',{x:.37,y:1.02,rz:Math.PI/2,seg:6}); roof(b,{w:.8,d:.7,h:.3,y:1.14,ov:.1,c}); b.cyl(.075,.06,.12,'wood',{y:.62,seg:8}); b.cyl(.008,.008,.3,'linen',{y:.72,seg:3}) },
  hive(b,c='thatch'){ [-.2,.2].forEach(x=>[-.2,.2].forEach(z=>b.cyl(.03,.035,.28,'bark',{x,z,seg:5}))); b.box(.62,.05,.6,'wood',{y:.27,flat:1}); let y=.31; [.27,.29,.28,.25,.2,.13].forEach((r,i)=>{ b.torus(r-.05,.065,i%2?c:shade(c,.93),{y:y+.05,rx:Math.PI/2,seg:16,ao:.85}); y+=.095 }); b.ball(.22,shade(c,.9),{y:.55,sy:1.3,det:2}); b.ball(.055,'cocoa',{y:.38,z:.255,sz:.4,det:1}); flowerHead.daisy(b,{x:.25,y:.33,z:.24,rx:.4}); flowerHead.pinky(b,{x:-.24,y:.33,z:.24,rx:.4}) },
  scarecrow(b,c='mustard'){ b.cyl(.03,.03,1.1,'bark',{seg:5}); b.cyl(.025,.025,.86,'bark',{x:.43,y:.82,rz:Math.PI/2,seg:5}); b.cyl(.11,.19,.42,c,{y:.48,seg:8,flat:1}); [-1,1].forEach(s=>{ b.cyl(.06,.085,.26,c,{x:s*.12,y:.8,rz:-s*Math.PI/2,seg:6,flat:1}); b.cone(.07,.13,'thatch',{x:s*.36,y:.82,rz:-s*Math.PI/2,seg:5}) }); b.ball(.14,'linen',{y:1.05,det:2}); [-.05,.05].forEach(x=>b.ball(.018,'black',{x,y:1.07,z:.13,det:0})); b.torus(.045,.008,'clay',{y:1.02,z:.125,arc:Math.PI,rz:Math.PI,seg:6}); b.cyl(.24,.25,.02,'thatch',{y:1.14,seg:12}); b.cone(.14,.2,'thatch',{y:1.15,seg:9,top:'#ecd091'}); flowerHead.poppy(b,{x:.12,y:1.18,z:.08,rx:.5}); b.cone(.2,.12,'thatch',{y:.4,seg:7,rx:0}) },
  barrow(b,c='teal'){ b.extr([[-.3,.0],[.34,.0],[.42,.26],[-.4,.26]],.5,c,{y:.24}); b.torus(.13,.03,'bark',{y:.14,z:.42,ry:Math.PI/2,seg:12}); [-.2,.2].forEach(x=>{ b.cyl(.02,.02,.62,'wood',{x,y:.36,z:-.28,rx:-1.35,seg:5}); b.box(.04,.26,.04,'wood',{x,z:-.24}) }); b.blob(.46,.16,.66,'#6e5140',{y:.48}); const r=rng(8); for(let i=0;i<13;i++){ const x=(r()-.5)*.42,z=(r()-.5)*.62; bush(b,{r:.07,x,y:.55,z}); flowerHead[['daisy','poppy','pinky','butter'][i%4]](b,{x,y:.61+r()*.05,z,s:1.2,rx:.3}) } },
  coop(b,c='clay',c2='linen'){ [-.55,.55].forEach(x=>[-.4,.4].forEach(z=>b.cyl(.05,.05,.3,'bark',{x,z,seg:6}))); b.box(1.4,.08,1.1,'wood',{y:.28,flat:1}); b.box(1.24,.62,.94,c2,{y:.36,ao:.88}); b.extr([[-.47,0],[.47,0],[0,.4]],1.24,c2,{y:.98}); roof(b,{w:1.24,d:.94,h:.4,y:.99,ov:.14,c}); b.box(.3,.36,.03,'bark',{x:-.25,y:.38,z:.47}); b.box(.23,.3,.03,'cocoa',{x:-.25,y:.38,z:.48}); b.at({x:-.25,y:.36,z:.5,rx:.62},()=>{ b.box(.26,.03,.62,'wood',{z:.3,y:-.03}); for(let i=0;i<5;i++) b.box(.26,.02,.03,'bark',{z:.1+i*.11}) }); windowBox(b,{x:.28,y:.55,z:.47,s:.72},'white'); b.box(.5,.26,.26,c2,{x:.74,y:.4,ry:Math.PI/2}); b.box(.56,.04,.32,'wood',{x:.76,y:.66,rz:-.2,ry:0,sx:.6}) ; b.cone(.13,.08,'thatch',{x:.5,z:.72,seg:7}); b.ball(.06,'white',{x:.5,z:.72,y:.08,sy:1.2,det:1}) },
  hutch(b,c='turf',c2='wood'){ [-.7,.7].forEach(x=>[-.26,.26].forEach(z=>b.box(.07,.26,.07,'bark',{x,z}))); b.box(1.56,.52,.64,c2,{y:.24}); b.extr([[-.32,0],[.32,0],[0,.24]],1.56,c2,{y:.76}); roof(b,{w:1.56,d:.64,h:.24,y:.76,ov:.1,c}); b.box(.78,.38,.03,'cocoa',{x:-.32,y:.31,z:.32}); for(let i=0;i<7;i++) b.box(.02,.38,.04,'white',{x:-.66+i*.113,y:.31,z:.325}); [0,.36].forEach(y=>b.box(.8,.03,.05,'white',{x:-.32,y:.31+y,z:.325})); b.cyl(.13,.13,.03,'cocoa',{x:.42,y:.5,z:.32,rx:Math.PI/2,seg:12}); b.cone(.1,.08,'thatch',{x:.2,z:.5,seg:6}); b.at({x:.62,z:.44,s:.5},()=>Items.carrot(b)) },
  barn(b,c='turf',c2='clay'){ const w=2.3,d=2,h=1.05; walls(b,w,h,d,c2,.12); for(let i=0;i<12;i++) b.box(.02,h,.02,shade(c2,.8),{x:-1.05+i*.19,y:.12,z:d/2}); b.extr([[-1,0],[1,0],[0,.92]],w,c2,{y:1.17}); roof(b,{w,d,h:.92,y:1.17,ov:.2,c});
    b.box(1.02,.98,.06,'white',{y:.12,z:1}); [-1,1].forEach(s=>{ b.box(.44,.88,.05,shade(c2,.85),{x:s*.23,y:.14,z:1.025}); b.box(.05,.96,.03,'white',{x:s*.23,y:.13,z:1.05,rz:s*.42,sy:.95}); }); b.ball(.05,'white',{x:-.045,y:.98,z:1.06,sz:.3,det:1}); b.ball(.05,'white',{x:.045,y:.98,z:1.06,sz:.3,det:1}); b.cone(.085,.1,'white',{y:.89,z:1.06,rx:Math.PI,sz:.3,seg:8,sy:1});
    windowBox(b,{x:-.85,y:.55,z:1,s:.8},'white'); windowBox(b,{x:.85,y:.55,z:1,s:.8},'white'); b.blob(.42,.34,.34,'thatch',{x:1.02,y:.17,z:1.2}); lantern(b,{x:.62,y:.95,z:1.07}); milkcan(b,{x:-1.05,z:1.24,s:.8}); vine(b,[[-1.15,.3,1.02],[-1.13,.55,1.03],[-1.17,.8,1.02],[-1.12,1.05,1.03],[-1.0,1.18,1.05],[-.8,1.24,1.06]],'white') },
  pond(b){ const r=rng(12); b.cyl(1.36,1.42,.05,'#b7a986',{seg:18,flat:1,bump:.08}); b.cyl(1.2,1.2,.05,'#5b9aa6',{y:.015,seg:22,top:'#86bcc0',ao:1}); b.cyl(.85,.85,.05,'#4f8b9c',{y:.019,seg:20,top:'#6fabb5',ao:1,x:.05}); for(let i=0;i<15;i++){const a=i/15*TAU+r()*.2; rock(b,.13+r()*.09,{x:Math.cos(a)*1.3,z:Math.sin(a)*1.3,y:.05})}
    [[.5,.4,.18],[.72,.12,.13],[-.55,-.5,.17],[.15,.75,.12]].forEach(([x,z,s])=>b.cyl(s,s,.015,'#6f9c55',{x,z,y:.07,seg:9,top:'#8fb968'})); flowerHead.pinky(b,{x:.5,y:.09,z:.4,s:1.9},'rose'); flowerHead.pinky(b,{x:-.55,y:.09,z:-.5,s:1.6},'white');
    for(let i=0;i<11;i++){const x=-1.05+r()*.4,z=-.75+r()*.45,h=.5+r()*.3; b.cyl(.008,.012,h,LEAF,{x,z,seg:3,sway:.5}); if(i%2) b.cyl(.026,.026,.13,'cocoa',{x,z,y:h-.03,seg:5,sway:.6})}
    b.at({x:.75,z:-.8,ry:-.5},()=>{ b.box(.5,.34,.42,'wood',{y:.12}); b.extr([[-.21,0],[.21,0],[0,.22]],.5,'wood',{y:.46}); roof(b,{w:.5,d:.42,h:.22,y:.46,ov:.07,c:'clay'}); b.cyl(.11,.11,.02,'cocoa',{y:.27,z:.21,rx:Math.PI/2,seg:10}) }) },
  trough(b,c='wood'){ b.extr([[-.2,.0],[.2,.0],[.27,.28],[-.27,.28]],.84,c,{y:.08}); b.box(.74,.02,.42,'#6aa5b0',{y:.345,top:'#93c4c6'}); [-.3,.3].forEach(x=>b.box(.08,.1,.46,'bark',{x})) },
  hay(b){ b.cyl(.3,.3,.52,'thatch',{x:.26,y:.3,rz:Math.PI/2,seg:12,flat:1,top:'#e9cf8f'}); b.torus(.17,.02,'#b8914c',{x:.27,y:.3,ry:Math.PI/2}); b.torus(.08,.02,'#b8914c',{x:.27,y:.3,ry:Math.PI/2}); b.box(.5,.24,.34,'thatch',{y:.58,ry:.4,flat:1,top:'#efd698'}); flowerHead.daisy(b,{x:.1,y:.83,z:.1,s:1.4}); b.cone(.2,.1,'thatch',{x:-.32,z:.3,seg:6}) },
  cottage(b,c='turf',c2='linen'){ const w=2.35,h=1.12,d=1.9; walls(b,w,h,d,c2,.16); b.extr([[-d/2,0],[d/2,0],[0,.98]],w,c2,{y:1.28}); [-1,1].forEach(s=>[-1,1].forEach(t=>b.box(.1,h,.1,'bark',{x:s*w/2,z:t*d/2,y:.16}))); b.box(w+.08,.08,.05,'bark',{y:1.22,z:d/2+.01}); [-1,1].forEach(s=>{ b.box(.05,.08,d,'bark',{x:s*(w/2+.01),y:1.22}); b.box(.05,.9,.07,'bark',{x:s*(w/2+.01),y:1.28}) });
    b.box(.34,1.05,.34,'stone',{x:.75,y:1.35,z:-.35,flat:1,j:.14}); b.box(.42,.08,.42,'#bdbcb0',{x:.75,y:2.4,z:-.35}); b.cyl(.09,.11,.14,'clay',{x:.75,y:2.47,z:-.35,seg:8});
    roof(b,{w,d,h:.98,y:1.28,ov:.24,c});
    doorway(b,{x:-.42,y:.16,z:d/2},'teal',.46,.8); b.at({x:-.42,y:1.06,z:d/2+.2},()=>{ b.extr([[-.24,-.02],[.26,-.14],[.26,-.08],[-.24,.06]],.78,c==='turf'||c==='thatch'?'thatch':c,{}); [-.34,.34].forEach(x=>b.cyl(.025,.03,.98,'bark',{x,y:-1.02,z:.2,seg:6})) });
    windowBox(b,{x:.5,y:.58,z:d/2,s:1.15},'bark'); [-1,1].forEach(s=>windowBox(b,{x:s*w/2,y:.6,z:.1,ry:s*Math.PI/2},'bark')); b.cyl(.17,.17,.04,'bark',{x:-w/2,y:1.72,rz:Math.PI/2,seg:12}); b.cyl(.13,.13,.05,'#f7dfa0',{x:-w/2,y:1.72,rz:Math.PI/2,seg:12,glow:1,flatcol:1});
    lantern(b,{x:-.02,y:.86,z:d/2+.06}); vine(b,[[1.12,.3,.98],[1.14,.52,.99],[1.1,.74,.98],[1.15,.96,.99],[1.06,1.14,1],[.86,1.2,1.02],[.66,1.23,1.02],[-1.1,.3,.98],[-1.14,.5,.98],[-1.1,.7,.98]],'rose');
    [[-.95,1.16],[1.0,1.18],[.35,1.22]].forEach(([x,z],i)=>{ b.cyl(.12,.09,.18,'clay',{x,z,seg:8}); bush(b,{r:.13,x,z,y:.25}); flowerHead[['daisy','poppy','pinky'][i]](b,{x,y:.36,z,s:1.3}); flowerHead[['daisy','poppy','pinky'][i]](b,{x:x+.08,y:.32,z:z+.05,s:1.1}) });
    for(let i=0;i<3;i++) b.cyl(.2-.02*i,.21-.02*i,.05,'#c4c3b7',{x:-.42+(i%2)*.06,z:1.16+i*.18,seg:8,flat:1}) },
  stall(b,c='clay'){ [-.78,.78].forEach(x=>{ b.cyl(.04,.045,1.3,'bark',{x,z:.5,seg:6}); b.cyl(.04,.045,1.62,'bark',{x,z:-.5,seg:6}) }); b.box(1.62,.08,.6,'wood',{y:.55,z:.36,flat:1}); b.box(1.5,.5,.06,'wood',{y:.05,z:.56,flat:1,j:.1}); b.box(1.5,.5,.5,'#8d6846',{y:.05,z:.3});
    for(let i=0;i<8;i++){ const col=i%2?'linen':c; b.at({x:-.84+i*.24,y:1.6,z:-.56,rx:.29},()=>{ b.box(.24,.03,1.32,col,{z:.63,ao:.95}); b.cyl(.12,.12,.03,col,{z:1.3,y:.02,rx:Math.PI/2,seg:10,ao:.95}) }) }
    crate(b,{x:-.5,y:.63,z:.36,s:.9},b=>{ [[-.09,.04],[.06,.05],[0,-.06],[.12,-.06]].forEach(([x,z])=>b.ball(.07,'#d9632f',{x,y:.24,z,det:1,top:'#f0944c'})) }); crate(b,{x:-.02,y:.63,z:.36,s:.9},b=>{ [[-.09,.04],[.06,.05],[0,-.06]].forEach(([x,z])=>b.ball(.08,'#79a04e',{x,y:.24,z,det:1,bump:.2,top:'#b5d07c'})) }); jarShape(b,'#c94f4a',{x:.36,y:.63,z:.42,s:.62}); jarShape(b,'honey',{x:.58,y:.63,z:.34,s:.62}); b.box(.42,.26,.04,'cocoa',{x:.4,y:.14,z:.61,rx:-.08}); b.box(.26,.03,.045,'linen',{x:.4,y:.3,z:.605}); b.box(.18,.03,.045,'linen',{x:.4,y:.23,z:.615}); milkcan(b,{x:-.98,z:.6,s:.8}); flowerHead.poppy(b,{x:-.98,y:.4,z:.6,s:1.5}); flowerHead.daisy(b,{x:-.9,y:.38,z:.64,s:1.5}); lantern(b,{x:.78,y:1.16,z:.58}) },
  bakehouse(b,c='clay'){ walls(b,1.5,.95,1.1,'linen',.12); b.at({z:-.1},()=>{}); b.extr([[-.55,0],[.55,0],[0,.55]],1.5,'linen',{y:1.07}); b.box(.32,1.3,.32,'stone',{x:.5,y:.9,z:-.2,flat:1,j:.14}); b.box(.4,.07,.4,'#bdbcb0',{x:.5,y:2.2,z:-.2}); roof(b,{w:1.5,d:1.1,h:.55,y:1.07,ov:.16,c}); b.ball(.42,'#b9a894',{x:.42,y:.32,z:.62,det:2,bump:.08,top:'#d8cbb8',sy:.95}); b.cyl(.17,.17,.12,'cocoa',{x:.42,y:.42,z:.96,rx:Math.PI/2,seg:12}); b.cyl(.13,.13,.14,'#ff9a45',{x:.42,y:.4,z:.965,rx:Math.PI/2,seg:12,glow:1.2,flatcol:1}); b.torus(.18,.045,'stone',{x:.42,y:.42,z:1.0,arc:Math.PI}); doorway(b,{x:-.4,y:.12,z:.55},'mustard',.38,.72); b.box(.5,.06,.26,'wood',{x:-.35,y:.36,z:.86}); [-.55,-.15].forEach(x=>b.box(.05,.36,.2,'bark',{x,z:.86})); b.at({x:-.44,y:.42,z:.86,s:.6},()=>Items.bread(b)); b.at({x:-.18,y:.42,z:.86,s:.6},()=>Items.bread(b)) },
  herbhouse(b,c='turf'){ walls(b,1.4,1,1.15,'sage',.12); b.extr([[-.575,0],[.575,0],[0,.6]],1.4,'sage',{y:1.12}); roof(b,{w:1.4,d:1.15,h:.6,y:1.12,ov:.18,c}); doorway(b,{x:0,y:.12,z:.58},'plum',.4,.76); windowBox(b,{x:-.48,y:.52,z:.58,s:.78},'white'); windowBox(b,{x:.48,y:.52,z:.58,s:.78},'white'); b.cyl(.018,.018,1.3,'bark',{x:.65,y:1.08,z:.78,rz:Math.PI/2,seg:5}); ['heather','#7d9a55','honey','rose','heather','#7d9a55'].forEach((k,i)=>{ b.cone(.065,.2,k,{x:-.52+i*.21,y:1.08,z:.78,rx:Math.PI,seg:6,flat:1,sway:.25}); b.cyl(.02,.03,.06,'thatch',{x:-.52+i*.21,y:1.03,z:.78,seg:5}) }); [[-.72,.72],[.74,.7]].forEach(([x,z],k)=>{ b.box(.34,.2,.3,'wood',{x,z}); for(let i=0;i<4;i++) flowerHead.lupine(b,{x:x-.1+i*.07,y:.24,z:z+(i%2)*.08-.04,s:.7},k?'sky':'heather') }) },
  creamery(b,c='teal'){ walls(b,1.45,1,1.15,'stone',.12); const r=rng(3); for(let i=0;i<16;i++) b.box(.2+r()*.1,.1,.02,i%2?'#bdbcb0':'#97968a',{x:(r()-.5)*1.15,y:.18+r()*.8,z:.575}); b.extr([[-.575,0],[.575,0],[0,.55]],1.45,'white',{y:1.12}); roof(b,{w:1.45,d:1.15,h:.55,y:1.12,ov:.16,c}); doorway(b,{x:.3,y:.12,z:.585},'white',.42,.76); windowBox(b,{x:-.32,y:.52,z:.585,s:.95},'white'); milkcan(b,{x:-.7,z:.8}); milkcan(b,{x:-.42,z:.88,s:.85}); b.box(.42,.3,.32,'wood',{x:.78,z:.76}); b.at({x:.78,y:.3,z:.76,s:.8},()=>Items.cheese(b)) },
  wagon(b,c='teal',c2='linen'){ [-.5,.5].forEach(x=>[-.62,.62].forEach(z=>b.at({x,y:.27,z:z*1.02},()=>{ b.torus(.24,.035,'mustard',{seg:16}); b.cyl(.05,.05,.1,'bark',{z:-.05,rx:Math.PI/2,seg:8}); for(let i=0;i<4;i++) b.box(.025,.46,.03,'bark',{rz:i*Math.PI/4,y:0,ry:0}) && 0; }))); [-.5,.5].forEach(x=>[-.62,.62].forEach(z=>{ for(let i=0;i<4;i++) b.at({x,y:.27,z:z*1.02,rz:i*Math.PI/4},()=>b.box(.025,.44,.025,'mustard',{y:-.22})) }));
    b.box(1.5,.08,1.06,'bark',{y:.4}); b.box(1.42,.78,1,c,{y:.48}); for(let i=0;i<4;i++) b.box(.04,.78,1.03,shade(c,.82),{x:-.6+i*.4,y:.48}); b.box(1.46,.06,1.04,'mustard',{y:.5}); b.box(1.46,.06,1.04,'mustard',{y:1.2});
    const n=9; for(let i=0;i<n;i++){ const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,am=(a0+a1)/2,L=.215; b.box(1.72,.05,L,i%2?c2:shade(c2,1.04),{y:1.24+Math.sin(am)*.4,z:-Math.cos(am)*.6,rx:-(Math.PI/2-am)*.98+0,ao:.95}) } b.extr(Array.from({length:11},(_,i)=>[-Math.cos(Math.PI*i/10)*.56,Math.sin(Math.PI*i/10)*.38]),1.42,shade(c,1.08),{y:1.22});
    windowBox(b,{x:.3,y:.72,z:.5,s:.92},'mustard'); b.cyl(.14,.14,.03,'#f7dfa0',{x:-.36,y:.88,z:.5,rx:Math.PI/2,seg:12,glow:1,flatcol:1}); b.torus(.15,.025,'mustard',{x:-.36,y:.88,z:.52}); b.at({x:-.72,y:.46,ry:-Math.PI/2},()=>{ doorway(b,{},'poppy',.36,.66) }); for(let i=0;i<3;i++) b.box(.16,.04,.36,'wood',{x:-.84-i*.1,y:.34-i*.12}); b.cyl(.04,.04,.3,'ink',{x:.45,y:1.55,z:-.2,seg:7}); lantern(b,{x:-.8,y:.98,z:.38}); [0,1,2,3,4].forEach(i=>b.tri([-.6+i*.28,1.17,.54],[-.46+i*.28,1.17,.54],[-.53+i*.28,1.02,.55],['clay','mustard','rose','linen','heather'][i])) },
  yurt(b,c='clay',c2='linen'){ b.cyl(1.22,1.24,.08,'wood',{seg:20,flat:1}); b.cyl(1.12,1.14,.88,c2,{y:.08,seg:20}); b.cyl(1.145,1.145,.16,c,{y:.78,seg:20,ao:1}); for(let i=0;i<20;i++){const a=i/20*TAU; b.at({x:Math.cos(a)*1.145,y:.86,z:Math.sin(a)*1.145,ry:-a+Math.PI/2,rz:Math.PI/4},()=>b.box(.09,.09,.02,i%2?'linen':'mustard',{y:-.045}))} b.cyl(.24,1.3,.64,c2,{y:.96,seg:20,top:'white',ao:.86}); b.torus(1.27,.025,shade(c,.9),{y:.975,rx:Math.PI/2,seg:24}); b.cyl(.22,.26,.1,c,{y:1.58,seg:12}); b.ball(.2,'#f7e6b5',{y:1.66,sy:.4,glow:.9,flatcol:1}); for(let i=0;i<10;i++){const a=i/10*TAU+.15; b.at({ry:-a},()=>b.box(1.14,.02,.025,shade(c2,.84),{x:.75,y:1.27,rz:-.545}))}
    b.at({z:1.1},()=>{ doorway(b,{},c,.5,.76); [-.36,.36].forEach(x=>{ b.cyl(.09,.07,.14,'clay',{x,z:.16,seg:8}); bush(b,{r:.11,x,z:.16,y:.2}); flowerHead.poppy(b,{x,y:.29,z:.18,s:1.2}) }); lantern(b,{x:.34,y:.6,z:.06}) }); b.cyl(.05,.05,.44,'ink',{x:-.5,y:1.3,z:-.4,seg:7}); b.box(.7,.015,.34,c,{z:1.42,y:.005,flat:1}); b.box(.7,.017,.06,'linen',{z:1.42,y:.005}) },
  loom(b,c='heather'){ [-.72,.72].forEach(x=>{ [-1,1].forEach(s=>b.cyl(.03,.035,1.85,'bark',{x,z:s*.72,rx:-s*.42,seg:6})) }); b.cyl(.03,.03,1.7,'bark',{x:.85,y:1.66,rz:Math.PI/2,seg:6}); [-1,1].forEach(s=>b.at({y:1.68,rx:s*.43},()=>{ for(let i=0;i<(s>0?3:6);i++) b.box(1.5,.025,.27,[c,'linen',shade(c,1.12),c,'mustard',c][i],{z:s*(.17+i*.262),y:-.02,ao:.95}) })); b.box(1.7,.03,1.4,'wood',{flat:1});
    b.at({x:.02,z:.62,y:.03},()=>{ [-.36,.36].forEach(x=>b.box(.05,.78,.05,'wood',{x})); [.08,.72].forEach(y=>b.box(.78,.05,.05,'wood',{y})); for(let i=0;i<6;i++) b.box(.62,.085,.02,['clay','linen','mustard',c,'linen','teal'][i],{y:.13+i*.085}); for(let i=0;i<11;i++) b.box(.01,.16,.015,'linen',{x:-.3+i*.06,y:.62}) }); [['clay',-.62],['mustard',-.5],['teal',-.62]].forEach(([k,x],i)=>b.ball(.09,k,{x,y:.11,z:.52+i*.17,det:2})); b.cyl(.15,.12,.18,'thatch',{x:.62,y:.03,z:.78,seg:9}); b.ball(.08,'rose',{x:.58,y:.24,z:.78}); b.ball(.08,'white',{x:.68,y:.25,z:.76}) },
  windmill(b,c='thatch'){ b.cyl(.5,.82,2.5,'linen',{seg:10,flat:1,ao:.85}); b.cyl(.84,.88,.3,'stone',{seg:10,flat:1,j:.15}); b.torus(.6,.035,'bark',{y:1.75,rx:Math.PI/2,seg:10}); b.cone(.66,.75,c,{y:2.48,seg:10,flat:1,top:shade(c,1.15)}); doorway(b,{y:.1,z:.78,rx:-.12},'teal',.4,.7); b.at({y:1.25,z:.655,rx:-.12},()=>windowBox(b,{s:.8},'bark')); b.cyl(.06,.06,.4,'bark',{y:2.55,z:.35,rx:Math.PI/2,seg:8}); bush(b,{r:.2,x:.75,z:.55,y:.12}); flowerHead.pinky(b,{x:.75,y:.3,z:.6,s:1.5},'heather'); flowerHead.daisy(b,{x:.86,y:.27,z:.55,s:1.4}) },
  sails(b,c='clay'){ b.ball(.1,'bark',{det:1}); for(let i=0;i<4;i++) b.at({rz:i*Math.PI/2+.3},()=>{ b.box(.05,1.45,.04,'bark',{}); b.box(.34,1.05,.015,c,{x:.17,y:.36,z:.01,ao:.95,top:mix(c,'white',.25)}); for(let k=0;k<4;k++) b.box(.36,.025,.03,'bark',{x:.17,y:.38+k*.33,z:.015}) }) },
  // flowers and rocks
  daisies(b){ patch(b,'daisy',11) }, poppies(b){ patch(b,'poppy',9,.2) }, bluebells(b){ patch(b,'bell',10,.2) },
  lupines(b,c='heather'){ patch(b,'lupine',7,.2,c) },
  heather(b,c='heather'){ const r=rng(9); for(let i=0;i<6;i++){ const x=(r()-.5)*.62,z=(r()-.5)*.62; b.ball(.15,'#6a7f4f',{x,y:.09,z,det:1,bump:.3,flat:1,sy:.8}); for(let k=0;k<15;k++){ const a=r()*TAU,d=r()*.15; b.cone(.034,.17,c,{x:x+Math.cos(a)*d,y:.12,z:z+Math.sin(a)*d,seg:4,rz:-Math.cos(a)*d*2.5,rx:Math.sin(a)*d*2.5,top:mix(c,'white',.35),sway:.3}) } } },
  fern(b){ const r=rng(6); [[0,0],[.24,.16],[-.2,.2]].forEach(([x,z],k)=>{ for(let i=0;i<8;i++){ const a=i/8*TAU+k; b.at({x,z,ry:a},()=>{ b.cone(.055,.42,'#4f8346',{rz:-.95,y:.02,seg:3,flat:1,sz:.35,top:'#a3c56a',sway:.35}) }) } }) },
  boulder(b){ rock(b,.38,{y:.18,seed:2}); rock(b,.2,{x:.3,y:.09,z:.2,seed:5}); b.ball(.3,'#7a9a55',{x:-.05,y:.32,z:-.03,sy:.42,det:1,bump:.2,flat:1,top:'#a4bd6d'}); flowerHead.daisy(b,{x:-.3,y:.1,z:.28,s:1.1}); flowerHead.pinky(b,{x:-.2,y:.08,z:.35},'heather') },
  stones(b){ const r=rng(21); for(let i=0;i<7;i++){ const a=i/7*TAU+.3,h=.9+r()*.55; b.box(.34+r()*.1,h,.22,'#9b9a90',{x:Math.cos(a)*1.12,z:Math.sin(a)*1.12,ry:-a+Math.PI/2,rz:(r()-.5)*.14,flat:1,bump:.12,seed:i,top:'#c6c5ba',ao:.65}); b.ball(.12,'#7a9a55',{x:Math.cos(a)*1.12,z:Math.sin(a)*1.12+.08,y:.04,det:0}) } b.cyl(.5,.52,.05,'#a9a89c',{seg:10,flat:1}); b.torus(.3,.02,'#8b8a80',{y:.05,rx:Math.PI/2}); for(let i=0;i<8;i++){const a=i/8*TAU; flowerHead[i%2?'pinky':'daisy'](b,{x:Math.cos(a)*.6,z:Math.sin(a)*.6,y:.05,s:1.2},'heather')} },
  // cozy
  blanketspot(b,c='clay'){ rug(b,1.6,1.3,c); crate(b,{x:-.42,z:-.28,ry:.3,s:.85},b=>{ b.ball(.08,'#c93a30',{x:-.06,y:.25,det:1}); b.ball(.08,'#c93a30',{x:.08,y:.25,z:.04,det:1}); b.at({x:0,y:.22,z:-.08,s:.5},()=>Items.bread(b)) }); b.at({x:.3,z:.2,y:.03,s:.7},()=>Items.pie(b)); b.at({x:.02,z:.3,y:.03,s:.55},()=>Items.tea(b)); cush(b,.45,-.25,'mustard',{ry:.4}); b.cyl(.06,.05,.12,'#8fb4c4',{x:-.05,y:.03,z:-.3,seg:8}); flowerHead.daisy(b,{x:-.05,y:.16,z:-.3,s:1.2}); flowerHead.poppy(b,{x:-.01,y:.18,z:-.28,s:1}) },
  bench(b,c='wood'){ [-.65,.65].forEach(x=>{ b.box(.08,.32,.38,shade(c,.85),{x}); b.box(.07,.4,.06,shade(c,.85),{x,y:.32,z:-.19,rx:-.14}) }); [0,1,2].forEach(i=>b.box(1.56,.05,.11,c,{y:.32,z:-.13+i*.13,flat:1})); [0,1].forEach(i=>b.box(1.52,.09,.04,c,{y:.47+i*.13,z:-.215-i*.02,rx:-.14,flat:1})); cush(b,-.42,.0,'rose',{y:.43}); cush(b,-.38,-.12,'mustard',{y:.55,rx:1.2,s:.9}); b.cyl(.1,.08,.16,'clay',{x:.86,z:.1,seg:8}); flowerHead.daisy(b,{x:.86,y:.2,z:.1,s:1.4}) },
  lantern(b,c='bark'){ b.cyl(.03,.045,1.2,c,{seg:6}); b.box(.34,.04,.04,c,{x:.12,y:1.16}); b.cyl(.006,.006,.08,'ink',{x:.25,y:1.08,seg:3}); lantern(b,{x:.25,y:.92,s:1.35}); rock(b,.09,{x:.06,z:.05,y:.03}); rock(b,.07,{x:-.08,y:.02}); flowerHead.pinky(b,{x:-.08,y:.12,z:.08,s:1.1},'heather'); flowerHead.daisy(b,{x:.1,y:.12,z:.1}) },
  bunting(b,c='clay'){ [-1.4,1.4].forEach(x=>{ b.cyl(.03,.04,1.5,'bark',{x,seg:6}); b.ball(.055,'mustard',{x,y:1.52,det:1}) }); const cs=[c,'linen',mix(c,'white',.4),'mustard']; for(let i=0;i<13;i++){ const t=(i+.5)/13,x=-1.4+2.8*t,sag=y=>1.45-.34*(1-(2*y-1)**2),y=sag(t); b.tri([x-.085,y,0],[x+.085,y,0],[x,y-.2,.01],cs[i%4],{sway:.35,ao:.95}); const y1=sag(t-.5/13),y2=sag(t+.5/13); b.at({x:-1.4+2.8*(t-.5/13),y:y1,rz:Math.atan2(y2-y1,2.8/13)},()=>b.box(2.8/13+.01,.012,.012,'linen',{x:1.4/13})) } },
  strings(b,c='wood'){ [-1.4,1.4].forEach(x=>b.cyl(.03,.045,1.6,c,{x,seg:6})); for(let i=0;i<11;i++){ const t=(i+.5)/11,sag=y=>1.56-.38*(1-(2*y-1)**2),x=-1.4+2.8*t,y=sag(t),y1=sag(t-.5/11),y2=sag(t+.5/11); b.at({x:-1.4+2.8*(t-.5/11),y:y1,rz:Math.atan2(y2-y1,2.8/11)},()=>b.box(2.8/11+.01,.012,.012,'ink',{x:1.4/11})); b.ball(.045,'#ffe1a0',{x,y:y-.055,det:1,glow:1.8,flatcol:1,sway:.12}) } },
  firepit(b,c='clay'){ const r=rng(2); for(let i=0;i<9;i++){const a=i/9*TAU; rock(b,.11,{x:Math.cos(a)*.36,z:Math.sin(a)*.36,y:.05})} b.cyl(.3,.3,.03,'#5b5350',{seg:10}); for(let i=0;i<4;i++){ const a=i/4*TAU+.4; b.cyl(.035,.04,.4,'bark',{x:Math.cos(a)*.16,z:Math.sin(a)*.16,y:.02,rx:-Math.sin(a)*.62,rz:Math.cos(a)*.62,seg:5}) } [[-.72,.3,.5],[.75,.22,-.6],[0,-.78,0]].forEach(([x,z,ry],i)=>{ b.cyl(.13,.13,.56,'bark',{x:x+Math.cos(ry)*.28,z:z-Math.sin(ry)*.28,y:.12,rz:Math.PI/2,ry,seg:8,flat:1}) ; }); cush(b,.3,.74,c); cush(b,-.24,.8,'mustard',{s:.9}) },
  flame(b){ b.cone(.13,.4,'#ff8c3a',{seg:6,flat:1,top:'#ffd05a',glow:1,flatcol:0}); b.cone(.08,.28,'#ffc04a',{x:.08,z:.04,seg:5,flat:1,glow:1}); b.cone(.07,.24,'#ff7a35',{x:-.08,z:-.02,seg:5,flat:1,glow:1}) },
  hammock(b,c='mustard'){ [-1.3,1.3].forEach(x=>{ b.cyl(.06,.09,1.25,'bark',{x,seg:7,rz:x>0?-.12:.12}); }); const n=12; for(let i=0;i<n;i++){ const t=(i+.5)/n,f=y=>.42+.5*(2*y-1)**2,x=-1.12+2.24*t,y=f(t),y1=f(t-.5/n),y2=f(t+.5/n),w=.5-.3*Math.abs(2*t-1)**3; b.box(2.24/n+.02,.03,w,i%3===1?'linen':c,{x,y,rz:Math.atan2(y2-y1,2.24/n),ao:.95,sway:.1}) } cush(b,-.6,0,'rose',{y:.62,rz:-.4}); [-1,1].forEach(s=>b.at({x:s*1.12,y:.92,rz:s*.4},()=>b.box(.18,.015,.015,'linen',{x:s*.05}))); [-1.3,1.3].forEach((x,i)=>{ flowerHead.daisy(b,{x:x+.1,y:.1,z:.12,s:1.2}); bush(b,{r:.12,x,z:.12,y:.06}) }) },
  arch(b,c='rose'){ [-.72,.72].forEach(x=>[-.16,.16].forEach(z=>b.box(.05,1.3,.05,'white',{x,z}))); const r=rng(14); for(let i=0;i<9;i++){ const a=Math.PI*(i+.5)/9; b.box(.05,.28,.05,'white',{x:-Math.cos(a)*.72,y:1.2+Math.sin(a)*.5,z:.16,rz:-(a-Math.PI/2)+Math.PI/2}); } for(let i=0;i<34;i++){ const t=i/33; let x,y; if(t<.28){x=-.74;y=.1+t/.28*1.1}else if(t>.72){x=.74;y=.1+(1-t)/.28*1.1}else{const a=Math.PI*(t-.28)/.44;x=-Math.cos(a)*.74;y=1.22+Math.sin(a)*.52} const z=(r()-.5)*.34; b.ball(.12+r()*.04,LEAF,{x:x+(r()-.5)*.08,y,z,det:0,top:LEAF2,sway:.12}); if(i%4!==1) b.ball(.07,c,{x:x+(r()-.5)*.14,y:y+(r()-.4)*.1,z:z>0?z+.12:z-.1,det:1,bump:.2,flat:1,top:mix(c,'white',.4),sway:.12}); if(i%3===0) b.ball(.055,c,{x:x+(r()-.5)*.14,y:y+.05,z:.24,det:1,top:mix(c,'white',.5),sway:.12}) } },
  lounge(b,c='clay'){ rug(b,1.76,1.5,c,1); cush(b,-.5,-.36,'mustard',{s:1.25}); cush(b,-.1,-.45,'heather',{s:1.25}); cush(b,.32,-.4,'linen',{s:1.25}); cush(b,.6,-.05,'teal',{s:1.2}); cush(b,-.62,.12,'rose',{s:1.2}); b.cyl(.27,.27,.04,'wood',{y:.18,seg:14,z:.12}); [0,2,4].forEach(a=>b.cyl(.02,.02,.18,'bark',{x:Math.cos(a)*.18,z:.12+Math.sin(a)*.18,seg:4})); b.at({x:-.06,y:.22,z:.12,s:.5},()=>Items.tea(b)); b.cyl(.03,.03,.09,'white',{x:.12,y:.22,z:.18,seg:7}); b.ball(.022,'#ffd98a',{x:.12,y:.34,z:.18,glow:1.5,det:1,sy:1.5}) },
  swing(b,c='rose'){ [-.8,.8].forEach(x=>[-1,1].forEach(s=>b.cyl(.035,.04,1.75,'wood',{x,z:s*.36,rx:-s*.21,seg:6}))); b.cyl(.04,.04,1.76,'wood',{x:.88,y:1.68,rz:Math.PI/2,seg:6}); [-.46,.46].forEach(x=>b.cyl(.01,.01,1.18,'linen',{x,y:.5,seg:4})); b.box(1.05,.05,.36,'wood',{y:.46}); b.blob(1,.11,.34,c,{y:.54}); cush(b,-.32,-.06,'mustard',{y:.68,rx:1.1}); for(let i=0;i<9;i++){ const x=-.8+i*.2; b.ball(.08,LEAF,{x,y:1.72,det:0,top:LEAF2,sway:.1}); if(i%2) b.ball(.05,'white',{x,y:1.72,z:.08,det:0,sway:.1}) } },
  tent(b,c='mustard'){ b.cyl(1.22,1.25,.05,'wood',{seg:14,flat:1}); b.cyl(1.15,1.2,.38,'linen',{y:.05,seg:14,flat:1}); b.cyl(.05,1.26,1.55,'linen',{y:.42,seg:14,flat:1,top:'white',ao:.8}); b.torus(1.22,.03,c,{y:.44,rx:Math.PI/2,seg:14}); for(let i=0;i<14;i++){const a=(i+.5)/14*TAU; b.at({x:Math.cos(a)*1.24,y:.42,z:Math.sin(a)*1.24,ry:-a+Math.PI/2},()=>b.tri([-.24,0,0],[.24,0,0],[0,-.13,0],c,{ao:1}))} b.cyl(.03,.03,.26,'bark',{y:1.9,seg:5}); b.tri([.02,2.14,0],[.02,2.0,0],[.26,2.07,0],c,{sway:.7});
    b.at({z:1.14,rx:-.18},()=>{ b.extr([[0,0]],.1,'cocoa')}); b.at({z:.62,y:.05},()=>{ b.tri([-.34,0,.64],[.34,0,.64],[0,1.1,.1],'#f3cf8e',{glow:.7,flatcol:1}); [-1,1].forEach(s=>{ b.tri([s*.34,0,.66],[s*.52,0,.72],[s*.03,1.12,.12],'linen',{ao:.9}) }) }); b.box(.8,.02,.42,c,{z:1.42,y:.005}); b.box(.8,.022,.07,'linen',{z:1.42,y:.005}); lantern(b,{x:.62,z:1.24,s:1.1}); b.cyl(.09,.07,.14,'clay',{x:-.62,z:1.24,seg:8}); flowerHead.lupine(b,{x:-.62,y:.16,z:1.24,s:1.1},'heather'); flowerHead.lupine(b,{x:-.56,y:.15,z:1.28,s:.9},'rose') },
  tub(b){ b.cyl(.72,.68,.58,'wood',{seg:18,flat:1,j:.1}); [.12,.44].forEach(y=>b.torus(.715,.02,'#7d7f7c',{y,rx:Math.PI/2,seg:20})); b.cyl(.64,.64,.04,'#74b1b8',{y:.55,seg:18,top:'#a9d6d3'}); b.torus(.68,.045,'#b98d62',{y:.58,rx:Math.PI/2,seg:20}); b.box(.4,.18,.3,'wood',{x:-.1,z:.84}); b.box(.4,.36,.18,'wood',{x:-.1,z:.72}); b.cyl(.15,.17,.5,'ink',{x:.76,z:-.5,seg:9}); b.cyl(.05,.05,1.1,'ink',{x:.76,y:.45,z:-.5,seg:7}); b.cone(.1,.08,'ink',{x:.76,y:1.55,z:-.5,seg:7}); [[.2,.1],[-.25,-.15],[.05,-.35],[-.1,.3]].forEach(([x,z],i)=>flowerHead[i%2?'daisy':'pinky'](b,{x,y:.59,z,s:1.3})); b.blob(.3,.07,.2,'linen',{x:.52,y:.64,z:.42,ry:-.7}); bush(b,{r:.17,x:-.76,z:.5,y:.1}); flowerHead.poppy(b,{x:-.76,y:.26,z:.52,s:1.3}) },
  birdbath(b){ b.cyl(.09,.14,.5,'stone',{seg:9,flat:1}); b.cyl(.18,.2,.06,'stone',{seg:10,flat:1}); b.cyl(.34,.14,.13,'stone',{y:.48,seg:12,top:'#c9c8bd'}); b.cyl(.28,.28,.02,'#7db6bf',{y:.6,seg:12}); b.at({x:.2,y:.62,z:.12,ry:-2.2},()=>{ b.ball(.06,'#c4694a',{y:.05,sz:1.3,det:1}); b.ball(.045,'#8a7a68',{y:.11,z:.05,det:1}); b.cone(.012,.04,'mustard',{y:.11,z:.09,rx:Math.PI/2,seg:4}); b.box(.03,.01,.08,'#8a7a68',{y:.06,z:-.09,rx:.4}) }); flowerHead.pinky(b,{x:.22,y:.1,z:.18,s:1.1},'heather'); flowerHead.daisy(b,{x:-.2,y:.1,z:.2,s:1.1}); fernlet(b,-.16,.02) },
  // paths and fences
  path(b){ [[-.24,-.24,.2],[.22,-.18,.22],[-.18,.22,.22],[.26,.26,.18],[.02,.02,.1]].forEach(([x,z,r],i)=>b.cyl(r,r*1.05,.05,'#b9b8ac',{x,z,seg:7,flat:1,ry:i,sx:1.1,top:'#d0cfc4',ao:.8})) },
  gravel(b,c='cream'){ b.box(1.02,.03,1.02,c,{flat:1,ao:.95}); const r=rng(17); for(let i=0;i<14;i++) b.ball(.03+r()*.02,shade(c,.84+r()*.22),{x:(r()-.5)*.94,y:.03,z:(r()-.5)*.94,det:0,sy:.5}) },
  boards(b,c='wood'){ for(let i=0;i<4;i++) b.box(.98,.05,.22,i%2?c:shade(c,1.07),{z:-.375+i*.25,y:.03,flat:1,ao:.9}) },
  fence(b,c='wood',_,v=0){ rails(b,v,(b)=>{ b.box(.1,.62,.1,shade(c,.9),{flat:1}); b.box(.13,.04,.13,c,{y:.62}) },(b)=>{ b.box(.5,.07,.035,c,{x:.25,y:.2}); b.box(.5,.07,.035,c,{x:.25,y:.43}) }) },
  wattle(b,_,__,v=0){ rails(b,v,(b)=>b.cyl(.04,.045,.6,'bark',{seg:6}),(b)=>{ for(let i=0;i<6;i++) b.cyl(.028,.028,.5,i%2?'#a98a64':'#8f7150',{x:.5,y:.1+i*.075,z:i%2?.025:-.025,rz:Math.PI/2,seg:5}); b.cyl(.025,.025,.52,'bark',{x:.25,seg:5}) }) },
  drystone(b,_,__,v=0){ const st=(b,x,z,s)=>{ for(let i=0;i<4;i++) b.box((.3-.03*i)*s,.13,.28-.03*i,['#a3a297','#94938a','#b3b2a7','#9c9b90'][(i+(x>0?1:0))%4],{x:x+(i%2?.02:-.02),z,y:i*.125,ry:(i%2-.5)*.12,flat:1,ao:.75}) }; rails(b,v,(b)=>{ st(b,0,0,1.05); b.ball(.1,'#7a9a55',{y:.5,sy:.4,det:0}) },(b)=>{ st(b,.2,0,.8); st(b,.4,0,.8) }) },
  gate(b,c='wood',_,v=0){ const along=(v&1||v&4)&&!((v&2)||(v&8)); b.at({ry:along?Math.PI/2:0},()=>{ [-.46,.46].forEach(x=>{ b.box(.09,.78,.09,shade(c,.85),{x}); b.ball(.06,shade(c,.95),{x,y:.8,det:1}) }); b.at({x:-.42,ry:-.9},()=>{ for(let i=0;i<5;i++) b.box(.09,.46+.06*Math.sin(i/4*Math.PI),.03,c,{x:.09+i*.16,y:.1}); [.2,.42].forEach(y=>b.box(.76,.05,.035,shade(c,.88),{x:.4,y,z:-.02})) }) }) },
  sign(b){ b.cyl(.04,.05,.95,'bark',{seg:6}); b.at({y:.62,rz:.06},()=>{ b.box(.72,.26,.05,'wood',{flat:1}); b.at({x:.4,y:.13},()=>b.tri([-.05,-.13,.025],[.1,0,.025],[-.05,.13,.025],'wood')); b.box(.42,.035,.06,'linen',{y:.15,x:-.04}); b.box(.3,.035,.06,'linen',{y:.08,x:-.1}) }); bush(b,{r:.13,x:.1,z:.1,y:.05}); flowerHead.pinky(b,{x:.12,y:.2,z:.14,s:1.4},'heather'); flowerHead.daisy(b,{x:-.1,y:.14,z:.14,s:1.4}) }
};
function fernlet(b,x,z){ for(let i=0;i<6;i++) b.at({x,z,ry:i},()=>b.cone(.03,.22,'#4f8346',{rz:-.9,seg:3,flat:1,top:'#a3c56a',sway:.3})) }
function patch(b,k,n,h0=.14,c){ const r=rng(n*7+3); for(let i=0;i<n;i++){ const a=i*2.4,d=.1+.34*Math.sqrt(i/n),x=Math.cos(a)*d,z=Math.sin(a)*d,h=h0+r()*.13; stem(b,x,z,h); flowerHead[k](b,{x,y:h,z,rx:.2+r()*.25,ry:r()*6,s:.95+r()*.45},c) } for(let i=0;i<14;i++){ const x=(r()-.5)*.8,z=(r()-.5)*.8; b.cone(.025,.12+r()*.08,LEAF,{x,z,seg:3,rz:(r()-.5)*.7,rx:(r()-.5)*.7,top:LEAF2,sway:.3}) } }
function rug(b,w,d,c,fringe){ b.box(w,.025,d,c,{ao:1}); [-1,1].forEach(s=>{ b.box(w*.96,.03,.05,'linen',{z:s*d*.38,ao:1}); b.box(w*.96,.03,.025,shade(c,.7),{z:s*d*.3,ao:1}) }); for(let i=0;i<5;i++) b.at({x:(i-2)*w*.19,ry:Math.PI/4,y:.002},()=>{ b.box(.17,.03,.17,i%2?'linen':shade(c,.75),{ao:1}); b.box(.08,.034,.08,i%2?c:'linen',{ao:1}) }); if(fringe) for(let i=0;i<12;i++) [-1,1].forEach(s=>b.box(.09,.012,.025,'linen',{x:s*(w/2+.04),z:-d/2+.06+i*(d-.12)/11})) }
function rails(b,v,post,rail){ post(b); // v: bits N=1 E=2 S=4 W=8
  if(v&2) b.at({ry:0},()=>rail(b)); if(v&8) b.at({ry:Math.PI},()=>rail(b)); if(v&1) b.at({ry:Math.PI/2},()=>rail(b)); if(v&4) b.at({ry:-Math.PI/2},()=>rail(b)); if(!v){ b.at({ry:0},()=>rail(b)); b.at({ry:Math.PI},()=>rail(b)) } }

const cache=new Map();
export function objGeo(k,c,c2,v){ const key=[k,c||'',c2||'',v||0].join('|'); let g=cache.get(key); if(!g){ const b=new B(); (Obj[k]||Obj.boulder)(b,c,c2,v); g=b.geo(); cache.set(key,g) } return g }

// ------------------------------------------------------------------ crops: one plant, three ages
const leafy=(b,n,h,c0,c1,sp=.5,w=.03)=>{ for(let i=0;i<n;i++) b.at({ry:i/n*TAU+.3},()=>b.cone(w,h,c0,{rz:-sp,seg:3,flat:1,sz:.5,top:c1,sway:.3})) };
const Crop = {
  carrot(b,s){ leafy(b,6,s===1?.17:.26,'#5b8f3f','#a5c95e',.35,.028); if(s===2) b.cyl(.065,.05,.09,'#e07a32',{y:-.02,seg:9,top:'#f29a4c'}) },
  potato(b,s){ [[0,0],[.08,.05],[-.07,.04]].forEach(([x,z],i)=>bush(b,{r:s===1?.07:.11,x,z,y:.08+i*.02},'#4f7d3f','#86ab57')); if(s===2){ flowerHead.pinky(b,{x:.04,y:.22,z:.05},'white'); [[.13,.1],[-.13,.09],[.02,.16]].forEach(([x,z])=>b.ball(.06,'#c79a62',{x,z,y:.03,det:1,sx:1.25,top:'#e0bb85'})) } },
  lavender(b,s){ leafy(b,7,.16,'#7c9a78','#b3c7a5',.5,.022); if(s) for(let i=0;i<(s===1?4:9);i++){ const a=i*2.4,d=.02+.012*i,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.18+(i%3)*.05; stem(b,x,z,h,0,'#7c9a78'); b.cyl(.012,.026,.13,s===1?'#a9b79a':'#8a68b8',{x,z,y:h,seg:5,flat:1,top:s===1?'#b8c4a8':'#b79ada',sway:.6}) } },
  wheat(b,s){ const c0=s===1?'#8fae55':'#d3a745',c1=s===1?'#bccd79':'#f1d383'; for(let i=0;i<9;i++){ const a=i*2.4,d=.03+.013*i,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.3+(i%4)*.04; stem(b,x,z,h,0,c0); b.cyl(.01,.024,.15,c0,{x,z,y:h-.02,seg:4,flat:1,top:c1,sway:.7}) } },
  strawberry(b,s){ leafy(b,8,.15,'#4a803c','#83b355',.95,.055); if(s) for(let i=0;i<(s===1?3:6);i++){ const a=i*1.05; s===1?flowerHead.daisy(b,{x:Math.cos(a)*.1,y:.12,z:Math.sin(a)*.1,s:.8}):b.cone(.047,.085,'#d6343a',{x:Math.cos(a)*.13,y:.12,z:Math.sin(a)*.13,rx:Math.PI,seg:7,top:'#f0645a'}) } },
  chamomile(b,s){ leafy(b,8,.18,'#6d9a50','#a9c776',.45,.02); if(s) for(let i=0;i<(s===1?3:8);i++){ const a=i*2.4,d=.03+.015*i,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.2+(i%3)*.04; stem(b,x,z,h); s===1?b.ball(.02,'#d9d99a',{x,z,y:h,det:0,sway:.4}):flowerHead.daisy(b,{x,y:h,z,rx:.3,s:.95}) } },
  sunflower(b,s){ const h=s===1?.38:.66; b.cyl(.014,.02,h,LEAF,{seg:5,sway:.25}); [.15,.3,.45].forEach((y,i)=>{ if(y<h) b.at({y,ry:i*2.2},()=>b.cone(.06,.2,LEAF,{rz:-1.1,seg:3,flat:1,sz:.4,top:LEAF2,sway:.25})) }); if(s===2) b.at({y:h,rx:.95},()=>{ b.star(.19,.11,12,.03,'#f0b52e',{top:'#ffd75c',ao:.95,sway:.35}); b.cyl(.085,.085,.03,'#6b452b',{y:.02,seg:10,sway:.35}) }); else b.ball(.05,'#8fae55',{y:h,det:0,sway:.3}) },
  cabbage(b,s){ const k=s===1?.62:1; [0,1,2,3,4,5,6].forEach(i=>b.at({ry:i/7*TAU},()=>b.ball(.15*k,'#6a9a55',{x:.13*k,y:.07*k,rz:.7,sy:.3,det:1,flat:1,top:'#a9c97d'}))); b.ball(.15*k,'#8fb768',{y:.12*k,det:2,bump:.12,flat:1,top:'#cfe39f'}) },
  tomato(b,s){ b.cyl(.012,.014,.62,'wood',{seg:4}); (s===1?[[0,.2,.1]]:[[0,.2,.12],[.05,.36,.11],[-.04,.5,.09]]).forEach(([x,y,r])=>bush(b,{r,x,y},'#4c7d3d','#8ab558')); if(s===2) [[.12,.2,.08],[-.1,.28,.09],[.1,.4,.08],[-.06,.46,.09],[.02,.14,.13],[-.13,.15,.02]].forEach(([x,y,z])=>b.ball(.052,'#d63b2b',{x,y,z,det:1,top:'#f2714e'})) },
  blueberry(b,s){ [[0,.16,0,.15],[.1,.12,.06,.1],[-.09,.13,.05,.11]].forEach(([x,y,z,r])=>bush(b,{r:s===1?r*.72:r,x,y,z},'#55834a','#93b767')); if(s===2) for(let i=0;i<12;i++){ const a=i*2.4; b.ball(.031,'#4a5fa8',{x:Math.cos(a)*.15,y:.09+(i%4)*.055,z:Math.sin(a)*.14,det:0,top:'#8497d4'}) } },
  pumpkin(b,s){ leafy(b,6,.2,'#4f8040','#8fb558',1.1,.08); if(s===1) flowerHead.butter(b,{x:.05,y:.14,z:.05,s:1.7}); else { for(let i=0;i<8;i++){ const a=i/8*TAU; b.ball(.13,'#dd7527',{x:Math.cos(a)*.09,z:Math.sin(a)*.09,y:.14,sy:1.02,det:1,top:'#f5a148',ao:.75}) } b.cyl(.018,.03,.09,'#6d8345',{y:.25,seg:5,rz:.25}) } }
};
export const CROP_GRID = k => k==='pumpkin'||k==='cabbage'?2:3;
export function cropGeo(k,s){ const key='crop|'+k+s; let g=cache.get(key); if(!g){ const b=new B(),n=CROP_GRID(k),st=n===2?.72:.54,r=rng(k.length*9+s); for(let i=0;i<n;i++) for(let j=0;j<n;j++) b.at({x:(i-(n-1)/2)*st+(r()-.5)*.05,y:.17,z:(j-(n-1)/2)*st+(r()-.5)*.05,ry:r()*6,s:(n===2?1.35:1.12)*(.92+r()*.16)},()=>{ if(s===0) leafy(b,3,.1,'#7fae4e','#c3dc86',.55,.03); else Crop[k](b,s) }); g=b.geo(); cache.set(key,g) } return g }

// ------------------------------------------------------------------ basket icons and small goods
const bottle=(b,c,cap='linen')=>{ b.lathe([[0,0],[.13,0],[.14,.03],[.14,.3],[.07,.4],[.065,.46],[0,.46]],c,{ao:.92}); b.cyl(.075,.075,.05,cap,{y:.45,seg:10}) };
const egg=(b,x,z,c,ry=0)=>b.ball(.11,c,{x,y:.12,z,sy:1.28,det:3,rz:ry,ao:.9});
const Items = {
  carrot(b){ [[-.12,0,.3],[.04,.06,0],[.17,-.02,-.3]].forEach(([x,z,rz])=>b.at({x,z,y:.46,rz},()=>{ b.cone(.075,.42,'#e07a32',{rx:Math.PI,seg:9,top:'#f7a65a'}); leafy(b,5,.2,'#5b8f3f','#a5c95e',.35,.03) })) },
  potato(b){ [[-.13,.0,.13],[.12,.03,.14],[0,-.12,.12],[.01,.02,.34]].forEach(([x,z,y])=>b.ball(.14,'#c79a62',{x,y,z,sx:1.3,det:2,bump:.05,top:'#e7c692'})) },
  lavender(b){ for(let i=0;i<13;i++){ const a=(i-6)*.09; b.at({rz:-a*.9,z:(i%3-1)*.05},()=>{ b.cyl(.008,.01,.4,'#7c9a78',{seg:4}); b.cyl(.014,.034,.2,'#8a68b8',{y:.36,seg:6,flat:1,top:'#b79ada'}) }) } b.torus(.08,.025,'linen',{y:.16,rx:Math.PI/2}) },
  wheat(b){ for(let i=0;i<13;i++){ const a=(i-6)*.09; b.at({rz:-a*.9,z:(i%3-1)*.05},()=>{ b.cyl(.008,.01,.42,'#d3a745',{seg:4}); b.cyl(.01,.04,.2,'#d3a745',{y:.38,seg:5,flat:1,top:'#f6dc92'}) }) } b.torus(.08,.025,'clay',{y:.18,rx:Math.PI/2}) },
  strawberry(b){ [[-.14,0,.02],[.13,.04,.02],[0,-.08,.2]].forEach(([x,z,y])=>b.at({x,y:y+.27,z},()=>{ b.lathe([[0,-.25],[.05,-.22],[.13,-.06],[.12,0],[0,.03]],'#cf2f36',{top:'#f0605a'}); leafy(b,6,.1,'#4a803c','#83b355',1.4,.035); for(let i=0;i<8;i++) b.ball(.01,'#ffe2a0',{x:Math.cos(i*2.4)*.105,y:-.04-(i%3)*.05,z:Math.sin(i*2.4)*.105,det:0}) })) },
  chamomile(b){ for(let i=0;i<7;i++){ const a=(i-3)*.16; b.at({rz:-a,z:(i%2-.5)*.1},()=>{ b.cyl(.01,.012,.38+(i%2)*.08,LEAF,{seg:4}); flowerHead.daisy(b,{y:.38+(i%2)*.08,rx:.75,s:2.1}) }) } },
  sunflower(b){ b.cyl(.02,.025,.42,LEAF,{seg:6}); b.at({y:.2,ry:.4},()=>b.cone(.08,.26,LEAF,{rz:-1,seg:4,flat:1,sz:.4})); b.at({y:.42,rx:1.15},()=>{ b.star(.33,.2,13,.05,'#f0b52e',{top:'#ffd75c',ao:.95}); b.cyl(.15,.15,.05,'#6b452b',{y:.03,seg:14}) }) },
  cabbage(b){ b.at({s:1.7},()=>Crop.cabbage(b,2)) }, pumpkin(b){ b.at({s:1.6},()=>{ for(let i=0;i<8;i++){ const a=i/8*TAU; b.ball(.13,'#dd7527',{x:Math.cos(a)*.09,z:Math.sin(a)*.09,y:.14,sy:1.02,det:2,top:'#f5a148',ao:.75}) } b.cyl(.018,.03,.1,'#6d8345',{y:.25,seg:6,rz:.25}) }) },
  tomato(b){ [[-.15,0,.14],[.15,.03,.14],[0,-.04,.36]].forEach(([x,z,y])=>{ b.ball(.16,'#d1352a',{x,y,z,det:2,sy:.9,top:'#f2714e'}); b.at({x,y:y+.13,z},()=>leafy(b,5,.08,'#4a803c','#83b355',1.4,.022)) }) },
  blueberry(b){ const r=rng(3); for(let i=0;i<12;i++) b.ball(.085,'#46589e',{x:(i%4-1.5)*.13+(r()-.5)*.04,y:.09+(i>7?.13:0),z:((i>>2)%2-.5)*.14,det:1,top:'#8c9fdc'}); b.at({x:.2,y:.2},()=>leafy(b,3,.16,'#55834a','#93b767',1,.05)) },
  egg(b){ b.cone(.3,.12,'thatch',{seg:10,flat:1}); egg(b,-.12,.02,'#e9c9a0',.2); egg(b,.12,.04,'#f3e3c8',-.2); egg(b,0,-.08,'#dcae82') }, duckegg(b){ b.cone(.3,.12,'#a9b87c',{seg:10,flat:1}); egg(b,-.12,.02,'#b9d3cf',.2); egg(b,.12,.04,'#dfe9df',-.2); egg(b,0,-.08,'#a5c6c6') },
  wool(b){ foliage(b,[[0,.2,0,.2,1],[.16,.14,.08,.14,1],[-.17,.15,.03,.15,1],[.02,.33,0,.13,1],[0,.12,.15,.13,1]],'#ddd5c2','#fbf7ec',{sway:0,det:3,bump:.1,flat:0}) }, fluff(b){ foliage(b,[[0,.2,0,.19,1],[.15,.15,.08,.12,1],[-.15,.15,.05,.12,1]],'#e6d0c6','#fff7f2',{sway:0,det:2,flat:0,soft:1}) }, fleece(b){ foliage(b,[[0,.2,0,.2,1],[.18,.15,.06,.15,1],[-.17,.16,.05,.15,1],[.05,.34,0,.14,1]],'#c69c69','#f0d9ae',{sway:0,det:3,bump:.1,flat:0}) },
  milk(b){ bottle(b,'#fbfaf4','sky') }, goatmilk(b){ bottle(b,'#f8f3e6','sage') }, honey(b){ jarShape(b,'#e29a2a',{s:1.25}) },
  apple(b){ [[-.14,0,.15],[.15,.04,.15],[0,-.06,.36]].forEach(([x,z,y])=>{ b.ball(.155,'#c8352e',{x,y,z,det:2,sy:.94,top:'#ef7a54'}); b.cyl(.01,.012,.1,'bark',{x,y:y+.12,z,seg:4,rz:.2}); b.at({x,y:y+.15,z},()=>b.cone(.035,.11,LEAF,{rz:-1.1,seg:3,flat:1,sz:.4})) }) },
  wildflower(b){ [['poppy',-.3],['daisy',-.15],['pinky',.02],['butter',.17],['daisy',.32],['lupine',.1]].forEach(([k,a],i)=>b.at({rz:-a,z:(i%2-.5)*.12},()=>{ b.cyl(.01,.012,.4,LEAF,{seg:4}); flowerHead[k](b,{y:.4,rx:.6,s:k==='lupine'?1.2:2},'heather') })); b.torus(.06,.02,'linen',{y:.13,rx:Math.PI/2}) },
  mushroom(b){ [[-.12,0,1],[.15,.05,.72]].forEach(([x,z,s])=>b.at({x,z,s},()=>{ b.cyl(.06,.085,.22,'linen',{seg:9}); b.lathe([[0,.2],[.2,.2],[.21,.25],[.14,.36],[0,.41]],'#c4694a',{top:'#e0906a'}); [[0,.38,.08],[.1,.31,.11],[-.11,.31,.09]].forEach(p=>b.ball(.026,'white',{x:p[0],y:p[1],z:p[2],det:1})) })) },
  pebble(b){ b.ball(.2,'#8b9aa3',{y:.13,x:-.06,sy:.62,sx:1.2,det:2,top:'#c9d6da'}); b.torus(.14,.012,'white',{x:-.06,y:.14,rx:1.2,ry:.3}); b.ball(.11,'#b98a8f',{x:.2,y:.08,z:.1,sy:.65,det:2,top:'#e9c4c2'}) },
  bread(b){ b.blob(.5,.26,.3,'#b9763a',{y:.14,top:'#e7b169',e:.85}); [-.13,0,.13].forEach(x=>b.blob(.045,.05,.2,'#f7dfae',{x,y:.255,ry:.45})) },
  soup(b){ b.lathe([[0,.03],[.12,0],[.24,.12],[.28,.24],[.25,.24],[.22,.18],[0,.17]],'teal',{ao:.85}); b.cyl(.24,.23,.02,'#dd8a3c',{y:.19,seg:16}); [[.08,.05],[-.1,.03],[0,-.1]].forEach(([x,z],i)=>b.ball(.045,['#e8652c','#e9d28d','#86ab57'][i],{x,y:.215,z,det:1})); leafy(b,3,.01,LEAF,LEAF2) },
  applecake(b){ b.cyl(.25,.25,.17,'#d9a765',{seg:16,top:'#efc98d'}); b.cyl(.26,.26,.05,'#fff5e6',{y:.17,seg:14,bump:.05}); for(let i=0;i<7;i++){const a=i/7*TAU; b.ball(.05,'#e2574a',{x:Math.cos(a)*.17,y:.235,z:Math.sin(a)*.17,det:1,sy:.6})} flowerHead.daisy(b,{y:.225,s:1.7}) },
  jam(b){ jarShape(b,'#c4343c',{s:1.25}) }, pie(b){ b.cyl(.3,.22,.1,'#c98a45',{seg:16}); b.cyl(.25,.25,.03,'#d9772e',{y:.09,seg:16,top:'#e98b3c'}); for(let i=0;i<14;i++){const a=i/14*TAU; b.ball(.052,'#e0ab62',{x:Math.cos(a)*.27,y:.11,z:Math.sin(a)*.27,det:1})} for(let i=-1;i<2;i++){ b.box(.46,.02,.045,'#eec17c',{z:i*.13,y:.12}); b.box(.045,.022,.46,'#eec17c',{x:i*.13,y:.12}) } },
  bouquet(b){ b.cone(.2,.42,'linen',{y:.42,rx:Math.PI,seg:9,flat:1}); b.torus(.07,.022,'clay',{y:.14,rx:Math.PI/2}); [['sunny',0,0],['poppy',-.13,.06],['daisy',.13,.07],['pinky',.04,.14],['lupine',-.08,-.08],['lupine',.1,-.08]].forEach(([k,x,z])=>k==='sunny'?b.at({y:.48,rx:.7},()=>{ b.star(.14,.08,11,.03,'#f0b52e',{top:'#ffd75c',ao:.95}); b.cyl(.06,.06,.035,'#6b452b',{y:.01,seg:9}) }):flowerHead[k](b,{x,y:.42,z,rx:.5,s:k==='lupine'?1.1:1.8},'heather')) },
  sachet(b){ b.blob(.36,.34,.22,'#b79fce',{y:.17,top:'#d6c5e6'}); b.cone(.12,.14,'#b79fce',{y:.44,rx:Math.PI,seg:9,flat:1}); b.torus(.055,.02,'linen',{y:.33,rx:Math.PI/2}); for(let i=0;i<3;i++) b.at({x:(i-1)*.04,y:.4,rz:-(i-1)*.3},()=>b.cyl(.012,.026,.16,'#8a68b8',{seg:5,flat:1,top:'#b79ada'})) },
  tea(b){ b.lathe([[0,.02],[.1,0],[.17,.08],[.19,.22],[.165,.22],[.15,.17],[0,.17]],'linen',{ao:.9}); b.cyl(.16,.155,.015,'#c98d3f',{y:.185,seg:14}); b.torus(.075,.02,'linen',{x:.22,y:.12}); b.cyl(.28,.22,.02,'heather',{y:-.01,seg:16}); flowerHead.daisy(b,{x:-.03,y:.2,z:.03,s:1.3}) },
  candle(b){ b.cyl(.11,.115,.34,'#e8bd5c',{seg:14,top:'#f6dc96'}); b.cyl(.005,.005,.06,'black',{y:.34,seg:3}); b.ball(.035,'#ffd25e',{y:.43,sy:1.7,det:1,glow:1}); b.cyl(.2,.17,.04,'clay',{y:-.03,seg:14}); b.torus(.118,.014,'#8a68b8',{y:.12,rx:Math.PI/2}) },
  balm(b){ b.cyl(.22,.21,.15,'sage',{seg:16}); b.cyl(.225,.225,.07,'honey',{y:.15,seg:16}); b.cyl(.15,.15,.005,'linen',{y:.221,seg:14}); flowerHead.daisy(b,{y:.225,s:1.6}) },
  butter(b){ b.box(.56,.04,.34,'wood',{}); b.box(.4,.17,.22,'#f4d873',{y:.04,top:'#fdeca3',ao:.92}); b.box(.05,.17,.22,'#f9e494',{x:.25,y:.03,rz:-.5}) },
  cheese(b){ b.add(new T.CylinderGeometry(.28,.28,.18,20,1,false,0,TAU*.84).translate(0,.09,0),'#efd48a',{top:'#f8e6b0'}); b.box(.27,.17,.01,'#fbf0cd',{x:0,z:.14,ry:Math.PI/2}); [[.1,.18,.1],[-.12,.18,-.06],[.02,.18,-.16]].forEach(p=>b.ball(.03,'#d8b661',{x:p[0],y:p[1],z:p[2],sy:.3,det:1})) },
  icecream(b){ b.lathe([[0,.02],[.09,0],[.05,.05],[.05,.1],[.18,.2],[.2,.28],[0,.27]],'#cfe0e2',{ao:.9}); [[-.08,.33,.03],[.09,.33,.02],[0,.44,0]].forEach(([x,y,z],i)=>b.ball(.12,i===2?'#a99ad6':'#c9bdea',{x,y,z,det:2,top:'#ece6fb'})); [[.05,.55,.04],[-.04,.54,.07]].forEach(p=>b.ball(.035,'#46589e',{x:p[0],y:p[1],z:p[2],det:1})) },
  crown(b){ crownRing(b,.24,{y:.1}) },
  mittens(b){ [-1,1].forEach(s=>b.at({x:s*.14,rz:-s*.12},()=>{ b.blob(.2,.32,.12,'clay',{y:.28}); b.blob(.08,.15,.09,'clay',{x:-s*.12,y:.26,rz:s*.5}); b.cyl(.085,.085,.1,'linen',{y:.05,seg:12,sz:.7}); b.at({y:.29,z:.065},()=>b.box(.07,.07,.01,'linen',{rz:Math.PI/4,y:-.03})) })) },
  blanket(b){ [0,1,2,3].forEach(i=>b.blob(.52,.12,.38,['heather','linen','mustard','clay'][i],{y:.06+i*.095,e:.5})); b.torus(.2,.012,'white',{y:.41,rx:Math.PI/2}) },
  shawl(b){ b.blob(.5,.16,.36,'#d8b98a',{y:.08,e:.55}); b.blob(.46,.12,.34,'#efdcb8',{y:.2,e:.55}); for(let i=0;i<9;i++) b.cyl(.012,.018,.1,'#c69c69',{x:-.22+i*.055,y:.0,z:.2,seg:4}); b.box(.44,.012,.05,'teal',{y:.262,z:.06}); b.box(.44,.012,.03,'clay',{y:.262,z:-.03}) }
};
export function crownRing(b,r,o={}){ b.at(o,()=>{ b.torus(r,.028,'#5f8f47',{rx:Math.PI/2,seg:16}); for(let i=0;i<11;i++){ const a=i/11*TAU; b.at({x:Math.cos(a)*r,y:.02,z:Math.sin(a)*r,ry:-a+Math.PI/2},()=>flowerHead[['daisy','poppy','pinky','butter'][i%4]](b,{rx:.8,z:.01,s:r*5.2},'heather')) } }) }
export function itemGeo(k){ const key='item|'+k; let g=cache.get(key); if(!g){ const b=new B(); (Items[k]||Items.pebble)(b); g=b.geo(); cache.set(key,g) } return g }

// ------------------------------------------------------------------ animals: body, head, legs, tail as separate parts so they can move
const part=(fn,p=[0,0,0])=>{ const b=new B(); fn(b); return {g:b.geo(),p} };
const eyes=(b,x,y,z,r=.02)=>[-1,1].forEach(s=>{ b.ball(r,'#2b2422',{x:s*x,y,z,det:1,ao:1}); b.ball(r*.34,'white',{x:s*x+r*.3,y:y+r*.4,z:z+r*.8,det:0,ao:1}) });
const legs4=(w,l,h)=>[[-w,h,l],[w,h,l],[-w,h,-l],[w,h,-l]];
const Beasts = {
  cow(c){ const d=shade(c,.78),l=shade(c,1.18); return {
    body:part(b=>{ b.blob(.62,.6,1.12,c,{y:.68,top:l}); b.blob(.5,.34,.5,c,{y:.9,z:.32,top:l}); const r=rng(3); for(let i=0;i<44;i++){ const t=i/44,s=i%2?1:-1,z=(r()-.5)*1.05,y=.42+r()*.5; b.ball(.5,i%3?c:d,{x:s*(.265+.05*Math.sin((y-.4)*3)),y:y-.08,z,rz:s*.1,rx:(r()-.5)*.3,det:1,sx:.1,sy:.36+r()*.1,sz:.17,top:l,ao:.8}) } for(let i=0;i<7;i++) b.ball(.5,d,{x:(r()-.5)*.3,y:.38,z:-.45+i*.15,det:1,sx:.16,sy:.26,sz:.14}) }),
    head:part(b=>{ b.blob(.38,.38,.42,c,{z:.16,top:l}); b.blob(.27,.2,.18,'#e0b4a0',{z:.37,y:-.08}); [-.05,.05].forEach(x=>b.ball(.018,'#6b4630',{x,y:-.06,z:.455,det:0})); eyes(b,.135,.015,.335,.026); [-1,1].forEach(s=>{ b.at({x:s*.17,y:.15,z:.06},()=>{ b.torus(.24,.036,'#efe4c8',{x:s*.0,y:.24,rz:s>0?-Math.PI/2:Math.PI,arc:Math.PI*.5,seg:9,ts:7}); b.at({x:s*.24,y:.24},()=>b.cone(.035,.15,'#8d7a62',{seg:7,top:'#5a4a3c'})) }); b.at({x:s*.27,y:.05,z:.06,rz:-s*1.95},()=>{ b.ball(.5,c,{det:1,sx:.13,sy:.3,sz:.08,top:l}); b.ball(.5,d,{det:1,sx:.08,sy:.26,sz:.07,x:s*.05,y:.02}) }) }); const r=rng(9); for(let i=0;i<13;i++){ const x=(i%7-3)*.05; b.ball(.5,i%2?l:c,{x:x*.76,y:.1,z:.285+(i>6?.04:.0)+r()*.02,rx:-.2,rz:x*.9,det:1,sx:.085,sy:.3+r()*.07,sz:.06,top:l,ao:.8}) } b.blob(.24,.14,.2,l,{y:.2,z:.16}) },[0,.88,.52]),
    leg:part(b=>{ b.cyl(.09,.085,.3,d,{y:-.34,seg:8}); b.ball(.5,c,{y:-.16,det:1,sx:.23,sy:.34,sz:.23,top:l}); b.cyl(.085,.095,.08,'#4a3a30',{y:-.42,seg:8}) }), legs:legs4(.19,.36,.42),
    tail:part(b=>{ b.cyl(.025,.02,.4,c,{y:-.4,seg:5}); b.cone(.07,.2,d,{y:-.36,rx:Math.PI,seg:5,flat:1}) },[0,.82,-.55]), top:[0,.25,.13,.17], h:1.25 } },
  sheep(c){ const face=c==='black'?'#2f2a28':'#4a403a'; return {
    body:part(b=>{ const L=[[0,.52,0,.31,.95],[0,.55,.24,.24,1],[0,.54,-.26,.24,1],[.17,.5,.1,.2,1],[-.17,.5,.1,.2,1],[.17,.5,-.16,.2,1],[-.17,.5,-.16,.2,1],[0,.72,.08,.2,.9],[0,.71,-.14,.2,.9]]; L.forEach(([x,y,z,r,q],i)=>b.ball(r,shade(c,.93),{x,y,z,sy:q,det:3,bump:.09,seed:i,top:mix(c,'white',.35),ao:.8})) }),
    head:part(b=>{ b.blob(.2,.24,.28,face,{z:.12}); eyes(b,.085,.03,.215,.022); [-1,1].forEach(s=>b.at({x:s*.1,y:.05,z:.05,rz:-s*1.75},()=>b.cone(.045,.15,face,{seg:6,sz:.5}))); [[0,.13,.04,.11],[.07,.11,.02,.08],[-.07,.11,.02,.08]].forEach(([x,y,z,r],i)=>b.ball(r,c,{x,y,z,det:1,bump:.15,seed:i,flat:1,top:mix(c,'white',.4)})); b.ball(.018,'#c08c80',{y:-.03,z:.262,sx:1.5,det:1}) },[0,.62,.4]),
    leg:part(b=>{ b.cyl(.04,.036,.26,face,{y:-.27,seg:7}) }), legs:legs4(.13,.2,.28), tail:part(b=>b.ball(.08,c,{det:1,bump:.15,flat:1}),[0,.55,-.5]), top:[0,.21,.03,.12], h:.95 } },
  goat(c){ const d=shade(c,.8); return {
    body:part(b=>{ b.blob(.32,.36,.72,c,{y:.55,top:shade(c,1.08)}); b.blob(.24,.26,.3,c,{y:.62,z:.27}); b.blob(.26,.1,.5,'white',{y:.4}) }),
    head:part(b=>{ b.at({rx:.5},()=>b.blob(.18,.36,.2,c,{y:.06})); b.blob(.18,.2,.3,c,{y:.23,z:.15}); b.blob(.12,.1,.08,'#e8cdb8',{y:.18,z:.29}); eyes(b,.08,.27,.22,.02); [-1,1].forEach(s=>{ b.at({x:s*.05,y:.3,z:.08,ry:Math.PI/2},()=>b.torus(.13,.02,'#b9a98d',{x:.12,y:0,rz:Math.PI*.35,arc:Math.PI*.55,seg:8})); b.at({x:s*.09,y:.27,z:.07,rz:-s*1.7},()=>b.cone(.04,.17,d,{seg:5,sz:.5})) }); b.cone(.035,.15,'linen',{y:.13,z:.25,rx:Math.PI,seg:5}) },[0,.66,.32]),
    leg:part(b=>{ b.cyl(.042,.032,.34,c,{y:-.35,seg:7}); b.cyl(.036,.042,.05,'#4a3a30',{y:-.39,seg:7}) }), legs:legs4(.1,.24,.4), tail:part(b=>b.at({rx:-.5},()=>b.cone(.05,.16,c,{seg:5})),[0,.68,-.34]), top:[0,.34,.12,.1], h:1.05 } },
  alpaca(c){ const l=mix(c,'white',.35); const F=(b,L)=>L.forEach(([x,y,z,r,q],i)=>b.ball(r,c,{x,y,z,sy:q||1,det:3,bump:.08,seed:i,top:l,ao:.82})); return {
    body:part(b=>F(b,[[0,.66,0,.27],[0,.68,.2,.24],[0,.67,-.22,.24],[.1,.62,.05,.22],[-.1,.62,.05,.22],[0,.6,-.12,.24]])),
    head:part(b=>{ F(b,[[0,.02,0,.15],[0,.16,.02,.135],[0,.3,.03,.125],[0,.43,.04,.125]]); b.blob(.2,.2,.24,l,{y:.52,z:.09}); b.blob(.12,.1,.12,mix(c,'white',.55),{y:.48,z:.21}); b.ball(.02,'#5a4238',{y:.5,z:.272,sx:1.4,det:1}); eyes(b,.09,.54,.165,.024); [-1,1].forEach(s=>b.at({x:s*.075,y:.6,z:.03,rz:-s*.16},()=>b.cone(.04,.17,c,{seg:6,sz:.6}))); F(b,[[0,.64,.07,.1],[.05,.62,.1,.065],[-.05,.62,.1,.065]]) },[0,.76,.33]),
    leg:part(b=>{ b.cyl(.075,.055,.2,c,{y:-.2,seg:8,flat:1}); b.cyl(.045,.045,.22,mix(c,'white',.3),{y:-.42,seg:7}); b.cyl(.04,.05,.04,'#5a4a3e',{y:-.44,seg:7}) }), legs:legs4(.12,.2,.44), tail:part(b=>b.ball(.1,c,{det:1,bump:.15,flat:1}),[0,.72,-.42]), top:[0,.7,.05,.1], h:1.55 } },
  hen(c){ const d=shade(c,.75),l=mix(c,'white',.25); return {
    body:part(b=>{ b.blob(.26,.24,.34,c,{y:.23,top:l,e:.9}); b.ball(.13,c,{y:.3,z:.1,det:2,top:l}); [-1,1].forEach(s=>b.blob(.06,.16,.24,d,{x:s*.13,y:.25,z:-.02,rx:.2})); [-.35,-.1,.15,.4].forEach((a,i)=>b.at({y:.28,z:-.13,rx:-.75-(.1*(i%2)),ry:0,rz:(a-.03)*.9},()=>b.cone(.055,.24,i%2?d:c,{seg:5,flat:1,sz:.4}))) }),
    head:part(b=>{ b.cyl(.06,.09,.14,c,{y:-.06,seg:9}); b.ball(.085,l,{y:.1,det:2}); b.cone(.028,.08,'mustard',{y:.095,z:.075,rx:Math.PI/2,seg:5}); eyes(b,.058,.12,.055,.014); [[.045,.18],[0,.2],[-.045,.175]].forEach(([z,y])=>b.ball(.03,'#cf3f33',{y,z,det:1,sx:.5})); b.ball(.024,'#cf3f33',{y:.04,z:.09,sy:1.5,det:1}) },[0,.32,.14]),
    leg:part(b=>{ b.cyl(.012,.012,.12,'mustard',{y:-.12,seg:4}); b.box(.06,.012,.08,'mustard',{y:-.125,z:.02}) }), legs:[[-.055,.13,0],[.055,.13,0]], top:[0,.17,0,.065], h:.62, bob:1 } },
  duck(c){ const l=mix(c,'white',.3); return {
    body:part(b=>{ b.blob(.24,.2,.4,c,{y:.2,top:l,e:.9}); [-1,1].forEach(s=>b.blob(.05,.13,.26,shade(c,.85),{x:s*.12,y:.22,z:-.02,rx:.1})); b.at({y:.24,z:-.17,rx:-1},()=>b.cone(.07,.14,l,{seg:6,sz:.5})) }),
    head:part(b=>{ b.cyl(.045,.06,.16,c,{y:-.06,seg:9}); b.ball(.08,c,{y:.13,det:2,top:l}); b.blob(.07,.03,.12,'#e8a33c',{y:.115,z:.1}); eyes(b,.055,.15,.05,.014) },[0,.27,.15]),
    leg:part(b=>{ b.cyl(.013,.013,.09,'#e8a33c',{y:-.09,seg:4}); b.box(.07,.012,.09,'#e8a33c',{y:-.1,z:.025}) }), legs:[[-.06,.1,0],[.06,.1,0]], top:[0,.2,0,.062], h:.58, bob:1 } },
  rabbit(c){ const l=mix(c,'white',.35); return {
    body:part(b=>{ b.blob(.22,.24,.32,c,{y:.16,z:-.03,top:l,e:.9}); b.blob(.14,.12,.12,'white',{y:.12,z:.12}); [-1,1].forEach(s=>b.blob(.07,.06,.16,shade(c,.92),{x:s*.085,y:.035,z:-.04})) }),
    head:part(b=>{ b.ball(.105,c,{det:2,top:l,z:.03}); b.blob(.09,.06,.06,'white',{y:-.03,z:.11}); b.ball(.013,'#d98a86',{y:-.008,z:.138,det:1}); eyes(b,.072,.025,.09,.017); [-1,1].forEach(s=>b.at({x:s*.04,y:.07,z:.0,rz:-s*.16,rx:-.12},()=>{ b.blob(.055,.24,.035,c,{y:.11}); b.blob(.03,.18,.02,'#e8bdb2',{y:.11,z:.014}) })) },[0,.26,.13]),
    leg:part(b=>b.blob(.05,.05,.09,'white',{y:-.03,z:.02})), legs:[[-.05,.05,.12],[.05,.05,.12]], tail:part(b=>b.ball(.055,'white',{det:1,bump:.15,flat:1}),[0,.17,-.2]), top:[0,.08,.02,.075], h:.6, hop:1 } },
  cat(c){ const l=mix(c,'white',.5),d=shade(c,.75); return {
    body:part(b=>{ b.blob(.19,.2,.4,c,{y:.24}); b.blob(.13,.14,.1,l,{y:.24,z:.17}); [-.1,0,.1].forEach(z=>b.torus(.098,.012,d,{y:.245,z,arc:Math.PI})) }),
    head:part(b=>{ b.blob(.2,.17,.17,c,{y:.03,z:.03,e:.88}); b.blob(.09,.06,.06,l,{y:-.005,z:.115}); b.ball(.012,'#d98a86',{y:.02,z:.143,det:1}); eyes(b,.05,.05,.112,.018); [-1,1].forEach(s=>b.at({x:s*.065,y:.09,rz:-s*.15},()=>{ b.cone(.045,.09,c,{seg:4,flat:1,sz:.55}); b.cone(.024,.055,'#e8bdb2',{seg:4,z:.014,sz:.4}) })) },[0,.34,.19]),
    leg:part(b=>{ b.cyl(.032,.03,.17,c,{y:-.17,seg:7}); b.ball(.034,l,{y:-.16,z:.01,sy:.6,det:1}) }), legs:legs4(.055,.13,.18), tail:part(b=>b.at({rx:-.45},()=>{ b.cyl(.018,.025,.28,c,{seg:6}); b.ball(.024,l,{y:.29,det:1}) }),[0,.3,-.18]), top:[0,.13,.02,.075], h:.62 } },
  dog(c){ const w='#f7f3ea'; return {
    body:part(b=>{ b.blob(.25,.27,.54,c,{y:.36}); b.blob(.2,.24,.18,w,{y:.35,z:.2}); b.blob(.2,.1,.36,w,{y:.26}); for(let i=0;i<6;i++) b.cone(.05,.12,w,{x:(i%2-.5)*.1,y:.28,z:.25-(i>>1)*.04,rx:Math.PI,seg:4,flat:1}) }),
    head:part(b=>{ b.blob(.22,.2,.2,c,{y:.05,z:.03}); b.blob(.06,.17,.18,w,{y:.07,z:.045}); b.blob(.12,.1,.16,w,{y:.01,z:.15}); b.ball(.024,'#2b2422',{y:.04,z:.235,det:1}); eyes(b,.062,.08,.122,.018); b.blob(.045,.015,.06,'#d9807a',{y:-.03,z:.2}); [-1,1].forEach(s=>b.at({x:s*.1,y:.12,z:0,rz:s*.7+(s>0?0:0)},()=>b.blob(.06,.15,.05,shade(c,.85),{y:-.02}))) },[0,.5,.26]),
    leg:part(b=>{ b.cyl(.042,.036,.25,c,{y:-.25,seg:7}); b.ball(.042,w,{y:-.24,z:.012,sy:.6,det:1}) }), legs:legs4(.075,.18,.27), tail:part(b=>b.at({rx:-.8},()=>{ b.cone(.05,.28,c,{seg:6}); b.cone(.035,.14,w,{y:.2,seg:6}) }),[0,.45,-.26]), top:[0,.16,.02,.09], h:.8, wag:1 } }
};
export function beast(k,c){ const key='beast|'+k+c; let g=cache.get(key); if(!g){ g=Beasts[k](c); cache.set(key,g) } return g }
export function crownGeo(){ let g=cache.get('crown'); if(!g){ const b=new B(); crownRing(b,.2,{}); g=b.geo(); cache.set('crown',g) } return g }

// ------------------------------------------------------------------ people
export function person(l){ const key='p|'+JSON.stringify(l); let g=cache.get(key); if(g) return g;
  const {skin,hair,style,dress,hat}=l, d=shade(dress,.82), lt=mix(dress,'#ffffff',.35);
  g={ body:part(b=>{ b.lathe([[0,.2],[.2,.2],[.185,.26],[.12,.5],[.1,.6],[0,.6]],dress,{seg:14,ao:.84}); b.torus(.192,.014,lt,{y:.225,rx:Math.PI/2}); for(let i=0;i<9;i++){const a=i/9*TAU; b.ball(.016,'white',{x:Math.cos(a)*.176,y:.29,z:Math.sin(a)*.176,det:0})} b.cyl(.09,.112,.19,dress,{y:.56,seg:12,ao:.95}); b.torus(.112,.018,'#efe6d2',{y:.57,rx:Math.PI/2}); b.box(.13,.2,.02,'#f7f5ee',{y:.34,z:.135,rx:-.28}); b.cyl(.035,.04,.07,skin,{y:.74,seg:8}); b.torus(.06,.02,lt,{y:.75,rx:Math.PI/2}) }),
    head:part(b=>{ b.ball(.125,skin,{det:3,ao:.94}); [-1,1].forEach(s=>{ b.ball(.0125,'#33261f',{x:s*.043,y:.012,z:.117,det:1,sy:1.35,ao:1}); b.ball(.018,'#e79a88',{x:s*.072,y:-.028,z:.1,det:1,sz:.3,ao:1}) }); b.torus(.02,.0045,'#a5513f',{y:-.03,z:.119,arc:Math.PI,rz:Math.PI,seg:6,ao:1});
      b.ball(.136,hair,{y:.022,z:-.02,det:2,top:shade(hair,1.2)}); b.blob(.24,.09,.1,hair,{y:.095,z:.06,top:shade(hair,1.2)});
      if(style==='long'){ b.blob(.25,.34,.11,hair,{y:-.1,z:-.09}); [-1,1].forEach(s=>b.blob(.055,.26,.08,hair,{x:s*.115,y:-.08,z:-.0})) }
      if(style==='bun'){ b.ball(.07,hair,{y:.155,z:-.06,det:2,top:shade(hair,1.2)}); }
      if(style==='braid'){ for(let i=0;i<6;i++) b.ball(.042-.003*i,i%2?hair:shade(hair,1.14),{x:.1+.012*i,y:-.05-.05*i,z:.03+.012*i,det:1}); b.ball(.022,'#f0c14f',{x:.17,y:-.34,z:.1,det:1}) }
      if(style==='curly'){ for(let i=0;i<15;i++){ const a=i/15*TAU*2,y=.1-(i/15)*.2; b.ball(.055,hair,{x:Math.cos(a)*.115,y,z:-.035+Math.sin(a)*.09*(Math.sin(a)>0?.35:1),det:1,top:shade(hair,1.2)}) } }
      if(style==='short') b.blob(.27,.14,.2,hair,{y:.03,z:-.04});
      if(hat==='straw'){ b.cyl(.23,.24,.015,'#dcb977',{y:.075,seg:16,rx:-.1}); b.cyl(.105,.128,.1,'#e6c88a',{y:.08,seg:14,rx:-.1}); b.torus(.122,.014,dress,{y:.105,rx:Math.PI/2-.1}); flowerHead.daisy(b,{x:.1,y:.11,z:.08,rx:1,s:.8}) }
      if(hat==='crown') crownRing(b,.122,{y:.085,rx:-.12});
      if(hat==='scarf'){ b.ball(.144,lt,{y:.035,z:-.022,det:2}); b.blob(.09,.07,.05,lt,{y:-.06,z:-.15}); b.blob(.26,.05,.08,dress,{y:.085,z:.075}) } },[0,.89,0]),
    arm:part(b=>{ b.cyl(.036,.042,.16,dress,{y:-.16,seg:8}); b.cyl(.024,.028,.12,skin,{y:-.27,seg:7}); b.ball(.032,skin,{y:-.28,det:1}) }), arms:[[-.115,.72,0],[.115,.72,0]],
    leg:part(b=>{ b.cyl(.032,.03,.18,mix(skin,'#ffffff',.05),{y:-.18,seg:7}); b.cyl(.042,.044,.1,'#7a4f35',{y:-.24,seg:8}); b.blob(.085,.05,.13,'#6b442d',{y:-.235,z:.02}) }), legs:[[-.06,.26,0],[.06,.26,0]], h:1.15 };
  ['body','head','arm','leg'].forEach(k=>g[k]=g[k].g); cache.set(key,g); return g }

export function butterfly(c){ const b=new B(); b.tri([0,0,-.03],[0,0,.05],[.09,.0,.06],c,{ao:1}); b.tri([0,0,-.04],[0,0,.0],[.06,0,-.06],shade(c,.85),{ao:1}); return b.geo() }
