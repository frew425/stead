// Stead: the rules. No drawing in here. Nothing wilts, spoils, gets sick, goes hungry or leaves.
import { ITEMS,CROPS,ANIMALS,RECIPES,THINGS,LAND,LAND_COST,HELPER_COST,HELPER_NAMES,LOOK,FOLK,FIRST,LATER,levelAt,MAX_LVL,NX,NZ,PS,HALF,COLS,px,pz,parcelAt,parcelOf,river,riverX,RIVERLAND,VERSION } from './data.js';
export { river,parcelOf,px,pz }; export let S; export const on={};          // on.xxx = things the screen wants to hear about
const say=(k,...a)=>on[k]&&on[k](...a), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], ri=(a,b)=>Math.floor(rnd(a,b+1));
function rng(seed){ let s=(seed*2654435761)>>>0||1; return ()=>{ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296 } }
export const landName=p=>p<25?LAND[p/5|0][p%5]:RIVERLAND[p-25];
export const size=(k,r)=>{ const d=THINGS[k]; return (r||0)%2?[d.d,d.w]:[d.w,d.d] };

// ------------------------------------------------ each meadow already has its own trees and flowers before you open it
export function wild(){ const out=[]; const special={6:['apple','apple','apple','apple'],19:['willow'],14:['willow'],23:['blossom','blossom','blossom','blossom'],4:['birch','birch','birch','birch','birch'],1:['pine','pine','pine','pine'],20:['pine','pine','birch','pine','pine'],18:['rowan','rowan','rowan'],22:Array(7).fill('heather'),13:Array(6).fill('poppies'),7:Array(5).fill('bluebells'),11:Array(6).fill('lupines'),17:Array(5).fill('daisies'),8:['hive','hive'],15:['fern','fern','fern','fern'],9:['willow'],
    25:['pine','pine','irises','irises'],26:['willow','lilies','lilies','lilies'],27:['willow','irises','irises','lilies','bluebells','bluebells'],28:Array(8).fill('irises'),29:['willow','lilies','lilies','irises'],30:['pine','pine','pine','birch'],31:['rowan','rowan','lupines','lupines'],32:['blossom','apple','daisies','daisies','poppies'],33:['fern','fern','fern','boulder'],34:['poppies','poppies','poppies','lupines','lupines']};
  for(let p=0;p<35;p++){ if(p===12) continue; const r=rng(p*97+13),X0=px(p)*PS,Z0=pz(p)*PS,used=new Set(),sp=special[p]||[],n=6+(r()*6|0); if(p===21){ out.push({p,k:'stones',x:X0+3,z:Z0+3,r:0}); for(let a=2;a<7;a++) for(let b=2;b<7;b++) used.add(a+','+b) }
    for(let i=0;i<n+sp.length;i++){ const k=i<sp.length?sp[i]:['pine','birch','rowan','pine','boulder','heather','fern','lupines'][r()*8|0],w=THINGS[k].w; for(let t=0;t<(THINGS[k].on?60:9);t++){ const x=r()*(PS-w+1)|0,z=r()*(PS-w+1)|0; let ok=1; for(let a=0;a<w;a++) for(let b=0;b<w;b++) if(used.has((x+a)+','+(z+b))||river(X0+x+a,Z0+z+b)!==(THINGS[k].on==='water')) ok=0; if(!ok) continue; for(let a=0;a<w;a++) for(let b=0;b<w;b++) used.add((x+a)+','+(z+b)); const cs=THINGS[k].cols; out.push({p,k,x:X0+x,z:Z0+z,r:r()*4|0,c:cs[0]?cs[0][1][k==='lupines'||k==='irises'||k==='lilies'?r()*3|0:0]:undefined}); break } } }
  return out }

