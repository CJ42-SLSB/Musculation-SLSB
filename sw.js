/* V0.9.1 — cache neuf et navigation sans redirection vers l'ancien accueil. */
const CACHE='musculation-eps-0.9.1';
const ASSETS=['./index.html','./manifest.webmanifest','./icon.png','./icon-192.png','./app.js','./catalogue.js','./media.js','./custom-media.js','./warmup.js','./pro-data.js','./pro-visuels.js','./pro-pdf.js','./pro.js','./libre.js','./renfo-accueil.js','./renfo-s7-s10.html','./renfo-data.js','./renfo-visuels.js','./renfo-pdf.js','./renfo-parcours.js'];
const BASE=new URL(self.registration.scope);
const assetURL=path=>new URL(path,BASE).href;
const ASSET_URLS=new Set(ASSETS.map(assetURL));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(path=>new Request(assetURL(path),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key!==CACHE&&key.startsWith('musculation-eps-'))await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
  if(req.mode==='navigate'){
    const rel=url.pathname.slice(BASE.pathname.length);
    const key=assetURL(rel===''?'index.html':rel);
    if(!['index.html','renfo-s7-s10.html',''].includes(rel))return;
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(req,{cache:'no-cache'});
        if(response.ok){try{await cache.put(key,response.clone());}catch(_){} }
        return response;
      }catch(_){return (await cache.match(key))||new Response('Page indisponible hors connexion. Reconnecte-toi puis actualise.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
    })());return;
  }
  if(!ASSET_URLS.has(url.href))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(req))||fetch(req);})());
});
