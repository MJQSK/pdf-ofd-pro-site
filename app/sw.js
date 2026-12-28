/* PDF-OFD Pro v1.5.3 - 100% Offline Chromebook (ChromeOS) Service Worker */
/* Auto-generated manifest placeholders are filled by pdf_studio/build_chromebook.py */
const CACHE_NAME = 'pdfofd-pro-chromebook-v1.5.3-52e4905fca';
const CORE_PRECACHE = [
  "./index.html",
  "./manifest.webmanifest",
  "./mobile.css",
  "./chromebook.css",
  "./chromebook.js",
  "./mobile.js",
  "./ofd_mobile.js",
  "./i18n/i18n.js",
  "./i18n/i18n_ru.js",
  "./logo-128.png",
  "./vendor/pdf.min.mjs",
  "./vendor/pdf.worker.min.mjs",
  "./vendor/pdf-lib.min.js",
  "./vendor/jszip.min.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/favicon-32.png",
  "./icons/apple-touch-icon.png"
];
const ALL_ASSETS = [
  "./chromebook.css",
  "./chromebook.js",
  "./i18n/i18n.js",
  "./i18n/i18n_ru.js",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./logo-128.png",
  "./manifest.webmanifest",
  "./mobile.css",
  "./mobile.js",
  "./ofd_mobile.js",
  "./vendor/cmaps/78-EUC-H.bcmap",
  "./vendor/cmaps/78-EUC-V.bcmap",
  "./vendor/cmaps/78-H.bcmap",
  "./vendor/cmaps/78-RKSJ-H.bcmap",
  "./vendor/cmaps/78-RKSJ-V.bcmap",
  "./vendor/cmaps/78-V.bcmap",
  "./vendor/cmaps/78ms-RKSJ-H.bcmap",
  "./vendor/cmaps/78ms-RKSJ-V.bcmap",
  "./vendor/cmaps/83pv-RKSJ-H.bcmap",
  "./vendor/cmaps/90ms-RKSJ-H.bcmap",
  "./vendor/cmaps/90ms-RKSJ-V.bcmap",
  "./vendor/cmaps/90msp-RKSJ-H.bcmap",
  "./vendor/cmaps/90msp-RKSJ-V.bcmap",
  "./vendor/cmaps/90pv-RKSJ-H.bcmap",
  "./vendor/cmaps/90pv-RKSJ-V.bcmap",
  "./vendor/cmaps/Add-H.bcmap",
  "./vendor/cmaps/Add-RKSJ-H.bcmap",
  "./vendor/cmaps/Add-RKSJ-V.bcmap",
  "./vendor/cmaps/Add-V.bcmap",
  "./vendor/cmaps/Adobe-CNS1-0.bcmap",
  "./vendor/cmaps/Adobe-CNS1-1.bcmap",
  "./vendor/cmaps/Adobe-CNS1-2.bcmap",
  "./vendor/cmaps/Adobe-CNS1-3.bcmap",
  "./vendor/cmaps/Adobe-CNS1-4.bcmap",
  "./vendor/cmaps/Adobe-CNS1-5.bcmap",
  "./vendor/cmaps/Adobe-CNS1-6.bcmap",
  "./vendor/cmaps/Adobe-CNS1-UCS2.bcmap",
  "./vendor/cmaps/Adobe-GB1-0.bcmap",
  "./vendor/cmaps/Adobe-GB1-1.bcmap",
  "./vendor/cmaps/Adobe-GB1-2.bcmap",
  "./vendor/cmaps/Adobe-GB1-3.bcmap",
  "./vendor/cmaps/Adobe-GB1-4.bcmap",
  "./vendor/cmaps/Adobe-GB1-5.bcmap",
  "./vendor/cmaps/Adobe-GB1-UCS2.bcmap",
  "./vendor/cmaps/Adobe-Japan1-0.bcmap",
  "./vendor/cmaps/Adobe-Japan1-1.bcmap",
  "./vendor/cmaps/Adobe-Japan1-2.bcmap",
  "./vendor/cmaps/Adobe-Japan1-3.bcmap",
  "./vendor/cmaps/Adobe-Japan1-4.bcmap",
  "./vendor/cmaps/Adobe-Japan1-5.bcmap",
  "./vendor/cmaps/Adobe-Japan1-6.bcmap",
  "./vendor/cmaps/Adobe-Japan1-UCS2.bcmap",
  "./vendor/cmaps/Adobe-Korea1-0.bcmap",
  "./vendor/cmaps/Adobe-Korea1-1.bcmap",
  "./vendor/cmaps/Adobe-Korea1-2.bcmap",
  "./vendor/cmaps/Adobe-Korea1-UCS2.bcmap",
  "./vendor/cmaps/B5-H.bcmap",
  "./vendor/cmaps/B5-V.bcmap",
  "./vendor/cmaps/B5pc-H.bcmap",
  "./vendor/cmaps/B5pc-V.bcmap",
  "./vendor/cmaps/CNS-EUC-H.bcmap",
  "./vendor/cmaps/CNS-EUC-V.bcmap",
  "./vendor/cmaps/CNS1-H.bcmap",
  "./vendor/cmaps/CNS1-V.bcmap",
  "./vendor/cmaps/CNS2-H.bcmap",
  "./vendor/cmaps/CNS2-V.bcmap",
  "./vendor/cmaps/ETHK-B5-H.bcmap",
  "./vendor/cmaps/ETHK-B5-V.bcmap",
  "./vendor/cmaps/ETen-B5-H.bcmap",
  "./vendor/cmaps/ETen-B5-V.bcmap",
  "./vendor/cmaps/ETenms-B5-H.bcmap",
  "./vendor/cmaps/ETenms-B5-V.bcmap",
  "./vendor/cmaps/EUC-H.bcmap",
  "./vendor/cmaps/EUC-V.bcmap",
  "./vendor/cmaps/Ext-H.bcmap",
  "./vendor/cmaps/Ext-RKSJ-H.bcmap",
  "./vendor/cmaps/Ext-RKSJ-V.bcmap",
  "./vendor/cmaps/Ext-V.bcmap",
  "./vendor/cmaps/GB-EUC-H.bcmap",
  "./vendor/cmaps/GB-EUC-V.bcmap",
  "./vendor/cmaps/GB-H.bcmap",
  "./vendor/cmaps/GB-V.bcmap",
  "./vendor/cmaps/GBK-EUC-H.bcmap",
  "./vendor/cmaps/GBK-EUC-V.bcmap",
  "./vendor/cmaps/GBK2K-H.bcmap",
  "./vendor/cmaps/GBK2K-V.bcmap",
  "./vendor/cmaps/GBKp-EUC-H.bcmap",
  "./vendor/cmaps/GBKp-EUC-V.bcmap",
  "./vendor/cmaps/GBT-EUC-H.bcmap",
  "./vendor/cmaps/GBT-EUC-V.bcmap",
  "./vendor/cmaps/GBT-H.bcmap",
  "./vendor/cmaps/GBT-V.bcmap",
  "./vendor/cmaps/GBTpc-EUC-H.bcmap",
  "./vendor/cmaps/GBTpc-EUC-V.bcmap",
  "./vendor/cmaps/GBpc-EUC-H.bcmap",
  "./vendor/cmaps/GBpc-EUC-V.bcmap",
  "./vendor/cmaps/H.bcmap",
  "./vendor/cmaps/HKdla-B5-H.bcmap",
  "./vendor/cmaps/HKdla-B5-V.bcmap",
  "./vendor/cmaps/HKdlb-B5-H.bcmap",
  "./vendor/cmaps/HKdlb-B5-V.bcmap",
  "./vendor/cmaps/HKgccs-B5-H.bcmap",
  "./vendor/cmaps/HKgccs-B5-V.bcmap",
  "./vendor/cmaps/HKm314-B5-H.bcmap",
  "./vendor/cmaps/HKm314-B5-V.bcmap",
  "./vendor/cmaps/HKm471-B5-H.bcmap",
  "./vendor/cmaps/HKm471-B5-V.bcmap",
  "./vendor/cmaps/HKscs-B5-H.bcmap",
  "./vendor/cmaps/HKscs-B5-V.bcmap",
  "./vendor/cmaps/Hankaku.bcmap",
  "./vendor/cmaps/Hiragana.bcmap",
  "./vendor/cmaps/KSC-EUC-H.bcmap",
  "./vendor/cmaps/KSC-EUC-V.bcmap",
  "./vendor/cmaps/KSC-H.bcmap",
  "./vendor/cmaps/KSC-Johab-H.bcmap",
  "./vendor/cmaps/KSC-Johab-V.bcmap",
  "./vendor/cmaps/KSC-V.bcmap",
  "./vendor/cmaps/KSCms-UHC-H.bcmap",
  "./vendor/cmaps/KSCms-UHC-HW-H.bcmap",
  "./vendor/cmaps/KSCms-UHC-HW-V.bcmap",
  "./vendor/cmaps/KSCms-UHC-V.bcmap",
  "./vendor/cmaps/KSCpc-EUC-H.bcmap",
  "./vendor/cmaps/KSCpc-EUC-V.bcmap",
  "./vendor/cmaps/Katakana.bcmap",
  "./vendor/cmaps/LICENSE",
  "./vendor/cmaps/NWP-H.bcmap",
  "./vendor/cmaps/NWP-V.bcmap",
  "./vendor/cmaps/RKSJ-H.bcmap",
  "./vendor/cmaps/RKSJ-V.bcmap",
  "./vendor/cmaps/Roman.bcmap",
  "./vendor/cmaps/UniCNS-UCS2-H.bcmap",
  "./vendor/cmaps/UniCNS-UCS2-V.bcmap",
  "./vendor/cmaps/UniCNS-UTF16-H.bcmap",
  "./vendor/cmaps/UniCNS-UTF16-V.bcmap",
  "./vendor/cmaps/UniCNS-UTF32-H.bcmap",
  "./vendor/cmaps/UniCNS-UTF32-V.bcmap",
  "./vendor/cmaps/UniCNS-UTF8-H.bcmap",
  "./vendor/cmaps/UniCNS-UTF8-V.bcmap",
  "./vendor/cmaps/UniGB-UCS2-H.bcmap",
  "./vendor/cmaps/UniGB-UCS2-V.bcmap",
  "./vendor/cmaps/UniGB-UTF16-H.bcmap",
  "./vendor/cmaps/UniGB-UTF16-V.bcmap",
  "./vendor/cmaps/UniGB-UTF32-H.bcmap",
  "./vendor/cmaps/UniGB-UTF32-V.bcmap",
  "./vendor/cmaps/UniGB-UTF8-H.bcmap",
  "./vendor/cmaps/UniGB-UTF8-V.bcmap",
  "./vendor/cmaps/UniJIS-UCS2-H.bcmap",
  "./vendor/cmaps/UniJIS-UCS2-HW-H.bcmap",
  "./vendor/cmaps/UniJIS-UCS2-HW-V.bcmap",
  "./vendor/cmaps/UniJIS-UCS2-V.bcmap",
  "./vendor/cmaps/UniJIS-UTF16-H.bcmap",
  "./vendor/cmaps/UniJIS-UTF16-V.bcmap",
  "./vendor/cmaps/UniJIS-UTF32-H.bcmap",
  "./vendor/cmaps/UniJIS-UTF32-V.bcmap",
  "./vendor/cmaps/UniJIS-UTF8-H.bcmap",
  "./vendor/cmaps/UniJIS-UTF8-V.bcmap",
  "./vendor/cmaps/UniJIS2004-UTF16-H.bcmap",
  "./vendor/cmaps/UniJIS2004-UTF16-V.bcmap",
  "./vendor/cmaps/UniJIS2004-UTF32-H.bcmap",
  "./vendor/cmaps/UniJIS2004-UTF32-V.bcmap",
  "./vendor/cmaps/UniJIS2004-UTF8-H.bcmap",
  "./vendor/cmaps/UniJIS2004-UTF8-V.bcmap",
  "./vendor/cmaps/UniJISPro-UCS2-HW-V.bcmap",
  "./vendor/cmaps/UniJISPro-UCS2-V.bcmap",
  "./vendor/cmaps/UniJISPro-UTF8-V.bcmap",
  "./vendor/cmaps/UniJISX0213-UTF32-H.bcmap",
  "./vendor/cmaps/UniJISX0213-UTF32-V.bcmap",
  "./vendor/cmaps/UniJISX02132004-UTF32-H.bcmap",
  "./vendor/cmaps/UniJISX02132004-UTF32-V.bcmap",
  "./vendor/cmaps/UniKS-UCS2-H.bcmap",
  "./vendor/cmaps/UniKS-UCS2-V.bcmap",
  "./vendor/cmaps/UniKS-UTF16-H.bcmap",
  "./vendor/cmaps/UniKS-UTF16-V.bcmap",
  "./vendor/cmaps/UniKS-UTF32-H.bcmap",
  "./vendor/cmaps/UniKS-UTF32-V.bcmap",
  "./vendor/cmaps/UniKS-UTF8-H.bcmap",
  "./vendor/cmaps/UniKS-UTF8-V.bcmap",
  "./vendor/cmaps/V.bcmap",
  "./vendor/cmaps/WP-Symbol.bcmap",
  "./vendor/jszip.min.js",
  "./vendor/pdf-lib.min.js",
  "./vendor/pdf.min.mjs",
  "./vendor/pdf.worker.min.mjs",
  "./vendor/standard_fonts/FoxitDingbats.pfb",
  "./vendor/standard_fonts/FoxitFixed.pfb",
  "./vendor/standard_fonts/FoxitFixedBold.pfb",
  "./vendor/standard_fonts/FoxitFixedBoldItalic.pfb",
  "./vendor/standard_fonts/FoxitFixedItalic.pfb",
  "./vendor/standard_fonts/FoxitSerif.pfb",
  "./vendor/standard_fonts/FoxitSerifBold.pfb",
  "./vendor/standard_fonts/FoxitSerifBoldItalic.pfb",
  "./vendor/standard_fonts/FoxitSerifItalic.pfb",
  "./vendor/standard_fonts/FoxitSymbol.pfb",
  "./vendor/standard_fonts/LICENSE_FOXIT",
  "./vendor/standard_fonts/LICENSE_LIBERATION",
  "./vendor/standard_fonts/LiberationSans-Bold.ttf",
  "./vendor/standard_fonts/LiberationSans-BoldItalic.ttf",
  "./vendor/standard_fonts/LiberationSans-Italic.ttf",
  "./vendor/standard_fonts/LiberationSans-Regular.ttf"
];

