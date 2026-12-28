/* PDF-OFD Pro v1.5.3 - Native ChromeOS (Chromebook) PWA Bridge & Desktop Enhancements */
(function initChromebookShell() {
  'use strict';

  const APP_VERSION = '1.5.3';
  let deferredInstallPrompt = null;
  let lastOpenedFileHandle = null;
  let swOfflineReady = false;
  let swAllCached = false;
  let hadInitialController = Boolean('serviceWorker' in navigator && navigator.serviceWorker.controller);
  let updateToastShown = false;

  function applyThemeColorMeta(isLight) {
    const color = isLight ? '#d4d7de' : '#1e1e1e';
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta && document.head) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    if (meta) {
      meta.setAttribute('content', color);
    }
  }

  // Zero-FOUC Light Theme Sync (before mobile.js boots)
  (function syncInitialTheme() {
    let isLight = false;
    try {
      const saved = localStorage.getItem('pdfofd_mobile_theme');
      if (saved === 'light') {
        isLight = true;
      } else if (saved === 'dark') {
        isLight = false;
      } else if (window.matchMedia) {
        isLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      }
    } catch (_) {
      if (window.matchMedia) {
        isLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      }
    }
    if (document.body) {
      document.body.classList.toggle('light', isLight);
    } else {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          if (document.body) document.body.classList.toggle('light', isLight);
        },
        { once: true }
      );
    }
    applyThemeColorMeta(isLight);
  })();

  const isStandalone = () =>
    Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      (window.matchMedia && window.matchMedia('(display-mode: window-controls-overlay)').matches) ||
      window.navigator.standalone === true
    );

  function showShellToast(msg, kind) {
    if (typeof window.__pdfOfdShowToast === 'function') {
      window.__pdfOfdShowToast(msg, kind);
      return;
    }
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = String(msg || '');
    el.classList.remove('toast-error', 'show');
    if (kind === 'error') el.classList.add('toast-error');
    el.classList.add('show');
    clearTimeout(window.__chromeosToastTimer);
    window.__chromeosToastTimer = setTimeout(() => {
      el.classList.remove('show', 'toast-error');
    }, 3200);
  }

  function sanitizeExportFilename(name) {
    const raw = String(name || 'document.pdf').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim();
    return raw || 'document.pdf';
  }

  function buildPickerTypes(filename, mime) {
    const lower = String(filename || '').toLowerCase();
    const m = String(mime || '').toLowerCase();
    if (lower.endsWith('.pdf') || m === 'application/pdf') {
      return [{ description: 'PDF Document', accept: { 'application/pdf': ['.pdf'] } }];
    }
    if (lower.endsWith('.csv') || m === 'text/csv') {
      return [{ description: 'CSV Spreadsheet', accept: { 'text/csv': ['.csv'] } }];
    }
    if (lower.endsWith('.ofd') || m === 'application/ofd') {
      return [{ description: 'OFD Document', accept: { 'application/ofd': ['.ofd'] } }];
    }
    if (lower.endsWith('.png') || m === 'image/png') {
      return [{ description: 'PNG Image', accept: { 'image/png': ['.png'] } }];
    }
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || m === 'image/jpeg') {
      return [{ description: 'JPEG Image', accept: { 'image/jpeg': ['.jpg', '.jpeg'] } }];
    }
    return undefined;
  }

  function downloadFallback(filename, mime, bytes) {
    const blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 5000);
  }

  // Expose ChromeOSBridge before mobile.js boots so NativeBridge detects 'chromeos'
  const chromeOSBridge = Object.freeze({
    getPlatformInfo() {
      return JSON.stringify({
        platform: 'chromeos',
        version: APP_VERSION,
        standalone: isStandalone(),
        offlineReady: swOfflineReady,
        warmCacheComplete: swAllCached,
        fileSystemAccess: typeof window.showSaveFilePicker === 'function',
        launchQueue: 'launchQueue' in window,
      });
    },

    async saveFileBytes(filename, mime, uint8Bytes) {
      const safeName = sanitizeExportFilename(filename);
      const bareMime = String(mime || 'application/octet-stream').split(';')[0].trim();
      const bytes = uint8Bytes instanceof Uint8Array ? uint8Bytes : new Uint8Array(uint8Bytes || 0);
      const isPdf = safeName.toLowerCase().endsWith('.pdf') || bareMime.toLowerCase() === 'application/pdf';

      if (typeof window.showSaveFilePicker === 'function') {
        const baseOpts = { suggestedName: safeName };
        const types = buildPickerTypes(safeName, bareMime);
        if (types) baseOpts.types = types;

        const writeToHandle = async (handle) => {
          const writable = await handle.createWritable();
          try {
            await writable.write(bytes);
            await writable.close();
          } catch (writeErr) {
            try { await writable.abort(); } catch (_) {}
            throw writeErr;
          }
          return { ok: true, name: handle.name || safeName };
        };

        if (isPdf && lastOpenedFileHandle && typeof lastOpenedFileHandle === 'object') {
          try {
            const handle = await window.showSaveFilePicker({ ...baseOpts, startIn: lastOpenedFileHandle });
            return await writeToHandle(handle);
          } catch (err) {
            if (err && (err.name === 'AbortError' || err.code === 20)) {
              return { ok: false, cancelled: true };
            }
            // Clear stale/inaccessible handle and retry picker without startIn
            lastOpenedFileHandle = null;
          }
        }

        try {
          const handle = await window.showSaveFilePicker(baseOpts);
          return await writeToHandle(handle);
        } catch (err) {
          if (err && (err.name === 'AbortError' || err.code === 20)) {
            return { ok: false, cancelled: true };
          }
          // Fall back to standard browser download if File System Access fails (e.g. policy-restricted folder)
          downloadFallback(safeName, bareMime, bytes);
          return { ok: true, name: safeName };
        }
      }

      downloadFallback(safeName, bareMime, bytes);
      return { ok: true, name: safeName };
    },

    async shareFileBytes(filename, mime, uint8Bytes) {
      const safeName = sanitizeExportFilename(filename);
      const bareMime = String(mime || 'application/octet-stream').split(';')[0].trim();
      const bytes = uint8Bytes instanceof Uint8Array ? uint8Bytes : new Uint8Array(uint8Bytes || 0);

      if (navigator.share && typeof File !== 'undefined') {
        try {
          const file = new File([bytes], safeName, { type: bareMime });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({ title: safeName, files: [file] });
            return { ok: true };
          }
        } catch (err) {
          if (err && (err.name === 'AbortError' || err.code === 20)) {
            return { ok: false, cancelled: true };
          }
        }
      }
      const res = await chromeOSBridge.saveFileBytes(safeName, bareMime, bytes);
      return res && res.ok ? { ...res, saved: true } : res;
    },

    setTheme(isLight) {
      applyThemeColorMeta(Boolean(isLight));
      return true;
    },
  });

  Object.defineProperty(window, 'ChromeOSBridge', {
    value: chromeOSBridge,
    writable: false,
    configurable: false,
    enumerable: true,
  });

  // Helper: wait until mobile.js exposes a global hook function
  function waitForGlobalFn(name, timeoutMs) {
    return new Promise((resolve) => {
      const start = Date.now();
      (function poll() {
        if (typeof window[name] === 'function') {
          resolve(window[name]);
          return;
        }
        if (Date.now() - start >= timeoutMs) {
          resolve(null);
          return;
        }
        setTimeout(poll, 40);
      })();
    });
  }

  function waitForMobileApi(timeoutMs) {
    return new Promise((resolve) => {
      const start = Date.now();
      (function poll() {
        if (window.__PDF_OFD_MOBILE__ && typeof window.__PDF_OFD_MOBILE__.switchTab === 'function') {
          resolve(window.__PDF_OFD_MOBILE__);
          return;
        }
        if (Date.now() - start >= timeoutMs) {
          resolve(null);
          return;
        }
        setTimeout(poll, 40);
      })();
    });
  }

  async function openDroppedOrLaunchedFile(file, handle) {
    if (!file) return false;
    const opener = await waitForGlobalFn('__pdfOfdOpenFileBuffer', 6000);
    if (!opener) return false;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      lastOpenedFileHandle = handle || null;
      return await opener(file.name || 'document.pdf', file.type || '', bytes);
    } catch (err) {
      showShellToast(`Could not open ${file.name || 'file'}: ${err && err.message ? err.message : err}`, 'error');
      return false;
    }
  }

  async function openOrCombineFiles(files, handles) {
    const fileList = Array.from(files || []).filter(Boolean);
    if (!fileList.length) return false;
    const combineOpen = Boolean(document.getElementById('combineModal')?.classList.contains('open'));

    if (combineOpen || fileList.length > 1) {
      const addToCombine = await waitForGlobalFn('__pdfOfdAddToCombine', 6000);
      if (addToCombine) {
        try {
          const entries = [];
          for (const file of fileList) {
            const bytes = new Uint8Array(await file.arrayBuffer());
            entries.push({
              name: file.name || 'document.pdf',
              mime: file.type || '',
              bytes,
            });
          }
          lastOpenedFileHandle = null;
          return await addToCombine(entries);
        } catch (err) {
          showShellToast(`Could not queue files to combine: ${err && err.message ? err.message : err}`, 'error');
          return false;
        }
      }
      if (combineOpen) return false;
    }

    const firstHandle = Array.isArray(handles) && handles.length === 1 ? handles[0] : null;
    return await openDroppedOrLaunchedFile(fileList[0], firstHandle);
  }

  // 1. ChromeOS Files App LaunchQueue Integration (double-click .pdf / .ofd / .xml / images in ChromeOS Files)
  if ('launchQueue' in window && window.launchQueue && typeof window.launchQueue.setConsumer === 'function') {
    window.launchQueue.setConsumer(async (launchParams) => {
      if (!launchParams || !Array.isArray(launchParams.files) || !launchParams.files.length) return;
      try {
        const files = [];
        for (const handle of launchParams.files) {
          if (handle && typeof handle.getFile === 'function') {
            files.push(await handle.getFile());
          }
        }
        if (!files.length) return;
        await openOrCombineFiles(files, launchParams.files);
      } catch (err) {
        showShellToast(`Could not open file from ChromeOS Files: ${err && err.message ? err.message : err}`, 'error');
      }
    });
  }

  // 2. Service Worker Registration (Two-Stage Offline Cache + Update Toast)
  function updateOfflineBadge(text) {
    const pill = document.getElementById('chromeosOfflinePill');
    if (pill && text) pill.textContent = text;
  }

  const CORE_CACHED_LANGS = new Set(['en', 'zh-Hans', 'zh-Hant', 'ru']);
  const LANG_CODE_RE = /^[A-Za-z0-9_-]{2,12}$/;
  const SW_RELOADED_KEY = 'pdfofd_sw_reloaded_v';
  let activeSwReg = null;
  let lastWarmedSw = null;
  let warmTimer = null;
  let pendingUpdateWorker = null;
  let reloadingForUpdate = false;
  let controllerReloadDone = false;
  let swUpdateFallbackTimer = null;
  let supportedLangSetCache = null;

  function getSupportedLangSet() {
    if (supportedLangSetCache && supportedLangSetCache.size > 0) {
      return supportedLangSetCache;
    }
    const list = document.getElementById('langList');
    if (!list) return null;
    const nodes = list.querySelectorAll('[data-lang]');
    if (!nodes || !nodes.length) return null;
    const set = new Set();
    for (const el of nodes) {
      const code = (el.getAttribute('data-lang') || '').trim();
      if (code) set.add(code);
    }
    if (set.size > 0) {
      supportedLangSetCache = set;
      return set;
    }
    return null;
  }

  function normalizeLangCode(raw) {
    const c = String(raw || '').trim();
    if (!c) return '';
    const supported = getSupportedLangSet();
    const checkSupported = (code) => {
      if (!code) return '';
      if (!supported) return LANG_CODE_RE.test(code) ? code : '';
      return supported.has(code) ? code : '';
    };
    if (c === 'yue' || /^yue[-_]/i.test(c) || /^zh[-_]yue/i.test(c)) return checkSupported('yue');
    if (/^(zh|cmn)[-_](cn|sg|hans)/i.test(c) || /^zh[-_]cmn[-_](cn|sg|hans)/i.test(c)) return checkSupported('zh-Hans');
    if (/^(zh|cmn)[-_](tw|hk|mo|hant)/i.test(c) || /^zh[-_]cmn[-_](tw|hk|mo|hant)/i.test(c)) return checkSupported('zh-Hant');
    if (c === 'zh' || c === 'cmn') return checkSupported('zh-Hans');
    if (supported && supported.has(c)) return c;
    let base = c.toLowerCase().split(/[-_]/)[0];
    if (base === 'zh' || base === 'cmn') return checkSupported('zh-Hans');
    if (base === 'fil') base = 'tl';
    else if (base === 'in') base = 'id';
    else if (base === 'jw') base = 'jv';
    else if (base === 'mo') base = 'ro';
    else if (base === 'nb' || base === 'nn') base = 'no';
    else if (base === 'iw') base = 'he';
    else if (base === 'sh') base = 'sr';
    else if (base === 'tw') base = 'ak';
    else if (base === 'prs' || base === 'pes') base = 'fa';
    else if (base === 'ckb' || base === 'kmr') base = 'ku';
    return checkSupported(base);
  }

  function getActiveLang() {
    const docLang = (document.documentElement && document.documentElement.lang || '').trim();
    if (docLang && docLang !== 'en') return docLang;
    try {
      const qLang = new URLSearchParams(window.location.search).get('lang');
      const normQ = normalizeLangCode(qLang);
      if (normQ) return normQ;
    } catch (_) {}
    try {
      const saved = localStorage.getItem('pdfstudio_lang');
      const normSaved = normalizeLangCode(saved);
      if (normSaved) return normSaved;
    } catch (_) {}
    try {
      const siteLang = localStorage.getItem('pdf_ofd_site_lang');
      const normSite = normalizeLangCode(siteLang);
      if (normSite) return normSite;
    } catch (_) {}
    try {
      const navList = Array.isArray(navigator.languages) && navigator.languages.length
        ? [...navigator.languages]
        : (navigator.language ? [navigator.language] : []);
      if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
        const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
        if (intlLocale) navList.push(intlLocale);
      }
      for (const tag of navList) {
        const normNav = normalizeLangCode(tag);
        if (normNav) return normNav;
      }
    } catch (_) {}
    return docLang || 'en';
  }

  function postCacheLang(lang, swOverride) {
    const code = String(lang || '').trim();
    if (!code || CORE_CACHED_LANGS.has(code) || !LANG_CODE_RE.test(code)) return;
    const sw = swOverride || (navigator.serviceWorker && (navigator.serviceWorker.controller || (activeSwReg && activeSwReg.active)));
    if (sw && typeof sw.postMessage === 'function') {
      try { sw.postMessage({ type: 'CACHE_LANG', lang: code }); } catch (_) {}
    }
  }

  function warmActiveServiceWorker(sw, delayMs) {
    if (!sw || typeof sw.postMessage !== 'function') return;
    if (lastWarmedSw === sw) return;
    lastWarmedSw = sw;
    swAllCached = false;
    // Immediately prioritize caching the active or detected language pack
    postCacheLang(getActiveLang(), sw);
    if (warmTimer) {
      clearTimeout(warmTimer);
      warmTimer = null;
    }
    const wait = typeof delayMs === 'number' ? delayMs : 400;
    warmTimer = setTimeout(() => {
      warmTimer = null;
      try { sw.postMessage({ type: 'WARM_CACHE_ALL' }); } catch (_) {}
    }, wait);
  }

  function isDocumentOpen() {
    try {
      return Boolean(
        window.__PDF_OFD_MOBILE__ &&
        typeof window.__PDF_OFD_MOBILE__.getState === 'function' &&
        window.__PDF_OFD_MOBILE__.getState().docKind !== 'none'
      );
    } catch (_) {
      return false;
    }
  }

  function setUpdatePillLabel(pill) {
    pill.textContent = '';
    const full = document.createElement('span');
    full.className = 'chromeos-update-label-full';
    full.textContent = 'Update ready - Reload';
    const compact = document.createElement('span');
    compact.className = 'chromeos-update-label-short';
    compact.setAttribute('aria-hidden', 'true');
    compact.textContent = 'Update';
    pill.appendChild(full);
    pill.appendChild(compact);
  }

  function triggerSwUpdateReload(worker, fromUserClick) {
    let target = worker || pendingUpdateWorker || (activeSwReg && activeSwReg.waiting);
    if (target && target.state === 'redundant') {
      target = (activeSwReg && activeSwReg.waiting && activeSwReg.waiting.state !== 'redundant')
        ? activeSwReg.waiting
        : null;
      if (!target) {
        if (!controllerReloadDone) {
          controllerReloadDone = true;
          window.location.reload();
        }
        return;
      }
    }
    if (!target) {
      if (fromUserClick && !controllerReloadDone) {
        controllerReloadDone = true;
        window.location.reload();
      }
      return;
    }
    pendingUpdateWorker = target;
    reloadingForUpdate = true;
    try { sessionStorage.setItem(SW_RELOADED_KEY, String(Date.now())); } catch (_) {}
    if (target.state === 'activated') {
      if (!controllerReloadDone) {
        controllerReloadDone = true;
        window.location.reload();
      }
      return;
    }
    if (fromUserClick) {
      if (swUpdateFallbackTimer) {
        clearTimeout(swUpdateFallbackTimer);
      }
      swUpdateFallbackTimer = setTimeout(() => {
        swUpdateFallbackTimer = null;
        if (!controllerReloadDone) {
          controllerReloadDone = true;
          window.location.reload();
        }
      }, 3000);
    }
    try {
      target.postMessage({ type: 'SKIP_WAITING' });
    } catch (_) {
      if (fromUserClick && !controllerReloadDone) {
        controllerReloadDone = true;
        window.location.reload();
      }
    }
  }

  function showUpdateReadyPill(worker) {
    pendingUpdateWorker = worker;
    let pill = document.getElementById('chromeosUpdatePill');
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'chromeosUpdatePill';
      pill.type = 'button';
      pill.className = 'chromeos-install-btn chromeos-update-btn';
      pill.setAttribute('data-no-i18n', 'true');
      pill.setAttribute('aria-label', 'Update ready - Reload');
      pill.title = 'Apply app update and reload';
      setUpdatePillLabel(pill);
      pill.addEventListener('click', () => {
        pill.disabled = true;
        pill.textContent = 'Updating...';
        triggerSwUpdateReload(pendingUpdateWorker, true);
      });
      const topActions = document.querySelector('.top-actions');
      if (topActions) {
        topActions.insertBefore(pill, topActions.firstChild);
      } else if (document.body) {
        pill.classList.add('chromeos-update-btn--floating');
        document.body.appendChild(pill);
      }
    }
    pill.hidden = false;
    pill.disabled = false;
    setUpdatePillLabel(pill);
  }

  function handleWaitingWorker(worker) {
    if (!worker) return;
    pendingUpdateWorker = worker;
    let alreadyReloaded = false;
    try {
      const raw = sessionStorage.getItem(SW_RELOADED_KEY);
      const ts = Number(raw);
      alreadyReloaded = Boolean(raw && Number.isFinite(ts) && ts > 0 && Date.now() - ts < 60000);
    } catch (_) {}
    if (!isDocumentOpen() && !alreadyReloaded) {
      triggerSwUpdateReload(worker, false);
      return;
    }
    showUpdateReadyPill(worker);
  }

  async function registerOfflineServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }

    window.addEventListener('pdfofd-lang-changed', (e) => {
      const lang = e && e.detail && e.detail.lang;
      if (!lang) return;
      const sw = navigator.serviceWorker && (navigator.serviceWorker.controller || (activeSwReg && activeSwReg.active));
      if (sw) {
        postCacheLang(lang, sw);
      } else if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then((readyReg) => {
          postCacheLang(lang, navigator.serviceWorker.controller || (readyReg && readyReg.active));
        }).catch(() => {});
      }
    });

    navigator.serviceWorker.addEventListener('message', (event) => {
      const data = event && event.data;
      if (!data || data.type !== 'WARM_CACHE_DONE') return;
      const cached = Number(data.cached || 0);
      const total = Number(data.total || 0);
      if (total > 0 && cached >= total) {
        swOfflineReady = true;
        swAllCached = true;
        updateOfflineBadge('100% Offline Ready · Core, Fonts & CJK Cached');
      }
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadingForUpdate) {
        if (swUpdateFallbackTimer) {
          clearTimeout(swUpdateFallbackTimer);
          swUpdateFallbackTimer = null;
        }
        if (!controllerReloadDone) {
          controllerReloadDone = true;
          window.location.reload();
        }
        return;
      }
      const activeSw = navigator.serviceWorker.controller || (activeSwReg && activeSwReg.active);
      if (activeSw) {
        warmActiveServiceWorker(activeSw, 300);
      }
      if (hadInitialController && !updateToastShown) {
        updateToastShown = true;
        showShellToast('App updated - reload when ready');
      }
      hadInitialController = true;
    });

    try {
      const reg = await navigator.serviceWorker.register('./sw.js', {
        scope: './',
        updateViaCache: 'none',
      });
      activeSwReg = reg;
      const markCoreReady = () => {
        swOfflineReady = true;
        if (!swAllCached) {
          updateOfflineBadge('Offline Ready · Core Cached');
        }
      };
      if (reg.active) {
        markCoreReady();
      }
      if (reg.waiting && navigator.serviceWorker.controller) {
        handleWaitingWorker(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            handleWaitingWorker(installing);
          } else if (installing.state === 'activated') {
            markCoreReady();
            warmActiveServiceWorker(installing, 300);
          }
        });
      });
      navigator.serviceWorker.ready.then((readyReg) => {
        if (readyReg) activeSwReg = readyReg;
        markCoreReady();
        const sw = navigator.serviceWorker.controller || (readyReg && readyReg.active) || reg.active;
        // Gently warm-cache core assets, standard fonts & CJK CMaps in idle background (extra language packs cache on demand via CACHE_LANG)
        warmActiveServiceWorker(sw, 2500);
      }).catch(() => {});
    } catch (_) {
      // Non-fatal in private browsing or file:// preview
    }
  }

  // 3. One-Click "Install on Chromebook" PWA Prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('btnChromeosInstall');
    if (btn && !isStandalone()) {
      btn.hidden = false;
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const btn = document.getElementById('btnChromeosInstall');
    if (btn) btn.hidden = true;
    showShellToast('PDF-OFD Pro installed on your Chromebook');
  });

  // 4. DOM-Ready Wiring: Desktop Rail, Drag & Drop, Keyboard Shortcuts, Trackpad Zoom, Shortcuts Query
  function onDomReady() {
    document.body.classList.add('chromeos-desktop');

    // Clear lastOpenedFileHandle whenever user creates a blank PDF or opens a different file
    for (const id of [
      'btnFilesBlank',
      'btnEmptyBlank',
      'btnPagesCreateBlank',
      'btnGradeCreateBlank',
      'btnFilesOpen',
      'btnEmptyOpen',
      'btnOfdOpenFile',
    ]) {
      document.getElementById(id)?.addEventListener('click', () => {
        lastOpenedFileHandle = null;
      });
    }
    document.getElementById('openFileInput')?.addEventListener('change', () => {
      lastOpenedFileHandle = null;
    });

    // Wire Install button (hide after prompt whether accepted or dismissed)
    const installBtn = document.getElementById('btnChromeosInstall');
    if (installBtn) {
      if (isStandalone()) installBtn.hidden = true;
      installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) {
          showShellToast('Use the Install icon in Chrome address bar to pin to your Shelf');
          return;
        }
        try {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
        } catch (_) {}
        deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
    }

    // Handle manifest shortcut query parameters (?action=blank or ?action=ofd) without boot race
    try {
      const params = new URLSearchParams(window.location.search);
      const action = params.get('action');
      if (action === 'blank' || action === 'ofd') {
        waitForMobileApi(6000).then((api) => {
          if (!api) return;
          if (action === 'blank' && typeof api.createBlankPdf === 'function') {
            lastOpenedFileHandle = null;
            api.createBlankPdf(true);
          } else if (action === 'ofd' && typeof api.switchTab === 'function') {
            api.switchTab('ofd');
          }
          try {
            const cleanParams = new URLSearchParams(window.location.search);
            cleanParams.delete('action');
            const qs = cleanParams.toString();
            const cleanUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash || ''}`;
            window.history.replaceState(null, '', cleanUrl);
          } catch (_) {}
        });
      }
    } catch (_) {}

    // Full-window Drag & Drop from ChromeOS Files
    let dragDepth = 0;
    const dropOverlay = document.getElementById('chromeosDropOverlay');
    const hasFiles = (e) => Boolean(e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files'));
    const resetDropOverlay = () => {
      dragDepth = 0;
      if (dropOverlay) dropOverlay.classList.remove('visible');
    };

    window.addEventListener('dragenter', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth += 1;
      if (dropOverlay) dropOverlay.classList.add('visible');
    });

    window.addEventListener('dragover', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    });

    window.addEventListener('dragleave', (e) => {
      if (!hasFiles(e)) return;
      if (!e.relatedTarget) {
        resetDropOverlay();
        return;
      }
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        resetDropOverlay();
      }
    });

    window.addEventListener('dragend', resetDropOverlay);
    window.addEventListener('blur', resetDropOverlay);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) resetDropOverlay();
    });

    window.addEventListener('drop', async (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      resetDropOverlay();
      const files = Array.from(e.dataTransfer.files || []);
      if (!files.length) return;
      await openOrCombineFiles(files, null);
    });

    // Modal, Dropdown, and Document State Guards
    const hasOpenModal = () => Boolean(document.querySelector('.modal-backdrop.open'));
    const hasLangOpen = () => Boolean(document.getElementById('langDropdown')?.classList.contains('open'));
    const hasLoadedDoc = () => Boolean(!document.getElementById('viewerCanvasFrame')?.hidden);

    // Desktop Chromebook Keyboard Shortcuts (Ctrl+O / S / F / Z / +/- / 0 / Arrows / Esc)
    window.addEventListener('keydown', (e) => {
      const ae = document.activeElement;
      const inEditable = Boolean(
        ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)
      );
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'Escape') {
        resetDropOverlay();
        const openModals = document.querySelectorAll('.modal-backdrop.open');
        if (openModals.length) {
          const topModal = openModals[openModals.length - 1];
          const closeBtn = topModal.querySelector('[data-close-modal]');
          if (closeBtn) {
            closeBtn.click();
          } else {
            topModal.classList.remove('open');
          }
          e.preventDefault();
          return;
        }
        const langDropdown = document.getElementById('langDropdown');
        if (langDropdown && langDropdown.classList.contains('open')) {
          langDropdown.classList.remove('open');
          const langToggle = document.getElementById('btnLangToggle');
          if (langToggle) {
            langToggle.setAttribute('aria-expanded', 'false');
            langToggle.focus();
          }
          e.preventDefault();
          return;
        }
        const searchBar = document.getElementById('viewerSearchBar');
        if (searchBar && !searchBar.hidden) {
          const closeSearch = document.getElementById('btnSearchClose');
          if (closeSearch) {
            closeSearch.click();
          } else {
            searchBar.hidden = true;
          }
          e.preventDefault();
          return;
        }
        const readAloudBar = document.getElementById('readAloudBar');
        if (readAloudBar && !readAloudBar.hidden) {
          document.getElementById('btnTtsStop')?.click();
          readAloudBar.hidden = true;
          e.preventDefault();
          return;
        }
        if (inEditable && ae && typeof ae.blur === 'function') {
          e.preventDefault();
          ae.blur();
        }
        return;
      }

      if (mod && !e.altKey) {
        const k = String(e.key || '').toLowerCase();
        if (k === 'o') {
          if (hasOpenModal()) return;
          e.preventDefault();
          lastOpenedFileHandle = null;
          (document.getElementById('btnFilesOpen') || document.getElementById('btnEmptyOpen'))?.click();
          return;
        }
        if (k === 's') {
          if (hasOpenModal()) return;
          e.preventDefault();
          document.getElementById('btnSaveShare')?.click();
          return;
        }
        if (k === 'f') {
          if (hasOpenModal() || !hasLoadedDoc()) return;
          e.preventDefault();
          if (!document.getElementById('view-view')?.classList.contains('active')) {
            document.querySelector('[data-tab="view"]')?.click();
          }
          const bar = document.getElementById('viewerSearchBar');
          if (bar && bar.hidden) {
            document.getElementById('btnToggleSearch')?.click();
          } else {
            document.getElementById('viewerSearchInput')?.focus();
          }
          return;
        }
        if (k === 'z' && !e.shiftKey) {
          const sigModal = document.getElementById('sigModal');
          const sigModeDraw = document.getElementById('sigModeDraw');
          if (sigModal && sigModal.classList.contains('open') && sigModeDraw && !sigModeDraw.hidden) {
            const sigUndo = document.getElementById('btnSigDrawUndo');
            if (sigUndo && !sigUndo.disabled) {
              e.preventDefault();
              sigUndo.click();
            }
            return;
          }
          if (!hasOpenModal() && !inEditable) {
            const activeTab = document.querySelector('.tab-view.active');
            const viewName = activeTab?.dataset?.view || '';
            let undoBtn = null;
            if (viewName === 'grade') {
              undoBtn = document.getElementById('btnGradeUndo');
            } else if (viewName === 'pages' || viewName === 'view' || viewName === 'sign') {
              undoBtn = document.getElementById('btnPagesUndo');
            }
            if (undoBtn && !undoBtn.disabled) {
              e.preventDefault();
              undoBtn.click();
            }
          }
          return;
        }
        if (k === '=' || k === '+') {
          if (
            hasOpenModal() ||
            hasLangOpen() ||
            !document.getElementById('view-view')?.classList.contains('active') ||
            !hasLoadedDoc()
          ) {
            return;
          }
          e.preventDefault();
          document.getElementById('btnZoomIn')?.click();
          return;
        }
        if (k === '-') {
          if (
            hasOpenModal() ||
            hasLangOpen() ||
            !document.getElementById('view-view')?.classList.contains('active') ||
            !hasLoadedDoc()
          ) {
            return;
          }
          e.preventDefault();
          document.getElementById('btnZoomOut')?.click();
          return;
        }
        if (k === '0') {
          if (
            hasOpenModal() ||
            hasLangOpen() ||
            !document.getElementById('view-view')?.classList.contains('active') ||
            !hasLoadedDoc()
          ) {
            return;
          }
          e.preventDefault();
          document.getElementById('btnZoomFit')?.click();
          return;
        }
      }

      if (!mod && !e.altKey && !inEditable && !hasOpenModal() && !hasLangOpen()) {
        const isRtl = document.documentElement.dir === 'rtl';
        let dir = 0; // +1 next page, -1 previous page
        if (e.key === 'PageDown') {
          dir = 1;
        } else if (e.key === 'PageUp') {
          dir = -1;
        } else if (e.key === 'ArrowRight') {
          dir = isRtl ? -1 : 1;
        } else if (e.key === 'ArrowLeft') {
          dir = isRtl ? 1 : -1;
        }
        if (dir !== 0) {
          let prevBtn = null;
          let nextBtn = null;
          if (document.getElementById('view-view')?.classList.contains('active') && hasLoadedDoc()) {
            prevBtn = document.getElementById('btnPrevPage');
            nextBtn = document.getElementById('btnNextPage');
          } else if (document.getElementById('view-sign')?.classList.contains('active')) {
            prevBtn = document.getElementById('btnSigPrevPg');
            nextBtn = document.getElementById('btnSigNextPg');
          } else if (document.getElementById('view-grade')?.classList.contains('active')) {
            prevBtn = document.getElementById('btnGradePrevPg');
            nextBtn = document.getElementById('btnGradeNextPg');
          }
          const targetBtn = dir > 0 ? nextBtn : prevBtn;
          if (targetBtn && !targetBtn.disabled) {
            e.preventDefault();
            targetBtn.click();
          }
        }
      }
    });

    // Smooth Ctrl+Wheel / Trackpad Pinch-to-Zoom on the document canvas
    let lastWheelZoomAt = 0;
    window.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey) return;
        if (hasOpenModal() || !hasLoadedDoc()) return;
        const stage = document.getElementById('viewerStage');
        if (!stage || !stage.contains(e.target)) return;
        e.preventDefault();
        const now = Date.now();
        if (now - lastWheelZoomAt < 110) return;
        lastWheelZoomAt = now;
        if (e.deltaY < 0) {
          document.getElementById('btnZoomIn')?.click();
        } else if (e.deltaY > 0) {
          document.getElementById('btnZoomOut')?.click();
        }
      },
      { passive: false }
    );

    registerOfflineServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
  } else {
    onDomReady();
  }
})();
