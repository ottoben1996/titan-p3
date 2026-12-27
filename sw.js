// Titan · Programme 3 — service worker (coque hors ligne)
const CACHE = 'titan-p3-v2';
const ASSETS = [
  './', './index.html', './app.css', './app.js', './program.js', './engine.js',
  './skins.js', './coach.js', './progress.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './fonts/anton.ttf', './img/ottman.webp', './img/laura.webp',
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
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