// ------------------------------------------------ a new homestead
export const rndLook=()=>({skin:pick(LOOK.skin),hair:pick(LOOK.hair),style:pick(LOOK.style),dress:pick(LOOK.dress),hat:pick(LOOK.hat)});
export function fresh(name){ S={v:VERSION,hid:Math.random().toString(36).slice(2,10)+Date.now().toString(36),ed:0,name:name||'Heather Hollow',at:Date.now(),coins:60,xp:0,lvl:1,land:[12],objs:[],an:[],he:[],you:{skin:LOOK.skin[0],hair:LOOK.hair[1],style:'braid',dress:LOOK.dress[1],hat:'crown'},inv:{wildflower:2},notes:[],todo:[],fi:0,next:1,clock:9,rain:{left:0,wait:420},finds:[],findT:12,opts:{music:.7,nature:.7,time:'flow',free:false,hint:true},seen:{}};
  const a=(k,x,z,r=0,c,c2,more)=>{ const d=THINGS[k],o={id:S.next++,k,x,z,r,...more}; if(d.cols[0]) o.c=c||d.cols[0][1][0]; if(d.cols[1]) o.c2=c2||d.cols[1][1][0]; S.objs.push(o); return o };
  const home=a('cottage',21,20); a('stall',26,20,0,'clay'); const coop=a('coop',28,23,0,'clay','linen');
  a('bed',20,26,0,'wood',0,{crop:'carrot',g:1}); a('bed',23,26,0,'wood',0,{crop:'potato',g:.55,wet:1}); a('bed',26,26,0,'wood');
  [[22,23],[22,24],[23,24],[24,24],[25,24],[26,24],[26,23],[26,22],[22,25]].forEach(p=>a('path',...p)); a('lantern',23,23,0,'bark'); a('lupines',20,23,0,'heather'); a('daisies',20,24); a('poppies',24,20); a('daisies',24,21); a('lupines',25,22,0,'rose'); a('heather',29,21); a('birch',29,20); a('rowan',20,20); a('bench',23,28,2,'wood'); a('pine',29,29); a('boulder',28,28); a('heather',27,29); a('lupines',28,29,0,'sky'); a('daisies',25,28); a('trough',27,25);
  addAnimal('hen',coop.id,'ginger','Marigold').n=1; addAnimal('hen',coop.id,'white','Pip'); fillNotes(); fillTodo(); occupy(); return S }
function addAnimal(k,home,c,n){ const d=ANIMALS[k],used=new Set(S.an.map(a=>a.name)); const a={id:S.next++,k,name:n||pick(d.names.filter(x=>!used.has(x)).concat(used.size>60?d.names:[]).concat(d.names.every(x=>used.has(x))?d.names:[])),c:c||pick(d.coats),home,t:d.every?d.every*rnd(.2,.6):0,n:0,love:0,crown:0}; S.an.push(a); return a }

