// Retire previously installed LOVA service workers and clear their app-shell caches.
// Intentionally no fetch handler: every page and service request must use the network.
self.addEventListener("install",event=>{
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith("lova-")).map(key=>caches.delete(key)));
    await self.registration.unregister();
  })());
});
