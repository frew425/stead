// Stead: the rules. No drawing in here. Nothing wilts, spoils, gets sick, goes hungry or leaves.
import { WILD,ITEMS,CROPS,ANIMALS,RECIPES,THINGS,LAND,landPrice,landNeed,TRAIT,MAXLV,SPEED,QUEUE,HOLD,BED,MARKET,PANTRY,UPNEED,UPCOST,CHAPTERS,HELPER_COST,HELPER_NAMES,LOOK,FOLK,LATER,levelAt,MAX_LVL,NX,NZ,PS,HALF,COLS,px,pz,parcelAt,parcelOf,river,riverX,RIVERLAND,VERSION,SPOTS,ROOMS,WEEKS,PERK,PERKOF,FOODS,SEWN,STYLES,NAMES,GIFTS,STAGE,EXPECT,DINNER,CAKES,PARTY,WEDDING,MEALS,HEADS,MAXKIN,HOUSEW } from './data.js';
export { river,parcelOf,px,pz }; export let S; export const on={};          // on.xxx = things the screen wants to hear about
const say=(k,...a)=>on[k]&&on[k](...a), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], ri=(a,b)=>Math.floor(rnd(a,b+1));
function rng(seed){ let s=(seed*2654435761)>>>0||1; return ()=>{ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296 } }
export const landName=p=>p<25?LAND[p/5|0][p%5]:RIVERLAND[p-25];
export const size=(k,r)=>{ const d=THINGS[k]; return (r||0)%2?[d.d,d.w]:[d.w,d.d] };

// ------------------------------------------------ each meadow already has its own trees and flowers before you open it
export function wild(){ const out=[]; const special={6:['apple','apple','apple','apple'],19:['willow'],14:['willow'],23:['blossom','blossom','apple','apple'],4:['birch','birch','birch','birch','birch'],1:['pine','pine','pine','pine'],20:['pine','pine','birch','pine','pine'],18:['rowan','rowan','boulder','boulder'],22:Array(7).fill('heather'),13:Array(6).fill('poppies'),7:Array(5).fill('bluebells'),11:['boulder','boulder','boulder','lupines','lupines','lupines'],17:Array(5).fill('daisies'),8:['hive','hive'],15:['fern','fern','fern','fern'],9:['willow'],
    25:['pine','pine','irises','irises'],26:['willow','lilies','lilies','lilies'],27:['willow','irises','irises','lilies','bluebells','bluebells'],28:Array(8).fill('irises'),29:['willow','lilies','lilies','irises'],30:['pine','pine','pine','birch'],31:['rowan','rowan','lupines','lupines'],32:['blossom','apple','daisies','daisies','poppies'],33:['fern','fern','fern','boulder'],34:['poppies','poppies','poppies','lupines','lupines']};
  for(let p=0;p<35;p++){ if(p===12) continue; const r=rng(p*97+13),X0=px(p)*PS,Z0=pz(p)*PS,used=new Set(),sp=special[p]||[],n=5+(r()*4|0); if(p===21){ out.push({p,k:'stones',x:X0+3,z:Z0+3,r:0}); for(let a=2;a<7;a++) for(let b=2;b<7;b++) used.add(a+','+b) }
    for(let i=0;i<n+sp.length;i++){ const k=i<sp.length?sp[i]:['pine','birch','rowan','pine','boulder','heather','fern','lupines'][r()*8|0],w=THINGS[k].w; for(let t=0;t<(THINGS[k].on?60:9);t++){ const x=r()*(PS-w+1)|0,z=r()*(PS-w+1)|0; let ok=1; for(let a=0;a<w;a++) for(let b=0;b<w;b++) if(used.has((x+a)+','+(z+b))||river(X0+x+a,Z0+z+b)!==(THINGS[k].on==='water')) ok=0; if(!ok) continue; for(let a=0;a<w;a++) for(let b=0;b<w;b++) used.add((x+a)+','+(z+b)); const cs=THINGS[k].cols; out.push({p,k,x:X0+x,z:Z0+z,r:r()*4|0,c:cs[0]?cs[0][1][k==='lupines'||k==='irises'||k==='lilies'?r()*3|0:0]:undefined}); break } } }
  return out }

// ------------------------------------------------ a new homestead
export const rndLook=w=>{ const he=w?w==='he':Math.random()<.5; return {skin:pick(LOOK.skin),hair:pick(LOOK.hair),style:he?(Math.random()<.75?'short':'curly'):pick(['long','bun','braid','curly']),dress:pick(LOOK.dress),hat:he?pick(['none','none','straw']):pick(LOOK.hat),fit:he||Math.random()<.2?'overalls':'gown',chin:he&&Math.random()<.4?'beard':'bare'} };
export function fresh(name){ S={v:VERSION,hid:Math.random().toString(36).slice(2,10)+Date.now().toString(36),ed:0,name:name||'Heather Hollow',at:Date.now(),coins:60,xp:0,lvl:1,land:[12],objs:[],an:[],he:[],kin:[],fam:{},heads:{},stock:{},you:{skin:LOOK.skin[0],hair:LOOK.hair[1],style:'braid',dress:LOOK.dress[1],hat:'crown'},inv:{wildflower:2},notes:[],todo:[],next:1,water:16,mk:{},orders:[],fair:{n:0,got:{}},st:{},ch:0,wild:{seen:{},cud:{}},clock:9,rain:{left:0,wait:420},finds:[],findT:12,opts:{music:.7,nature:.7,time:'flow',free:false,hint:true},seen:{}};
  fitHouse(); const a=(k,x,z,r=0,c,c2,more)=>{ const d=THINGS[k],o={id:S.next++,k,x,z,r,...more}; if(d.cols[0]) o.c=c||d.cols[0][1][0]; if(d.cols[1]) o.c2=c2||d.cols[1][1][0]; S.objs.push(o); return o };
  const home=a('cottage',20,20,0,0,0,{rm:ROOM1(),ow:[0,0],v:0}); a('stall',24,20,0,'clay'); const coop=a('coop',28,20,0,'clay','linen');
  a('bed',20,25,0,'wood',0,{crop:'carrot',g:1}); a('bed',23,25,0,'wood',0,{crop:'potato',g:.55,wet:1}); a('spring',28,28).n=10;
  [[21,23],[22,23],[23,23],[24,23],[25,23],[25,22],[26,23],[27,23],[28,23],[28,22]].forEach(p=>a('path',...p)); a('lantern',23,22,0,'bark'); a('lupines',20,23,0,'heather'); a('daisies',20,24); a('lupines',27,21,0,'rose'); a('daisies',23,20); a('trough',29,24); a('rowan',29,26); a('heather',29,27); a('birch',20,29); a('daisies',21,28); a('lupines',27,29,0,'sky'); a('poppies',22,28); a('bench',26,27,2,'wood');
  addAnimal('hen',coop.id,'ginger','Marigold').n=1; addAnimal('hen',coop.id,'white','Pip'); occupy(); survey(); fillNotes(); fillTodo(); return S }
function addAnimal(k,home,c,n){ const d=ANIMALS[k],used=new Set(S.an.map(a=>a.name)); const a={id:S.next++,k,name:n||pick(d.names.filter(x=>!used.has(x)).concat(used.size>60?d.names:[]).concat(d.names.every(x=>used.has(x))?d.names:[])),c:c||pick(d.coats),home,t:d.every?d.every*rnd(.2,.6):0,n:0,love:0,crown:0}; S.an.push(a); return a }

export function adopt(o){ // read a saved homestead, forgiving anything odd
  if(!o||!Array.isArray(o.objs)||!Array.isArray(o.land)) throw new Error('not a homestead'); const f=fresh(); S={...f,...o,opts:{...f.opts,...o.opts},rain:{...f.rain,...o.rain},inv:{...o.inv},you:{...f.you,...o.you},v:VERSION};
  S.objs=S.objs.filter(x=>x&&THINGS[x.k]); S.an=(S.an||[]).filter(a=>a&&ANIMALS[a.k]); S.he=S.he||[]; S.kin=(S.kin||[]).filter(p=>p&&p.look&&(p.mate||STAGE[p.st])); for(const p of S.kin){ if(p.home&&!S.objs.some(o=>o.id===p.home)) delete p.home; if(p.sp&&!S.kin.some(q=>q.id===p.sp)) delete p.sp; if(p.w&&!S.kin.some(q=>q.id===p.w)) delete p.w } S.fam=S.fam||{}; S.heads=S.heads||{}; { const q={}; for(const k in S.stock||{}) if(ITEMS[k]&&S.stock[k]>0) q[k]=S.stock[k]; S.stock=q } for(const q of [S.fam,...S.kin]) if(q.exp&&q.exp.l>0&&q.exp.t<EXPECT){ q.exp.l=Math.max(1,q.exp.l/q.exp.t*EXPECT); q.exp.t=EXPECT } S.coins=Math.max(0,Math.round(+S.coins||0)); for(const k in S.inv) if(!ITEMS[k]||!(S.inv[k]>0)) delete S.inv[k]; S.objs.forEach(x=>{ if(x.crop&&!CROPS[x.crop]) x.crop=null; if(x.q) x.q=x.q.filter(q=>RECIPES[q.r]) }); S.notes=(S.notes||[]).filter(n=>Object.keys(n.want||{}).every(i=>ITEMS[i])); S.finds=(S.finds||[]).filter(f=>ITEMS[f.k]); S.next=Math.max(S.next||1,...[...S.objs,...S.an,...S.he,...S.kin].map(x=>(x.id||0)+1));
  S.wild={seen:{...(o.wild&&o.wild.seen)},cud:{...(o.wild&&o.wild.cud)}}; fitHouse(); if(!(o.v>=3)) grow(); for(const x of S.objs){ if(x.lv) x.lv=Math.max(1,Math.min(maxLv(x.k),x.lv|0)); if(THINGS[x.k].mark) x.got=x.got||{} } S.orders=(S.orders||[]).filter(n=>n&&n.want&&Object.keys(n.want).every(i=>ITEMS[i])); if(!Number.isFinite(S.water)) S.water=0;
  occupy(); survey(); fillNotes(); fillTodo(); return S }
// a homestead from before buildings had levels: everyone keeps their place, and there is something to start building with
function grow(){ S.xp=Math.max(S.xp,levelAt(S.lvl)); S.todo=[]; S.old=1; for(const o of S.objs){ const h=THINGS[o.k].homes; if(h){ const n=S.an.filter(a=>a.home===o.id).length; o.lv=Math.min(5,Math.max(1,h.findIndex(q=>q>=n)+1||5)) } } for(const [k,n] of Object.entries({log:20,stone:20,plank:20,brick:8})) S.inv[k]=(S.inv[k]||0)+n; S.water=20;
  occupy(); const c=S.objs.find(o=>o.k==='cottage'); if(!S.objs.some(o=>o.k==='spring')){ const p=c&&near('spring',0,c.x+1,c.z+6); if(p){ S.objs.push({id:S.next++,k:'spring',x:p[0],z:p[1],r:0,n:10}); occupy() } } }