export function adopt(o){ // read a saved homestead, forgiving anything odd
  if(!o||!Array.isArray(o.objs)||!Array.isArray(o.land)) throw new Error('not a homestead'); const f=fresh(); S={...f,...o,opts:{...f.opts,...o.opts},rain:{...f.rain,...o.rain},inv:{...o.inv},you:{...f.you,...o.you},v:VERSION};
  S.objs=S.objs.filter(x=>x&&THINGS[x.k]); S.an=(S.an||[]).filter(a=>a&&ANIMALS[a.k]); S.he=S.he||[]; S.coins=Math.max(0,Math.round(+S.coins||0)); for(const k in S.inv) if(!ITEMS[k]||!(S.inv[k]>0)) delete S.inv[k]; S.objs.forEach(x=>{ if(x.crop&&!CROPS[x.crop]) x.crop=null; if(x.q) x.q=x.q.filter(q=>RECIPES[q.r]) }); S.notes=(S.notes||[]).filter(n=>Object.keys(n.want||{}).every(i=>ITEMS[i])); S.finds=(S.finds||[]).filter(f=>ITEMS[f.k]); S.next=Math.max(S.next||1,...[...S.objs,...S.an,...S.he].map(x=>(x.id||0)+1));
  occupy(); fillNotes(); fillTodo(); return S }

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
export function fits(k,x,z,r,self){ const [w,d]=size(k,r); if(seat(k,x,z,r)<0) return false; for(let a=0;a<w;a++) for(let b=0;b<d;b++){ if(!owned(x+a,z+b)) return false; const o=at(x+a,z+b); if(o&&o!==self) return false } return true }
function fences(){ for(const o of S.objs) if(THINGS[o.k].fence){ const f=(x,z)=>{ const q=at(x,z); return q&&THINGS[q.k].fence?1:0 }, v=f(o.x,o.z-1)|f(o.x+1,o.z)<<1|f(o.x,o.z+1)<<2|f(o.x-1,o.z)<<3; if(o.v!==v){ o.v=v; say('look',o) } } }
export function near(k,r,x,z){ let best=null,bd=1e9; const [w,d]=size(k,r); for(let a=0;a<NX;a++) for(let b=0;b<NZ;b++){ const D=Math.hypot(a+w/2-x,b+d/2-z); if(D<bd&&owned(a,b)&&fits(k,a,b,r)){ bd=D; best=[a,b] } } return best }
export const price=k=>S.opts.free?0:THINGS[k].cost;
export function build(o){ const c=price(o.k); if(S.coins<c||!fits(o.k,o.x,o.z,o.r)) return null; S.coins-=c; const n={id:S.next++,k:o.k,x:o.x,z:o.z,r:o.r}; if(o.c) n.c=o.c; if(o.c2) n.c2=o.c2; if(THINGS[o.k].on==='bank') n.v=seat(o.k,o.x,o.z,o.r); if(THINGS[o.k].gives){ n.n=0; n.t=THINGS[o.k].every*.5 } S.objs.push(n); stamp(n,n); S.finds=S.finds.filter(f=>!at(f.x,f.z)); say('add',n); fences(); xp(1); bump('place'); return n }
export function shift(o,x,z,r){ if(!fits(o.k,x,z,r,o)) return false; stamp(o,null); o.x=x;o.z=z;o.r=r; if(THINGS[o.k].on==='bank') o.v=seat(o.k,x,z,r); stamp(o,o); S.finds=S.finds.filter(f=>!at(f.x,f.z)); fences(); say('look',o); return true }
export function canStore(o){ const d=THINGS[o.k]; if(o.k==='cottage'||o.k==='stall') return 'This one stays, but you can move it anywhere.'; if(d.homes&&S.an.some(a=>a.home===o.id)){ const room=S.objs.filter(q=>q!==o&&q.k===o.k).reduce((n,q)=>n+d.homes-S.an.filter(a=>a.home===q.id).length,0); if(room<S.an.filter(a=>a.home===o.id).length) return 'Animals live here. You can move it anywhere, or build them another home first.' } if(d.beds){ const left=S.objs.filter(q=>q!==o).reduce((n,q)=>n+(THINGS[q.k].beds||0),0); if(left<S.he.length) return 'Someone lives here. You can move it anywhere, or build another home first.' } return '' }
export function store(o){ if(canStore(o)) return false; if(o.crop&&o.g>=1) harvest(o); if(o.n) collect(o); if(o.done) take(o); if(o.q) o.q.forEach(q=>{ for(const i in RECIPES[q.r].in) gain(i,RECIPES[q.r].in[i]) }); if(THINGS[o.k].homes) S.an.filter(a=>a.home===o.id).forEach(a=>{ const h=S.objs.find(q=>q!==o&&q.k===o.k&&S.an.filter(b=>b.home===q.id).length<THINGS[o.k].homes); if(h) a.home=h.id }); stamp(o,null); S.objs.splice(S.objs.indexOf(o),1); S.coins+=price(o.k); say('gone',o); fences(); return true }

