/* 字卡 service worker.

   The app shell (the page, its scripts, styles and course data: FILES below) is stored whole, per release, and
   served from that store. Opening the app never waits for the network and works offline; a release is taken
   all at once or not at all, so a page can never run with scripts from two versions.

   - Install: every file of the release is put in a new cache. A file whose content is unchanged since the release
     this device already holds is copied from it; the others are downloaded and their content is checked against
     the hash written here. If anything is missing or does not match, the install fails and the old release stays.
   - Activate: older shell caches go; audio, stroke data and the dictionary are carried forward (ASSETS). A cache
     that a v62-or-earlier worker puts back during the hand-over goes the next time the app is opened (sweepOld).
   - The page hears about the new release (`controllerchange`, js/shell.js) and reloads itself when that is safe.
   - Assets (audio packs, stroke data, the dictionary, icons, the pinned Firebase SDK): cache-first in a
     long-lived cache that survives releases.

   VERSION is bumped by hand together with APP_VERSION in js/core.js. FILES and DIGEST are written by
   `node tools/stamp.mjs`; `node tools/check.mjs` fails when they are out of date. */
const VERSION = 'zika-v91';
/* FILES:BEGIN — written by tools/stamp.mjs, do not edit by hand */
const DIGEST = '1c3ae864f2d0';
const FILES = [["index.html","09262830f9cf"],["manifest.webmanifest","1037668406b7"],["voice.html","88088877971f"],["css/app.css","cdd57ec5d5f8"],["data/course.js","678bb0e3e22c"],["data/words.js","8fda634f8da0"],["data/grammar.js","a43679b4dc7b"],["data/components.js","e0e632713845"],["data/readings.js","3e72f6f507d7"],["data/usage.js","e04531c2edad"],["data/pairs.js","8fe89851d58b"],["data/levels.js","e09efa5dc0d4"],["data/categories.js","17ee076fc0d8"],["data/notionlinks.js","a85d1775c88e"],["js/core.js","a3b06747b258"],["js/term.js","74030319c926"],["js/text.js","d3834b4dd4cf"],["js/shell.js","9f605be2bf72"],["js/audio.js","308bf592680b"],["js/chars.js","60a6790f493d"],["js/dict.js","031de0f42cc8"],["js/sync.js","c73f8a299e37"],["js/backup.js","72893c7c1c44"],["js/home.js","1d1f83b0b760"],["js/review.js","5114edd26bec"],["js/sitting.js","9bea0eed49bd"],["js/library.js","e2646daf9a34"],["js/brain.js","89e9172716fe"],["js/grammar.js","3071760594c0"],["js/drills.js","6939d7eb064c"],["js/rehearse.js","caecee0b69a8"],["js/listen.js","22034b14cbd5"],["js/mtest.js","65e3456857d5"],["js/catchup.js","2749ef715746"],["js/settings.js","832e07632ffc"],["js/tone-analysis.js","1b358eb62e1a"],["js/tone.js","6ae908661af6"],["js/stories.js","ce25fd8306e1"],["js/my-words.js","a52e1dd17863"],["js/usage.js","8c0c1628596c"],["js/levels.js","4fa8bf61d05c"],["js/sentences.js","1a3d71f0c366"],["js/classwords.js","b173650d03ab"],["js/merge.js","a266087286d9"],["js/devices.js","dc493e2b3d02"],["js/boot.js","0bc8a077df11"],["data/sentences.js","cf3618ff1a91"],["data/listening.js","8228fcd4aef5"],["data/classwords.js","455eafb940ae"],["data/posguide.js","39a67d36a63f"]];
/* FILES:END */
const SHELL = VERSION.replace('zika-', 'zika-shell-') + '-' + DIGEST;   // one cache per release: zika-shell-v63-<digest>
const ASSETS = 'zika-assets-v1';                        // bump only when a file under assets/ changes
const ASSET_FILES = ['./assets/hanzi-writer.min.js', './assets/qrcode.min.js', './assets/strokes.json?v=4', './assets/radicals.json?v=1', './assets/icon-192.png', './assets/icon-512.png'];

const BASE = new URL('./', self.location).pathname;                       // '/zika/' on GitHub Pages
const keyOf = ([path, hash]) => new URL(path + '?h=' + hash, self.location).href;
const KEYS = new Map(FILES.map(f => [BASE + f[0], keyOf(f)]));            // request path → the entry that answers it
KEYS.set(BASE, KEYS.get(BASE + 'index.html'));

