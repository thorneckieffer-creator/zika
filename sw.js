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
const VERSION = 'zika-v129';
/* FILES:BEGIN — written by tools/stamp.mjs, do not edit by hand */
const DIGEST = '3ccb929ed3cd';
const FILES = [["index.html","d757162634ea"],["manifest.webmanifest","1037668406b7"],["voice.html","88088877971f"],["css/app.css","8eca0a3e6bb8"],["data/course.js","67f533b9c69f"],["data/words.js","96e91c7597f6"],["data/grammar.js","b6ed794b9ef4"],["data/components.js","b4c022fce5da"],["data/readings.js","f6cd21a608c4"],["data/pairs.js","70e4786c2347"],["data/levels.js","b7bcc18d1513"],["data/categories.js","a86330c791b6"],["data/notionlinks.js","a85d1775c88e"],["data/katelines.js","94cd37ed94ad"],["js/core.js","1711f1660eb9"],["js/term.js","467bc990bc8e"],["js/study.js","d08a65ee9ff7"],["js/text.js","cab8069e3905"],["js/know.js","4b5d2bf58690"],["js/shell.js","7078797f834c"],["js/frame.js","cbbcbaf35d50"],["js/audio.js","9b8288ce25af"],["js/say.js","680e3d1bf730"],["js/chars.js","13f227bd6cac"],["js/dict.js","77aad90a6335"],["js/sync.js","cc519dec79f6"],["js/backup.js","c3c0f8c61914"],["js/copies.js","d08c7d1a49eb"],["js/home.js","29d5f80570cf"],["js/review.js","7e35e909fc3e"],["js/marker.js","074cc89d174d"],["js/pad.js","d24ae5deb3af"],["js/sitting.js","52f0599652e1"],["js/again.js","d6d529fd0edf"],["js/ask.js","40e66a6e4798"],["js/refresh.js","8d1b3dbfcb98"],["js/library.js","109b12ff7662"],["js/brain.js","4fde727db902"],["js/grammar.js","8f0b5dbc00d4"],["js/gramquiz.js","d6e46cf9d90e"],["js/gramknow.js","2a83455f1cbd"],["js/mistakes.js","a1229d72b0b1"],["js/own.js","821af8198fee"],["js/drills.js","d0c9fff15c8d"],["js/exam.js","bb5215d7c4c7"],["js/rehearse.js","5b75fe0739c8"],["js/slips.js","f6d715b9adf6"],["js/marks.js","d36f4d3c86b1"],["js/listen.js","afc5ff971442"],["js/mtest.js","0d5e1697088c"],["js/catchup.js","e57cc4c6dfc3"],["js/settings.js","90b4360df142"],["js/tone-analysis.js","a5dc926b78cc"],["js/tone.js","0de140f9ec76"],["js/stories.js","b6d3cb68753e"],["js/my-words.js","eed84c56f343"],["js/usage.js","639422675a71"],["js/levels.js","c51cfb0cf484"],["js/sentences.js","84bd2b0cbc5d"],["js/classwords.js","a0241fc5f897"],["js/merge.js","a388ed2c1868"],["js/devices.js","3e169f1df3f3"],["js/boot.js","05fd94b5900e"],["data/usage.js","86b76497d0a9"],["data/sentences.js","6a44db47cf56"],["data/listening.js","9c9c9eb90fac"],["data/classwords.js","a16ec9e8a1a9"],["data/posguide.js","39a67d36a63f"],["data/gramq.js","69f90a48439e"]];
/* FILES:END */
const SHELL = VERSION.replace('zika-', 'zika-shell-') + '-' + DIGEST;   // one cache per release: zika-shell-v63-<digest>
const ASSETS = 'zika-assets-v1';                        // bump only when a file under assets/ changes
const ASSET_FILES = ['./assets/hanzi-writer.min.js', './assets/qrcode.min.js', './assets/strokes.json?v=5', './assets/radicals.json?v=3', './assets/icon-192.png', './assets/icon-512.png'];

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

/* an earlier edition of a file under assets/ (strokes.json?v=3, dict.txt?v=1) goes once this one is stored */
const lastEdition = async (assets, f) => {
  const now = new URL(f, self.location);
  if (!now.search || !(await assets.match(now.href))) return;
  for (const req of await assets.keys(now.href, { ignoreSearch: true })) if (req.url !== now.href) await assets.delete(req);
};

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
    for (const f of ASSET_FILES) await lastEdition(assets, f);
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
      if (r.status === 200) { const cp = r.clone(); e.waitUntil(caches.open(ASSETS).then(c => c.put(e.request, cp).then(() => lastEdition(c, e.request.url))).catch(() => { /* no room: asked for again next time */ })); }
      return r;
    }))
  );
});
