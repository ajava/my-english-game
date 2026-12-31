const CACHE='english-v10';
const FILES=['./','index.html','style.css','world.js','people.js','acts.js','app.js','manifest.webmanifest','icon.png',
  ...'can cold coming2 did2 done gave2 happy help hibaby hot more no okay2 sad thanks2 water wow yay yes yummy'.split(' ').map(n=>`girl/${n}.mp3`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x))))));
// network first, so updates arrive; cache when offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))});
