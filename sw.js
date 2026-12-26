// Offline-Betrieb: erst Netz, ohne Netz aus dem Speicher
const PRE='vokabeln-', CACHE=PRE+'v1';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
// Nur eigene alte Speicher löschen, andere Apps auf derselben Adresse bleiben unberührt
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    net.catch(()=>{});
    const hit=async()=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?c.match('./'):undefined);
    try{return await Promise.race([net,new Promise((_,x)=>setTimeout(x,3000))])}
    catch(_){return await hit()||net}
  })());
});