// ------------------------------------------------ the house: rooms, and how much ground they stand on
const ROOM1=()=>[{k:'hearth',c:1,f:0,lv:1,s:'grass'},{k:'bedroom',c:1,f:1,lv:1,s:'grass'}];
export const house=()=>S.objs.find(o=>o.k==='cottage'), roomsOf=()=>(house()||{}).rm||[], roomAt=(c,f)=>roomsOf().find(r=>r.c===c&&r.f===f);
// wings are kept in ow (0 or 1 for the left and the right). The whole game asks THINGS.cottage how big the house is.
function fitHouse(){ const o=S&&S.objs&&house(), d=THINGS.cottage; if(o){ if(!Array.isArray(o.rm)||!o.rm.length) o.rm=ROOM1(); o.rm=o.rm.filter(r=>r&&(ROOMS[r.k]||r.k==='spare')); for(const r of o.rm){ if(!STYLES[r.s]) r.s='grass'; r.lv=Math.max(1,Math.min(3,r.lv|0)) } for(const b of ROOM1()) if(!o.rm.some(r=>r.k===b.k)) o.rm.push(b); if(!o.ow) o.ow=[0,0] } const w=o?o.ow:[0,0], up=o?Math.max(0,...o.rm.map(r=>r.f)):1; d.w=3+2*(w[0]+w[1]); d.h=w[0]+w[1]||up>1?2.4+.95*up:3.1; if(o) o.v=sign(o) }
// a short word for how the house looks from outside, so the drawing only changes when it does
const sign=o=>o.rm.length<=2&&!o.ow[0]&&!o.ow[1]&&!o.rm.some(r=>r.k==='spare')?0:`${o.ow[0]}${o.ow[1]}_`+o.rm.filter(r=>r.f>=0||r.k).map(r=>`${r.c}${r.f<0?'x':r.f}${r.k}`).sort().join('_');
export const floorsOf=c=>roomsOf().filter(r=>r.c===c&&r.f>=0).length;
const added=()=>roomsOf().length-2;
export const roomCost=(k,lv=1)=>S.opts.free?0:Math.round(ROOMS[k].cost*(lv>1?[0,0,3,11][lv]:1+.45*added())/10)*10;
export function roomNeed(k,lv=1){ if(plain()) return {}; const o={},m=lv>1?[0,0,1.5,2.4][lv]:1+.22*added(), cap=PANTRY[cottageLv()-1]; const b={...ROOMS[k].need}; if(lv>1) b.cloth=(b.cloth||0)+4; if(lv>2){ b.glass=(b.glass||0)+5; b.lamp=1 } for(const i in b) o[i]=Math.max(1,Math.min(cap,Math.round(b[i]*(i==='lamp'?1:m)))); return o }
export const roomTime=(k,lv=1)=>lv>1?[0,0,120,300][lv]:90+45*added();
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
// where the house would stand with one more wing, and what is in the way. null if the land is not hers, or it is the river
export function wing(side){ const o=house(),q=DIRS[(o.r||0)%4],s=side?1:-1,dx=q[0]*s*2,dz=q[1]*s*2,x=o.x+Math.min(0,dx),z=o.z+Math.min(0,dz),[w,d]=size('cottage',o.r),W2=w+Math.abs(dx),D2=d+Math.abs(dz),L=new Set(); for(let a=x;a<x+W2;a++) for(let b=z;b<z+D2;b++){ if(a<0||b<0||a>=NX||b>=NZ||!owned(a,b)||river(a,b)) return null; const t=at(a,b); if(t&&t!==o) L.add(t) } return {x,z,L:[...L]} }
const LITTLE=t=>THINGS[t.k].quick;
// make room for a wing: everything in the way moves to the nearest free ground, and small things like paths go back for their full price
function widen(side){ const o=house(),W=wing(side); if(!W) return false; const was=JSON.stringify([o.x,o.z,o.ow]),pos=W.L.map(t=>[t,t.x,t.z,t.v]); stamp(o,null); W.L.forEach(t=>stamp(t,null)); o.x=W.x; o.z=W.z; o.ow[side]=1; fitHouse(); stamp(o,o); let ok=true;
  for(const t of W.L.filter(t=>!LITTLE(t)).sort((a,b)=>THINGS[b.k].w*THINGS[b.k].d-THINGS[a.k].w*THINGS[a.k].d)){ const [w,d]=size(t.k,t.r); let best=null,bd=1e9; for(let a=0;a<NX;a++) for(let b=0;b<NZ;b++){ const D=Math.hypot(a-t.x,b-t.z); if(D<bd&&owned(a,b)&&fits(t.k,a,b,t.r,t)&&!anySoft(a,b,w,d)){ bd=D; best=[a,b] } } if(!best){ ok=false; break } t.x=best[0]; t.z=best[1]; if(THINGS[t.k].on==='bank') t.v=seat(t.k,t.x,t.z,t.r); stamp(t,t) }
  if(!ok){ [o.x,o.z,o.ow]=JSON.parse(was); for(const [t,x,z,v] of pos){ t.x=x; t.z=z; t.v=v } fitHouse(); occupy(); return false }
  for(const t of W.L) if(LITTLE(t)){ S.objs.splice(S.objs.indexOf(t),1); S.coins+=price(t.k); say('gone',t) } else say('look',t); S.finds=S.finds.filter(f=>!at(f.x,f.z)); fences(); survey(); say('look',o); return true }
const anySoft=(x,z,w,d)=>{ for(let a=0;a<w;a++) for(let b=0;b<d;b++) if(at(x+a,z+b)) return true; return false };
const needsWing=(c,f)=>f===0&&c!==1&&!house().ow[c?1:0];
// the spots on the plan: '' if a room can go here, otherwise why not yet
export function spotStop(c,f){ const p=SPOTS.find(p=>p.c===c&&p.f===f), r=roomAt(c,f); if(!p) return 'set'; if(r) return r.k==='spare'?'':'taken'; if(cottageLv()<p.lv) return 'level'; if(f>0&&!roomAt(c,f-1)) return 'below'; if(f===2&&c!==1&&!roomAt(1,2)) return 'middle'; if(needsWing(c,f)&&!wing(c?1:0)) return 'space'; return '' }
export const canRoom=(k,f)=>!ROOMS[k].base&&(f<0?!!ROOMS[k].cellar:!ROOMS[k].cellar)&&(ROOMS[k].many||!roomsOf().some(r=>r.k===k));
function start(what,k,lv){ const o=house(); if(o.up) return 'busy'; if(!enough(roomNeed(k,lv))) return 'need'; if(S.coins<roomCost(k,lv)) return 'coins'; if(sites().length>=slots()) return 'hands'; return '' }
export const roomStop=(k,c,f)=>spotStop(c,f)||(canRoom(k,f)?'':'taken')||start('new',k,1), nicerStop=r=>r.lv>=3?'top':start('up',r.k,r.lv+1);
export function addRoom(k,c,f,s){ if(roomStop(k,c,f)) return false; const o=house(),cost=roomCost(k),need=roomNeed(k),t=roomTime(k); if(needsWing(c,f)&&!widen(c?1:0)) return false; S.coins-=cost; pay(need); o.up={l:t,t,room:{k,c,f,s:STYLES[s]?s:'grass',p:[cost,need]}}; say('look',o); return true }
export function nicer(r){ if(nicerStop(r)) return false; const o=house(),k=r.k,lv=r.lv+1; S.coins-=roomCost(k,lv); pay(roomNeed(k,lv)); const t=roomTime(k,lv); o.up={l:t,t,nice:{c:r.c,f:r.f}}; say('look',o); return true }
function roomDone(o){ const u=o.up; delete o.up; let r; if(u.room){ const {k,c,f,s,p}=u.room; r=roomAt(c,f); if(r) o.rm.splice(o.rm.indexOf(r),1); r={k,c,f,lv:1,s,p}; o.rm.push(r); xp(30); bump('room') } else { r=roomAt(u.nice.c,u.nice.f); if(r) r.lv=Math.min(3,r.lv+1); xp(25); bump('nicer') } fitHouse(); survey(); say('look',o); say('room',r,!!u.room) }
// change your mind: the room empties and everything it took comes back, except the walls
export const roomUsed=r=>r.k==='nursery'&&(S.fam.exp||folkIn(0).some(p=>p.st==='baby'))?'The nursery is needed just now.':r.k==='kids'&&inBed(0)>2*(roomsOf().filter(q=>q.k==='kids').length-1)?'Someone sleeps here. Add another children\'s room first.':'';
export function emptyRoom(r){ const o=house(); if(roomUsed(r)||ROOMS[r.k]?.base||r.k==='spare'||o.up) return false; let c=(r.p||[0])[0]; const n={...(r.p||[0,{}])[1]}; for(let l=2;l<=r.lv;l++){ c+=roomCost(r.k,l); const m=roomNeed(r.k,l); for(const i in m) n[i]=(n[i]||0)+m[i] } S.coins+=c; back(n); r.k='spare'; r.lv=1; delete r.p; fitHouse(); survey(); say('look',o); return true }
export const perk=p=>{ const k=Object.keys(PERKOF).find(k=>PERKOF[k]===p), r=roomsOf().find(r=>r.k===k); return r?PERK[p][r.lv-1]:0 };
// ------------------------------------------------ the ground plan
export let occ=new Array(NX*NZ); const idx=(x,z)=>z*NX+x;
export function occupy(){ occ=new Array(NX*NZ).fill(null); for(const o of S.objs) stamp(o,o); fences() }
function stamp(o,v){ const [w,d]=size(o.k,o.r); for(let a=0;a<w;a++) for(let b=0;b<d;b++) if(o.x+a<NX&&o.z+b<NZ) occ[idx(o.x+a,o.z+b)]=v }
export const at=(x,z)=>x<0||z<0||x>=NX||z>=NZ?null:occ[idx(x,z)], owned=(x,z)=>S.land.includes(parcelOf(x,z));
// how a thing sits by the water: -1 if it cannot stand here, otherwise which side the water is on (0 east, 1 west)
export function seat(k,x,z,r){ const t=THINGS[k],[w,d]=size(k,r),wt=(a,b)=>river(x+a,z+b); if(!t.on||t.on==='water'){ for(let a=0;a<w;a++) for(let b=0;b<d;b++) if(wt(a,b)!==(t.on==='water')) return -1; return 0 }
  if((r||0)%4) return -1; if(t.on==='across'){ for(let b=0;b<d;b++){ let n=0; for(let a=1;a<w-1;a++) n+=wt(a,b); if(!n||wt(0,b)||wt(w-1,b)) return -1 } return 0 }
  for(const v of [0,1]){ let dry=0,wet=0; for(let b=0;b<d;b++) for(let a=0;a<w;a++){ const c=v?w-1-a:a; if(a<w-t.wet) dry+=wt(c,b); else wet+=wt(c,b) } if(!dry&&wet>=d*t.wet-1) return v } return -1 }