// ------------------------------------------------ small helpers for the numbers
export const gain=(k,n=1)=>{ S.inv[k]=(S.inv[k]||0)+n }, has=k=>S.inv[k]||0; const spend=(k,n)=>{ S.inv[k]-=n; if(S.inv[k]<=0) delete S.inv[k] };
export function xp(n){ S.xp+=n; while(S.lvl<MAX_LVL&&S.xp>=levelAt(S.lvl+1)){ S.lvl++; S.coins+=20+S.lvl*10; say('level',S.lvl) } }
export function bump(k,n=1){ for(const t of [...S.todo]) if(t.k===k){ t.d=Math.min(t.c,t.d+n); if(t.d>=t.c){ S.coins+=t.r; S.todo.splice(S.todo.indexOf(t),1); say('todo',t); xp(4); fillTodo() } } }
export function fillTodo(){ while(S.todo.length<3){ if(S.fi<FIRST.length){ const f=FIRST[S.fi++]; if(f.k==='helper'&&S.he.length) continue; S.todo.push({...f,d:0}) } else { const busy=new Set(S.todo.map(t=>t.k)), shop=S.objs.some(o=>THINGS[o.k].shop), can={pick:!covered('garden'),plant:!covered('garden'),water:!covered('garden'),gather:!covered('animals'),sell:!covered('market'),make:shop&&!covered('maker'),land:S.land.length<35,animal:Object.keys(ANIMALS).some(k=>ANIMALS[k].lvl<=S.lvl&&roomFor(k)),helper:bedsFree()>0,crown:S.an.some(a=>!a.crown)}, p=pick(LATER.filter(l=>!busy.has(l.k)&&can[l.k]!==false)), c=ri(...p.c); S.todo.push({k:p.k,n:p.n.replace('{c}',c).replace(/^Send 1 neighbours what they/,'Send 1 neighbour what they'),c,r:p.r+S.lvl*3,d:0}) } } }
export function swapTodo(i){ S.todo.splice(i,1); fillTodo() }

// ------------------------------------------------ growing
export const cropCost=c=>S.opts.free?0:CROPS[c].cost, beds=()=>S.objs.filter(o=>o.k==='bed');
export const timeLeft=o=>(1-o.g)*CROPS[o.crop].t/(o.wet?1.7:1);
export function plant(o,c,by){ const price=by?0:cropCost(c); if(o.crop||S.coins<price||CROPS[c].lvl>S.lvl) return false; S.coins-=price; o.crop=c; o.g=0; o.last=c; o.wet=S.rain.left>0||nearWell(o)?1:0; if(!by){ xp(1); bump('plant') } return true }
export function water(o,by){ if(!o.crop||o.wet||o.g>=1) return false; o.wet=1; if(!by){ xp(1); bump('water') } return true }
export function harvest(o,by){ if(!o.crop||o.g<1) return 0; const c=o.crop,y=CROPS[c].y; gain(c,y); o.crop=null; o.g=0; o.wet=0; xp(by?1:1+CROPS[c].lvl); if(!by) bump('pick'); return y }
const nearWell=o=>Math.abs(o.x+1-HALF-riverX(o.z+1-HALF))<6.5||S.objs.some(w=>w.k==='well'&&Math.hypot(w.x+.5-o.x-1,w.z+.5-o.z-1)<6);

// ------------------------------------------------ animals, hives and trees
export function collect(o,by){ const d=THINGS[o.k]; if(!o.n) return 0; const n=o.n*(d.y||1); gain(d.gives,n); o.n=0; xp(by?1:2); if(!by) bump('gather',n); return n }
export function milk(a,by){ if(!a.n) return 0; const n=a.n+(a.love>=5?1:0); gain(ANIMALS[a.k].gives,n); a.n=0; xp(by?1:2); if(!by) bump('gather',n); return n }
export function pet(a,by){ a.love=Math.min(5,a.love+(by?.12:.5)); if(!by){ bump('pet'); if(!a._x||Date.now()-a._x>15000){ a._x=Date.now(); xp(1) } } }
export const roomFor=k=>{ const h=ANIMALS[k].home; return S.objs.find(o=>o.k===h&&S.an.filter(a=>a.home===o.id).length<(h==='cottage'?6:THINGS[h].homes)) };
export const animalCost=k=>S.opts.free?0:Math.round(ANIMALS[k].cost*(1+.25*S.an.filter(a=>a.k===k).length));
export function welcome(k){ const h=roomFor(k); if(!h||S.coins<animalCost(k)) return null; S.coins-=animalCost(k); const a=addAnimal(k,h.id); xp(5); bump('animal'); say('animal',a); return a }

