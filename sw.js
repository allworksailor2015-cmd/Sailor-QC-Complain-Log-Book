// Offline: the app opens without internet after the first visit. Change the number after every update.
const CACHE='sailor-complain-book-v1';
const FILES=['./','index.html','store.js','manifest.json','fonts.css','jspdf.umd.min.js','exceljs.min.js','xlsx.full.min.js','icon-180.png','icon-192.png','icon-512.png','bn-400.woff2','bn-600.woff2','bn-700.woff2','en-400.woff2','en-600.woff2','en-700.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sailor-complain-book-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
  if(e.request.mode==='navigate'||/\.(html|js|css)$/.test(u.pathname)&&!/\.min\.js$/.test(u.pathname))try{const r=await fetch(e.request);if(r.ok&&!r.redirected)c.put(e.request,r.clone());return r}catch{return hit||c.match('index.html')}
  return hit||fetch(e.request)}))});
