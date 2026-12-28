// Titan · Programme 3 — service worker (coque hors ligne)
// Les onglets en cours terminent leur séance sur la version qui les a ouverts.
const CACHE = 'titan-p3-v4';
const ASSETS = [
  './', './index.html', './app.css', './season.css', './season.js', './storage.js', './app.js', './program.js', './engine.js',
  './skins.js', './coach.js', './progress.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './fonts/anton.ttf', './img/ember.svg', './img/iris.svg',
  './img/demo/demo_cable_external_rotation_start.webp', './img/demo/demo_cable_external_rotation_peak.webp',
  './img/demo/demo_rowing_machine_start.webp', './img/demo/demo_rowing_machine_peak.webp',
  './img/demo/demo_chest_press_machine_start.webp', './img/demo/demo_chest_press_machine_peak.webp',
  './img/demo/demo_dumbbell_shoulder_press_start.webp', './img/demo/demo_dumbbell_shoulder_press_peak.webp',
  './img/demo/demo_jumping_jacks_start.webp', './img/demo/demo_jumping_jacks_peak.webp',
  './img/demo/demo_mountain_climbers_start.webp', './img/demo/demo_mountain_climbers_peak.webp',
  './img/demo/demo_leg_press_start.webp', './img/demo/demo_leg_press_peak.webp',
  './img/demo/demo_seated_cable_row_start.webp', './img/demo/demo_seated_cable_row_peak.webp',
  './licences/anton-LICENSE.txt', './licences/liquiddroid-LICENSE.txt',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('titan-p3-v') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window'});
    const tab=tabs.find(client=>client.url.startsWith(self.registration.scope));
    return tab?tab.focus():self.clients.openWindow(self.registration.scope);
  })());
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const cached=await cache.match(req.mode==='navigate'?'./index.html':req);
    if(cached)return cached;
    return fetch(req);
  }));
});