export const byRiver=()=>S.land.some(p=>p>=25&&p<30);
export function fits(k,x,z,r,self){ const [w,d]=size(k,r); if(seat(k,x,z,r)<0) return false; const t=THINGS[k]; if(t.mark&&!self&&S.objs.some(o=>o.k===k)) return false; for(let a=0;a<w;a++) for(let b=0;b<d;b++){ if(!owned(x+a,z+b)||(t.in&&TRAIT[parcelOf(x+a,z+b)]!==t.in)) return false; const o=at(x+a,z+b); if(o&&o!==self&&!(SOFT[o.k]&&!SOFT[k])) return false } return true }
// flowers and ferns step aside for anything bigger, to the nearest bit of open grass
const SOFT={daisies:1,poppies:1,lupines:1,bluebells:1,heather:1,fern:1};
function aside(x,z,k,r){ const [w,d]=size(k,r),L=new Set(); for(let a=0;a<w;a++) for(let b=0;b<d;b++){ const o=at(x+a,z+b); if(o&&SOFT[o.k]) L.add(o) } return [...L] }
function settle(L){ for(const o of L){ let best=null,bd=1e9; for(let a=Math.max(0,o.x-9);a<Math.min(NX,o.x+10);a++) for(let b=Math.max(0,o.z-9);b<Math.min(NZ,o.z+10);b++){ const D=Math.hypot(a-o.x,b-o.z); if(D<bd&&!at(a,b)&&fits(o.k,a,b,o.r)){ bd=D; best=[a,b] } } if(best){ o.x=best[0]; o.z=best[1]; stamp(o,o); say('look',o) } else { S.objs.splice(S.objs.indexOf(o),1); S.coins+=price(o.k); say('gone',o) } } }
function fences(){ for(const o of S.objs) if(THINGS[o.k].fence){ const f=(x,z)=>{ const q=at(x,z); return q&&THINGS[q.k].fence?1:0 }, v=f(o.x,o.z-1)|f(o.x+1,o.z)<<1|f(o.x,o.z+1)<<2|f(o.x-1,o.z)<<3; if(o.v!==v){ o.v=v; say('look',o) } } }
export function near(k,r,x,z){ let best=null,bd=1e9; const [w,d]=size(k,r); for(let a=0;a<NX;a++) for(let b=0;b<NZ;b++){ const D=Math.hypot(a+w/2-x,b+d/2-z); if(D<bd&&owned(a,b)&&fits(k,a,b,r)){ bd=D; best=[a,b] } } return best }
export const price=k=>S.opts.free?0:THINGS[k].cost;
// ------------------------------------------------ materials, levels and upgrades
const plain=()=>S.opts.free||S.opts.easy;                                                          // easygoing: no materials, and water and power are always enough
export const lvOf=o=>o.lv||1, maxLv=k=>{ const u=THINGS[k].up; return !u?1:THINGS[k].max||(u==='give'?3:u==='bed'?4:MAXLV) }, by=(L,o)=>Array.isArray(L)?L[Math.min(L.length,lvOf(o))-1]:L||0;
export const needOf=k=>plain()?{}:THINGS[k].need||{}, enough=n=>Object.entries(n).every(([k,q])=>has(k)>=q); const pay=n=>{ for(const k in n) spend(k,n[k]) }, back=n=>{ for(const k in n) gain(k,n[k]) };
const big=k=>{ const [w,d]=size(k,0); return w*d>=9?1.5:w*d>=6?1.25:w*d>=4?1:.7 };
export function upNeed(k,lv){ if(plain()) return {}; const u=THINGS[k].up,n=UPNEED[u][lv-1],z=u==='bed'||u==='cottage'||u==='market'||u==='store'?1:big(k),o={}; for(const i in n) o[i]=Math.max(1,Math.round(n[i]*z)); return o }
export const upCost=(k,lv)=>S.opts.free?0:Math.round((UPCOST.base[THINGS[k].up]||Math.max(90,THINGS[k].cost))*UPCOST.k[lv-1]/5)*5;
export const cottageLv=()=>lvOf(S.objs.find(o=>o.k==='cottage')||{}), slots=()=>1+S.he.filter(h=>h.role==='builder').length+(S.kin.some(p=>p.job==='builder'&&canWork(p))?1:0), sites=()=>S.objs.filter(o=>o.up), hands=()=>1+.6*workers().filter(h=>roleNow(h)==='builder').reduce((n,h)=>n+force(h),0);
export const upTime=(k,lv)=>THINGS[k].up==='bed'?0:Math.round(UPCOST.time[lv-1]*big(k));
// why something cannot be upgraded just now, or nothing if it can
export function upStop(o){ const lv=lvOf(o); if(lv>=maxLv(o.k)) return 'top'; if(o.up) return 'busy'; if(o.k!=='cottage'&&THINGS[o.k].up!=='bed'&&lv>cottageLv()) return 'cottage'; if(!enough(upNeed(o.k,lv))) return 'need'; if(S.coins<upCost(o.k,lv)) return 'coins'; if(THINGS[o.k].up!=='bed'&&sites().length>=slots()) return 'hands'; return '' }
export function upgrade(o){ if(upStop(o)) return false; const lv=lvOf(o); S.coins-=upCost(o.k,lv); pay(upNeed(o.k,lv)); const t=upTime(o.k,lv); if(t) o.up={l:t,t}; else raise(o); say('look',o); return true }
function raise(o){ if(o.up&&(o.up.room||o.up.nice)) return roomDone(o); if(o.up&&o.up.new){ delete o.up; const p=kinOf(o.fam); if(p){ p.home=o.id; delete p.hush; p.askT=90 } xp(40); survey(); say('look',o); say('home',o,p); say('kin',p); return } delete o.up; if(THINGS[o.k].mark){ o.st=(o.st||0)+1; o.got={}; xp(60*o.st); bump('stage'); if(done(o)) bump('mark') } else { o.lv=lvOf(o)+1; xp(THINGS[o.k].up==='bed'?2:6*o.lv); bump('upgrade') } survey(); say('raised',o) }
export const spent=o=>{ const c={coins:price(o.k),need:{...needOf(o.k)}}; if(THINGS[o.k].up) for(let l=1;l<lvOf(o);l++){ c.coins+=upCost(o.k,l); const n=upNeed(o.k,l); for(const i in n) c.need[i]=(c.need[i]||0)+n[i] } return c };
// ------------------------------------------------ landmarks grow in stages, from whatever she has to give
export const done=o=>(o.st||0)>=THINGS[o.k].stages.length, mark=k=>S.objs.some(o=>o.k===k&&done(o)), stageNeed=o=>done(o)?{}:plain()?{}:THINGS[o.k].stages[o.st||0];
export const lacking=o=>{ const n={},w=stageNeed(o); for(const k in w){ const q=w[k]-((o.got||{})[k]||0); if(q>0) n[k]=q } return n };
export function give(o){ if(o.up||done(o)) return 0; const w=lacking(o); let t=0; o.got=o.got||{}; for(const k in w){ const q=Math.min(w[k],has(k)); if(q>0){ spend(k,q); o.got[k]=(o.got[k]||0)+q; t+=q } } if(!Object.keys(lacking(o)).length){ o.up={l:240*((o.st||0)+1),t:240*((o.st||0)+1)}; say('look',o) } if(t) xp(Math.ceil(t/4)); return t||(o.up?1:0) }
// ------------------------------------------------ water, power and room: looked over once a second
export let F={ in:0,out:0,cap:30,made:0,used:0,pw:1,wet:1,hold:40,ins:[],outs:[],mks:[],uses:[] };
export const traitAt=o=>TRAIT[parcelOf(o.x,o.z)], likes=(o,t)=>traitAt(o)===t;
export function survey(){ if(!S) return; const f={in:0,out:0,cap:30,made:0,used:0,hold:0,ins:[],outs:[],mks:[],uses:[]}, add=(L,o,n)=>{ if(!(n>0)) return; const e=L.find(e=>e.k===(o.k||o)); e?(e.n+=n,e.c++):L.push({k:o.k||o,n,c:1}) }, wm=mark('reservoir')?1.5:1; f.hold=PANTRY[cottageLv()-1]+perk('hold');
  for(const o of S.objs){ const t=THINGS[o.k]; if(t.make){ const n=by(t.make,o)*(likes(o,o.k==='windmill'?'windy':'quick')?1.5:1); f.made+=n; add(f.mks,o,n) } if(t.pw&&(!t.mark||done(o))){ const n=by(t.pw,o); f.used+=n; add(f.uses,o,n) } if(t.tank&&(!t.mark||done(o))) f.cap+=by(t.tank,o); if(t.hold) f.hold+=by(t.hold,o) }
  f.pw=plain()||f.used<=f.made?1:Math.max(.35,f.made/f.used);
  for(const o of S.objs){ const t=THINGS[o.k]; if(t.flow){ const n=by(t.flow,o)*wm*(o.k==='well'&&likes(o,'spring')?1.5:1)*(o.k==='barrel'&&S.rain.left>0?12:1)*(by(t.pw,o)?f.pw:1); f.in+=n; add(f.ins,o,n) } }
  const ws=1-perk('wash')/100; for(const a of S.an) add(f.outs,'an',(ANIMALS[a.k].cost>65?.7:.4)*ws); if(S.he.length) add(f.outs,'he',.9*S.he.length*ws); { const n=here().length; if(n) add(f.outs,'kin',.6*n*ws) } add(f.outs,'cottage',.5); f.out=f.outs.reduce((s,e)=>s+e.n,0); f.outs.forEach(e=>{ if(e.k==='he') e.c=S.he.length; if(e.k==='kin') e.c=here().length }); for(const k in SIP) add(f.outs,k,SIP[k]/2); f.all=f.out+(SIP.beds+SIP.shops)/2;
  f.wet=plain()||S.water>.5||f.in>=f.out?1:Math.max(.5,f.in/f.out); F=f; return f }