// ------------------------------------------------ workshops
export const QMAX=4, canMake=r=>Object.entries(RECIPES[r].in).every(([i,n])=>has(i)>=n);
export function make(o,r,by){ o.q=o.q||[]; if(o.q.length>=QMAX||!canMake(r)) return false; for(const i in RECIPES[r].in) spend(i,RECIPES[r].in[i]); o.q.push({r,l:RECIPES[r].t}); o.lr=r; if(!by) xp(1); return true }
export function take(o,by){ const d=o.done||[]; if(!d.length) return []; d.forEach(r=>gain(r)); o.done=[]; xp(d.length*(by?1:3)); if(!by) bump('make',d.length); return d }

// ------------------------------------------------ market, neighbours, land, helpers
export function sell(k,n,by){ n=Math.min(n,has(k)); if(n<=0) return 0; spend(k,n); const c=ITEMS[k].sell*n; S.coins+=c; if(!by){ xp(Math.ceil(n/3)); bump('sell') } return c }
function wants(){ const L=new Set(['wildflower','mushroom']); for(const c in CROPS) if(CROPS[c].lvl<=S.lvl) L.add(c); S.an.forEach(a=>ANIMALS[a.k].gives&&L.add(ANIMALS[a.k].gives)); S.objs.forEach(o=>THINGS[o.k].gives&&L.add(THINGS[o.k].gives)); const shops=new Set(S.objs.map(o=>o.k)); for(let i=0;i<2;i++) for(const r in RECIPES) if(shops.has(RECIPES[r].at)&&Object.keys(RECIPES[r].in).every(x=>L.has(x))) L.add(r); return [...L] }
export function fillNotes(){ while(S.notes.length<3){ const L=wants(),n=S.lvl<3?1:ri(1,Math.min(3,1+(S.lvl/3|0))),want={}; for(let i=0;i<n;i++){ const k=pick(L); want[k]=RECIPES[k]?ri(1,2):ri(2,3+Math.min(4,S.lvl/2|0)) } let f=ri(0,FOLK.length-1); if(S.notes.some(q=>q.f===f)) f=(f+3)%FOLK.length; const v=Object.entries(want).reduce((s,[k,q])=>s+ITEMS[k].sell*q,0); S.notes.push({id:S.next++,f,l:ri(0,1),want,r:Math.round(v*1.6+10)}) } }
export const canSend=n=>Object.entries(n.want).every(([k,q])=>has(k)>=q);
export function send(n){ if(!canSend(n)) return false; for(const k in n.want) spend(k,n.want[k]); S.coins+=n.r; S.notes.splice(S.notes.indexOf(n),1); xp(8+Object.keys(n.want).length*3); bump('note'); fillNotes(); return true }
export function skip(n){ S.notes.splice(S.notes.indexOf(n),1); fillNotes() }
export const landCost=()=>S.opts.free?0:LAND_COST[Math.min(LAND_COST.length-1,S.land.length-1)];
export const nextLand=()=>{ const o=new Set(); S.land.forEach(p=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{ const q=parcelAt(px(p)+a,pz(p)+b); if(q>=0&&!S.land.includes(q)) o.add(q) })); return [...o] };
export function openLand(p){ const c=landCost(); if(S.coins<c||!nextLand().includes(p)) return false; S.coins-=c; S.land.push(p); wild().filter(w=>w.p===p).forEach(w=>{ const o={id:S.next++,k:w.k,x:w.x,z:w.z,r:w.r}; if(w.c) o.c=w.c; if(THINGS[w.k].gives){ o.n=1; o.t=60 } S.objs.push(o) }); occupy(); xp(15); say('land',p); bump('land'); return true }
export const bedsFree=()=>S.objs.reduce((n,o)=>n+(THINGS[o.k].beds||0),0)-S.he.length, helperCost=()=>S.opts.free?0:HELPER_COST[Math.min(S.he.length,HELPER_COST.length-1)];
export function invite(){ if(bedsFree()<1||S.coins<helperCost()) return null; S.coins-=helperCost(); const used=new Set(S.he.map(h=>h.name)), roles=['garden','animals','maker','market','forage'], r=roles.find(q=>!S.he.some(h=>h.role===q)&&(q!=='maker'||S.objs.some(o=>THINGS[o.k].shop)))||'garden'; const h={id:S.next++,name:pick(HELPER_NAMES.filter(n=>!used.has(n)))||'Robin',role:r,look:rndLook()}; S.he.push(h); xp(12); bump('helper'); say('helper',h); return h }