let warmPromise = null;

function cleanResponse(resp) {
  if (!resp || !resp.redirected) return resp;
  return new Response(resp.body, {
    status: resp.status,
    statusText: resp.statusText,
    headers: resp.headers,
  });
}

function deduplicateAssetList(list) {
  const seen = new Set();
  const out = [];
  for (const raw of list || []) {
    const normalized = raw === './' ? './index.html' : raw;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      out.push(normalized);
    }
  }
  return out;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const coreUrls = deduplicateAssetList(CORE_PRECACHE);
      const failed = [];
      await Promise.all(
        coreUrls.map(async (assetUrl) => {
          try {
            const resp = await fetch(assetUrl, { cache: 'reload' });
            if (!resp || !resp.ok) {
              failed.push(assetUrl);
              return;
            }
            await cache.put(assetUrl, cleanResponse(resp));
          } catch (_) {
            failed.push(assetUrl);
          }
        })
      );
      if (failed.length) {
        throw new Error(`Core precache failed for: ${failed.join(', ')}`);
      }
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('pdfofd-pro-chromebook-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

async function broadcastWarmDone(cached, total) {
  try {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      try {
        client.postMessage({ type: 'WARM_CACHE_DONE', cached, total });
      } catch (_) {}
    }
  } catch (_) {}
}

