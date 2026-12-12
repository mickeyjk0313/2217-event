// Network-first: always try fresh version, cache only as offline fallback.
const CACHE='gamja-calendar-v1';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})());});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(e.request);
      if(res.ok){const c=await caches.open(CACHE);c.put(e.request,res.clone());}
      return res;
    }catch(err){
      const cached=await caches.match(e.request,{ignoreSearch:true});
      if(cached)return cached;
      if(e.request.mode==='navigate'){const home=await caches.match('/');if(home)return home;}
      throw err;
    }
  })());
});
