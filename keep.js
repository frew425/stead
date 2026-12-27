// Stead: keeping her homestead safe.
// 1. On the device: two separate places, plus a copy for each of the last 14 days.
// 2. In the cloud (when served from Cloudflare and signed in): sent as she plays, with earlier days kept there too.
// A copy is always put away before anything replaces it.
import * as G from './sim.js';
import { VERSION } from './data.js';
const KEY='stead-save', ME='stead-cloud', wait=ms=>new Promise(r=>setTimeout(r,ms)), today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0') };
const ls={ get(k){ try{ return localStorage.getItem(k) }catch(e){ return null } }, set(k,v){ try{ localStorage.setItem(k,v); return true }catch(e){ return false } }, del(k){ try{ localStorage.removeItem(k) }catch(e){} } };

// ------------------------------------------------ second place on the device
let dbp; const db=()=>dbp=dbp||new Promise(res=>{ try{ const q=indexedDB.open('stead',1); q.onupgradeneeded=()=>q.result.createObjectStore('kv'); q.onsuccess=()=>res(q.result); q.onerror=q.onblocked=()=>res(null); setTimeout(()=>res(null),2500) }catch(e){ res(null) } });
const tx=async(mode,f)=>{ const d=await db(); if(!d) return null; return new Promise(res=>{ try{ const t=d.transaction('kv',mode),q=f(t.objectStore('kv')); t.oncomplete=()=>res(q&&q.result); t.onerror=t.onabort=()=>res(null) }catch(e){ res(null) } }) };
const put=(k,v)=>tx('readwrite',s=>s.put(v,k)), take=k=>tx('readonly',s=>s.get(k)), keys=()=>tx('readonly',s=>s.getAllKeys()).then(k=>k||[]), drop=k=>tx('readwrite',s=>s.delete(k));
const parse=t=>{ try{ const o=typeof t==='string'?JSON.parse(t):null; return o&&Array.isArray(o.objs)&&o.objs.length&&Array.isArray(o.land)&&o.land.length&&Array.isArray(o.an)?o:null }catch(e){ return null } };
let dayDone='';
export function local(json){ if(!parse(json)) return; ls.set(KEY,json); put('save',json); const t=today(); if(dayDone!==t){ dayDone=t; take('day:'+t).then(async old=>{ if(old) return; await put('day:'+t,json); const L=(await keys()).filter(k=>String(k).startsWith('day:')).sort(); for(const k of L.slice(0,-14)) await drop(k) }) } }
export async function setAside(json){ if(parse(json)){ await put('kept:'+Date.now(),json); const L=(await keys()).filter(k=>String(k).startsWith('kept:')).sort(); for(const k of L.slice(0,-12)) await drop(k) } }
export async function load(extra){ // the newest readable copy wins; anything unreadable is put to one side, never thrown away
  const raw=[ls.get(KEY),await take('save'),extra||null], all=raw.map(parse); raw.forEach((r,i)=>{ if(r&&!all[i]) put('unreadable:'+Date.now()+i,r) }); let best=all.filter(Boolean).sort((a,b)=>(b.at||0)-(a.at||0))[0]; if(best) return best;
  best=parse(ls.get(KEY+'-yesterday')); if(best) return best; for(const k of (await keys()).filter(k=>/^(day|kept):/.test(k)).sort((a,b)=>String(b).slice(-10).localeCompare(String(a).slice(-10)))){ best=parse(await take(k)); if(best) return best } return null }
async function localDays(){ const out=[]; for(const k of await keys()) if(/^(day|kept):/.test(k)){ const o=parse(await take(k)); if(o) out.push({id:'l|'+k,at:o.at||0,kind:String(k).startsWith('kept')?'kept':'auto',name:o.name,lvl:o.lvl,an:o.an.length,land:o.land.length}) } return out }

