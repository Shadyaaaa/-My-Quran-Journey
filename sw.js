// Keeps the whole app on the device after the first visit. Raise VERSION with every release.
const VERSION = 'journey-1';
const FILES = [
  './index.html',
  './manifest.webmanifest',
  './assets/fonts/baloo-bhaijaan-2-arabic-500-normal.woff2',
  './assets/fonts/baloo-bhaijaan-2-arabic-700-normal.woff2',
  './assets/fonts/baloo-bhaijaan-2-latin-700-normal.woff2',
  './assets/icon-180.png',
  './assets/icon-512.png',
  './assets/icon.svg',
  './assets/mushaf/001.webp',
  './assets/mushaf/112.webp',
  './assets/mushaf/113.webp',
  './assets/mushaf/114.webp',
  './assets/pics/artist_palette.svg',
  './assets/pics/balloon.svg',
  './assets/pics/camel.svg',
  './assets/pics/cat_face.svg',
  './assets/pics/crown.svg',
  './assets/pics/duck.svg',
  './assets/pics/fox.svg',
  './assets/pics/lion.svg',
  './assets/pics/rabbit.svg',
  './css/app.css',
  './js/app.js',
  './js/audio.js',
  './js/content.js',
  './js/pictures.js',
  './js/progress.js',
  './js/quran-data.js',
  './js/screens/balloons.js',
  './js/screens/board.js',
  './js/screens/colour.js',
  './js/screens/lesson.js',
  './js/screens/map.js',
  './js/screens/parents.js',
  './js/screens/round.js',
  './js/screens/surah.js',
  './js/screens/tracer.js',
  './js/screens/welcome.js',
  './js/trace.js',
  './js/ui.js',
];
// Not in the repository (see docs), so a missing file must not stop the installation.
const RECITATION = ['001001', '001002', '001003', '001004', '001005', '001006', '001007', '112001', '112002', '112003', '112004', '113001', '113002', '113003', '113004', '113005', '114001', '114002', '114003', '114004', '114005', '114006'].map(n => `./assets/quran/audio/${n}.mp3`);

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION); await c.addAll(['./', ...FILES]);
  await Promise.allSettled(RECITATION.map(f => c.add(f)));
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('journey-') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