export const room=k=>F.hold-has(k), dry=()=>!plain()&&F.wet<1;
const SIP={beds:0,shops:0}, sip=(n,w)=>{ if(plain()) return true; if(S.water<n) return false; S.water-=n; if(n) SIP[w]+=n; return true }; // SIP remembers the last two minutes, to show where it goes
// how quickly a building works: its level, the power it gets, the ground it stands on
export function pace(o){ const t=THINGS[o.k],u=t.up; if(t.shop) return SPEED.shop[lvOf(o)-1]*(by(t.pw,o)?F.pw:1)*(mark('observatory')?1.33:1)*(1+perk('study')/100)*(o.k==='watermill'&&likes(o,'quick')?1.5:1); if(u==='raw') return SPEED.raw[lvOf(o)-1]*(t.like&&likes(o,t.like)?1.5:1); if(t.gives) return (u==='give'?SPEED.give[lvOf(o)-1]:1)*(o.k==='hive'&&likes(o,'flowers')?1.5:o.k==='apple'&&likes(o,'orchard')?1.5:1); return 1 }
export const holds=o=>o.k==='spring'?15:THINGS[o.k].raw?HOLD.raw[lvOf(o)-1]:THINGS[o.k].up==='give'?HOLD.give[lvOf(o)-1]:3;
export const bedYield=o=>BED[lvOf(o)-1], bedPace=o=>(likes(o,'rich')?1.33:1)*(mark('glasshouse')?1.5:1)*(1+perk('grow')/100);
export function build(o){ const c=price(o.k),n0=needOf(o.k); if(o.k==='family'&&!canHome(kinOf(o.who))) return null; if(S.coins<c||!enough(n0)||!fits(o.k,o.x,o.z,o.r)) return null; S.coins-=c; pay(n0); const L=SOFT[o.k]?[]:aside(o.x,o.z,o.k,o.r); L.forEach(q=>stamp(q,null)); const n={id:S.next++,k:o.k,x:o.x,z:o.z,r:o.r}; if(o.c) n.c=o.c; if(o.c2) n.c2=o.c2; if(THINGS[o.k].on==='bank') n.v=seat(o.k,o.x,o.z,o.r); if(THINGS[o.k].gives){ n.n=0; n.t=THINGS[o.k].every*.5 } if(THINGS[o.k].mark){ n.st=0; n.got={} } if(o.k==='family'){ n.fam=o.who; n.s=['grass','apricot','clay','heather','sky','rose','meadow','snow'][S.objs.filter(q=>q.k==='family').length%8]; n.up={l:150,t:150,new:1} } S.objs.push(n); stamp(n,n); settle(L); S.finds=S.finds.filter(f=>!at(f.x,f.z)); say('add',n); fences(); survey(); xp(THINGS[o.k].quick?1:4); bump('place'); return n }
export function shift(o,x,z,r){ if(!fits(o.k,x,z,r,o)) return false; const L=SOFT[o.k]?[]:aside(x,z,o.k,r); stamp(o,null); L.forEach(q=>stamp(q,null)); o.x=x;o.z=z;o.r=r; if(THINGS[o.k].on==='bank') o.v=seat(o.k,x,z,r); stamp(o,o); settle(L); S.finds=S.finds.filter(f=>!at(f.x,f.z)); fences(); survey(); say('look',o); return true }
export const roomIn=o=>by(THINGS[o.k].homes,o)+(o.k==='cottage'?perk('pets'):0), beds2=o=>by(THINGS[o.k].beds,o);
export function canStore(o){ const d=THINGS[o.k]; if(o.k==='cottage'||o.k==='stall'||o.k==='spring') return 'This one stays, but you can move it anywhere.'; if(d.mark) return 'A landmark is here to stay, but you can move it anywhere.'; if(d.fam) return 'This is somebody\'s home. You can move it anywhere.'; if(o.up) return 'The builders are still busy here.'; if(d.homes&&S.an.some(a=>a.home===o.id)){ const free=S.objs.filter(q=>q!==o&&q.k===o.k).reduce((n,q)=>n+roomIn(q)-S.an.filter(a=>a.home===q.id).length,0); if(free<S.an.filter(a=>a.home===o.id).length) return 'Animals live here. You can move it anywhere, or build them another home first.' } if(d.beds){ const left=S.objs.filter(q=>q!==o).reduce((n,q)=>n+beds2(q),0); if(left<S.he.length) return 'Someone lives here. You can move it anywhere, or build another home first.' } return '' }
export function store(o){ if(canStore(o)) return false; if(o.crop&&o.g>=1) harvest(o); if(o.n) collect(o); if(o.done) take(o); if(o.q) o.q.forEach(q=>{ for(const i in RECIPES[q.r].in) gain(i,RECIPES[q.r].in[i]) }); const w=spent(o); if(THINGS[o.k].homes) S.an.filter(a=>a.home===o.id).forEach(a=>{ const h=S.objs.find(q=>q!==o&&q.k===o.k&&S.an.filter(b=>b.home===q.id).length<roomIn(q)); if(h) a.home=h.id }); stamp(o,null); S.objs.splice(S.objs.indexOf(o),1); S.coins+=w.coins; back(w.need); say('gone',o); fences(); survey(); return true }

// ------------------------------------------------ small helpers for the numbers
export const gain=(k,n=1)=>{ S.inv[k]=(S.inv[k]||0)+n }; export function has(k){ return S.inv[k]||0 } function spend(k,n){ S.inv[k]-=n; if(S.inv[k]<=0) delete S.inv[k] }
export function xp(n){ S.xp+=n; while(S.lvl<MAX_LVL&&S.xp>=levelAt(S.lvl+1)){ S.lvl++; S.coins+=20+S.lvl*10; say('level',S.lvl) } }
const tally=(k,n=1)=>{ S.st[k]=(S.st[k]||0)+n };
export function bump(k,n=1){ tally(k,n); for(const t of [...S.todo]) if(t.k===k){ t.d=Math.min(t.c,t.d+n); if(t.d>=t.c){ S.coins+=t.r; S.todo.splice(S.todo.indexOf(t),1); say('todo',t); xp(4); fillTodo() } } }
export function fillTodo(){ while(S.todo.length<2){ const busy=new Set(S.todo.map(t=>t.k)), shop=S.objs.some(o=>THINGS[o.k].shop), can={pick:!covered('garden'),plant:!covered('garden'),water:!covered('garden'),gather:!covered('animals'),make:shop&&!covered('maker'),animal:Object.keys(ANIMALS).some(k=>ANIMALS[k].lvl<=S.lvl&&roomFor(k)),crown:S.an.some(a=>!a.crown),upgrade:S.ch>3}, p=pick(LATER.filter(l=>!busy.has(l.k)&&can[l.k]!==false)), c=ri(...p.c); S.todo.push({k:p.k,n:p.n.replace('{c}',c).replace(/^Send 1 neighbors what they/,'Send 1 neighbor what they'),c,r:p.r+S.lvl*4,d:0}) } }
// ------------------------------------------------ chapters: where she is, and what comes next
const LV3=()=>S.objs.filter(o=>THINGS[o.k].shop&&lvOf(o)>=3).length;
const COUNT={ homes:()=>S.objs.filter(o=>o.k==='family'&&!(o.up&&o.up.new)).length, couples:()=>S.kin.filter(p=>p.sp&&p.wed).length, grand:()=>S.kin.filter(p=>p.up).length, kin:()=>1+here().length, wed:()=>mate()&&S.fam.wed?1:0, kids:()=>kids().length, grown:()=>kids().filter(p=>p.st==='teen'||p.st==='adult').length, rooms:()=>roomsOf().filter(r=>!(ROOMS[r.k]||{base:1}).base).length, two:()=>roomsOf().some(r=>r.k==='bedroom'&&r.lv>1)?1:0, lovely:()=>roomsOf().filter(r=>r.lv>2).length, land:()=>S.land.length, an:()=>S.an.length, he:()=>S.he.length, beds:()=>S.objs.reduce((n,o)=>n+beds2(o),0), river:()=>S.land.filter(p=>p>=25&&p<30).length, power:()=>Math.round(F.made), shop3:LV3, bridge:()=>S.objs.filter(o=>THINGS[o.k].on==='across').length, marks:()=>S.objs.filter(o=>THINGS[o.k].mark&&done(o)).length };
export const goalAt=g=>Math.min(g.c, g.h?S.objs.filter(o=>o.k===g.h).length : g.l?Math.max(0,...S.objs.filter(o=>o.k===g.l).map(lvOf)) : g.m?S.st['m:'+g.m]||0 : g.s?S.st[g.s]||0 : COUNT[g.n]());
export const chapter=()=>S.ch<CHAPTERS.length?CHAPTERS[S.ch]:null;
export function story(){ const c=chapter(); if(!c||!c.g.every(g=>goalAt(g)>=g.c)) return false; S.coins+=c.r; back(c.i); S.ch++; xp(20+S.ch*12); say('chapter',c,S.ch); return true }
export function swapTodo(i){ S.todo.splice(i,1); fillTodo() }

// ------------------------------------------------ growing
export const cropCost=c=>S.opts.free?0:CROPS[c].cost, beds=()=>S.objs.filter(o=>o.k==='bed');
export const timeLeft=o=>(1-o.g)*CROPS[o.crop].t/(o.wet?1.7:1)/bedPace(o), madeIn=(o,q)=>q.l/pace(o);
export function plant(o,c,by){ const price=by?0:cropCost(c); if(o.crop||S.coins<price||CROPS[c].lvl>S.lvl) return false; S.coins-=price; o.crop=c; o.g=0; o.last=c; o.wet=S.rain.left>0||byWater(o)||(nearWell(o)&&sip(2,'beds'))?1:0; if(!by){ xp(1); bump('plant') } return true }
export function water(o,by){ if(!o.crop||o.wet||o.g>=1||!sip(2,'beds')) return false; o.wet=1; if(!by){ xp(1); bump('water') } return true }
export function harvest(o,by){ if(!o.crop||o.g<1) return 0; const c=o.crop,y=bedYield(o); gain(c,y); o.crop=null; o.g=0; o.wet=0; xp(by?1:1+CROPS[c].lvl); if(!by) bump('pick'); return y }
const byWater=o=>Math.abs(o.x+1-HALF-riverX(o.z+1-HALF))<6.5||mark('reservoir'), nearWell=o=>S.objs.some(w=>w.k==='well'&&Math.hypot(w.x+.5-o.x-1,w.z+.5-o.z-1)<5+lvOf(w));

// ------------------------------------------------ animals, hives and trees
export function collect(o,by){ const d=THINGS[o.k]; if(!o.n) return 0; if(d.gives==='water'){ const n=Math.min(Math.floor(o.n),Math.max(0,Math.ceil(F.cap-S.water))); if(n<=0) return 0; S.water=Math.min(F.cap,S.water+n); o.n-=n; if(!by) xp(1); bump('carry'); return n } const n=d.raw?Math.min(o.n,Math.max(0,room(d.gives))):o.n*(d.y||1); if(n<=0) return 0; gain(d.gives,n); o.n=d.raw?o.n-n:0; tally('m:'+d.gives,n); xp(by?1:2); if(!by) bump(d.raw?'raw':'gather',n); return n }
export function milk(a,by){ if(!a.n) return 0; const n=a.n+(a.love>=5?1:0); gain(ANIMALS[a.k].gives,n); a.n=0; xp(by?1:2); if(!by) bump('gather',n); return n }
export function pet(a,by){ a.love=Math.min(5,a.love+(by?.12:.5)); if(!by){ bump('pet'); if(!a._x||Date.now()-a._x>15000){ a._x=Date.now(); xp(1) } } }
export const roomFor=k=>{ const h=ANIMALS[k].home; return S.objs.find(o=>o.k===h&&S.an.filter(a=>a.home===o.id).length<roomIn(o)) };
export const animalCost=k=>S.opts.free?0:Math.round(ANIMALS[k].cost*(1+.3*S.an.filter(a=>a.k===k).length));
export function welcome(k){ const h=roomFor(k); if(!h||S.coins<animalCost(k)) return null; S.coins-=animalCost(k); const a=addAnimal(k,h.id); xp(5); bump('animal'); survey(); say('animal',a); return a }