function warmCacheAll() {
  if (self.navigator && self.navigator.onLine === false) {
    return Promise.resolve();
  }
  if (warmPromise) return warmPromise;

  warmPromise = (async () => {
    const cache = await caches.open(CACHE_NAME);
    const uniqueAssets = deduplicateAssetList(ALL_ASSETS);
    const total = uniqueAssets.length;
    let cached = 0;
    const batchSize = 12;

    for (let i = 0; i < uniqueAssets.length; i += batchSize) {
      if (self.navigator && self.navigator.onLine === false) break;
      const slice = uniqueAssets.slice(i, i + batchSize);
      await Promise.all(
        slice.map(async (assetUrl) => {
          try {
            const hit = await cache.match(assetUrl, { ignoreSearch: true });
            if (hit) {
              cached += 1;
              return;
            }
            const resp = await fetch(assetUrl, { cache: 'reload' });
            if (resp && resp.ok) {
              await cache.put(assetUrl, cleanResponse(resp));
              cached += 1;
            }
          } catch (_) {}
        })
      );
    }

    await broadcastWarmDone(cached, total);
  })().finally(() => {
    warmPromise = null;
  });

  return warmPromise;
}

const CORE_LANGS = new Set(['en', 'zh-Hans', 'zh-Hant', 'ru']);
const LANG_CODE_RE = /^[A-Za-z0-9_-]{2,12}$/;

