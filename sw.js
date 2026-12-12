const CACHE = 'jinsei-game-v3';
// dao-1.jpg／dao-2.jpg（マネリテDAOの紹介チラシ）は、たこ焼き・おかねクイズ・まとめページの終わりの画面もこのURLを見ている
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png', './favicon-48.png', './apple-touch-icon.png', './dao-1.jpg', './dao-2.jpg'];
// 同じ masatopapa.github.io のほかのゲームと保存場所を共有しているので、消すのは自分の古い版だけ
const PREFIX = 'jinsei-game-';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ネット優先・オフライン時はキャッシュ: 起動のたびに最新版を取りに行くので再インストール不要
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() =>
        caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))
      )
  );
});
