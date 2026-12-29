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
const VERSION = 'zika-v104';
/* FILES:BEGIN — written by tools/stamp.mjs, do not edit by hand */
const DIGEST = '349e047bdec9';
const FILES = [["index.html","cce5284d920e"],["manifest.webmanifest","1037668406b7"],["voice.html","88088877971f"],["css/app.css","807e4cbca0ca"],["data/course.js","678bb0e3e22c"],["data/words.js","8fda634f8da0"],["data/grammar.js","05ecd0817595"],["data/components.js","36dbd86e666e"],["data/readings.js","3e72f6f507d7"],["data/pairs.js","8fe89851d58b"],["data/levels.js","e09efa5dc0d4"],["data/categories.js","17ee076fc0d8"],["data/notionlinks.js","a85d1775c88e"],["data/katelines.js","94cd37ed94ad"],["js/core.js","2f6f65239fdd"],["js/term.js","7cdc84096a7c"],["js/study.js","797c67746bdc"],["js/text.js","d3834b4dd4cf"],["js/know.js","5dd4f0d05199"],["js/shell.js","87b69861797d"],["js/audio.js","9b8288ce25af"],["js/say.js","482064d607a3"],["js/chars.js","1e070e839a5b"],["js/dict.js","d892b5b70627"],["js/sync.js","db202df42f9c"],["js/backup.js","13b5be76d499"],["js/copies.js","e8ed9ae31dbd"],["js/home.js","671e6d803360"],["js/review.js","8782b009b2fe"],["js/marker.js","074cc89d174d"],["js/pad.js","345a6ee6665e"],["js/sitting.js","3b2403251143"],["js/again.js","d6d529fd0edf"],["js/ask.js","88d9271cc0bb"],["js/refresh.js","8d1b3dbfcb98"],["js/library.js","d114e68712af"],["js/brain.js","91cf643487c8"],["js/grammar.js","2ea3888b001a"],["js/drills.js","d0f226d82b54"],["js/rehearse.js","d239b4d74ba1"],["js/slips.js","8ede25a20f29"],["js/marks.js","3753a587def2"],["js/listen.js","dac590084e58"],["js/mtest.js","5afa90d55221"],["js/catchup.js","fa6f192ed38b"],["js/settings.js","edd2ffa2938f"],["js/tone-analysis.js","1b358eb62e1a"],["js/tone.js","fe6305c65d7f"],["js/stories.js","3ee678adb0a6"],["js/my-words.js","eed84c56f343"],["js/usage.js","f337c2fa6f50"],["js/levels.js","998f0aca7169"],["js/sentences.js","52b5740dc6a1"],["js/classwords.js","25ca94e4cd1d"],["js/merge.js","f979784c4cd5"],["js/devices.js","ba1aa1bf9062"],["js/boot.js","69f25efa4398"],["data/usage.js","e04531c2edad"],["data/sentences.js","cf3618ff1a91"],["data/listening.js","8228fcd4aef5"],["data/classwords.js","455eafb940ae"],["data/posguide.js","39a67d36a63f"]];
/* FILES:END */
const SHELL = VERSION.replace('zika-', 'zika-shell-') + '-' + DIGEST;   // one cache per release: zika-shell-v63-<digest>
const ASSETS = 'zika-assets-v1';                        // bump only when a file under assets/ changes
const ASSET_FILES = ['./assets/hanzi-writer.min.js', './assets/qrcode.min.js', './assets/strokes.json?v=4', './assets/radicals.json?v=2', './assets/icon-192.png', './assets/icon-512.png'];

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
