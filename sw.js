// Stead offline copy. Raise the number whenever any file changes.
const V='stead-2', F=['./','index.html','fonts.css','data.js','models.js','world.js','sim.js','audio.js','keep.js','game.js','three.module.min.js','three.core.min.js','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())) });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('stead-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())) });
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin||new URL(e.request.url).pathname.includes('/api/')) return; e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))) });
