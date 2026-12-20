const CACHE='miette-valladolid-v97';
const BUILD=CACHE.split('-v').at(-1);
const ASSETS=['./','./index.html','./musique-brume.m4a','./musique-cenote.m4a','./musique-cote.m4a','./musique-jungle.m4a','./musique-lagune.m4a','./musique-rapides.m4a','./musique-toits.m4a','./arrival.js?v=97','./son-recif.m4a','./son-bacalar.m4a','./son-holbox.m4a','./son-coba.m4a','./style.css?v=97','./soundscape.js?v=97','./son-valladolid.m4a','./son-zaci.m4a','./son-chichen.m4a?v=27','./son-plouf.m4a','./son-galerie.m4a','./game.js?v=97','./ines.js?v=97','./zaci.js?v=97','./chichen.js?v=97','./coba.js?v=97','./descente.html?v=97','./descente.js?v=97','./chapter-finales.js?v=97','./nohoch-mul-vista.webp','./tulum-quai-vista.webp','./parkour.html?v=97','./parkour.js?v=97','./surf.html?v=97','./surf.js?v=97','./tulum.js?v=97','./tulum-vista.webp','./bacalar.js?v=97','./bacalar-vista.webp','./bacalar-fort.webp','./bacalar-trail.js?v=97','./journal.js?v=97','./reef.js?v=97','./puerto-recif.webp','./puerto-finale.js?v=97','./puerto-jetee.webp','./puerto-vente.webp','./holbox.js?v=97','./epilogue.js?v=97','./holbox-brume.webp','./holbox-mangrove.webp','./holbox-phare.webp','./son-tulum.m4a','./prologue.js?v=97','./manifest.webmanifest','./cover.webp','./coba-cover.webp','./actors.webp','./turnarounds.webp','./course-six-poses.webp','./appuis-terrain.webp','./saut-profil.webp','./saut-face-dos.webp','./course-appuis.webp','./valladolid-vista.webp','./zaci-vista.webp','./nage-zaci.webp','./joie-zaci.webp','./faille-zaci.webp','./toits-zaci-heroes.webp','./chichen-movement.webp','./chichen-flore.webp','./chichen-aube.webp','./chichen-parvis.webp','./chichen-personnages.webp','./camille-visage.webp','./clara-visage.webp','./icon.png'];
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
   if((ASSETS.slice(0,2).includes(url)||url.startsWith('./descente.html')||url.startsWith('./surf.html')||url.startsWith('./parkour.html'))&&!(await response.clone().text()).includes('<meta name="miette-build" content="'+BUILD+'">')){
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
 await Promise.all(keys.filter(k=>/^miette-valladolid-(?:test\d*-|private-)?v\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)));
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
 const race=navigation&&['descente.html','surf.html','parkour.html'].some(file=>u.pathname===root.pathname+file);
 if(navigation&&!race&&u.pathname!==root.pathname&&u.pathname!==root.pathname+'index.html')return;
 // A cold launch must not wait for a failing connection. Registration still checks for updates.
 const key=navigation&&!race?'./':e.request;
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