const wanted=k=>Math.max(0,...S.notes.map(n=>n.want[k]||0)), spare=r=>Object.entries(RECIPES[r].in).every(([i,n])=>has(i)-wanted(i)>=n);
export const covered=r=>S.he.some(h=>h.role===r), roleOf=o=>o.k==='bed'?'garden':THINGS[o.k]&&THINGS[o.k].shop?'maker':'animals'; // is someone already looking after this?
const close=(a,b,d)=>Math.hypot(a.x-b.x,a.z-b.z)<d;
// one visit does the whole job: every bed close by is picked, planted again and watered
function tend(o){ let n=0,c=null; for(const b of beds()) if(b===o||close(b,o,7)){ if(b.crop&&b.g>=1){ c=c||b.crop; n+=harvest(b,1); bump('pick') } if(!b.crop&&plant(b,b.last||pick(Object.keys(CROPS).filter(q=>CROPS[q].lvl<=S.lvl)),1)) bump('plant'); if(water(b,1)) bump('water') } return n?[c,n]:null }
function round(a){ let n=0; for(const b of S.an) if(b.home===a.home&&b.n) n+=milk(b,1); if(n) bump('gather',n); return [ANIMALS[a.k].gives,n] }
function orchard(o){ let n=0; for(const b of S.objs) if(b.k===o.k&&b.n&&close(b,o,8)) n+=collect(b,1); if(n) bump('gather',n); return [THINGS[o.k].gives,n] }
// what a helper would like to do next. taken = things someone else is already walking to
export function job(h,taken=new Set()){ const free=o=>!taken.has(o.id), O=S.objs; let o;
  if(h.role==='garden'){ if(o=O.find(o=>o.crop&&o.g>=1&&free(o))) return {t:'pick',o}; if(o=O.find(o=>o.k==='bed'&&!o.crop&&free(o))) return {t:'plant',o}; if(o=O.find(o=>o.crop&&!o.wet&&o.g<1&&free(o))) return {t:'water',o} }
  if(h.role==='animals'){ if(o=S.an.find(a=>a.n&&free(a))) return {t:'milk',a:o,o}; if(o=O.find(o=>o.n&&free(o))) return {t:'collect',o}; if((o=pick(S.an))&&free(o)) return {t:'pet',a:o,o,slow:1} }
  if(h.role==='maker'){ if(o=O.find(o=>o.done&&o.done.length&&free(o))) return {t:'take',o}; for(o of O) if(THINGS[o.k].shop&&free(o)&&(o.q||[]).length<2){ const R=Object.keys(RECIPES).filter(r=>RECIPES[r].at===o.k&&spare(r)); if(R.length) return {t:'make',o,r:R.includes(o.lr)&&Math.random()<.5?o.lr:R.sort((a,b)=>ITEMS[b].sell-ITEMS[a].sell)[0]} } }
  if(h.role==='market'){ const k=Object.keys(S.inv).filter(k=>S.inv[k]>8).sort((a,b)=>S.inv[b]-S.inv[a])[0]; if(k) return {t:'sell',o:O.find(o=>o.k==='stall'),k,share:1} }
  if(h.role==='forage') return {t:'forage',slow:1};
  return null }
