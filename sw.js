const CACHE='miette-valladolid-v111.0';
const BUILD=CACHE.split('-v').at(-1);
const ASSETS=['./','./index.html','./elan-brume.m4a','./elan-cenote.m4a','./elan-cote.m4a','./elan-jungle.m4a','./elan-lagune.m4a','./elan-rapides.m4a','./elan-retour.m4a','./elan-toits.m4a','./musique-retour.m4a','./musique-brume.m4a','./musique-cenote.m4a','./musique-cote.m4a','./musique-jungle.m4a','./musique-lagune.m4a','./musique-rapides.m4a','./musique-toits.m4a','./arrival.js?v=100','./son-recif.m4a','./son-bacalar.m4a','./son-holbox.m4a','./son-coba.m4a','./style.css?v=100','./soundscape.js?v=100','./son-valladolid.m4a','./son-zaci.m4a','./son-chichen.m4a?v=27','./son-plouf.m4a','./son-galerie.m4a','./game.js?v=100','./ines.js?v=100','./zaci.js?v=100','./chichen.js?v=100','./coba.js?v=100','./descente.html?v=100','./descente.js?v=100','./chapter-finales.js?v=100','./nohoch-mul-vista.webp','./tulum-quai-vista.webp','./parkour.html?v=100','./parkour.js?v=100','./surf.html?v=100','./surf.js?v=100','./tulum.js?v=100','./tulum-vista.webp','./bacalar.js?v=100','./bacalar-vista.webp','./bacalar-fort.webp','./bacalar-trail.js?v=100','./journal.js?v=100','./reef.js?v=100','./puerto-recif.webp','./puerto-finale.js?v=100','./puerto-jetee.webp','./puerto-vente.webp','./holbox.js?v=100','./epilogue.js?v=100','./holbox-brume.webp','./holbox-mangrove.webp','./holbox-phare.webp','./son-tulum.m4a','./prologue.js?v=100','./manifest.webmanifest','./cover.webp','./coba-cover.webp','./tulum-cover.webp','./bacalar-cover.webp','./puerto-cover.webp','./holbox-cover.webp','./retour-cover.webp','./actors.webp','./turnarounds.webp','./course-six-poses.webp','./appuis-terrain.webp','./saut-profil.webp','./saut-face-dos.webp','./course-appuis.webp','./valladolid-vista.webp','./zaci-vista.webp','./nage-zaci.webp','./joie-zaci.webp','./faille-zaci.webp','./toits-zaci-heroes.webp','./chichen-movement.webp','./chichen-flore.webp','./chichen-aube.webp','./chichen-parvis.webp','./chichen-personnages.webp','./camille-visage.webp','./clara-visage.webp','./icon.png',"./classique.html","./renaissance.js?v=111.0","./journey.js?v=111.0","./pose107-0.webp","./pose107-1.webp","./pose107-2.webp","./pose107-3.webp","./pose107-4.webp","./pose107-5.webp","./pose107-6.webp","./pose107-7.webp","./pose107-8.webp","./pose107-9.webp","./pose107-10.webp","./pose107-11.webp","./pose107-12.webp","./pose107-13.webp","./pose107-14.webp","./pose107-15.webp"];
function validAsset(url,response){
 if(response?.status!==200)return false;
 const pathname=new URL(url,self.registration.scope).pathname;
 return !/\.(?:js|css|webp|png|m4a|webmanifest)$/.test(pathname) ||
  !/text\/html/i.test(response.headers.get('Content-Type')||'');
}
async function readAsset(url){
 for(let attempt=0;attempt<3;attempt++){
  try{
   const response=await fetch(url,{cache:'reload'});
   if(!validAsset(url,response))throw Error('HTTP '+response.status);
   if((ASSETS.slice(0,2).includes(url)||url.startsWith('./classique.html')||url.startsWith('./descente.html')||url.startsWith('./surf.html')||url.startsWith('./parkour.html'))&&!(await response.clone().text()).includes('<meta name="miette-build" content="'+BUILD+'">')){
    throw Error('Offline shell has not reached build '+BUILD);
   }
   return response;
  }catch(error){
   if(attempt===2)throw Error(url+' · '+error.message);
   await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)));
  }
 }
}
async function notifyClients(data){
 const pages=await self.clients.matchAll({includeUncontrolled:true,type:'window'});
 for(const page of pages)if(page.url.startsWith(self.registration.scope))page.postMessage({build:BUILD,...data});
}
async function fill(cache,urls){
 for(let i=0;i<urls.length;i+=4){
  // Consume each body immediately. Finish pending writes before discarding a failed build.
  const results=await Promise.allSettled(urls.slice(i,i+4).map(async url=>{
   await cache.put(url,await readAsset(url));
  }));
  const failed=results.find(result=>result.status==='rejected');
  if(failed)throw failed.reason;
  await notifyClients({downloaded:ASSETS.length-urls.length+Math.min(i+4,urls.length),total:ASSETS.length});
 }
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 try{
  // Reject a stale shell before opening the new cache. Never discard the active build on failure.
  const shell=await Promise.all(ASSETS.slice(0,2).map(readAsset));
  const cache=await caches.open(CACHE);
  for(const [i,response] of shell.entries())await cache.put(ASSETS[i],response);
  await fill(cache,ASSETS.slice(2));
 }catch(error){
  await notifyClients({assetError:error.message});
  throw error;
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>/^miette-valladolid-(?:test\d*-|private-)?v\d+(?:\.\d+)?$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)));
})()));
async function missingAssets(cache){
 const urls=new Set((await cache.keys()).map(request=>request.url));
 return ASSETS.filter(path=>!urls.has(new URL(path,self.registration.scope).href));
}
self.addEventListener('message',event=>{
 if(!['offline-status','offline-repair'].includes(event.data)||!event.ports[0])return;
 const port=event.ports[0];
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(CACHE);
   let missing=await missingAssets(cache);
   if(event.data==='offline-repair'&&missing.length){
    await fill(cache,missing);
    missing=await missingAssets(cache);
   }
   port.postMessage({build:BUILD,complete:!missing.length,total:ASSETS.length,missing});
  }catch(error){port.postMessage({build:BUILD,complete:false,assetError:error.message})}
 })());
});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url), root=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const navigation=e.request.mode==='navigate';
 const race=navigation&&['classique.html','descente.html','surf.html','parkour.html'].some(file=>u.pathname===root.pathname+file);
 if(navigation&&!race&&u.pathname!==root.pathname&&u.pathname!==root.pathname+'index.html')return;
 // A cold launch must not wait for a failing connection. Registration still checks for updates.
 const key=navigation&&u.pathname===root.pathname+'classique.html'?'./classique.html':navigation&&!race?'./':e.request;
 e.respondWith((async()=>{
  const hit=await caches.match(key,{cacheName:CACHE}).catch(()=>null);
  if(validAsset(e.request.url,hit))return hit;
  if(navigation&&!race){
   const fallback=await caches.match('./index.html',{cacheName:CACHE}).catch(()=>null);
   if(fallback?.ok)return fallback;
  }
  return fetch(e.request);
 })());
});
