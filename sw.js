const CACHE='korni-mobile-5';
const ASSETS=['./','index.html','app.webmanifest','app.js','style.css','grove.svg','icon.svg','apple.png','icon192.png','icon512.png','mask.png','cyrillic.woff2','latin.woff2','archive.bin'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(a=>new Request(a,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith('korni-mobile-')&&id!==CACHE)await caches.delete(id);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const old=await cache.match(e.request,{ignoreSearch:true});
  if(old)return old;
  try{return await fetch(e.request)}catch(err){if(e.request.mode==='navigate')return cache.match('./');throw err}
 })());
});