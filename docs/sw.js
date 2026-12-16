const prefix='my-shift:'+self.registration.scope+':'
const cache=prefix+'69a5d66b805c'
self.addEventListener('install',event=>event.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./icon.png','./manifest.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cache)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
  event.respondWith(fetch(req).catch(async()=> (await caches.open(cache)).match(req.mode==='navigate'?'./':req)))
})
