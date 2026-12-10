/* Offline fallback only. Never cache API responses, credentials, admin HTML, or product information. */
const CACHE='andrea-pwa-offline-v4.3.0-samples3';
const OFFLINE='/offline.html';
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll([OFFLINE,'/app-icons/icon-192.png']);})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('andrea-pwa-offline-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('message',event=>{if(event.data?.type==='ANDREA_ACTIVATE_UPDATE')self.skipWaiting();});
const publicRoutes=new Set(['/','/catalogo','/revista','/recuerdos','/reels','/equipo','/regalos','/admin']);
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==self.location.origin)return;
 if(url.pathname==='/app-icons/icon-192.png'){event.respondWith(fetch(req).catch(async()=>await caches.match(req)||Response.error()));return;}
 if(req.mode!=='navigate'||(!publicRoutes.has(url.pathname)&&!/^\/producto\/\d+$/.test(url.pathname)))return;
 event.respondWith((async()=>{try{return await fetch(req,{cache:'no-store'});}catch{const fallback=await caches.match(OFFLINE);return fallback||new Response('Sin conexión. Vuelve a conectarte para abrir Yanbal con Andrea.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}})());
});