// ------------------------------------------------ workshops
export const qMax=o=>QUEUE[lvOf(o)-1], canMake=r=>enough(RECIPES[r].in);
export function make(o,r,by){ o.q=o.q||[]; const R=RECIPES[r]; if(o.q.length>=qMax(o)||!canMake(r)||!sip(R.w||0,'shops')) return false; for(const i in R.in) spend(i,R.in[i]); o.q.push({r,l:R.t}); o.lr=r; if(!by) xp(1); return true }
export function take(o,by){ const d=o.done||[]; if(!d.length) return []; d.forEach(r=>{ const y=RECIPES[r].y||1; gain(r,y); tally('m:'+r,y); if(RECIPES[r].at==='bakehouse') bump('bake') }); o.done=[]; xp(d.length*(by?1:3)); if(!by) bump('make',d.length); return d }

// ------------------------------------------------ market, neighbours, land, helpers
// the market wants only so much of each thing. After that it still buys, for less, and asks again in a little while.
export const stallLv=()=>lvOf(S.objs.find(o=>o.k==='stall')||{}), ribbon=()=>1+.03*Math.min(20,S.fair.n);
export const wants1=k=>S.opts.easy||S.opts.free?999:Math.round(MARKET.want[stallLv()-1]*(ITEMS[k].sell<15?1.5:ITEMS[k].sell<70?1:ITEMS[k].sell<150?.6:.35)), left=k=>Math.max(0,Math.floor(wants1(k)-(S.mk[k]||0)));
export const worth=k=>Math.round(ITEMS[k].sell*MARKET.more[stallLv()-1]*(mark('hall')?1.15:1)*ribbon()*(1+(FOODS.includes(k)?perk('food'):SEWN.includes(k)?perk('cloth'):0)/100)), low=k=>Math.max(1,Math.round(worth(k)*.35)), bill=(k,n)=>{ const f=Math.min(n,left(k)); return f*worth(k)+(n-f)*low(k) };
export function sell(k,n,by){ n=Math.min(n,has(k)); if(n<=0) return 0; const c=bill(k,n); spend(k,n); S.mk[k]=Math.min(wants1(k),(S.mk[k]||0)+n); S.coins+=c; tally('earned',c); if(!by){ xp(Math.ceil(n/3)); bump('sell') } return c }
function wants(){ const L=new Set(['wildflower','mushroom']); for(const c in CROPS) if(CROPS[c].lvl<=S.lvl) L.add(c); S.an.forEach(a=>ANIMALS[a.k].gives&&L.add(ANIMALS[a.k].gives)); S.objs.forEach(o=>THINGS[o.k].gives&&THINGS[o.k].gives!=='water'&&L.add(THINGS[o.k].gives)); const shops=new Set(S.objs.map(o=>o.k)); for(let i=0;i<4;i++) for(const r in RECIPES) if(shops.has(RECIPES[r].at)&&Object.keys(RECIPES[r].in).every(x=>L.has(x))) L.add(r); return [...L].filter(k=>!ITEMS[k].mat) }
export function fillNotes(){ while(S.notes.length<3+(mark('hall')?2:0)){ const L=wants(),n=S.lvl<3?1:ri(1,Math.min(3,1+(S.lvl/3|0))),want={}; for(let i=0;i<n;i++){ const k=pick(L); want[k]=RECIPES[k]?ri(1,2+(S.lvl/12|0)):ri(2,3+Math.min(6,S.lvl/2|0)) } let f=ri(0,FOLK.length-1); if(S.notes.some(q=>q.f===f)) f=(f+3)%FOLK.length; const v=Object.entries(want).reduce((s,[k,q])=>s+ITEMS[k].sell*q,0); S.notes.push({id:S.next++,f,l:ri(0,1),want,r:Math.round(v*1.6+10)}) } fillOrders() }
// big orders from merchants, once the market has grown. She can load whatever she has, a bit at a time.
const TO=['The inn at Carrow','A wedding in Glen Aira','The harbor market','A caravan going south','The school kitchens','The spring fair at Tolm','A mountain lodge','The tea merchant'];
export function fillOrders(){ const m=Math.min(3,stallLv()-1); while(S.orders.length<m){ const L=wants().sort((a,b)=>ITEMS[b].sell-ITEMS[a].sell), made=L.filter(k=>RECIPES[k]), n=ri(2,Math.min(4,1+stallLv())), want={}; for(let i=0;i<n;i++){ const k=pick(i<n-1&&made.length?made:L); want[k]=Math.max(3,Math.round((150+S.lvl*32)*(.7+Math.random()*.6)/ITEMS[k].sell/1.6)) } const v=Object.entries(want).reduce((s,[k,q])=>s+ITEMS[k].sell*q,0), t=stallLv(), gift=pick(t<3?['brick','glass','cloth']:t<4?['iron','glass','cloth','gear']:['gear','lamp','iron']); S.orders.push({id:S.next++,to:ri(0,TO.length-1),want,got:{},r:Math.round(v*2/10)*10,i:{[gift]:Math.max(2,Math.round(v*.35/ITEMS[gift].sell))}}) } }
export const orderFor=o=>TO[o.to%TO.length], owed=o=>{ const w={}; for(const k in o.want){ const q=o.want[k]-(o.got[k]||0); if(q>0) w[k]=q } return w };
const load=(o,w)=>{ let t=0; for(const k in w){ const q=Math.min(w[k],has(k)); if(q>0){ spend(k,q); o.got[k]=(o.got[k]||0)+q; t+=q } } return t };
export function fill(o){ const t=load(o,owed(o)); if(Object.keys(owed(o)).length) return t?'some':''; S.coins+=o.r; tally('earned',o.r); back(o.i); S.orders.splice(S.orders.indexOf(o),1); xp(40); bump('order'); fillOrders(); return 'sent' }
export function dropOrder(o){ back(o.got); S.orders.splice(S.orders.indexOf(o),1); fillOrders() }
// the trader: brings materials for coins, once the market has grown. New things come round every so often.
export function restock(){ if(stallLv()<2) return S.trade=null; const L=['plank','brick','glass','cloth'].concat(S.lvl>=7?['iron']:[],S.lvl>=9?['gear','iron']:[]), low=L.sort((a,b)=>has(a)/(ITEMS[b].sell+20)-has(b)/(ITEMS[a].sell+20)+Math.random()*.3-.15), got=[...new Set(low)].slice(0,3); S.trade={t:1200,o:got.map(k=>{ const n=Math.round((5+S.lvl*.6)*Math.sqrt(24/ITEMS[k].sell)); return {k,n,c:Math.round(n*ITEMS[k].sell*(4+S.lvl*.3)/10)*10} })} }
export function trade(i){ const o=S.trade&&S.trade.o[i]; if(!o||S.coins<o.c) return false; S.coins-=o.c; gain(o.k,o.n); S.trade.o.splice(i,1); bump('trade'); return o }
// the fair, for ever: each one a little grander than the last
export function fairWant(){ const n=S.fair.n,r=rng(n*131+7),L=wants().filter(k=>ITEMS[k].sell>20).sort(), o={}; if(S.fair.want) return S.fair.want; for(let i=0;i<40&&Object.keys(o).length<Math.min(8,5+(n/3|0));i++){ const k=L[r()*L.length|0]; if(k&&!o[k]) o[k]=Math.max(4,Math.round(900*Math.pow(1.22,Math.min(n,14))/ITEMS[k].sell)) } return S.fair.want=o }
export const fairOwed=()=>owed({want:fairWant(),got:S.fair.got});
export function fairGive(){ const t=load(S.fair,fairOwed()); if(Object.keys(fairOwed()).length) return t?'some':''; S.fair={n:S.fair.n+1,got:{},t:600}; const r=2000+S.fair.n*1500; S.coins+=r; xp(150); bump('fair'); say('fair',S.fair.n,r); return 'open' }
export const canSend=n=>Object.entries(n.want).every(([k,q])=>has(k)>=q);
export function send(n){ if(!canSend(n)) return false; for(const k in n.want) spend(k,n.want[k]); S.coins+=n.r; S.notes.splice(S.notes.indexOf(n),1); xp(8+Object.keys(n.want).length*3); bump('note'); fillNotes(); return true }
export function skip(n){ S.notes.splice(S.notes.indexOf(n),1); fillNotes() }
export const landCost=()=>S.opts.free?0:landPrice(S.land.length), landWant=()=>plain()?{}:landNeed(S.land.length), bridged=()=>S.objs.some(o=>THINGS[o.k].on==='across');
export const nextLand=()=>{ const o=new Set(),b=bridged(); S.land.forEach(p=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{ const q=parcelAt(px(p)+a,pz(p)+c); if(q>=0&&!S.land.includes(q)&&(q<30||b||p>=30)) o.add(q) })); return [...o] };
export function openLand(p){ const c=landCost(),n=landWant(); if(S.coins<c||!enough(n)||!nextLand().includes(p)) return false; S.coins-=c; pay(n); S.land.push(p); wild().filter(w=>w.p===p).forEach(w=>{ const o={id:S.next++,k:w.k,x:w.x,z:w.z,r:w.r}; if(w.c) o.c=w.c; if(THINGS[w.k].gives){ o.n=1; o.t=60 } S.objs.push(o) }); occupy(); survey(); xp(15+S.land.length*2); say('land',p); bump('land'); return true }
// how much there is to look after, and how much one helper keeps up with. These come from timing real helpers at work in the game:
// quick crops mean more trips, slow ones hardly any, and one visit gathers everything close by.
const HANDS={garden:22,animals:24,crew:14,maker:8}, bedWork=b=>{ const c=b.crop||b.only||b.last||'potato'; return Math.pow(150*bedPace(b)/CROPS[c].t,.6) };
export function duty(r){ const n=workers().filter(h=>roleNow(h)===r).reduce((q,h)=>q+force(h),0), cap=HANDS[r]; if(!cap) return null; let things=0,work=0,rate=0,wait=0; const full=new Set(), due=k=>{ if(room(k)>0) wait++; else full.add(k) };
  if(r==='garden') for(const b of beds()){ things++; work+=bedWork(b); const c=b.crop||b.only||b.last; if(c) rate+=bedYield(b)*60/(CROPS[c].t/1.7/bedPace(b)+4); if(b.crop&&b.g>=1) due(b.crop); else if(!b.crop) wait++ }
  if(r==='animals'){ for(const a of S.an){ const d=ANIMALS[a.k]; if(!d.gives||nobody(r,d.gives)) continue; things++; work++; rate+=60/d.every; if(a.n) due(d.gives) } for(const o of S.objs){ const d=THINGS[o.k]; if(!d.gives||d.raw||o.k==='spring'||nobody(r,d.gives)) continue; things++; work+=.7; rate+=60*pace(o)/d.every; if(o.n) due(d.gives) } }
  if(r==='crew') for(const o of S.objs){ const d=THINGS[o.k]; if(!d.raw||nobody(r,d.gives)) continue; things++; work++; rate+=60*pace(o)/d.every; if(o.n>=3) due(d.gives) }
  if(r==='maker') for(const o of S.objs) if(THINGS[o.k].shop&&!nobody(r,o.k)){ things++; work++; if(o.q&&o.q.length) rate++; if(o.done&&o.done.length) wait++ }
  return {r,n,things,rate,wait,full:[...full],each:things?Math.max(1,Math.round(cap*things/work)):cap,need:things?Math.max(1,Math.ceil(work/cap-.05)):0,l:work/cap/Math.max(.5,n)} }
