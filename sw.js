const V='apex-53';
const CORE=['./','index.html','fb.js','jspdf.umd.min.js','logo.png','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
 ...[400,500,700,800].flatMap(w=>['hebrew','latin'].map(s=>`fonts/heebo-${s}-${w}-normal.woff2`))];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const key=r.mode==='navigate'&&!/conv\.html$/.test(u.pathname)?'index.html':r;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(key,{ignoreSearch:r.mode==='navigate'});
  const net=fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic')c.put(key,res.clone());return res}).catch(()=>hit);
  if(hit){e.waitUntil(net);return hit}return net}))});