export const edited=()=>{ if(S) S.ed=(S.ed||0)+1 };
export function work(h,j){ const o=j.o; edited(); if(j.t==='pick'||j.t==='plant'||j.t==='water') return tend(o); if(j.t==='milk') return round(j.a); if(j.t==='collect') return orchard(o); if(j.t==='pet'){ pet(j.a,1); return ['love',0] } if(j.t==='take'){ const d=take(o,1); if(d.length) bump('make',d.length); return d.length?[d[0],d.length]:null } if(j.t==='make') return make(o,j.r,1)&&null; if(j.t==='sell'){ const c=sell(j.k,Math.min(4,has(j.k)-8),1); return c?['coin',c]:null } if(j.t==='forage'){ const k=pick(['wildflower','wildflower','mushroom','pebble']); gain(k); return [k,1] } }

// ------------------------------------------------ time passing
export function tick(dt){ const wasRain=S.rain.left>0;
  for(const o of S.objs){ if(o.crop&&o.g<1){ const b=o.g; o.g=Math.min(1,o.g+dt/CROPS[o.crop].t*(o.wet?1.7:1)); if(b<1&&o.g>=1) say('ripe',o) } const d=THINGS[o.k]; if(d.gives&&(o.n||0)<3){ o.t=(o.t??d.every)-dt; if(o.t<=0){ o.n=(o.n||0)+1; o.t=d.every; say('look',o) } } if(o.q&&o.q.length){ let l=dt; while(l>0&&o.q.length){ const q=o.q[0]; if(q.l>l){ q.l-=l; l=0 } else { l-=q.l; (o.done=o.done||[]).push(q.r); o.q.shift(); say('made',o) } } } }
  for(const a of S.an){ const d=ANIMALS[a.k]; if(d.gives&&a.n<3){ a.t-=dt; if(a.t<=0){ a.n++; a.t=d.every } } }
  if(wasRain){ S.rain.left-=dt; if(S.rain.left<=0) S.rain.wait=rnd(420,800) } else if((S.rain.wait-=dt)<=0){ S.rain.left=rnd(45,80); beds().forEach(o=>{ if(o.crop) o.wet=1 }) }
  if((S.findT-=dt)<=0){ S.findT=rnd(16,34); if(S.finds.length<5) for(let i=0;i<30;i++){ const p=pick(S.land),x=px(p)*PS+ri(0,9),z=pz(p)*PS+ri(0,9); if(!at(x,z)&&!river(x,z)&&!S.finds.some(f=>f.x===x&&f.z===z)){ S.finds.push({x,z,k:pick(['wildflower','wildflower','mushroom','pebble'])}); say('find'); break } } } }
export function find(f){ S.finds.splice(S.finds.indexOf(f),1); gain(f.k); xp(1); bump('find') }
export function away(sec){ // while the page was closed: everything keeps growing, helpers potter about for a while
  const before={...S.inv},c=S.coins,quiet={...on}; for(const k in on) if(k!=='level') delete on[k]; const E=Math.min(sec,8*3600),HE=Math.min(sec,2400); let t=0; const st=Math.max(5,E/3000),acc=S.he.map(()=>0); while(t<E){ tick(st); t+=st; if(t<HE) S.he.forEach((h,i)=>{ acc[i]+=st; const need=h.role==='forage'?45:12; while(acc[i]>=need){ acc[i]-=need; const j=job(h); if(j) work(h,j) } }) } for(const h of S.he) for(let i=0;i<40;i++){ const j=job(h); if(!j||j.slow||j.t==='sell'||(j.t==='make'&&i>8)) break; work(h,j) } // they finish up, so she comes home to a tidy place
  Object.assign(on,quiet); const got={}; for(const k in S.inv) if(S.inv[k]>(before[k]||0)) got[k]=S.inv[k]-(before[k]||0); return {got,coins:S.coins-c} }
export const pack=()=>JSON.stringify(S,(k,v)=>k[0]==='_'?undefined:v);