// a new helper takes the first job nobody has, then the one with the most to do
const nextRole=()=>{ const O=S.objs, open={garden:1,animals:1,crew:O.some(o=>THINGS[o.k].raw),maker:O.some(o=>THINGS[o.k].shop),market:1,builder:1,forage:1}, r=Object.keys(open).find(q=>open[q]&&!covered(q)); return r||Object.keys(HANDS).map(duty).sort((a,b)=>b.l-a.l)[0].r };
export const bedsFree=()=>S.objs.reduce((n,o)=>n+beds2(o),0)-S.he.length, helperCost=()=>S.opts.free?0:HELPER_COST[Math.min(S.he.length,HELPER_COST.length-1)];
export function invite(){ if(bedsFree()<1||S.coins<helperCost()||S.he.length>=HEADS) return null; S.coins-=helperCost(); const used=new Set(S.he.map(h=>h.name)), r=nextRole(); const h={id:S.next++,name:pick(HELPER_NAMES.filter(n=>!used.has(n)))||'Robin',role:r,look:rndLook()}; S.he.push(h); survey(); xp(12); bump('helper'); say('helper',h); return h }

// what she is saving up. Helpers never use or sell the last of these, and try to bring in more. ALL = every one of them.
export const ALL=9999, saved=k=>S.stock[k]||0, saveUp=(k,n)=>{ if(n>0) S.stock[k]=n; else delete S.stock[k]; edited() };
const target=k=>saved(k)<ALL?Math.min(saved(k),F.hold):0;
// everything there could be in the basket just now, so that she can save something she has none of
export function canHave(){ const L=new Set(wants().concat(FINDS)); for(const o of S.objs) if(THINGS[o.k].gives&&THINGS[o.k].gives!=='water') L.add(THINGS[o.k].gives); const shops=new Set(S.objs.map(o=>o.k)); for(const r in RECIPES) if(shops.has(RECIPES[r].at)) L.add(r); for(const k in S.stock) L.add(k); return [...L] }
const wanted=k=>Math.max(0,...S.notes.map(n=>n.want[k]||0)), spare=r=>Object.entries(RECIPES[r].in).every(([i,n])=>has(i)-Math.max(saved(i),ITEMS[i].mat?0:wanted(i))>=n)&&(plain()||S.water>=(RECIPES[r].w||0)+3);
export const covered=r=>S.he.some(h=>h.role===r)||S.kin.some(p=>roleNow(p)===r), roleOf=o=>o.k==='bed'?'garden':THINGS[o.k]&&THINGS[o.k].shop?'maker':THINGS[o.k]&&THINGS[o.k].raw?'crew':o.k==='spring'?'water':'animals'; // is someone already looking after this?
const close=(a,b,d)=>Math.hypot(a.x-b.x,a.z-b.z)<d;
// one visit sees to a few beds side by side, or a few animals: picked, planted again and watered. That is what makes a second pair of hands worth having.
const REACH={beds:2,animals:2,trees:2};
const few=(L,o,n)=>L.sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z)).slice(0,n);
// Helpers stop when the store is full of something; nothing spoils while it waits.
// what goes in a bed: what she chose for that bed, then what she asked this gardener for, then the same again, then whatever is running low
const lead=h=>h&&S.kin.includes(h)?headOf(roleNow(h))||{}:h||{}; // family follow whoever is in charge
// h.no = what she asked them to leave alone
const not=(h,k)=>(lead(h).no||[]).includes(k), nobody=(r,k)=>{ const L=workers().filter(h=>roleNow(h)===r); return L.length>0&&L.every(h=>not(h,k)) };
const coming=c=>has(c)+beds().reduce((n,b)=>n+(b.crop===c?bedYield(b):0),0);
const nextCrop=(b,h)=>{ const A=Object.keys(CROPS).filter(q=>CROPS[q].lvl<=S.lvl), L=A.filter(q=>!not(h,q)); if(b.only&&A.includes(b.only)) return b.only; const p=(lead(h).pri||[]).find(q=>L.includes(q)&&room(q)>=bedYield(b)); if(p) return p; const s=L.find(q=>coming(q)<target(q)); if(s) return s; if(L.includes(b.last)&&room(b.last)>=bedYield(b)*4) return b.last; return L.sort((a,c)=>has(a)-has(c))[0] };
function tend(o,h){ let n=0,c=null; for(const b of few(beds().filter(b=>b===o||close(b,o,4)&&(!b.crop||(b.g>=1?room(b.crop)>0:!b.wet))),o,REACH.beds)){ if(b.crop&&b.g>=1&&room(b.crop)>0){ c=c||b.crop; n+=harvest(b,1); bump('pick') } const c1=b.crop?null:nextCrop(b,h); if(c1&&plant(b,c1,1)) bump('plant'); if(!b.crop) continue; if(water(b,1)) bump('water') } return n?[c,n]:null }
// what a helper can be asked to see to first, up to three things in order
export const PRI=3;
export function choices(r){ const u=new Set(), O=S.objs; if(r==='garden') Object.keys(CROPS).forEach(c=>CROPS[c].lvl<=S.lvl&&u.add(c)); if(r==='animals'){ S.an.forEach(a=>ANIMALS[a.k].gives&&u.add(ANIMALS[a.k].gives)); O.forEach(o=>{ const d=THINGS[o.k]; if(d.gives&&!d.raw&&o.k!=='spring') u.add(d.gives) }) } if(r==='crew') O.forEach(o=>THINGS[o.k].raw&&u.add(THINGS[o.k].gives)); if(r==='maker') O.forEach(o=>THINGS[o.k].shop&&u.add(o.k)); if(r==='market') Object.keys(ITEMS).forEach(k=>!ITEMS[k].mat&&(S.inv[k]||S.st['m:'+k])&&u.add(k)); if(r==='forage') new Set(FINDS).forEach(k=>u.add(k)); return [...u] }
export function prefer(h,k){ const L=h.pri=h.pri||[]; const i=L.indexOf(k); if(i>=0) L.splice(i,1); else { if(L.length>=PRI) return false; L.push(k); h.no=(h.no||[]).filter(q=>q!==k) } return true }
export function leave(h,k){ const L=h.no=h.no||[],i=L.indexOf(k); if(i>=0) L.splice(i,1); else { L.push(k); h.pri=(h.pri||[]).filter(q=>q!==k) } return i<0 }
const rank=(h,k)=>{ const i=((S.kin.includes(h)?(headOf(roleNow(h))||{}):h).pri||[]).indexOf(k); return i<0?PRI:i };
function round(a,h){ let n=0; for(const b of [a,...S.an.filter(b=>b!==a&&b.home===a.home&&b.n&&!not(h,ANIMALS[b.k].gives))].slice(0,REACH.animals)) if(b.n) n+=milk(b,1); if(n) bump('gather',n); return [ANIMALS[a.k].gives,n] }
function orchard(o){ let n=0; for(const b of few(S.objs.filter(b=>b.k===o.k&&b.n&&close(b,o,8)),o,o.k==='spring'?9:THINGS[o.k].raw?1:REACH.trees)) n+=collect(b,1); if(n&&!THINGS[o.k].raw&&o.k!=='spring') bump('gather',n); return [THINGS[o.k].gives,n] }
// what a workshop should make next: whatever she starred, or else what is running low and what sells
export function choose(o){ const R=Object.keys(RECIPES).filter(r=>RECIPES[r].at===o.k&&room(r)>0&&spare(r)); if(o.keep&&RECIPES[o.keep]&&RECIPES[o.keep].at===o.k) return R.includes(o.keep)?o.keep:null; const sc=r=>(has(r)<asked(r)?1.5:0)+(ITEMS[r].mat?(1-has(r)/(F.hold*.6))*(r==='gear'?1.2:1.5):(1-has(r)/(F.hold*.4))*(.5+ITEMS[r].sell/400)+(left(r)>has(r)?.25:0)+(has(r)<4&&used(r)?.6:0)); const b=R.sort((a,c)=>sc(c)-sc(a))[0]; return b&&sc(b)>.02?b:null }
const used=k=>S.objs.some(o=>THINGS[o.k].shop&&Object.keys(RECIPES).some(r=>RECIPES[r].at===o.k&&RECIPES[r].in[k]));
// what someone is waiting for: neighbors, merchants, the fair, and the landmark being built. Makers see to these first.
const asked=k=>{ let n=Math.max(wanted(k),target(k)); for(const o of S.orders) n=Math.max(n,(o.want[k]||0)-(o.got[k]||0)); if(S.fair.want) n=Math.max(n,(S.fair.want[k]||0)-(S.fair.got[k]||0)); for(const o of S.objs) if(THINGS[o.k].mark) n=Math.max(n,lacking(o)[k]||0); return n };
export const keepBack=k=>Math.max(saved(k),asked(k),used(k)?Math.min(24,Math.round(F.hold*.35)):6);
// what a helper would like to do next. taken = things someone else is already walking to
// it is always the thing she asked for first, then the nearest one. from = where the helper is standing, in tiles.
export function job(h,taken=new Set(),from){ const R=roleNow(h), free=o=>!taken.has(o.id), O=S.objs, far=o=>from&&o?Math.hypot(o.x-from[0],o.z-from[1]):0, best=(L,k,pos=o=>o)=>{ let b=null,bv=1e9; for(const o of L){ const v=rank(h,k(o))*1000+far(pos(o)); if(v<bv){ bv=v; b=o } } return b }; let o; if(R==='play'){ const L=S.finds.filter(f=>room(f.k)>0&&!taken.has('f'+f.x+'.'+f.z)); if(from&&Math.random()<.5&&(o=best(L,()=>0))) return {t:'find',f:o,slow:1}; o=pick(S.an); return o&&free(o)?{t:'pet',a:o,o,slow:1}:null }
  if(R==='garden'){ const B=beds().filter(free); if(o=best(B.filter(o=>o.crop&&o.g>=1&&room(o.crop)>0),o=>o.crop)) return {t:'pick',o}; if(o=best(B.filter(o=>!o.crop&&nextCrop(o,h)),()=>0)) return {t:'plant',o}; if(plain()||S.water>4) if(o=best(B.filter(o=>o.crop&&!o.wet&&o.g<1),o=>o.crop)) return {t:'water',o} }
  if(R==='animals'){ const A=S.an.filter(a=>a.n&&free(a)&&room(ANIMALS[a.k].gives)>0&&!not(h,ANIMALS[a.k].gives)), T=O.filter(o=>o.n&&THINGS[o.k].gives&&!not(h,THINGS[o.k].gives)&&!THINGS[o.k].raw&&o.k!=='spring'&&free(o)&&room(THINGS[o.k].gives)>0), gift=o=>o.home?ANIMALS[o.k].gives:THINGS[o.k].gives; if(o=best([...A,...T],gift,o=>o.home?homeOf(o):o)) return o.home?{t:'milk',a:o,o}:{t:'collect',o}; if((o=pick(S.an))&&free(o)) return {t:'pet',a:o,o,slow:1} }
  if(R==='crew'){ if(o=best(O.filter(o=>THINGS[o.k].raw&&!not(h,THINGS[o.k].gives)&&o.n>=(rank(h,THINGS[o.k].gives)<PRI?1:3)&&free(o)&&room(THINGS[o.k].gives)>0),o=>THINGS[o.k].gives)) return {t:'collect',o} }
  if(R==='water'){ if(S.water<F.cap-4&&(o=O.find(o=>o.k==='spring'&&o.n>=5&&free(o)))) return {t:'collect',o} }
  if(R==='maker'){ const Z=O.filter(o=>THINGS[o.k].shop&&free(o)&&!not(h,o.k)), first=o=>rank(h,o.k); for(o of Z.sort((a,b)=>first(a)-first(b)||(a.q||[]).length-(b.q||[]).length||far(a)-far(b))){ if(o.done&&o.done.length) return {t:'take',o}; if(first(o)<PRI&&(o.q||[]).length<qMax(o)){ const r=choose(o); if(r) return {t:'make',o,r} } } for(o of Z) if((o.q||[]).length<qMax(o)){ const r=choose(o); if(r) return {t:'make',o,r} } }
  if(R==='market'){ let b=null,bv=0; for(const k in S.inv) if(!ITEMS[k].mat&&!not(h,k)){ const n=Math.min(left(k),has(k)-keepBack(k)), v=n*worth(k)*(1+1e6*(PRI-rank(h,k))); if(n>0&&v>bv){ bv=v; b=k } } if(b) return {t:'sell',o:O.find(o=>o.k==='stall'),k:b,share:1} }
  if(R==='builder'){ if(o=O.find(o=>o.up)) return {t:'hammer',o,slow:1,share:1} }
  if(R==='forage'){ if(FINDS.every(k=>not(h,k))) return null; const L=S.finds.filter(f=>room(f.k)>0&&!not(h,f.k)&&!taken.has('f'+f.x+'.'+f.z)); if(from&&(o=best(L,f=>f.k))) return {t:'find',f:o}; return {t:'forage',slow:1} }
  return null }
