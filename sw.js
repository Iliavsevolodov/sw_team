const CACHE='sw-team-shell-v1';
const ROOT=new URL(self.registration.scope);
const HOME=new URL('index.html',ROOT).href;
const ASSETS=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('sw-team-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const u=new URL(req.url);if(u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
if(req.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===new URL(HOME).pathname)){event.respondWith((async()=>{const cache=await caches.open(CACHE);const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),3500);try{const response=await fetch(req,{cache:'no-store',signal:controller.signal});if(response.ok){try{await cache.put(HOME,response.clone())}catch(e){}return response}return await cache.match(HOME)||response}catch(e){return await cache.match(HOME)||new Response('Откройте SW Team с интернетом, чтобы сохранить приложение.',{headers:{'Content-Type':'text/plain; charset=utf-8'},status:503})}finally{clearTimeout(timeout)}})());return}
if(ASSETS.includes(u.href)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||fetch(req)})())}});