// ------------------------------------------------ the cloud
let me=null, ready=false, busy=false, again=false, trouble='', lastPush=0, hook={}; export const cloud=()=>({ready,name:me&&me.label,at:me&&me.at,trouble});
const remember=()=>{ if(me){ const j=JSON.stringify(me); ls.set(ME,j); put('me',j) } else { ls.del(ME); drop('me') } hook.changed&&hook.changed() };
async function api(method,path,body,o={}){ const c=new AbortController(),t=setTimeout(()=>c.abort(),o.ms||12000); try{ const h={'x-stead':String(VERSION)}; if(body) h['content-type']='application/json'; if(me) h.authorization='Bearer '+encodeURIComponent(me.name)+'~'+me.token; const r=await fetch('./api/'+path,{method,headers:h,body:body?JSON.stringify(body):undefined,signal:c.signal,keepalive:!!o.last,cache:'no-store'}); const j=await r.json().catch(()=>null); return j?{...j,status:r.status}:{status:r.ok?502:r.status} }catch(e){ return {status:0} } finally{ clearTimeout(t) } }
export const cleanName=n=>String(n||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
async function secret(name,pass){ const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(String(pass).normalize('NFKC')),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('stead/'+cleanName(name)),iterations:600000},k,256); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('') } // the password itself never leaves the device

export async function start(h){ hook=h; const a=ls.get(ME)||await take('me'); try{ const o=JSON.parse(a); if(o&&o.token&&o.name) me=o }catch(e){} if(me){ ready=true; remember() } else { const r=await api('GET','ping',null,{ms:3000}); ready=r.stead===1; if(!ready&&r.status===0) (async()=>{ for(const s of [3,6,12,25,45,90]){ await wait(s*1000); if(ready||me||await retry()) return } })() }
  setInterval(()=>{ if(me&&!document.hidden&&dirty()&&Date.now()-lastPush>20000) push() },5000); addEventListener('online',()=>{ if(!me) retry(); else push() }); return ready }
export async function retry(){ if(!ready){ const r=await api('GET','ping',null,{ms:8000}); if(!ready&&r.stead===1){ ready=true; hook.changed&&hook.changed(); hook.found&&hook.found() } } return ready }
const dirty=()=>G.S&&me&&G.S.ed!==me.ed;
export const unsaved=()=>!!dirty();

export async function push(kind,last){ if(!me||!G.S||!hook.playing()) return false; if(busy){ again=kind||true; return false } busy=true; lastPush=Date.now(); let ok=false; const json=G.pack(),ed=G.S.ed; const r=await api('PUT','save',{base:me.rev,save:json,kind:kind==='kept'?'kept':''},{last:last&&json.length<60000});
  if(me){ if(r.status===200){ me.rev=r.rev; me.ed=ed; me.at=Date.now(); trouble=''; ok=true; remember() } else if(r.status===409&&r.save){ await settle(r); ok=true } else if(r.status===401){ trouble='signin'; hook.changed&&hook.changed() } else if(r.status===426){ trouble='update'; hook.changed&&hook.changed() } else { trouble='offline'; hook.changed&&hook.changed() } }
  busy=false; if(again){ const k=again; again=false; if(ok) setTimeout(()=>push(k===true?'':k),50) } return ok }

// this device and the cloud have both moved on: keep the one further along, put the other away safely
async function settle(r){ const o=parse(r.save); if(!o){ return } const S=G.S; if(!dirty()){ me.rev=r.rev; me.ed=o.ed||0; me.at=Date.now(); trouble=''; remember(); hook.adopt(o,''); return }
  const mine=G.pack(); await setAside(mine); if(S.hid===o.hid&&S.xp>o.xp){ me.rev=r.rev; remember(); again='kept'; return }
  await api('POST','shelve',{save:mine}); me.rev=r.rev; me.ed=o.ed||0; me.at=Date.now(); trouble=''; remember(); hook.adopt(o,'This is your newest homestead. The other copy is in Earlier days.') }