export const edited=()=>{ if(S) S.ed=(S.ed||0)+1 };
export function work(h,j){ const o=j.o; edited(); if(j.t==='pick'||j.t==='plant'||j.t==='water') return tend(o,h); if(j.t==='milk') return round(j.a,h); if(j.t==='hammer') return null; if(j.t==='collect') return orchard(o); if(j.t==='pet'){ pet(j.a,1); return ['love',0] } if(j.t==='take'){ const d=take(o,1); if(d.length) bump('make',d.length); return d.length?[d[0],d.length]:null } if(j.t==='make'){ while(o.q===undefined||o.q.length<qMax(o)){ if(!spare(j.r)||!make(o,j.r,1)) break; if(choose(o)!==j.r) break } return null } if(j.t==='sell'){ const c=sell(j.k,Math.min(4+4*stallLv(),left(j.k),has(j.k)-keepBack(j.k)),1); return c?['coin',c]:null } if(j.t==='find'){ if(!S.finds.includes(j.f)) return null; const k=j.f.k,n0=has(k); find(j.f,1); return [k,has(k)-n0] } if(j.t==='forage'){ const p=(lead(h).pri||[]).filter(k=>room(k)>0), G0=FINDS.filter(k=>!not(h,k)), s=G0.filter(k=>has(k)<target(k)), k=p.length&&Math.random()<.7?p[0]:pick(s.length?s:G0.length?G0:FINDS); if(room(k)<=0) return null; gain(k); return [k,1] } }

// ------------------------------------------------ time passing
const FINDS=['wildflower','wildflower','mushroom','pebble','log','stone']; let lookT=0;
export function tick(dt){ const wasRain=S.rain.left>0; for(const k in SIP) SIP[k]*=Math.exp(-dt/120); if((lookT-=dt)<=0){ lookT=1; survey() }
  if(!plain()) S.water=Math.max(0,Math.min(Math.max(F.cap,S.water-dt),S.water+(F.in-F.out)*dt/60)); const hammers=hands();
  for(const o of S.objs){ if(o.crop&&o.g<1){ o.g=Math.min(1,o.g+dt/CROPS[o.crop].t*(o.wet?1.7:1)*bedPace(o)); if(o.g>=1) say('ripe',o) } const d=THINGS[o.k]; if(d.gives){ const m=holds(o); if((o.n||0)<m){ const e=d.every/pace(o); o.t=(o.t??e)-dt; while(o.t<=0&&(o.n||0)<m){ o.n=(o.n||0)+1; o.t+=e; if(!d.raw&&o.k!=='spring') say('look',o) } if(o.t<=0) o.t=e } } if(o.q&&o.q.length){ let l=dt*pace(o); while(l>0&&o.q.length){ const q=o.q[0]; if(q.l>l){ q.l-=l; l=0 } else { l-=q.l; (o.done=o.done||[]).push(q.r); o.q.shift(); say('made',o) } } } if(o.up&&(o.up.l-=dt*hammers)<=0) raise(o) }
  for(const a of S.an){ const d=ANIMALS[a.k]; if(d.gives){ const h=homeOf(a), m=2+(h?Math.min(4,lvOf(h)):1); if(a.n<m){ a.t-=dt*F.wet*(h&&likes(h,'pasture')?1.25:1); while(a.t<=0&&a.n<m){ a.n++; a.t+=d.every } if(a.t<=0) a.t=d.every } } }
  for(const k in S.mk){ S.mk[k]-=wants1(k)*dt/1800; if(S.mk[k]<=0) delete S.mk[k] } if(S.fair.t>0) S.fair.t-=dt; if(stallLv()>1&&(!S.trade||(S.trade.t-=dt)<=0)) restock();
  if(wasRain){ S.rain.left-=dt; if(S.rain.left<=0) S.rain.wait=rnd(420,800) } else if((S.rain.wait-=dt)<=0){ S.rain.left=rnd(45,80); beds().forEach(o=>{ if(o.crop) o.wet=1 }) }
  family(dt);
  if((S.findT-=dt)<=0){ S.findT=rnd(14,30); if(S.finds.length<6) for(let i=0;i<30;i++){ const p=pick(S.land),x=px(p)*PS+ri(0,9),z=pz(p)*PS+ri(0,9); if(!at(x,z)&&!river(x,z)&&!S.finds.some(f=>f.x===x&&f.z===z)){ S.finds.push({x,z,k:pick(FINDS)}); say('find'); break } } } }
