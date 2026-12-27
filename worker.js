// Stead: the save service. One small private database per sign-in name.
// Nothing is ever overwritten without a copy being kept first.
import { DurableObject } from 'cloudflare:workers';
const MAX_BODY = 900000, MAX_NAMES = 12, HOUR = 3600e3, DAY = 24*HOUR;
const J = (o, status=200) => new Response(JSON.stringify(o), { status, headers:{ 'content-type':'application/json', 'cache-control':'no-store' } });
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s))), rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const same = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i=0;i<a.length;i++) d |= a.charCodeAt(i)^b.charCodeAt(i); return d === 0 };
export const cleanName = n => String(n||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const good = s => { // only a whole, readable homestead is ever accepted
  if (typeof s !== 'string' || s.length > MAX_BODY) return null; let o; try { o = JSON.parse(s) } catch { return null }
  return o && Array.isArray(o.objs) && o.objs.length > 0 && Array.isArray(o.land) && o.land.length > 0 && Array.isArray(o.an) && Number.isFinite(o.xp) ? o : null };
const about = o => JSON.stringify({ name:String(o.name||'').slice(0,40), lvl:+o.lvl||1, land:o.land.length, an:o.an.length, things:o.objs.length, v:+o.v||1, xp:+o.xp||0, hid:String(o.hid||'') });

export class Homestead extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; ctx.blockConcurrencyWhile(async () => {
    this.sql.exec('CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS devices(token TEXT PRIMARY KEY, at INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS current(id INTEGER PRIMARY KEY CHECK(id=1), rev INTEGER, at INTEGER, info TEXT, body TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, kind TEXT, info TEXT, body TEXT)') }) }
  get(k) { const r = [...this.sql.exec('SELECT v FROM meta WHERE k=?', k)][0]; return r ? r.v : null }
  set(k, v) { this.sql.exec('INSERT OR REPLACE INTO meta VALUES(?,?)', k, String(v)) }
  cur() { return [...this.sql.exec('SELECT * FROM current WHERE id=1')][0] || null }
  keep(row, kind) { if (row) this.sql.exec('INSERT INTO history(at,kind,info,body) VALUES(?,?,?,?)', row.at, kind, row.info, row.body) }
  // hourly for 3 days, daily for 90 days, monthly for ever. Copies marked "kept" (replaced, restored, started over) stay a year.
  tidy(now) { const seen = new Set(), drop = []; for (const r of this.sql.exec('SELECT id,at,kind FROM history ORDER BY at DESC, id DESC')) { const age = now - r.at; if (r.kind === 'kept' && age < 365*DAY) continue; const d = new Date(r.at).toISOString(); const slot = age < 3*DAY ? 'h'+d.slice(0,13) : age < 90*DAY ? 'd'+d.slice(0,10) : 'm'+d.slice(0,7); if (seen.has(slot)) drop.push(r.id); else seen.add(slot) } for (const id of drop) this.sql.exec('DELETE FROM history WHERE id=?', id) }
  write(body, o, kind) { const now = Date.now(), c = this.cur(); return this.ctx.storage.transactionSync(() => { if (c) { const last = [...this.sql.exec("SELECT at FROM history WHERE kind='auto' ORDER BY at DESC LIMIT 1")][0]; if (kind) this.keep(c, 'kept'); else if (!last || c.at - last.at >= HOUR) this.keep(c, 'auto') }
    const rev = (c ? c.rev : 0) + 1; this.sql.exec('INSERT OR REPLACE INTO current VALUES(1,?,?,?,?)', rev, now, about(o), body); this.tidy(now); return { rev, at: now } }) }
  async device() { const t = rand(32); this.sql.exec('INSERT INTO devices VALUES(?,?)', await sha(t), Date.now()); return t }
  // an older copy of the game may not know some of the things in this save, so it is asked to update instead of being allowed to replace it
  old(ver) { const c = this.cur(); return !!c && (JSON.parse(c.info).v || 1) > ver }
  async known(t) { return !!t && [...this.sql.exec('SELECT 1 FROM devices WHERE token=?', await sha(t))].length > 0 }
  paused() { return +(this.get('pause') || 0) > Date.now() }
  missed() { const n = +(this.get('miss') || 0) + 1; this.set('miss', n); if (n >= 10) { this.set('miss', 0); this.set('pause', Date.now() + 10*60e3) } }

  // the front desk (one shared object) only remembers which names exist
  async claim(n) { const L = JSON.parse(this.get('names') || '[]'); if (L.includes(n)) return 'taken'; if (L.length >= MAX_NAMES) return 'full'; L.push(n); this.set('names', JSON.stringify(L)); return 'ok' }

  async join(key, body) { if (this.get('hash')) return { status:409, e:'taken' }; const salt = rand(16); this.set('salt', salt); this.set('hash', await sha(salt + key)); const o = body && good(body); const w = o ? this.write(body, o) : { rev:0 }; return { token: await this.device(), rev: w.rev, at: w.at } }
  async signin(key, ver) { if (!this.get('hash')) return { status:401, e:'nomatch' }; if (this.paused()) return { status:429, e:'pause' }; if (!same(await sha(this.get('salt') + key), this.get('hash'))) { this.missed(); return { status:401, e:'nomatch' } } this.set('miss', 0); if (this.old(ver)) return { status:426, e:'update' }; const c = this.cur(); return { token: await this.device(), rev: c ? c.rev : 0, at: c && c.at, save: c && c.body } }
  async rekey(key) { const salt = rand(16); this.set('salt', salt); this.set('hash', await sha(salt + key)); this.set('miss', 0); this.set('pause', 0); return { ok:1 } }
  async recover(key, ver) { if (!this.get('hash')) return { status:401, e:'nomatch' }; await this.rekey(key); return this.signin(key, ver) }
  async pull(t, since, ver) { if (!await this.known(t)) return { status:401, e:'signin' }; if (this.old(ver)) return { status:426, e:'update' }; const c = this.cur(); if (!c) return { rev:0 }; return c.rev === since ? { rev:c.rev, at:c.at } : { rev:c.rev, at:c.at, save:c.body } }
  async push(t, base, body, kind, ver) { if (!await this.known(t)) return { status:401, e:'signin' }; if (this.old(ver)) return { status:426, e:'update' }; const o = good(body); if (!o) return { status:400, e:'unreadable' }; const c = this.cur(); if (c && base !== c.rev) return { status:409, e:'newer', rev:c.rev, at:c.at, save:c.body }; return this.write(body, o, kind) }
  async shelve(t, body) { if (!await this.known(t)) return { status:401, e:'signin' }; const o = good(body); if (!o) return { status:400, e:'unreadable' }; this.keep({ at:Date.now(), info:about(o), body }, 'kept'); return { ok:1 } }
  async list(t) { if (!await this.known(t)) return { status:401, e:'signin' }; return { days: [...this.sql.exec('SELECT id,at,kind,info FROM history ORDER BY at DESC, id DESC LIMIT 200')].map(r => ({ id:r.id, at:r.at, kind:r.kind, ...JSON.parse(r.info) })) } }
  async day(t, id) { if (!await this.known(t)) return { status:401, e:'signin' }; const r = [...this.sql.exec('SELECT at,body FROM history WHERE id=?', id)][0]; return r ? { at:r.at, save:r.body } : { status:404, e:'gone' } }
  async newkey(t, key) { if (!await this.known(t)) return { status:401, e:'signin' }; return this.rekey(key) }
  async leave(t) { this.sql.exec('DELETE FROM devices WHERE token=?', await sha(t || '')); return { ok:1 } }
}