export async function pull(ms){ if(!me||busy) return; const r=await api('GET','save?since='+me.rev,null,{ms:ms||8000}); if(!me) return; if(r.status===401){ trouble='signin'; hook.changed&&hook.changed(); return } if(r.status!==200){ trouble=r.status===426?'update':'offline'; hook.changed&&hook.changed(); return } trouble=''; if(r.save&&r.rev!==me.rev){ if(G.S&&hook.playing()){ await settle(r); if(again){ const k=again; again=false; push(k===true?'':k) } } } else if(!r.rev||dirty()) push(); else me.at=me.at||Date.now() ; hook.changed&&hook.changed() }
// before the first picture: is there something newer in the cloud than on this device?
export async function newest(mine){ if(!me) return mine; const r=await api('GET','save?since='+me.rev,null,{ms:3500}); if(r.status===401) trouble='signin'; else if(r.status===426) trouble='update'; else if(r.status!==200) trouble='offline'; if(r.status!==200||!r.save) return mine; const o=parse(r.save); if(!o) return mine; if(mine&&mine.ed!==me.ed&&mine.hid===o.hid&&mine.xp>o.xp){ await setAside(r.save); me.rev=r.rev; me.ed=-1; remember(); return mine } if(mine&&mine.ed!==me.ed){ await setAside(JSON.stringify(mine)); api('POST','shelve',{save:JSON.stringify(mine)}) } me.rev=r.rev; me.ed=o.ed||0; me.at=Date.now(); remember(); return o }

const SAY={ 426:'A newer Stead is ready. Close it and open it again, then sign in.', 0:'No connection just now. Try again in a moment.', taken:'That name is taken. Try another, or sign in.', full:'No more sign-ins can be made here.', nomatch:'That name and password do not match.', pause:'Too many tries. Wait 10 minutes, then try again.', name:'Use a name of 2 to 40 letters.', nocode:'No recovery code has been set up in Cloudflare yet.', code:'That recovery code is not right.' }, why=r=>SAY[r.e]||SAY[r.status]||'That did not work. Try again in a moment.';
const enter=(label,r)=>{ me={name:cleanName(label),label:String(label).trim(),token:r.token,rev:r.rev||0,ed:-1,at:r.at||0}; trouble=''; remember() };
export async function join(label,pass){ const ed=G.S&&G.S.ed, r=await api('POST','join',{name:label,key:await secret(label,pass),save:hook.playing()?G.pack():null}); if(!r.token) return {error:why(r)}; enter(label,r); if(r.rev){ me.ed=ed; me.at=Date.now(); remember() } return {ok:1} }
export async function signin(label,pass,code){ const r=await api('POST',code!=null?'recover':'signin',{name:label,key:await secret(label,pass),code}); if(!r.token) return {error:why(r)}; const o=parse(r.save); enter(label,r); return {ok:1,save:o} }
export const accept=(o,rev)=>{ me.ed=o.ed||0; me.at=Date.now(); remember() };
export async function password(pass){ const r=await api('POST','password',{key:await secret(me.label,pass)}); return r.ok?{ok:1}:{error:why(r)} }
export async function signout(){ if(dirty()) await push(); await api('POST','signout',{}); me=null; trouble=''; remember() }
// she has chosen which homestead to play from here on (a new one, or an earlier day): line up with the cloud first, so that choice is the one that stays. Whatever the cloud held is kept.
export async function claim(){ if(!me) return; const r=await api('GET','save?since='+me.rev,null,{ms:6000}); if(me&&r.status===200&&r.rev){ if(r.save) await setAside(r.save); me.rev=r.rev; remember() } }
export async function shelve(json){ await setAside(json); if(me) await api('POST','shelve',{save:json}) }
export async function days(){ let L=[]; if(me){ const r=await api('GET','days'); if(r.days) L=r.days.map(d=>({...d,id:'c|'+d.id})) } if(!L.length) L=await localDays(); return L.sort((a,b)=>b.at-a.at) }
export async function day(id){ if(id[0]==='l') return parse(await take(id.slice(2))); const r=await api('GET','days/'+id.slice(2)); return parse(r.save) }
