const CACHE_VERSION="lova-app-v1";
const APP_SHELL=[
  "./","./index.html","./projects.html","./create.html","./workspace.html","./manifest.webmanifest",
  "./storage.js","./local-projects.mjs","./app.js","./create.js","./workspace.js",
  "./catalog-service.mjs","./backup-utils.mjs","./embedded-assistant.mjs","./workspace-assistant.mjs",
  "./workspace-program-loader.mjs","./workspace-layout.mjs","./owner-preview-guard.js","./preferences.js",
  "./workspace.css","./hybrid-professional-v2.css","./workspace-studio.css","./design-system.css",
  "./styles.css","./create.css","./account-create-redesign.css","./lova-interface-system.css",
  "./embedded-assistant.css","./brand-refresh.css","./site-redesign.css"
];
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_VERSION);
    await Promise.allSettled(APP_SHELL.map(async path=>{try{const response=await fetch(path,{cache:"reload"});if(response.ok)await cache.put(path,response)}catch{}}));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith("lova-")&&key!==CACHE_VERSION).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(url.pathname.includes("/api/")||url.pathname.includes("/functions/"))return;
  if(request.mode==="navigate"){
    event.respondWith((async()=>{
      try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE_VERSION);cache.put(request,response.clone())}return response}
      catch{const cache=await caches.open(CACHE_VERSION);return await cache.match(request)||await cache.match("./index.html")||Response.error()}
    })());
    return;
  }
  if(["script","style","image","font","manifest"].includes(request.destination)||/\.(mjs|js|css|svg|webmanifest)$/.test(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_VERSION),cached=await cache.match(request);
      const network=fetch(request).then(response=>{if(response.ok)cache.put(request,response.clone());return response}).catch(()=>null);
      return cached||await network||Response.error();
    })());
  }
});