const sameOrigin = url => url.origin === location.origin;
const isAsset = url => (sameOrigin(url) && url.pathname.includes('/assets/')) || url.hostname === 'www.gstatic.com';
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    const older = (await caches.keys()).filter(k => k.startsWith('zika-shell-') && k !== SHELL);
    try { await Promise.all(FILES.map(async f => {
      const key = keyOf(f);
      if (await shell.match(key)) return;
      for (const name of older) { const hit = await (await caches.open(name)).match(key); if (hit) { await shell.put(key, hit); return; } }
      const res = await fetch(new URL(f[0], self.location), { cache: 'reload' });
      if (!res.ok) throw new Error(f[0] + ': ' + res.status);
      /* the host may still be handing out the previous release of this file: take it only if it is the one named here */
      const got = hex(await crypto.subtle.digest('SHA-1', await res.clone().arrayBuffer())).slice(0, f[1].length);
      if (got !== f[1]) throw new Error(f[0] + ': not this release yet');
      await shell.put(key, res);
    })); } catch (err) { await caches.delete(SHELL); throw err; }   /* nothing half-stored is left behind */
    /* assets are fetched only if this device does not already hold them */
    const assets = await caches.open(ASSETS);
    await Promise.all(ASSET_FILES.map(async f => {
      if (await caches.match(f)) return;
      try { await assets.add(f); } catch (err) { /* picked up on first use instead */ }
    }));
    /* all but one: the page loads the QR library as a script before it starts, and does not start without it, so a
       release that could not store it is not taken (the install is tried again the next time the app is opened) */
    if (!(await caches.match('./assets/qrcode.min.js'))) throw new Error('assets/qrcode.min.js could not be stored');
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const assets = await caches.open(ASSETS);
    for (const k of await caches.keys()) {
      if (k === SHELL || k === ASSETS) continue;
      /* carry audio and stroke data forward from older caches (the per-version caches up to v62 held some) before
         dropping them, so nothing is downloaded twice */
      try {
        const old = await caches.open(k);
        for (const req of await old.keys()) {
          if (!isAsset(new URL(req.url)) || await assets.match(req)) continue;
          const res = await old.match(req);
          if (res) await assets.put(req, res);
        }
      } catch (err) { /* a cache that cannot be read is simply dropped */ }
      await caches.delete(k);
    }
    /* an earlier edition of a file under assets/ (strokes.json?v=3) goes once this release's is stored */
    for (const f of ASSET_FILES) {
      if (!f.includes('?') || !(await assets.match(f))) continue;
      const now = new URL(f, self.location);
      for (const req of await assets.keys(f, { ignoreSearch: true })) if (req.url !== now.href) await assets.delete(req);
    }
    await self.clients.claim();
  })());
});

/* A worker from v62 or earlier names its cache zika-vNN and stores in it whatever a page asks it for. While this
   worker is taking over, that one may still be answering the reloading page, and its cache comes back after
   activate removed it. Nothing here reads it; it is removed each time the app is opened. Only that old name, and
   only from an earlier release, is swept: a `zika-shell-…` cache other than SHELL may be a newer release that is
   still being stored, and so may a zika-vNN with a higher number (the old single-file app published again as a
   way back). */
const RELEASE = +VERSION.replace(/\D+/g, '');
const sweepOld = async () => { try { for (const k of await caches.keys()) { const m = /^zika-v(\d+)$/.exec(k); if (m && +m[1] < RELEASE) await caches.delete(k); } } catch (err) { /* next time */ } };

self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') e.waitUntil(sweepOld());
  if (e.request.method !== 'GET') return;
  if (e.request.cache === 'no-store') return;   /* the app's own update check must reach the network */
  const url = new URL(e.request.url);

  /* the shell: from this release's cache, whatever the query string says */
  const key = sameOrigin(url) && KEYS.get(url.pathname);
  if (key) {
    e.respondWith(caches.open(SHELL).then(c => c.match(key)).then(hit => hit || fetch(e.request)));
    return;
  }

  if (!isAsset(url)) return;   /* anything else goes straight to the network */

  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.status === 200) { const cp = r.clone(); caches.open(ASSETS).then(c => c.put(e.request, cp)); }
      return r;
    }))
  );
});