const homes=new Map(); let homesOf=null; function homeOf(a){ if(homesOf!==S.objs||!homes.has(a.home)||!S.objs.includes(homes.get(a.home))){ homes.clear(); homesOf=S.objs; S.objs.forEach(o=>THINGS[o.k].homes&&homes.set(o.id,o)) } return homes.get(a.home) }
// ------------------------------------------------ family. S.kin holds the partner (mate:1) and every child. She is 'you'
// A child of hers has no mark. A grandchild has up (the parent it came through), and someone who married in has sp.
export const mate=()=>S.kin.find(p=>p.mate), here=()=>S.kin.filter(p=>!p.val), kids=()=>S.kin.filter(p=>!p.mate&&!p.sp&&!p.up), kinOf=id=>S.kin.find(p=>p.id===id);
export const kidsOf=p=>S.kin.filter(q=>q.up===p.id), wife=p=>p.w?kinOf(p.w):p.sp?kinOf(p.sp):null, homeFor=p=>p.home?S.objs.find(o=>o.id===p.home):null, folkIn=h=>S.kin.filter(p=>!p.val&&(p.home||0)===(h||0)), headIn=o=>kinOf(o.fam);
const inBed=h=>folkIn(h).filter(p=>!p.mate&&!p.sp&&p.st!=='baby'&&!(h&&p.id===(S.objs.find(o=>o.id===h)||{}).fam)).length, bedsIn=h=>{ if(!h) return kidBeds(); const o=S.objs.find(o=>o.id===h); return o?by(THINGS.family.fam,o):0 };
export const freeBeds=h=>bedsIn(h)-inBed(h), cradle=h=>(h?lvOf(S.objs.find(o=>o.id===h))>1:roomsOf().some(r=>r.k==='nursery'))&&!folkIn(h).some(p=>p.st==='baby');
export const canWork=p=>!p.val&&(p.mate?!!S.fam.wed:p.sp?!!p.wed:p.st==='teen'||p.st==='adult');
// a helper has a role. Family have a job, or go wherever they are needed. Children play, and help in their own way
export const roleNow=h=>S.kin.includes(h)?(h.st==='child'?'play':!canWork(h)?'rest':h.job==='any'?h._any||'garden':h.job||'rest'):h.role;
const workers=()=>[...S.he,...S.kin.filter(p=>canWork(p))], force=h=>S.kin.includes(h)?(h.st==='teen'?.5:1)*(h.gift===roleNow(h)?1.25:1):1;
export const headOf=r=>S.he.find(h=>h.id===S.heads[r]&&h.role===r)||S.he.find(h=>h.role===r);
function anywhere(){ for(const p of S.kin) if(p.job==='any'&&canWork(p)){ const L=Object.keys(HANDS).map(r=>{ const w=duty(r),mine=p._any===r?force(p):0; return {r,k:w.things?w.l*Math.max(.5,w.n)/Math.max(.5,w.n-mine+force(p))*(w.n-mine>0?1:1.6)*(p.gift===r?1.15:1)*(mine?1.2:1):0} }).sort((a,b)=>b.k-a.k); if(L[0].k>0) p._any=L[0].r } }
let anyT=0; const YOUNG=LOOK.hair.filter(h=>h!=='#b9b4ac'&&h!=='#ead9b0'); const nameFor=w=>{ const used=new Set([S.fam.me,...S.kin.map(p=>p.name),...S.he.map(p=>p.name),...(S.fam.guests||[]).map(p=>p.name)]); return pick(NAMES[w].filter(n=>!used.has(n)))||pick(NAMES[w]) };
export const twoRoom=()=>roomsOf().some(r=>r.k==='bedroom'&&r.lv>1), kidBeds=()=>2*roomsOf().filter(r=>r.k==='kids').length, bedsUsed=()=>inBed(0);
// three visitors from over the hills. who = any, she or he
export function callGuests(who){ if(mate()||!twoRoom()) return false; S.fam.who=who; S.fam.guests=[]; const G=Object.keys(GIFTS).sort(()=>Math.random()-.5); for(let i=0;i<3;i++){ const w=who==='any'?pick(['she','he']):who; const look=rndLook(w); if(look.hat==='crown') look.hat='none'; look.hair=pick(YOUNG); S.fam.guests.push({id:S.next++,name:nameFor(w),look,gift:G[i]}) } edited(); return true }
export function choose1(id){ const g=(S.fam.guests||[]).find(p=>p.id===id); if(!g||mate()) return null; const p={...g,mate:1,job:'any'}; S.kin.push(p); S.fam.guests=null; S.fam.wed=0; survey(); xp(20); say('kin',p); return p }
export const cakeFor=()=>CAKES.find(k=>has(k)), partyNeed=p=>plain()?{}:PARTY[STAGE[p.st].next], canParty=n=>plain()||(enough(n)&&!!cakeFor());
export function wedding(){ const p=mate(),n=plain()?{}:WEDDING; if(!p||S.fam.wed||!canParty(n)) return false; pay(n); if(!plain()) spend(cakeFor(),1); S.fam.wed=1; xp(80); survey(); bump('wedding'); say('kin',p); return true }
// what another baby needs, in plain steps
export function babySteps(){ const n=kids().length, has1=k=>roomsOf().some(r=>r.k===k), L=[{t:'A nursery',ok:has1('nursery')}]; if(folkIn(0).some(p=>p.st==='baby')) L.push({t:'The nursery free, once the baby has a birthday',ok:false,wait:1}); if(n>0){ L.push({t:'A spare bed in a children\'s room',ok:kidBeds()>bedsUsed()}); L.push({t:'A kitchen, for bigger meals',ok:has1('kitchen'),k:'kitchen'}) } if(n>1) L.push({t:'A washroom',ok:has1('washroom'),k:'washroom'}); if(full()) L.push({t:'Space in the valley. There are 40 of you',ok:false,wait:1}); return L }
export const full=()=>1+here().length+(S.fam.exp?1:0)+S.kin.filter(p=>p.exp).length>=MAXKIN;
export const canBaby=()=>!!(mate()&&S.fam.wed&&!S.fam.exp&&babySteps().every(q=>q.ok));
export function expect(how){ if(!canBaby()) return false; S.fam.exp={how,l:EXPECT,t:EXPECT}; edited(); say('look2'); return true } // how: you, mate or adopt
function little(a,b,how){ const w=pick(['she','he']),look=rndLook(w); if(how!=='adopt'){ const x=LOOK.skin.indexOf(a.look.skin),y=LOOK.skin.indexOf(b.look.skin); look.skin=LOOK.skin[ri(Math.max(0,Math.min(x,y)),Math.max(0,x,y))]; look.hair=pick([a.look.hair,b.look.hair]) } if(!YOUNG.includes(look.hair)) look.hair=pick(YOUNG); look.hat='none'; look.chin='bare'; return {id:S.next++,name:nameFor(w),look,st:'baby',g:0,job:'any',gift:Math.random()<.5&&b.gift||a.gift||pick(Object.keys(GIFTS)),own:how==='adopt'?1:0} }
// id = whose baby: nothing for hers, or the child who is becoming a parent
export function born(id){ const a=id?kinOf(id):null,e=a?a.exp:S.fam.exp; if(!e||e.l>0) return null; const b=a?wife(a):mate(), p=little(a||{look:S.you},b,e.how); if(a){ p.up=a.id; p.home=a.home; a.exp=null; a.askT=600 } else { p.pa=b.id; S.fam.exp=null } S.kin.push(p); survey(); xp(60); bump('baby'); say('kin',p); return p }
// how far along: the week, how big that is, and how much it shows (0 to 3)
export const week=e=>Math.min(40,1+Math.floor(39.99*(1-Math.max(0,e.l)/e.t))), size1=e=>WEEKS.filter(w=>w[0]<=week(e)).pop()[1], shows=e=>{ const w=week(e); return e.how==='adopt'||w<10?0:w<20?1:w<30?2:3 };
export const partyStop=p=>!p||!p.st||!STAGE[p.st].next?'grown':p.g<1?'time':p.st==='baby'&&freeBeds(p.home)<=0?'bed':!enough(partyNeed(p))?'need':!plain()&&!cakeFor()?'cake':'';
export function party(p){ if(partyStop(p)) return false; const n=partyNeed(p); pay(n); if(!plain()) spend(cakeFor(),1); p.st=STAGE[p.st].next; p.g=0; if(p.st==='adult'){ delete p.g; p.askT=0 } survey(); xp(50); bump('birthday'); say('kin',p); return true }
// ---- grown children. Nothing here happens by itself: they ask, and she decides
export const ownHome=p=>{ const o=homeFor(p); return !!o&&(o.fam===p.id||o.fam===p.sp) };
export const canHome=p=>!!p&&p.st==='adult'&&!p.sp&&!p.val&&!ownHome(p)&&!S.objs.some(o=>o.k==='family'&&o.fam===p.id);
export const canMeet=p=>!!p&&p.st==='adult'&&!p.sp&&!p.w&&!p.val&&!!homeFor(p)&&homeFor(p).fam===p.id&&!full();
export function meet(p,who='any'){ if(!canMeet(p)) return null; const w=who==='any'?pick(['she','he']):who,look=rndLook(w); look.hair=pick(YOUNG); if(look.hat==='crown') look.hat='none'; p.sui={name:nameFor(w),look,gift:pick(Object.keys(GIFTS))}; p.who=who; delete p.hush; edited(); return p.sui }
export function bless(p){ if(!canMeet(p)||!p.sui) return null; const q={id:S.next++,...p.sui,st:'adult',sp:p.id,home:p.home,job:'any',wed:0}; S.kin.push(q); p.w=q.id; delete p.sui; survey(); xp(30); say('kin',q); return q }
export function wedChild(p){ const q=wife(p),n=plain()?{}:HOUSEW; if(!p.w||!q||q.wed||!canParty(n)) return false; pay(n); if(!plain()) spend(cakeFor(),1); q.wed=1; p.askT=240; xp(60); survey(); bump('wedding'); say('kin',q); return true }
export const babyStop=p=>{ const q=wife(p),o=homeFor(p); return !p.w||!q||!q.wed||p.val?'wed':p.exp?'on':!o||lvOf(o)<2?'house':o.up?'busy':!cradle(p.home)?'cradle':kidsOf(p).filter(k=>k.home===p.home&&!k.val).length&&freeBeds(p.home)<=0?'bed':full()?'full':'' };
export function agree(p,how){ if(babyStop(p)) return false; p.exp={how,l:EXPECT,t:EXPECT}; delete p.wish; delete p.hush; edited(); return true }
export const notYet=p=>{ p.hush=900; edited() };
export function toValley(p){ if(!canHome(p)) return false; p.val=1; delete p.hush; survey(); edited(); say('kin',p); return true }
export const canReturn=p=>!!p&&!!p.val&&freeBeds(p.home)>0&&!full();
export function comeBack(p){ if(!canReturn(p)) return false; delete p.val; p.hush=900; survey(); edited(); say('kin',p); return true }
// everything that is waiting for her say, most pressing first
export function decisions(){ const L=[]; if(S.fam.exp&&S.fam.exp.l<=0) L.push({t:'born'}); for(const p of S.kin) if(p.exp&&p.exp.l<=0) L.push({t:'born',p}); for(const p of here()) if(p.st&&STAGE[p.st].next&&p.g>=1) L.push({t:'party',p}); for(const p of here()){ if(p.w&&wife(p)&&!wife(p).wed) L.push({t:'wed',p}); if(p.hush>0) continue; if(p.sui&&canMeet(p)) L.push({t:'sui',p}); if(p.wish&&!babyStop(p)) L.push({t:'wish',p}); if(canHome(p)) L.push({t:'grown',p}) } return L }
function asking(dt){ for(const p of S.kin){ if(p.val) continue; if(p.exp&&p.exp.l>0&&(p.exp.l-=dt)<=0){ p.exp.l=0; say('stork',p) } if(p.hush>0) p.hush-=dt; if(p.st==='adult'&&!p.sp&&p.home&&(p.askT=(p.askT??90)-dt)<=0){ if(canMeet(p)&&!p.sui){ meet(p,p.who||'any'); say('ask',p) } else if(p.w&&!p.wish&&!babyStop(p)&&kidsOf(p).length<4){ p.wish=1; say('ask',p) } p.askT=240 } } }
export const meal=()=>MEALS.filter(k=>has(k)).sort((a,b)=>has(b)-has(a))[0], mealSize=()=>1+folkIn(0).length;
export const dinnerStop=()=>!roomsOf().some(r=>r.k==='kitchen')?'kitchen':S.fam.din>0?'on':MEALS.reduce((n,k)=>n+has(k),0)<mealSize()&&!plain()?'need':'';
export function dinner(){ if(dinnerStop()) return false; if(!plain()) for(let i=mealSize();i>0;i--) spend(meal(),1); S.fam.din=DINNER; xp(15); bump('dinner'); return true }
function family(dt){ const f=S.fam; if(f.din>0) f.din-=dt; if(f.exp&&f.exp.l>0){ const was=shows(f.exp); if((f.exp.l-=dt)<=0){ f.exp.l=0; say('stork') } if(shows(f.exp)!==was) say('look2') } asking(dt); for(const p of S.kin) if(!p.val&&p.st&&STAGE[p.st].t&&p.g<1){ p.g=Math.min(1,p.g+dt*(f.din>0&&!p.home?1.5:1)/STAGE[p.st].t); if(p.g>=1) say('birthday',p) } if((anyT-=dt)<=0){ anyT=5; anywhere() } }
// ------------------------------------------------ wild visitors: who has been seen, and who has been cuddled
export const canCome=k=>WILD[k].g!=='water'||byRiver();
export const sight=k=>{ if(S.wild.seen[k]) return false; S.wild.seen[k]=1; xp(3); return true };
export function cuddle(k){ const c=S.wild.cud,first=!c[k]; S.wild.seen[k]=1; c[k]=(c[k]||0)+1; bump('wild'); if(first){ S.coins+=20+Math.round(Math.min(400,150/WILD[k].w)); xp(15) } else xp(1); return first }
// who comes by next: anyone whose time of day it is, the common ones more often, and new faces a little sooner
// more land, more visitors, but never a crowd
export const visitWait=()=>rnd(480,780)/(1+Math.min(1,S.land.length/30)), visitMax=()=>S.land.length<10?1:S.land.length<22?2:3;
export function whoNext(here,n){ const L=Object.keys(WILD).filter(k=>!here.includes(k)&&canCome(k)&&k!=='otter'&&(!WILD[k].when||(WILD[k].when==='night')===n)), W=L.map(k=>WILD[k].w); let r=Math.random()*W.reduce((a,b)=>a+b,0); for(let i=0;i<L.length;i++) if((r-=W[i])<=0) return L[i]; return L[0] }
export function find(f){ S.finds.splice(S.finds.indexOf(f),1); gain(f.k); xp(1); bump('find') }
export const pack=()=>JSON.stringify(S,(k,v)=>k[0]==='_'?undefined:v);
