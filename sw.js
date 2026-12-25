const C='anbar-v3', XL='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(async c=>{ try{ await c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png']); }catch(_){} try{ await c.add(new Request(XL,{mode:'cors'})); }catch(_){} })); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const sig=r=>r?(r.headers.get('etag')||r.headers.get('last-modified')||r.headers.get('content-length')||''):'';
self.addEventListener('fetch',e=>{ const q=e.request; if(q.method!=='GET') return; const u=new URL(q.url), same=u.origin===location.origin; if(!same&&u.href!==XL) return;
  e.respondWith(caches.open(C).then(async c=>{ const cached=await c.match(q,{ignoreSearch:true});
    const net=fetch(q).then(async r=>{ if(r&&r.ok){ const old=sig(cached), nw=sig(r); c.put(q,r.clone()); if(cached&&old&&nw&&old!==nw&&(q.mode==='navigate'||/index\.html$/.test(u.pathname))){ const cl=await self.clients.matchAll(); cl.forEach(x=>x.postMessage({type:'updated'})); } } return r; }).catch(()=>null);
    if(cached){ e.waitUntil(net); return cached; }
    const r=await net; return r||(q.mode==='navigate'?c.match('./index.html'):Response.error()); })); });
