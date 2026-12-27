const cacheName='gravity-sideways-90c5262e4d67404f';
const files=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('gravity-sideways-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const name=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(!files.includes(name))return;
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const response=await fetch(e.request,{cache:'no-cache'});
   if(response.ok&&!response.redirected){await cache.put(name,response.clone()).catch(()=>{});return response;}
   return await cache.match(name)||response;
  }catch{return await cache.match(name)||Response.error();}
 })());
});