async function cacheLangPack(lang) {
  if (self.navigator && self.navigator.onLine === false) return;
  if (typeof lang !== 'string' || !LANG_CODE_RE.test(lang) || CORE_LANGS.has(lang)) return;
  const assetUrl = `./i18n/i18n_${lang}.js`;
  try {
    const cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(assetUrl, { ignoreSearch: true });
    if (hit) return;
    const resp = await fetch(assetUrl, { cache: 'reload' });
    if (resp && resp.ok) {
      await cache.put(assetUrl, cleanResponse(resp));
    }
  } catch (_) {}
}

function fetchFresh(req) {
  try {
    return fetch(new Request(req, { cache: 'reload' }));
  } catch (_) {
    try {
      return fetch(new Request(req.url, { cache: 'reload', credentials: req.credentials }));
    } catch (__) {
      return fetch(req);
    }
  }
}

self.addEventListener('message', (event) => {
  const data = event && event.data;
  if (!data || typeof data.type !== 'string') return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (data.type === 'WARM_CACHE_ALL') {
    event.waitUntil(warmCacheAll());
  } else if (data.type === 'CACHE_LANG') {
    event.waitUntil(cacheLangPack(data.lang));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req) return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Strict zero-network privacy guard: block any cross-origin outbound fetch (all HTTP methods)
  if (url.origin !== self.location.origin) {
    event.respondWith(
      new Response('Offline Only: external network requests are disabled in PDF-OFD Pro.', {
        status: 403,
        statusText: 'Offline Only',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    );
    return;
  }

  if (req.method !== 'GET') return;

  // Navigation requests -> serve cached index.html offline-first from this cache only
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match('./index.html', { ignoreSearch: true }).then((cached) => {
          if (cached) return cleanResponse(cached);
          return fetch('./index.html', { cache: 'reload', credentials: 'same-origin' })
            .then((resp) => {
              const clean = cleanResponse(resp);
              if (clean && clean.ok) {
                cache.put('./index.html', clean.clone()).catch(() => {});
              }
              return clean;
            })
            .catch(() => new Response('Offline', { status: 503, statusText: 'Offline' }));
        })
      )
    );
    return;
  }

  // Same-origin static assets -> Cache-First scoped to CACHE_NAME with offline fallback
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetchFresh(req)
          .then((resp) => {
            if (resp && resp.ok && resp.type === 'basic') {
              cache.put(req, resp.clone()).catch(() => {});
            }
            return resp;
          })
          .catch(() => new Response('Offline', { status: 503, statusText: 'Offline' }));
      })
    )
  );
});