export default { async fetch(req, env) {
  const u = new URL(req.url); if (!u.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
  const p = u.pathname.slice(5), m = req.method, ver = +(req.headers.get('x-stead') || 1), reply = r => J({ ...r, status:undefined }, r.status || 200);
  try {
    if (p === 'ping') return J({ stead:1 });
    if (+(req.headers.get('content-length') || 0) > MAX_BODY*1.2) return J({ e:'big' }, 413);
    const b = m === 'POST' || m === 'PUT' ? await req.json().catch(() => null) : {}; if (!b) return J({ e:'unreadable' }, 400);
    const [who, tok] = (req.headers.get('authorization') || '').replace(/^Bearer /, '').split('~'); let from = ''; try { from = decodeURIComponent(who || '') } catch {}
    const name = cleanName(p === 'join' || p === 'signin' || p === 'recover' ? b.name : from); if (name.length < 2 || name.length > 40) return J({ e:'name' }, 400);
    const home = env.HOME.get(env.HOME.idFromName('home:' + name)), key = typeof b.key === 'string' && /^[0-9a-f]{64}$/.test(b.key) ? b.key : null;
    if (m === 'POST' && ['join','signin','recover','password'].includes(p) && !key) return J({ e:'key' }, 400);
    if (m === 'POST' && p === 'join') { const c = await env.HOME.get(env.HOME.idFromName('desk')).claim(name); if (c === 'full') return J({ e:c }, 409); return reply(await home.join(key, b.save)) }
    if (m === 'POST' && p === 'signin') return reply(await home.signin(key, ver));
    if (m === 'POST' && p === 'recover') { // for a forgotten password: whoever owns the Cloudflare account sets a secret called RECOVERY_CODE
      if (!env.RECOVERY_CODE || String(env.RECOVERY_CODE).length < 8) return J({ e:'nocode' }, 403); if (!same(await sha(String(b.code || '').trim()), await sha(String(env.RECOVERY_CODE).trim()))) { await new Promise(r => setTimeout(r, 1500)); return J({ e:'code' }, 403) } return reply(await home.recover(key, ver)) }
    if (m === 'GET' && p === 'save') return reply(await home.pull(tok, +(u.searchParams.get('since') || -1), ver));
    if (m === 'PUT' && p === 'save') return reply(await home.push(tok, +b.base || 0, b.save, b.kind === 'kept' ? 'kept' : '', ver));
    if (m === 'POST' && p === 'shelve') return reply(await home.shelve(tok, b.save));
    if (m === 'GET' && p === 'days') return reply(await home.list(tok));
    if (m === 'GET' && p.startsWith('days/')) return reply(await home.day(tok, +p.slice(5) || 0));
    if (m === 'POST' && p === 'password') return reply(await home.newkey(tok, key));
    if (m === 'POST' && p === 'signout') return reply(await home.leave(tok));
    return J({ e:'nothing here' }, 404);
  } catch (e) { console.error(e); return J({ e:'later' }, 500) }
} };
