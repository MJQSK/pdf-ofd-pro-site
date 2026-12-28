/* PDF-OFD Pro Mobile - 100% Offline Touch-First PDF & OFD Engine
 * Standard Shareable build: zero external CDNs, zero eval, zero cloud uploads.
 */

import { initI18n, getLang, translateString } from './i18n/i18n.js';
import * as pdfjsLib from './vendor/pdf.min.mjs';
import {
  esc,
  safeImgSrc,
  clampCanvasScale,
  parseOfdArchive,
  renderOfdPageToCanvas,
  exportOfdToPdfBytes,
  loadFapiaoLedger,
  addFapiaoToLedger,
  deleteFapiaoFromLedger,
  clearFapiaoLedger,
  getFapiaoLedgerTotals,
  exportLedgerToCsv,
  exportLedgerSummaryPdfBytes,
} from './ofd_mobile.js';

if (typeof Object.hasOwn !== 'function') {
  Object.hasOwn = function hasOwn(obj, prop) {
    return Object.prototype.hasOwnProperty.call(Object(obj), prop);
  };
}

if (typeof Array.prototype.at !== 'function') {
  Object.defineProperty(Array.prototype, 'at', {
    value: function at(n) {
      let idx = Math.trunc(n) || 0;
      if (idx < 0) idx += this.length;
      if (idx < 0 || idx >= this.length) return undefined;
      return this[idx];
    },
    writable: true,
    enumerable: false,
    configurable: true,
  });
}

if (typeof Promise.withResolvers !== 'function') {
  Promise.withResolvers = function withResolvers() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}

if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any !== 'function') {
  AbortSignal.any = function any(signals) {
    const controller = new AbortController();
    const list = Array.from(signals || []);
    for (const sig of list) {
      if (sig && sig.aborted) {
        controller.abort(sig.reason);
        return controller.signal;
      }
    }
    const cleanups = [];
    const cleanup = () => {
      for (const fn of cleanups) fn();
      cleanups.length = 0;
    };
    for (const sig of list) {
      if (!sig || typeof sig.addEventListener !== 'function') continue;
      const onAbort = () => {
        cleanup();
        controller.abort(sig.reason);
      };
      sig.addEventListener('abort', onAbort, { once: true });
      cleanups.push(() => sig.removeEventListener('abort', onAbort));
    }
    return controller.signal;
  };
}

const WORKER_URL = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;
const CMAP_URL = new URL('./vendor/cmaps/', import.meta.url).href;
const STANDARD_FONT_URL = new URL('./vendor/standard_fonts/', import.meta.url).href;
pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_URL;

let pdfJsWorkerInitPromise = null;

function ensurePdfJsWorker() {
  if (pdfJsWorkerInitPromise) return pdfJsWorkerInitPromise;
  pdfJsWorkerInitPromise = (async () => {
    let blobUrl = '';
    try {
      if (pdfjsLib.GlobalWorkerOptions.workerPort) return;
      if (new URL(window.location.href).origin !== 'null') return;
      if (typeof Worker !== 'function' || typeof Blob !== 'function' || typeof URL.createObjectURL !== 'function') {
        return;
      }
      const resp = await fetch(WORKER_URL);
      if (!resp.ok) return;
      const src = await resp.text();
      const polyfill = [
        "if (typeof Object.hasOwn !== 'function') { Object.hasOwn = function(o, p) { return Object.prototype.hasOwnProperty.call(Object(o), p); }; }",
        "if (typeof Array.prototype.at !== 'function') { Object.defineProperty(Array.prototype, 'at', { value: function(n) { var i = Math.trunc(n) || 0; if (i < 0) i += this.length; if (i < 0 || i >= this.length) return undefined; return this[i]; }, writable: true, enumerable: false, configurable: true }); }",
        "if (typeof Promise.withResolvers !== 'function') { Promise.withResolvers = function() { var res, rej; var p = new Promise(function(a, b) { res = a; rej = b; }); return { promise: p, resolve: res, reject: rej }; }; }",
        "if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any !== 'function') { AbortSignal.any = function(signals) { var c = new AbortController(); var list = Array.from(signals || []); for (var i = 0; i < list.length; i++) { if (list[i] && list[i].aborted) { c.abort(list[i].reason); return c.signal; } } var clean = []; var done = function() { for (var j = 0; j < clean.length; j++) clean[j](); clean.length = 0; }; list.forEach(function(s) { if (!s || typeof s.addEventListener !== 'function') return; var fn = function() { done(); c.abort(s.reason); }; s.addEventListener('abort', fn, { once: true }); clean.push(function() { s.removeEventListener('abort', fn); }); }); return c.signal; }; }",
      ].join('\n');
      const readySignal = '\n;try { self.postMessage({ __pdfOfdWorkerReady: true }); } catch (_) {}\n';
      const blob = new Blob([polyfill + '\n' + src + readySignal], { type: 'text/javascript' });
      blobUrl = URL.createObjectURL(blob);

      await new Promise((resolve) => {
        let settled = false;
        let worker = null;
        let timer = null;

        const revokeUrl = () => {
          if (blobUrl) {
            try { URL.revokeObjectURL(blobUrl); } catch (_) {}
            blobUrl = '';
          }
        };

        const failStartup = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (worker) {
            try { worker.terminate(); } catch (_) {}
            if (pdfjsLib.GlobalWorkerOptions.workerPort === worker) {
              pdfjsLib.GlobalWorkerOptions.workerPort = null;
            }
            worker = null;
          }
          revokeUrl();
          resolve();
        };

        try {
          worker = new Worker(blobUrl, { type: 'module' });
        } catch (_) {
          failStartup();
          return;
        }

        const onRuntimeError = () => {
          if (!settled) {
            failStartup();
            return;
          }
          if (worker) {
            try { worker.terminate(); } catch (_) {}
            if (pdfjsLib.GlobalWorkerOptions.workerPort === worker) {
              pdfjsLib.GlobalWorkerOptions.workerPort = null;
            }
          }
        };

        const onReadyMsg = (ev) => {
          if (ev && ev.data && ev.data.__pdfOfdWorkerReady === true) {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            worker.removeEventListener('message', onReadyMsg);
            pdfjsLib.GlobalWorkerOptions.workerPort = worker;
            setTimeout(revokeUrl, 150);
            resolve();
          }
        };

        worker.addEventListener('error', onRuntimeError);
        worker.addEventListener('messageerror', onRuntimeError);
        worker.addEventListener('message', onReadyMsg);
        timer = setTimeout(failStartup, 2000);
      });
    } catch (_) {
      if (blobUrl) {
        try { URL.revokeObjectURL(blobUrl); } catch (__) {}
      }
      pdfjsLib.GlobalWorkerOptions.workerPort = null;
    }
  })();
  return pdfJsWorkerInitPromise;
}
const THEME_KEY = 'pdfofd_mobile_theme';
const RECENT_KEY = 'pdfofd_mobile_recent_files';
const SIG_VAULT_KEY = 'pdfofd_mobile_sig_vault';
const MAX_UNDO = 12;
const MAX_UNDO_BYTES = 40 * 1024 * 1024;
const NATIVE_CHUNK_BYTES = 384 * 1024; // 384 KB (divisible by 3 for clean Base64 chunking)

/* ---------- Native Bridge Adapter (Android / HarmonyOS / iOS / Browser Fallback) ---------- */

function getRawBridge() {
  if (window.AndroidBridge) return { kind: 'android', api: window.AndroidBridge };
  if (window.HarmonyBridge) return { kind: 'harmony', api: window.HarmonyBridge };
  if (window.iOSBridge) return { kind: 'ios', api: window.iOSBridge };
  if (window.ChromeOSBridge) return { kind: 'chromeos', api: window.ChromeOSBridge };
  return null;
}

function formatPlatformInfo(raw, kind) {
  let parsed = null;
  if (raw && typeof raw === 'object') {
    parsed = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try { parsed = JSON.parse(trimmed); } catch (_) {}
    } else if (trimmed) {
      return trimmed;
    }
  }
  if (parsed && typeof parsed === 'object') {
    const plat = String(parsed.platform || kind || '').toLowerCase();
    const ver = parsed.version ? ` v${parsed.version}` : '';
    if (plat === 'ios' || plat === 'ipados') {
      return `iOS / iPadOS${ver} · Apple Vision Offline OCR`;
    }
    if (plat === 'android') {
      return `Android${ver} · ML Kit Offline OCR`;
    }
    if (plat === 'harmonyos' || plat === 'harmony') {
      return `HarmonyOS NEXT${ver} · Core Vision Offline OCR`;
    }
    if (plat === 'chromeos' || plat === 'chromebook') {
      return `Chromebook (ChromeOS)${ver} · 100% Offline Web App`;
    }
    return typeof raw === 'string' ? raw : JSON.stringify(parsed);
  }
  if (kind === 'ios') return 'iOS / iPadOS · Apple Vision Offline OCR';
  if (kind === 'android') return 'Android · ML Kit Offline OCR';
  if (kind === 'harmony') return 'HarmonyOS NEXT · Core Vision Offline OCR';
  if (kind === 'chromeos') return 'Chromebook (ChromeOS) · 100% Offline Web App';
  return '';
}

function stripMimeParams(mime) {
  return String(mime || 'application/octet-stream').split(';')[0].trim() || 'application/octet-stream';
}

function uint8ToBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < arr.length; i += chunk) {
    bin += String.fromCharCode.apply(null, arr.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToUint8(b64) {
  const clean = String(b64 || '').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function triggerBrowserDownload(filename, mime, bytesOrStr) {
  const blob = bytesOrStr instanceof Blob
    ? bytesOrStr
    : new Blob([bytesOrStr], { type: mime || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'document.pdf';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 5000);
}

let pendingFilePickerCallback = null;
let nextPickReqId = 1;
let activePickReqId = null;
let pendingSaveFilename = '';
let pendingSaveClearsDirty = false;
let saveInProgress = false;
let saveInProgressTimer = null;
let saveOpSeq = 0;
let lastCompletedSaveSeq = 0;
let transferSeq = 0;
let ocrReqSeq = 0;
let ocrBusy = false;
let pdfMutationBusy = false;
const pendingOcrMap = new Map(); // reqId -> { resolve, timer }

async function withPdfMutationLock(fn) {
  if (pdfMutationBusy) {
    showToast('Please wait for the current operation to finish');
    return false;
  }
  pdfMutationBusy = true;
  try {
    return await fn();
  } finally {
    pdfMutationBusy = false;
  }
}

function setSaveButtonsDisabled(disabled) {
  const ids = ['btnDoSaveLocal', 'btnDoShareNative', 'btnDoExportOfdPdf'];
  for (const id of ids) {
    const el = $(id);
    if (el) el.disabled = Boolean(disabled);
  }
}

function clearSaveInProgress() {
  if (saveInProgressTimer) {
    clearTimeout(saveInProgressTimer);
    saveInProgressTimer = null;
  }
  saveInProgress = false;
  setSaveButtonsDisabled(false);
}

function armSaveInProgressFallback(timeoutMs = 45000) {
  if (saveInProgressTimer) {
    clearTimeout(saveInProgressTimer);
  }
  saveInProgressTimer = setTimeout(() => {
    saveInProgressTimer = null;
    saveInProgress = false;
    setSaveButtonsDisabled(false);
  }, timeoutMs);
}

function hasUnsavedGradeMarks() {
  return Object.values(state.gradeMarks || {}).some((a) => a && a.length > 0);
}

async function resolveNativeItemBytes(item) {
  if (item.url) {
    const resp = await fetch(item.url);
    if (!resp.ok) throw new Error(`Failed to fetch file (${resp.status})`);
    return new Uint8Array(await resp.arrayBuffer());
  }
  if (item.b64 != null) {
    return base64ToUint8(item.b64);
  }
  return new Uint8Array(0);
}

// 1. Native -> JS: Files picked via native document/photo picker
window.__pdfOfdOnFilesPicked = async function __pdfOfdOnFilesPicked(itemsArray, reqId) {
  const incomingReqId = reqId != null ? String(reqId).trim() : '';
  if (incomingReqId) {
    if (!activePickReqId || incomingReqId !== activePickReqId) {
      return [];
    }
  }
  const cb = pendingFilePickerCallback;
  if (!incomingReqId || incomingReqId === activePickReqId) {
    activePickReqId = null;
    pendingFilePickerCallback = null;
  }

  let list = itemsArray;
  if (typeof list === 'string') {
    try { list = JSON.parse(list); } catch (_) { list = []; }
  }
  if (!Array.isArray(list)) list = list ? [list] : [];
  if (!list.length) return [];

  const resolved = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    if (item.error) {
      showToast(String(item.error), 'error');
      continue;
    }
    try {
      const bytes = await resolveNativeItemBytes(item);
      resolved.push({
        name: String(item.name || 'document'),
        mime: String(item.mime || ''),
        size: Number(item.size || bytes.byteLength || 0),
        bytes,
      });
    } catch (err) {
      showToast(`Failed to read ${item.name || 'file'}: ${err && err.message ? err.message : err}`, 'error');
    }
  }

  if (!resolved.length) return [];

  if (typeof cb === 'function') {
    await cb(resolved);
  } else if (!incomingReqId) {
    await openFileBuffer(resolved[0].name, resolved[0].mime, resolved[0].bytes);
  }
  return resolved;
};

// 1b. Native -> JS: Native Open-In / Share / Bridge error notification (never touches picker state)
window.__pdfOfdOnNativeError = function __pdfOfdOnNativeError(msg) {
  showToast(String(msg || 'Operation failed'), 'error');
};

// 2. Native -> JS: Incoming file intent (URL or Base64)
window.__pdfOfdOpenFromNative = async function __pdfOfdOpenFromNative(name, mime, payload, isUrl) {
  try {
    let bytes;
    const payloadStr = String(payload || '');
    const useUrl = isUrl === true || /^(?:https:\/\/appassets\.|pdfofd:\/\/app\/)/i.test(payloadStr);
    if (useUrl) {
      const resp = await fetch(payloadStr);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      bytes = new Uint8Array(await resp.arrayBuffer());
    } else {
      bytes = base64ToUint8(payloadStr);
    }
    return await openFileBuffer(name || 'document.pdf', mime || '', bytes);
  } catch (err) {
    showToast(`Failed to open native file: ${err && err.message ? err.message : err}`, 'error');
    return false;
  }
};

// 2b. ChromeOS / Zero-copy direct Uint8Array opener (Drag & Drop, Files LaunchQueue, File Picker)
window.__pdfOfdOpenFileBuffer = async function __pdfOfdOpenFileBuffer(name, mime, bytes) {
  try {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
    return await openFileBuffer(name || 'document.pdf', mime || '', arr);
  } catch (err) {
    showToast(`Failed to open file: ${err && err.message ? err.message : err}`, 'error');
    return false;
  }
};

// 2c. ChromeOS / Multi-file Combine queue helper (Drag & Drop, LaunchQueue)
window.__pdfOfdAddToCombine = async function __pdfOfdAddToCombine(items) {
  const list = Array.isArray(items) ? items : (items ? [items] : []);
  let added = 0;
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const name = String(item.name || '');
    const rawMime = String(item.mime || item.type || '');
    const isPdf = /\.pdf$/i.test(name) || /pdf/i.test(rawMime);
    const isImg = /\.(png|jpe?g|webp|heic|heif|gif|bmp)$/i.test(name) || /^image\//i.test(rawMime);
    if (!isPdf && !isImg) continue;
    let bytes = null;
    if (item.bytes != null) {
      bytes = item.bytes instanceof Uint8Array ? item.bytes : new Uint8Array(item.bytes);
    } else if (typeof item.arrayBuffer === 'function') {
      bytes = new Uint8Array(await item.arrayBuffer());
    }
    if (!bytes || !bytes.byteLength) continue;
    state.combineQueue.push({
      name: name || (isPdf ? 'document.pdf' : 'image.png'),
      kind: isPdf ? 'pdf' : 'img',
      mime: stripMimeParams(rawMime || (isPdf ? 'application/pdf' : 'image/png')),
      bytes,
    });
    added++;
  }
  if (added > 0) {
    renderCombineQueue();
    const modal = $('combineModal');
    if (modal && !modal.classList.contains('open')) {
      openModal('combineModal');
    }
  }
  return added;
};

// 3. Native -> JS: On-device OCR completion callback (object { reqId, ok, text, blocks, error } or plain string)
window.__pdfOfdOnOcrResult = function __pdfOfdOnOcrResult(payload) {
  let reqId = '';
  let result;
  if (payload && typeof payload === 'object') {
    reqId = String(payload.reqId || '').trim();
    result = {
      ok: payload.ok !== false,
      text: String(payload.text || ''),
      blocks: Array.isArray(payload.blocks) ? payload.blocks : null,
      error: payload.error ? String(payload.error) : '',
    };
  } else {
    result = {
      ok: true,
      text: String(payload == null ? '' : payload),
      blocks: null,
      error: '',
    };
  }

  let entry = null;
  let matchedKey = '';
  if (reqId) {
    entry = pendingOcrMap.get(reqId) || null;
    matchedKey = reqId;
  } else if (pendingOcrMap.size > 0) {
    matchedKey = pendingOcrMap.keys().next().value;
    entry = pendingOcrMap.get(matchedKey);
  }
  if (entry) {
    pendingOcrMap.delete(matchedKey);
    clearTimeout(entry.timer);
    entry.resolve(result);
  }
};
// Backwards-compatible alias
window.__pdfOfdOcrResult = window.__pdfOfdOnOcrResult;

// 4. Native -> JS: Save / Share completion callback
window.__pdfOfdOnSaveResult = function __pdfOfdOnSaveResult(ok, msg, mode) {
  if (!saveInProgress && !pendingSaveFilename) {
    return;
  }
  lastCompletedSaveSeq = saveOpSeq;
  clearSaveInProgress();
  const detail = msg != null ? String(msg).trim() : '';
  const opMode = String(mode || '').trim().toLowerCase();
  const fallbackName = pendingSaveFilename;
  const shouldClearDirty = pendingSaveClearsDirty;
  pendingSaveFilename = '';
  pendingSaveClearsDirty = false;

  if (ok === true) {
    if (shouldClearDirty && opMode !== 'share') {
      state.dirty = false;
      state.nonGradeDirty = false;
      updateTopBar();
    }
    const label = detail || fallbackName;
    if (opMode === 'share') {
      showToast(label ? (/^shared\b/i.test(label) ? label : `Shared ${label}`) : 'Shared');
    } else {
      showToast(label ? (/^saved\b/i.test(label) ? label : `Saved ${label}`) : 'Saved');
    }
  } else if (detail.toLowerCase() !== 'cancelled' && detail.toLowerCase() !== 'canceled') {
    const verb = opMode === 'share' ? 'Share' : 'Save';
    showToast(detail ? `${verb} failed: ${detail}` : `${verb} failed`, 'error');
  }
};

// 5. Native -> JS: Native TTS lifecycle sync
window.__pdfOfdOnTtsEvent = function __pdfOfdOnTtsEvent(event, detail) {
  const ev = String(event || '').trim().toLowerCase();
  const rateSuffix = state.ttsRate ? ` (${state.ttsRate}x)` : '';
  if (ev === 'start' || ev === 'started' || ev === 'playing' || ev === 'resume' || ev === 'resumed') {
    state.ttsPlaying = true;
    state.ttsPaused = false;
    state.ttsMode = 'native';
    updateTtsUi(detail ? String(detail) : `Reading page ${state.currentPage}${rateSuffix}`);
  } else if (ev === 'pause' || ev === 'paused') {
    state.ttsPlaying = true;
    state.ttsPaused = true;
    updateTtsUi('Paused');
  } else if (ev === 'done' || ev === 'finish' || ev === 'finished' || ev === 'complete' || ev === 'completed') {
    state.ttsPlaying = false;
    state.ttsPaused = false;
    state.ttsMode = 'none';
    updateTtsUi('Finished');
  } else if (ev === 'stop' || ev === 'stopped' || ev === 'cancel' || ev === 'cancelled') {
    state.ttsPlaying = false;
    state.ttsPaused = false;
    state.ttsMode = 'none';
    updateTtsUi('Stopped');
  } else if (ev === 'error' || ev === 'failed') {
    state.ttsPlaying = false;
    state.ttsPaused = false;
    state.ttsMode = 'none';
    updateTtsUi(detail ? `Error: ${detail}` : 'Stopped');
    if (detail) showToast(`Read Aloud error: ${detail}`, 'error');
  }
};

// 6. Native -> JS: Hardware/gesture Back button handler
window.__pdfOfdHandleBack = function __pdfOfdHandleBack() {
  const openModals = Array.from(document.querySelectorAll('.modal-backdrop.open'));
  if (openModals.length) {
    const topModal = openModals[openModals.length - 1];
    closeModal(topModal.id);
    return true;
  }
  const langMenu = $('langDropdown');
  if (langMenu && langMenu.classList.contains('open')) {
    langMenu.classList.remove('open');
    const langBtn = $('btnLangToggle');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
    return true;
  }
  const searchBar = $('viewerSearchBar');
  if (searchBar && !searchBar.hidden) {
    searchBar.hidden = true;
    clearViewerSearchHighlights();
    return true;
  }
  if (state.activeTab !== 'files') {
    switchTab('files');
    return true;
  }
  return false;
};

async function sendNativeChunkedOrBase64(b, mode, filename, mime, bytes) {
  const bareMime = stripMimeParams(mime);
  const safeFilename = String(filename || 'document.pdf');
  const asyncHandler = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.iosBridgeAsync;

  if (b.kind === 'ios' && asyncHandler && typeof asyncHandler.postMessage === 'function') {
    const tid = `tx_${Date.now()}_${++transferSeq}`;
    try {
      const beginRes = await asyncHandler.postMessage({
        action: 'beginFileTransfer',
        transferId: tid,
        filename: safeFilename,
        mime: bareMime,
        mode: String(mode || 'save'),
      });
      if (beginRes && beginRes.ok === false) {
        throw new Error(beginRes.error || 'Failed to begin transfer');
      }
      for (let off = 0; off < bytes.length; off += NATIVE_CHUNK_BYTES) {
        const slice = bytes.subarray(off, Math.min(bytes.length, off + NATIVE_CHUNK_BYTES));
        const chunkRes = await asyncHandler.postMessage({
          action: 'appendFileChunk',
          transferId: tid,
          b64Chunk: uint8ToBase64(slice),
        });
        if (chunkRes && chunkRes.ok === false) {
          throw new Error(chunkRes.error || 'Failed to append file chunk');
        }
      }
      const finRes = await asyncHandler.postMessage({
        action: 'finishFileTransfer',
        transferId: tid,
      });
      if (finRes && finRes.ok === false) {
        throw new Error(finRes.error || 'Failed to finish transfer');
      }
      return true;
    } catch (err) {
      try {
        await asyncHandler.postMessage({
          action: 'abortFileTransfer',
          transferId: tid,
        });
      } catch (_) {}
      throw err;
    }
  }

  if (
    typeof b.api.beginFileTransfer === 'function' &&
    typeof b.api.appendFileChunk === 'function' &&
    typeof b.api.finishFileTransfer === 'function'
  ) {
    const tid = `tx_${Date.now()}_${++transferSeq}`;
    const began = b.api.beginFileTransfer(tid, safeFilename, bareMime, mode);
    if (began === false) throw new Error('Failed to begin transfer');
    let chunkIdx = 0;
    for (let off = 0; off < bytes.length; off += NATIVE_CHUNK_BYTES) {
      const slice = bytes.subarray(off, Math.min(bytes.length, off + NATIVE_CHUNK_BYTES));
      const ok = b.api.appendFileChunk(tid, uint8ToBase64(slice));
      if (ok === false) {
        if (typeof b.api.abortFileTransfer === 'function') {
          try { b.api.abortFileTransfer(tid); } catch (_) {}
        }
        throw new Error('Failed to append file chunk');
      }
      chunkIdx++;
      if (chunkIdx % 4 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    const finished = b.api.finishFileTransfer(tid);
    if (finished === false) throw new Error('Failed to finish transfer');
    return true;
  }
  if (mode === 'save' && typeof b.api.saveFileBase64 === 'function') {
    b.api.saveFileBase64(safeFilename, bareMime, uint8ToBase64(bytes));
    return true;
  }
  if (mode === 'share' && typeof b.api.shareFileBase64 === 'function') {
    b.api.shareFileBase64(safeFilename, bareMime, uint8ToBase64(bytes));
    return true;
  }
  return false;
}

let webTtsSeq = 0;
let activeWebUtterance = null;

function splitSpeechChunks(rawText, maxLen = 240) {
  const normalized = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= 260) return [normalized];

  const rawUnits = normalized.match(/[^.!?。！？;；\n]+[.!?。！？;；\n]*\s*/g) || [normalized];
  const chunks = [];
  let buf = '';

  const pushOversized = (seg) => {
    let rem = seg.trim();
    while (rem.length > maxLen) {
      let cut = -1;
      const windowStr = rem.slice(0, maxLen + 1);
      for (const re of [/[,，、:：]\s*/g, /\s+/g]) {
        let m;
        let lastIdx = -1;
        while ((m = re.exec(windowStr)) !== null) {
          const endIdx = m.index + m[0].length;
          if (endIdx > 40 && endIdx <= maxLen) lastIdx = endIdx;
        }
        if (lastIdx > 0) {
          cut = lastIdx;
          break;
        }
      }
      if (cut <= 0) cut = maxLen;
      const head = rem.slice(0, cut).trim();
      if (head) chunks.push(head);
      rem = rem.slice(cut).trim();
    }
    if (rem) chunks.push(rem);
  };

  for (const unit of rawUnits) {
    const clean = unit.trim();
    if (!clean) continue;
    if (clean.length > maxLen) {
      if (buf) {
        chunks.push(buf);
        buf = '';
      }
      pushOversized(clean);
      continue;
    }
    const candidate = buf ? `${buf} ${clean}` : clean;
    if (candidate.length <= maxLen) {
      buf = candidate;
    } else {
      if (buf) chunks.push(buf);
      buf = clean;
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

const NativeBridge = {
  detect() {
    return getRawBridge();
  },

  getPlatformInfo() {
    const b = getRawBridge();
    if (b) {
      if (typeof b.api.getPlatformInfo === 'function') {
        try {
          const info = b.api.getPlatformInfo();
          const formatted = formatPlatformInfo(info, b.kind);
          if (formatted) return formatted;
        } catch (_) {}
      }
      const fallback = formatPlatformInfo(null, b.kind);
      if (fallback) return fallback;
    }
    return `Browser Mobile Core (${navigator.platform || 'Web'})`;
  },

  pickFiles(multi, accept, fallbackInputEl, onPicked) {
    let inputEl = fallbackInputEl;
    let cb = onPicked;
    if (typeof fallbackInputEl === 'function' && onPicked === undefined) {
      cb = fallbackInputEl;
      inputEl = null;
    }
    const b = getRawBridge();
    if (b && typeof b.api.pickFiles === 'function') {
      if (activePickReqId !== null) {
        return false;
      }
      const reqId = `pick_${nextPickReqId++}`;
      activePickReqId = reqId;
      pendingFilePickerCallback = typeof cb === 'function' ? cb : null;
      try {
        const res = b.api.pickFiles(Boolean(multi), String(accept || '*/*'), reqId);
        if (res === false) {
          activePickReqId = null;
          pendingFilePickerCallback = null;
          return false;
        }
        return true;
      } catch (_) {
        activePickReqId = null;
        pendingFilePickerCallback = null;
      }
    }
    if (inputEl) {
      inputEl.value = '';
      inputEl.click();
    }
    return false;
  },

  async saveFile(filename, mime, bytesOrStr, opts = {}) {
    if (saveInProgress) {
      showToast('A save or share transfer is already in progress');
      return 'busy';
    }
    const b = getRawBridge();
    const bytes = typeof bytesOrStr === 'string'
      ? new TextEncoder().encode(bytesOrStr)
      : (bytesOrStr instanceof Uint8Array ? bytesOrStr : new Uint8Array(bytesOrStr));
    if (b) {
      const mySaveSeq = ++saveOpSeq;
      let awaitingNativeCallback = false;
      saveInProgress = true;
      setSaveButtonsDisabled(true);
      try {
        pendingSaveFilename = String(filename || 'document.pdf');
        pendingSaveClearsDirty = Boolean(opts && opts.clearDirty);
        if (typeof b.api.saveFileBytes === 'function') {
          const res = await b.api.saveFileBytes(String(filename || 'document.pdf'), stripMimeParams(mime), bytes);
          if (res && res.cancelled) {
            pendingSaveFilename = '';
            pendingSaveClearsDirty = false;
            return 'cancelled';
          }
          if (res && res.ok) {
            window.__pdfOfdOnSaveResult(true, res.name || filename, 'save');
            return 'native';
          }
          if (res && res.error) {
            throw new Error(res.error);
          }
        }
        if (await sendNativeChunkedOrBase64(b, 'save', filename, mime, bytes)) {
          if (lastCompletedSaveSeq !== mySaveSeq) {
            awaitingNativeCallback = true;
            armSaveInProgressFallback(45000);
          }
          return 'native';
        }
        pendingSaveFilename = '';
        pendingSaveClearsDirty = false;
      } catch (err) {
        pendingSaveFilename = '';
        pendingSaveClearsDirty = false;
        showToast(`Save failed: ${err && err.message ? err.message : err}`, 'error');
        return 'error';
      } finally {
        if (!awaitingNativeCallback) {
          clearSaveInProgress();
        }
      }
    }
    triggerBrowserDownload(filename, mime, bytes);
    return 'browser';
  },

  async shareFile(filename, mime, bytesOrStr) {
    if (saveInProgress) {
      showToast('A save or share transfer is already in progress');
      return 'busy';
    }
    const b = getRawBridge();
    const bytes = typeof bytesOrStr === 'string'
      ? new TextEncoder().encode(bytesOrStr)
      : (bytesOrStr instanceof Uint8Array ? bytesOrStr : new Uint8Array(bytesOrStr));
    if (b) {
      const mySaveSeq = ++saveOpSeq;
      let awaitingNativeCallback = false;
      saveInProgress = true;
      setSaveButtonsDisabled(true);
      try {
        pendingSaveFilename = String(filename || 'document.pdf');
        pendingSaveClearsDirty = false;
        if (typeof b.api.shareFileBytes === 'function') {
          const res = await b.api.shareFileBytes(String(filename || 'document.pdf'), stripMimeParams(mime), bytes);
          if (res && res.cancelled) {
            pendingSaveFilename = '';
            pendingSaveClearsDirty = false;
            return 'cancelled';
          }
          if (res && res.ok) {
            window.__pdfOfdOnSaveResult(true, res.name || filename, res.saved ? 'save' : 'share');
            return 'native';
          }
          if (res && res.error) {
            throw new Error(res.error);
          }
        }
        if (await sendNativeChunkedOrBase64(b, 'share', filename, mime, bytes)) {
          if (lastCompletedSaveSeq !== mySaveSeq) {
            awaitingNativeCallback = true;
            armSaveInProgressFallback(45000);
          }
          return 'native';
        }
        pendingSaveFilename = '';
      } catch (err) {
        pendingSaveFilename = '';
        showToast(`Share failed: ${err && err.message ? err.message : err}`, 'error');
        return 'error';
      } finally {
        if (!awaitingNativeCallback) {
          clearSaveInProgress();
        }
      }
    }
    const bareMime = stripMimeParams(mime);
    if (navigator.share && typeof File !== 'undefined') {
      try {
        const file = new File([bytes], filename, { type: bareMime });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: filename });
          return 'share';
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return 'cancelled';
      }
    }
    triggerBrowserDownload(filename, mime, bytes);
    return 'browser';
  },

  speakText(text, lang, rate) {
    const b = getRawBridge();
    if (b && typeof b.api.speakText === 'function') {
      try {
        b.api.speakText(String(text || ''), String(lang || 'en'), Number(rate || 1));
        return 'native';
      } catch (_) {}
    }
    if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
      const seq = ++webTtsSeq;
      activeWebUtterance = null;
      window.speechSynthesis.cancel();
      const chunks = splitSpeechChunks(text, 240);
      if (!chunks.length) return 'none';
      const targetLang = lang || 'en';
      const targetRate = Number(rate || 1);

      const speakChunk = (idx) => {
        if (seq !== webTtsSeq) return;
        const u = new SpeechSynthesisUtterance(chunks[idx]);
        activeWebUtterance = u;
        u.lang = targetLang;
        u.rate = targetRate;
        u.onend = () => {
          if (seq !== webTtsSeq) return;
          if (idx + 1 < chunks.length) {
            speakChunk(idx + 1);
            return;
          }
          activeWebUtterance = null;
          state.ttsPlaying = false;
          state.ttsPaused = false;
          state.ttsMode = 'none';
          updateTtsUi('Finished');
        };
        u.onerror = () => {
          if (seq !== webTtsSeq) return;
          activeWebUtterance = null;
          state.ttsPlaying = false;
          state.ttsPaused = false;
          state.ttsMode = 'none';
          updateTtsUi('Stopped');
        };
        window.speechSynthesis.speak(u);
      };

      speakChunk(0);
      return 'web';
    }
    return 'none';
  },

  pauseSpeaking() {
    const b = getRawBridge();
    if (b && typeof b.api.pauseSpeaking === 'function') {
      try {
        const res = b.api.pauseSpeaking();
        return res !== false;
      } catch (_) {}
    }
    return false;
  },

  resumeSpeaking() {
    const b = getRawBridge();
    if (b && typeof b.api.resumeSpeaking === 'function') {
      try {
        const res = b.api.resumeSpeaking();
        return res !== false;
      } catch (_) {}
    }
    return false;
  },

  stopSpeaking() {
    webTtsSeq++;
    activeWebUtterance = null;
    const b = getRawBridge();
    if (b && typeof b.api.stopSpeaking === 'function') {
      try { b.api.stopSpeaking(); } catch (_) {}
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  },

  async runOcrBase64(pngBase64, langMode) {
    const b = getRawBridge();
    if (b && typeof b.api.runOcrBase64 === 'function') {
      const reqId = `ocr_${Date.now()}_${++ocrReqSeq}`;
      try {
        const asyncPromise = new Promise((resolve) => {
          const timer = setTimeout(() => {
            if (pendingOcrMap.has(reqId)) {
              pendingOcrMap.delete(reqId);
              resolve({ ok: false, text: '', blocks: null, error: 'OCR timed out' });
            }
          }, 25000);
          pendingOcrMap.set(reqId, { resolve, timer });
        });

        // Always pass 'auto' so ML Kit Chinese+Latin handles both scripts regardless of UI locale
        const res = b.api.runOcrBase64(String(pngBase64 || ''), 'auto', reqId);

        if (typeof res === 'string' && res.trim()) {
          const entry = pendingOcrMap.get(reqId);
          if (entry) {
            pendingOcrMap.delete(reqId);
            clearTimeout(entry.timer);
          }
          return { source: 'native', ok: true, text: res, blocks: null, error: '' };
        }
        if (res && typeof res.then === 'function') {
          const resolved = await res;
          const entry = pendingOcrMap.get(reqId);
          if (entry) {
            pendingOcrMap.delete(reqId);
            clearTimeout(entry.timer);
          }
          if (typeof resolved === 'string') {
            return { source: 'native', ok: true, text: resolved, blocks: null, error: '' };
          }
          if (resolved && typeof resolved === 'object') {
            return {
              source: 'native',
              ok: resolved.ok !== false,
              text: String(resolved.text || ''),
              blocks: resolved.blocks || null,
              error: resolved.error || '',
            };
          }
        }

        const asyncRes = await asyncPromise;
        return {
          source: 'native',
          ok: asyncRes.ok !== false,
          text: asyncRes.text || '',
          blocks: asyncRes.blocks || null,
          error: asyncRes.error || '',
        };
      } catch (err) {
        const entry = pendingOcrMap.get(reqId);
        if (entry) {
          pendingOcrMap.delete(reqId);
          clearTimeout(entry.timer);
        }
        return { source: 'native', ok: false, text: '', blocks: null, error: err && err.message ? err.message : String(err) };
      }
    }
    return { source: 'fallback', ok: true, text: '', blocks: null, error: '' };
  },
};

/* ---------- Application State ---------- */

const state = {
  activeTab: 'files',
  docKind: 'none', // 'none' | 'pdf' | 'ofd'
  filename: '',
  dirty: false,
  nonGradeDirty: false,

  // PDF state
  pdfBytes: null,     // Uint8Array
  pdfDoc: null,       // pdf.js PDFDocumentProxy
  pageCount: 0,
  currentPage: 1,     // 1-based
  zoom: 1.0,
  fitWidth: true,
  comfortMode: 'normal', // 'normal' | 'sepia' | 'invert'
  undoStack: [],

  // OFD state
  ofdDoc: null,

  // Search state
  searchMatches: [], // [{ page, count, snippet }]
  searchIdx: -1,
  lastSearchQuery: '',

  // Read Aloud state
  ttsPlaying: false,
  ttsPaused: false,
  ttsMode: 'none', // 'native' | 'web' | 'none'
  ttsRate: 1,

  // Pages tab state
  selectedPages: new Set(),

  // Sign tab state
  sigVault: [], // [{ id, label, dataUrl }]
  activeSigId: null,
  sigPos: { xPct: 0.56, yPct: 0.72, wPct: 0.28 },
  sigModalMode: 'draw',
  sigDrawColor: '#111827',
  sigPhotoRawImg: null,
  sigPhotoProcessedUrl: '',

  // Grade (Red-Pen Studio) state
  gradeTool: 'stamp',     // 'stamp' | 'pen' | 'highlight'
  gradeStyle: 'badge',    // 'badge' | 'outline' | 'plain'
  gradeCurriculum: 'ib',  // 'ib' (default) | 'alevel' | 'ap'
  activeStamp: '+1',
  gradeMarks: {},         // pageNum -> [{ type:'stamp'|'stroke', ... }]

  // Combine modal queue
  combineQueue: [],       // [{ name, kind:'pdf'|'img', bytes, mime }]
};

/* ---------- DOM Helpers & Toast ---------- */

const $ = (id) => document.getElementById(id);

let toastTimer = null;
function showToast(msg, type = 'info') {
  const el = $('toast');
  if (!el) return;
  el.textContent = String(msg || '');
  el.classList.toggle('toast-error', type === 'error');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
window.__pdfOfdShowToast = showToast;

function openModal(id) {
  const el = $(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = $(id);
  if (el) el.classList.remove('open');
  if (id === 'sigModal') {
    state.sigPhotoRawImg = null;
  }
  if (id === 'combineModal') {
    state.combineQueue = [];
  }
}

function updateTopBar() {
  const titleEl = $('docTitle');
  const subEl = $('docSubtitle');
  const dirtyEl = $('dirtyDot');

  if (state.docKind === 'none') {
    titleEl.textContent = 'PDF-OFD Pro';
    subEl.textContent = '100% Local · Offline Ready';
  } else if (state.docKind === 'pdf') {
    titleEl.textContent = state.filename || 'Untitled.pdf';
    subEl.textContent = `PDF · ${state.pageCount} ${state.pageCount === 1 ? 'page' : 'pages'}`;
  } else if (state.docKind === 'ofd') {
    titleEl.textContent = state.filename || 'Document.ofd';
    subEl.textContent = `OFD · ${state.pageCount} ${state.pageCount === 1 ? 'page' : 'pages'}`;
  }
  dirtyEl.hidden = !state.dirty;
}

/* ---------- Theme ---------- */

function applyTheme(theme) {
  const isLight = theme === 'light';
  document.body.classList.toggle('light', isLight);
  try { localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark'); } catch (_) {}
  const b = getRawBridge();
  if (b && typeof b.api.setTheme === 'function') {
    try { b.api.setTheme(Boolean(isLight)); } catch (_) {}
  }
}

function initTheme() {
  let saved = null;
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') saved = t;
  } catch (_) {}
  if (!saved) {
    saved = (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches)
      ? 'light'
      : 'dark';
  }
  applyTheme(saved);
}

/* ---------- Recent Files (Metadata in localStorage) ---------- */

function loadRecentFiles() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function recordRecentFile(name, kind, pageCount, bytesLen) {
  const list = loadRecentFiles().filter((x) => x.name !== name);
  list.unshift({
    name: String(name || 'Document'),
    kind: String(kind || 'pdf'),
    pageCount: Number(pageCount || 1),
    sizeKb: Math.max(1, Math.round((bytesLen || 0) / 1024)),
    openedAt: new Date().toLocaleString(),
  });
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 12)));
  } catch (_) {}
  renderRecentFiles();
}

function renderRecentFiles() {
  const host = $('recentFilesList');
  if (!host) return;
  const list = loadRecentFiles();
  if (!list.length) {
    host.innerHTML = '<p class="muted" style="margin:4px 0;">No recent files yet. Open a PDF, OFD, or e-Fapiao XML to get started.</p>';
    return;
  }
  host.innerHTML = list.map((item) => `
    <div class="list-item" role="button" tabindex="0" data-recent-name="${esc(item.name || 'Document')}">
      <div class="list-item-main">
        <div class="list-item-title" data-no-i18n="true">${esc(item.name || 'Document')}</div>
        <div class="list-item-meta" data-no-i18n="true">${esc(String(item.kind || 'file').toUpperCase())} · ${esc(item.pageCount)} p · ${esc(item.sizeKb)} KB · ${esc(item.openedAt)}</div>
      </div>
    </div>
  `).join('');
}

function releaseCanvas(id) {
  const c = $(id);
  if (c && typeof c.width === 'number') {
    c.width = 0;
    c.height = 0;
  }
}

function clearViewerSearchHighlights() {
  const layer = $('viewerHighlightLayer');
  if (layer) layer.innerHTML = '';
}

function cancelRenderTask(task) {
  if (task && typeof task.cancel === 'function') {
    try { task.cancel(); } catch (_) {}
  }
}

function isRenderCancelled(err) {
  return Boolean(err && (err.name === 'RenderingCancelledException' || /cancel/i.test(String(err.message || ''))));
}

function stopTtsIfActive() {
  if (state.ttsPlaying || state.ttsPaused || state.ttsMode !== 'none') {
    NativeBridge.stopSpeaking();
    state.ttsPlaying = false;
    state.ttsPaused = false;
    state.ttsMode = 'none';
    updateTtsUi('Ready');
  }
}

function confirmDiscardDirtyIfNeeded() {
  if (state.docKind !== 'none' && (state.dirty || hasUnsavedGradeMarks())) {
    return window.confirm(translateString('You have unsaved changes. Discard them and open a new document?'));
  }
  return true;
}

/* ---------- Tab Switching ---------- */

async function switchTab(tabName) {
  const valid = ['files', 'view', 'pages', 'sign', 'grade', 'ofd'];
  if (!valid.includes(tabName)) tabName = 'files';
  const prevTab = state.activeTab;
  state.activeTab = tabName;

  if (prevTab !== tabName) {
    if (prevTab === 'pages') {
      teardownPagesGrid();
    } else if (prevTab === 'view') {
      viewerRenderSeq++;
      cancelRenderTask(activeViewerRenderTask);
      activeViewerRenderTask = null;
      releaseCanvas('viewerCanvas');
      clearViewerSearchHighlights();
    } else if (prevTab === 'sign') {
      signRenderSeq++;
      cancelRenderTask(activeSignRenderTask);
      activeSignRenderTask = null;
      releaseCanvas('sigPageCanvas');
    } else if (prevTab === 'grade') {
      gradeRenderSeq++;
      cancelRenderTask(activeGradeRenderTask);
      activeGradeRenderTask = null;
      releaseCanvas('gradeBaseCanvas');
      releaseCanvas('gradeOverlayCanvas');
    }
  }

  document.querySelectorAll('.tab-view').forEach((sec) => {
    sec.classList.toggle('active', sec.dataset.view === tabName);
  });
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const on = btn.dataset.tab === tabName;
    btn.classList.toggle('active', on);
    if (on) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  if (tabName === 'view') {
    await renderViewerPage();
  } else if (tabName === 'pages') {
    await renderPagesGrid();
  } else if (tabName === 'sign') {
    renderSigVault();
    await renderSignStage();
  } else if (tabName === 'grade') {
    await renderGradeStage();
  } else if (tabName === 'ofd') {
    renderOfdTab();
  } else if (tabName === 'files') {
    renderRecentFiles();
  }
}

/* ---------- Loading Documents (PDF, OFD, XML, Image) ---------- */

function pushUndoSnapshot() {
  if (!state.pdfBytes) return;
  state.undoStack.push(state.pdfBytes.slice());
  let totalBytes = state.undoStack.reduce((sum, b) => sum + (b ? b.byteLength : 0), 0);
  while (
    state.undoStack.length > 1 &&
    (state.undoStack.length > MAX_UNDO || totalBytes > MAX_UNDO_BYTES)
  ) {
    const dropped = state.undoStack.shift();
    totalBytes -= dropped ? dropped.byteLength : 0;
  }
}

async function safeLoadPdfLib(bytes) {
  return await window.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
}

function mapVisualRectToPdfDraw(page, xPct, yPct, wPct, hPct) {
  const rot = (((page.getRotation && page.getRotation().angle) || 0) % 360 + 360) % 360;
  const box = (page.getCropBox ? page.getCropBox() : null) || page.getMediaBox();
  const bx = box.x || 0;
  const by = box.y || 0;
  const bw = box.width;
  const bh = box.height;

  const visW = (rot === 90 || rot === 270) ? bh : bw;
  const visH = (rot === 90 || rot === 270) ? bw : bh;

  const drawW = Math.max(1, visW * wPct);
  const drawH = Math.max(1, visH * hPct);
  const vx0 = Math.max(0, Math.min(visW - drawW, visW * xPct));
  const vy0 = Math.max(0, Math.min(visH - drawH, visH * yPct));

  let x;
  let y;
  if (rot === 90) {
    x = bx + vy0 + drawH;
    y = by + vx0;
  } else if (rot === 180) {
    x = bx + bw - vx0;
    y = by + vy0 + drawH;
  } else if (rot === 270) {
    x = bx + bw - vy0 - drawH;
    y = by + bh - vx0;
  } else {
    x = bx + vx0;
    y = by + bh - vy0 - drawH;
  }

  return {
    x,
    y,
    width: drawW,
    height: drawH,
    rotate: window.PDFLib.degrees(rot),
    visW,
    visH,
    rot,
  };
}

async function loadPdfBytes(bytes, filename, { resetUndo = true, dirty = false, switchToView = false } = {}) {
  const copy = bytes instanceof Uint8Array ? bytes.slice() : new Uint8Array(bytes);
  if (state.pdfDoc) {
    try { await state.pdfDoc.destroy(); } catch (_) {}
  }
  await ensurePdfJsWorker();
  const loadingTask = pdfjsLib.getDocument({
    data: copy.slice(),
    cMapUrl: CMAP_URL,
    cMapPacked: true,
    standardFontDataUrl: STANDARD_FONT_URL,
  });
  const pdfDoc = await loadingTask.promise;

  state.docKind = 'pdf';
  state.ofdDoc = null;
  state.pdfBytes = copy;
  state.pdfDoc = pdfDoc;
  state.filename = filename || 'Document.pdf';
  state.pageCount = pdfDoc.numPages;
  state.currentPage = Math.max(1, Math.min(state.currentPage || 1, state.pageCount));
  if (resetUndo) {
    state.undoStack = [];
    state.gradeMarks = {};
  }
  state.nonGradeDirty = Boolean(dirty);
  state.dirty = Boolean(dirty) || (!resetUndo && hasUnsavedGradeMarks());
  state.selectedPages.clear();
  state.searchMatches = [];
  state.searchIdx = -1;
  state.lastSearchQuery = '';
  clearViewerSearchHighlights();

  updateTopBar();
  recordRecentFile(state.filename, 'pdf', state.pageCount, copy.byteLength);
  updatePageControls();

  if (switchToView) {
    await switchTab('view');
  } else {
    if (state.activeTab === 'view') await renderViewerPage();
    if (state.activeTab === 'pages') await renderPagesGrid();
    if (state.activeTab === 'sign') await renderSignStage();
    if (state.activeTab === 'grade') await renderGradeStage();
  }
}

async function createBlankPdf(switchToView = true, { skipConfirm = false } = {}) {
  if (!window.PDFLib) {
    showToast('PDF engine unavailable', 'error');
    return false;
  }
  if (!skipConfirm && !confirmDiscardDirtyIfNeeded()) {
    return false;
  }
  stopTtsIfActive();
  const pdfDoc = await window.PDFLib.PDFDocument.create();
  pdfDoc.addPage([595.28, 841.89]); // A4
  const bytes = await pdfDoc.save();
  state.currentPage = 1;
  await loadPdfBytes(bytes, 'Blank_Document.pdf', { resetUndo: true, dirty: true, switchToView });
  showToast('Created blank A4 PDF');
  return true;
}

async function imageBytesToPdfBytes(bytes, mime, filename) {
  const pdfDoc = await window.PDFLib.PDFDocument.create();
  const MAX_IMG_DIM = 1800;
  const safeMime = stripMimeParams(mime || 'image/jpeg');
  let img = null;

  const url = URL.createObjectURL(new Blob([bytes], { type: safeMime }));
  try {
    const el = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('Invalid or unsupported image'));
      i.src = url;
    });
    const natW = el.naturalWidth || 800;
    const natH = el.naturalHeight || 600;
    const needsResize = Math.max(natW, natH) > MAX_IMG_DIM;
    const isNativePngOrJpg = /^image\/(png|jpe?g)$/i.test(safeMime);

    if (!needsResize && isNativePngOrJpg) {
      try {
        if (/png/i.test(safeMime)) img = await pdfDoc.embedPng(bytes);
        else img = await pdfDoc.embedJpg(bytes);
      } catch (_) {
        // Fallback to canvas re-encode (handles misnamed PNG-as-JPG or vice versa)
        img = null;
      }
    }

    if (!img) {
      const ratio = Math.min(1, MAX_IMG_DIM / Math.max(natW, natH));
      const w = Math.max(1, Math.round(natW * ratio));
      const h = Math.max(1, Math.round(natH * ratio));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      try {
        const ctx = c.getContext('2d');
        if (!/png/i.test(safeMime)) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(el, 0, 0, w, h);
        if (/png/i.test(safeMime)) {
          img = await pdfDoc.embedPng(c.toDataURL('image/png'));
        } else {
          img = await pdfDoc.embedJpg(c.toDataURL('image/jpeg', 0.88));
        }
      } finally {
        c.width = 0;
        c.height = 0;
      }
    }
  } finally {
    URL.revokeObjectURL(url);
  }

  // Fit within A4 portrait (595.28 x 841.89) or landscape (841.89 x 595.28) preserving exact image aspect ratio
  const landscape = img.width > img.height;
  const maxW = landscape ? 841.89 : 595.28;
  const maxH = landscape ? 595.28 : 841.89;
  const fitScale = Math.min(maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
  const pgW = Number((img.width * fitScale).toFixed(2));
  const pgH = Number((img.height * fitScale).toFixed(2));

  const page = pdfDoc.addPage([pgW, pgH]);
  page.drawImage(img, { x: 0, y: 0, width: pgW, height: pgH });
  pdfDoc.setTitle(filename || 'Image.pdf');
  return await pdfDoc.save();
}

async function openFileBuffer(name, mime, uint8Array, preferredTab = null) {
  if (!confirmDiscardDirtyIfNeeded()) {
    return false;
  }
  stopTtsIfActive();

  const lower = String(name || '').toLowerCase();
  const bytes = uint8Array instanceof Uint8Array ? uint8Array : new Uint8Array(uint8Array);

  try {
    if (lower.endsWith('.ofd') || lower.endsWith('.xml') || /xml|ofd/i.test(mime || '')) {
      const ofdDoc = await parseOfdArchive(bytes, name || 'invoice.ofd');
      if (state.pdfDoc) {
        try { await state.pdfDoc.destroy(); } catch (_) {}
      }
      state.docKind = 'ofd';
      state.pdfDoc = null;
      state.pdfBytes = null;
      state.ofdDoc = ofdDoc;
      state.filename = ofdDoc.filename;
      state.pageCount = ofdDoc.pageCount;
      state.currentPage = 1;
      state.dirty = false;
      state.nonGradeDirty = false;
      state.undoStack = [];
      state.gradeMarks = {};
      state.searchMatches = [];
      state.searchIdx = -1;
      state.lastSearchQuery = '';
      clearViewerSearchHighlights();
      updateTopBar();
      recordRecentFile(state.filename, ofdDoc.kind, state.pageCount, bytes.byteLength);
      updatePageControls();
      renderOfdTab();
      await switchTab(preferredTab || (ofdDoc.kind === 'xml-fapiao' ? 'ofd' : 'view'));
      showToast(`Opened ${state.filename}`);
      return ofdDoc;
    }

    if (/\.(png|jpe?g|webp|heic|heif|gif|bmp)$/i.test(lower) || /^image\//i.test(mime || '')) {
      const pdfBytes = await imageBytesToPdfBytes(bytes, mime || (lower.endsWith('.png') ? 'image/png' : 'image/jpeg'), name);
      const pdfName = `${name.replace(/\.[^.]+$/, '')}.pdf`;
      state.currentPage = 1;
      await loadPdfBytes(pdfBytes, pdfName, { resetUndo: true, dirty: true, switchToView: true });
      showToast(`Converted image to ${pdfName}`);
      return true;
    }

    // Default: PDF
    state.currentPage = 1;
    await loadPdfBytes(bytes, name || 'Document.pdf', { resetUndo: true, dirty: false, switchToView: true });
    showToast(`Opened ${state.filename}`);
    return true;
  } catch (err) {
    showToast(`Open failed: ${err && err.message ? err.message : 'Invalid file'}`, 'error');
    return false;
  }
}

/* ---------- View Tab Rendering, Zoom, Pinch, Search, Comfort, TTS, OCR ---------- */

function updatePageControls() {
  const counter = $('pageCounter');
  const scrubber = $('pageScrubber');
  const prev = $('btnPrevPage');
  const next = $('btnNextPage');

  if (state.docKind === 'none' || state.pageCount < 1) {
    counter.textContent = '0 / 0';
    scrubber.min = '1';
    scrubber.max = '1';
    scrubber.value = '1';
    scrubber.disabled = true;
    prev.disabled = true;
    next.disabled = true;
  } else {
    counter.textContent = `${state.currentPage} / ${state.pageCount}`;
    scrubber.min = '1';
    scrubber.max = String(state.pageCount);
    scrubber.value = String(state.currentPage);
    scrubber.disabled = state.pageCount <= 1;
    prev.disabled = state.currentPage <= 1;
    next.disabled = state.currentPage >= state.pageCount;
  }
  $('zoomLabel').textContent = `${Math.round(state.zoom * 100)}%`;
}

let viewerRenderSeq = 0;
let activeViewerRenderTask = null;

async function renderViewerSearchHighlightsPdf(page, viewport, seq) {
  const layer = $('viewerHighlightLayer');
  if (!layer) return;
  layer.innerHTML = '';
  const q = state.lastSearchQuery;
  const searchBar = $('viewerSearchBar');
  if (!q || !searchBar || searchBar.hidden) return;

  try {
    const tc = await page.getTextContent();
    if (seq !== viewerRenderSeq) return;
    const frag = document.createDocumentFragment();
    const utilTransform = pdfjsLib.Util && typeof pdfjsLib.Util.transform === 'function'
      ? pdfjsLib.Util.transform
      : (m1, m2) => [
          m1[0] * m2[0] + m1[2] * m2[1],
          m1[1] * m2[0] + m1[3] * m2[1],
          m1[0] * m2[2] + m1[2] * m2[3],
          m1[1] * m2[2] + m1[3] * m2[3],
          m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
          m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
        ];

    for (const item of tc.items || []) {
      const str = String(item.str || '');
      if (!str) continue;
      const lower = str.toLowerCase();
      if (!lower.includes(q)) continue;

      const tx = utilTransform(viewport.transform, item.transform);
      const fontH = Math.max(8, Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]) || 12);
      const itemW = Math.max(fontH * 0.5, (item.width || 0) * viewport.scale);
      const baseLeft = tx[4];
      const baseTop = tx[5] - fontH * 0.85;

      let pos = 0;
      while ((pos = lower.indexOf(q, pos)) !== -1) {
        const startFrac = pos / Math.max(1, str.length);
        const lenFrac = q.length / Math.max(1, str.length);
        const box = document.createElement('div');
        box.className = 'viewer-highlight-box search-hl-box';
        box.style.position = 'absolute';
        box.style.left = `${Math.max(0, baseLeft + itemW * startFrac).toFixed(1)}px`;
        box.style.top = `${Math.max(0, baseTop).toFixed(1)}px`;
        box.style.width = `${Math.max(8, itemW * lenFrac).toFixed(1)}px`;
        box.style.height = `${(fontH * 1.15).toFixed(1)}px`;
        box.style.background = 'rgba(250, 204, 21, 0.42)';
        box.style.border = '1px solid rgba(217, 119, 6, 0.78)';
        box.style.borderRadius = '2px';
        box.style.pointerEvents = 'none';
        frag.appendChild(box);
        pos += q.length;
      }
    }
    layer.appendChild(frag);
  } catch (_) {}
}

function renderViewerSearchHighlightsOfd(pg) {
  const layer = $('viewerHighlightLayer');
  if (!layer) return;
  layer.innerHTML = '';
  const q = state.lastSearchQuery;
  const searchBar = $('viewerSearchBar');
  if (!q || !searchBar || searchBar.hidden || !pg) return;

  const mmToPx = (72 / 25.4) * state.zoom;
  const frag = document.createDocumentFragment();
  for (const t of pg.texts || []) {
    const str = String(t.text || '');
    if (!str) continue;
    const lower = str.toLowerCase();
    if (!lower.includes(q)) continue;
    const fontPx = Math.max(8, (t.sizeMm || 3.5) * mmToPx);
    const estW = Math.max(fontPx, str.length * fontPx * 0.65);
    let pos = 0;
    while ((pos = lower.indexOf(q, pos)) !== -1) {
      const startFrac = pos / Math.max(1, str.length);
      const lenFrac = q.length / Math.max(1, str.length);
      const box = document.createElement('div');
      box.className = 'viewer-highlight-box search-hl-box';
      box.style.position = 'absolute';
      box.style.left = `${Math.max(0, t.x * mmToPx + estW * startFrac).toFixed(1)}px`;
      box.style.top = `${Math.max(0, t.y * mmToPx - fontPx * 0.9).toFixed(1)}px`;
      box.style.width = `${Math.max(8, estW * lenFrac).toFixed(1)}px`;
      box.style.height = `${(fontPx * 1.15).toFixed(1)}px`;
      box.style.background = 'rgba(250, 204, 21, 0.42)';
      box.style.border = '1px solid rgba(217, 119, 6, 0.78)';
      box.style.borderRadius = '2px';
      box.style.pointerEvents = 'none';
      frag.appendChild(box);
      pos += q.length;
    }
  }
  layer.appendChild(frag);
}

async function renderViewerPage() {
  const emptyEl = $('viewerEmpty');
  const frameEl = $('viewerCanvasFrame');
  const canvas = $('viewerCanvas');
  const banner = $('ofdConvertBanner');

  if (state.docKind === 'none') {
    emptyEl.hidden = false;
    frameEl.hidden = true;
    banner.hidden = true;
    clearViewerSearchHighlights();
    updatePageControls();
    return;
  }

  emptyEl.hidden = true;
  frameEl.hidden = false;
  banner.hidden = state.docKind !== 'ofd';

  frameEl.classList.remove('comfort-sepia', 'comfort-invert');
  if (state.comfortMode === 'sepia') frameEl.classList.add('comfort-sepia');
  if (state.comfortMode === 'invert') frameEl.classList.add('comfort-invert');

  const seq = ++viewerRenderSeq;
  cancelRenderTask(activeViewerRenderTask);
  activeViewerRenderTask = null;
  clearViewerSearchHighlights();
  const stageW = Math.max(280, ($('viewerStage').clientWidth || window.innerWidth) - 28);

  if (state.docKind === 'pdf' && state.pdfDoc) {
    const page = await state.pdfDoc.getPage(state.currentPage);
    try {
      if (seq !== viewerRenderSeq) return;
      const baseVp = page.getViewport({ scale: 1 });
      if (state.fitWidth) {
        state.zoom = Math.max(0.4, Math.min(3.0, stageW / baseVp.width));
      }
      const vp = page.getViewport({ scale: state.zoom });
      const cssW = Math.max(1, Math.round(vp.width));
      const cssH = Math.max(1, Math.round(vp.height));
      const dpr = clampCanvasScale(cssW, cssH, Math.min(window.devicePixelRatio || 1, 2));
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, vp.width, vp.height);
      const task = page.render({ canvasContext: ctx, viewport: vp });
      activeViewerRenderTask = task;
      try {
        await task.promise;
      } catch (err) {
        if (!isRenderCancelled(err)) throw err;
        return;
      } finally {
        if (activeViewerRenderTask === task) activeViewerRenderTask = null;
        ctx.restore();
      }
      if (seq !== viewerRenderSeq) return;
      await renderViewerSearchHighlightsPdf(page, vp, seq);
    } finally {
      try { page.cleanup(); } catch (_) {}
    }
  } else if (state.docKind === 'ofd' && state.ofdDoc) {
    const pg = state.ofdDoc.pages[state.currentPage - 1];
    if (pg) {
      if (state.fitWidth) {
        state.zoom = Math.max(0.4, Math.min(3.0, stageW / pg.widthPt));
      }
      await renderOfdPageToCanvas(state.ofdDoc, state.currentPage - 1, canvas, state.zoom);
      if (seq !== viewerRenderSeq) return;
      renderViewerSearchHighlightsOfd(pg);
    }
  }
  updatePageControls();
}

async function extractPageText(pageNum) {
  if (state.docKind === 'pdf' && state.pdfDoc) {
    const page = await state.pdfDoc.getPage(pageNum);
    try {
      const tc = await page.getTextContent();
      return tc.items.map((it) => it.str || '').join(' ').replace(/\s+/g, ' ').trim();
    } finally {
      try { page.cleanup(); } catch (_) {}
    }
  }
  if (state.docKind === 'ofd' && state.ofdDoc) {
    const pg = state.ofdDoc.pages[pageNum - 1];
    return pg ? pg.plainText : '';
  }
  return '';
}

async function runViewerSearch(query) {
  const q = String(query || '').trim().toLowerCase();
  state.searchMatches = [];
  state.searchIdx = -1;
  state.lastSearchQuery = q;
  if (!q || state.docKind === 'none') {
    $('viewerSearchCount').textContent = '0/0';
    clearViewerSearchHighlights();
    return;
  }

  for (let p = 1; p <= state.pageCount; p++) {
    const txt = (await extractPageText(p)).toLowerCase();
    let count = 0;
    let pos = 0;
    while ((pos = txt.indexOf(q, pos)) !== -1) {
      count++;
      pos += q.length;
    }
    if (count > 0) {
      state.searchMatches.push({ page: p, count });
    }
  }

  if (state.searchMatches.length) {
    state.searchIdx = 0;
    state.currentPage = state.searchMatches[0].page;
    $('viewerSearchCount').textContent = `1/${state.searchMatches.length}`;
    await renderViewerPage();
  } else {
    $('viewerSearchCount').textContent = '0/0';
    clearViewerSearchHighlights();
    showToast('No matches found');
  }
}

function detectTextSpeechLang(text, fallbackLang) {
  const s = String(text || '');
  const jaKana = (s.match(/[\u3040-\u309F\u30A0-\u30FF]/g) || []).length;
  if (jaKana >= 3) return 'ja-JP';

  const counts = {
    'zh-CN': (s.match(/[\u4E00-\u9FFF]/g) || []).length,
    'ko-KR': (s.match(/[\uAC00-\uD7AF\u1100-\u11FF]/g) || []).length,
    'ar-SA': (s.match(/[\u0600-\u06FF]/g) || []).length,
    'he-IL': (s.match(/[\u0590-\u05FF]/g) || []).length,
    'ru-RU': (s.match(/[\u0400-\u04FF]/g) || []).length,
    'hi-IN': (s.match(/[\u0900-\u097F]/g) || []).length,
    'th-TH': (s.match(/[\u0E00-\u0E7F]/g) || []).length,
  };
  let bestLang = '';
  let bestCount = 0;
  for (const [lang, cnt] of Object.entries(counts)) {
    if (cnt > bestCount) {
      bestCount = cnt;
      bestLang = lang;
    }
  }
  if (bestCount >= 4) return bestLang;
  return fallbackLang || 'en';
}

function updateTtsUi(status) {
  const btn = $('btnTtsPlayPause');
  const lbl = $('ttsStatusText');
  if (btn) btn.textContent = state.ttsPlaying && !state.ttsPaused ? 'Pause' : 'Play';
  if (lbl && status) lbl.textContent = status;
}

async function startTtsCurrentPage() {
  const text = await extractPageText(state.currentPage);
  if (!text) {
    showToast('No selectable text on this page. Try Offline OCR.');
    updateTtsUi('No text on page');
    return;
  }
  const rate = parseFloat($('ttsRateSelect').value || '1') || 1;
  state.ttsRate = rate;
  const lang = detectTextSpeechLang(text, getLang() || 'en');
  const mode = NativeBridge.speakText(text, lang, rate);
  if (mode === 'none') {
    showToast('Speech engine unavailable on this browser');
    updateTtsUi('Unavailable');
    return;
  }
  state.ttsMode = mode;
  state.ttsPlaying = true;
  state.ttsPaused = false;
  updateTtsUi(`Reading page ${state.currentPage} (${rate}x)`);
}

async function handleTtsPlayPause() {
  if (state.docKind === 'none') {
    showToast('Open a document first');
    return;
  }
  if (state.ttsPlaying && !state.ttsPaused) {
    if (state.ttsMode === 'native') {
      if (NativeBridge.pauseSpeaking()) {
        state.ttsPaused = true;
        updateTtsUi('Paused');
      } else {
        NativeBridge.stopSpeaking();
        state.ttsPlaying = false;
        state.ttsPaused = false;
        state.ttsMode = 'none';
        updateTtsUi('Stopped');
      }
      return;
    }
    if (state.ttsMode === 'web' && window.speechSynthesis) {
      window.speechSynthesis.pause();
      state.ttsPaused = true;
      updateTtsUi('Paused');
      return;
    }
  }
  if (state.ttsPlaying && state.ttsPaused) {
    const rate = parseFloat($('ttsRateSelect').value || '1') || 1;
    state.ttsRate = rate;
    if (state.ttsMode === 'native' && NativeBridge.resumeSpeaking()) {
      state.ttsPaused = false;
      updateTtsUi(`Reading page ${state.currentPage} (${rate}x)`);
      return;
    }
    if (state.ttsMode === 'web' && window.speechSynthesis) {
      window.speechSynthesis.resume();
      state.ttsPaused = false;
      updateTtsUi(`Reading page ${state.currentPage} (${rate}x)`);
      return;
    }
  }

  await startTtsCurrentPage();
}

async function handleRunOcr() {
  if (state.docKind === 'none') {
    showToast('Open a document first');
    return;
  }
  if (ocrBusy) {
    showToast('OCR is already running…');
    return;
  }
  ocrBusy = true;
  const targetPage = state.currentPage;
  const b = getRawBridge();
  const hasNativeOcr = Boolean(b && typeof b.api.runOcrBase64 === 'function');
  const offscreen = hasNativeOcr ? document.createElement('canvas') : null;
  try {
    let res = { source: 'fallback', ok: false, text: '', blocks: null, error: '' };
    if (hasNativeOcr) {
      showToast('Running local OCR…');
      let imgBase64 = '';

      if (state.docKind === 'pdf' && state.pdfDoc) {
        const page = await state.pdfDoc.getPage(targetPage);
        try {
          const baseVp = page.getViewport({ scale: 1 });
          const longEdge = Math.max(1, baseVp.width, baseVp.height);
          let ocrScale = Math.min(4.0, Math.max(1.5, 2000 / longEdge));
          if (longEdge * ocrScale > 2048) ocrScale = 2048 / longEdge;
          const vp = page.getViewport({ scale: ocrScale });
          const w = Math.max(1, Math.round(vp.width));
          const h = Math.max(1, Math.round(vp.height));
          const dpr = clampCanvasScale(w, h, 1, 12_000_000, 2048);
          offscreen.width = Math.max(1, Math.round(w * dpr));
          offscreen.height = Math.max(1, Math.round(h * dpr));
          const ctx = offscreen.getContext('2d');
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, vp.width, vp.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          ctx.restore();
          imgBase64 = offscreen.toDataURL('image/jpeg', 0.92).replace(/^data:image\/[^;]+;base64,/, '');
        } finally {
          offscreen.width = 0;
          offscreen.height = 0;
          try { page.cleanup(); } catch (_) {}
        }
      } else if (state.docKind === 'ofd' && state.ofdDoc) {
        const pg = state.ofdDoc.pages[targetPage - 1];
        if (pg) {
          const longEdge = Math.max(1, pg.widthPt, pg.heightPt);
          let ocrScale = Math.min(4.0, Math.max(1.5, 2000 / longEdge));
          if (longEdge * ocrScale > 2048) ocrScale = 2048 / longEdge;
          try {
            await renderOfdPageToCanvas(state.ofdDoc, targetPage - 1, offscreen, ocrScale, 1);
            imgBase64 = offscreen.toDataURL('image/jpeg', 0.92).replace(/^data:image\/[^;]+;base64,/, '');
          } finally {
            offscreen.width = 0;
            offscreen.height = 0;
          }
        }
      }

      if (imgBase64) {
        res = await NativeBridge.runOcrBase64(imgBase64, 'auto');
      }
      if (res.source === 'native' && !res.ok && res.error) {
        showToast(`OCR warning: ${res.error}`, 'error');
      }
    } else {
      showToast('Extracting page text…');
    }

    let text = res.text || '';
    if (!text) {
      // Fallback to embedded text layer if running in web/headless/Chromebook without native OCR bridge
      text = await extractPageText(targetPage);
    }

    const ta = $('ocrResultTextarea');
    const lbl = $('ocrStatusLabel');
    if (text && text.trim()) {
      lbl.textContent = res.source === 'native' && res.ok && res.text
        ? `On-device OCR result (Page ${targetPage}):`
        : `Local extracted text (Page ${targetPage}):`;
      ta.value = text;
      ta.placeholder = 'OCR text will appear here…';
    } else {
      if (!hasNativeOcr && b && b.kind === 'chromeos') {
        lbl.textContent = `No embedded text found on Page ${targetPage}. Chromebook offline mode extracts selectable PDF/OFD text locally; scanned image-only OCR requires the macOS, Windows, Linux, or Android app.`;
      } else if (!hasNativeOcr) {
        lbl.textContent = `No embedded text found on Page ${targetPage}. Browser offline mode extracts selectable PDF/OFD text locally; scanned image-only OCR requires the macOS, Windows, Linux, or Android app.`;
      } else {
        lbl.textContent = `No text detected on Page ${targetPage}. Selectable text is extracted locally; scanned image-only pages require a native build with offline OCR.`;
      }
      ta.value = '';
      ta.placeholder = 'No text detected on this page.';
    }
    openModal('ocrModal');
  } catch (err) {
    showToast(`OCR failed: ${err && err.message ? err.message : err}`, 'error');
  } finally {
    if (offscreen) {
      offscreen.width = 0;
      offscreen.height = 0;
    }
    ocrBusy = false;
  }
}

async function saveTextAsPdf(text, baseFilename) {
  if (!window.PDFLib) return 'error';
  const content = String(text || '').trim();
  if (!content) {
    showToast('No text to export');
    return 'empty';
  }

  // Render wrapped Unicode text on high-DPI A4 canvas pages so CJK/Arabic/all 108 languages never fail WinAnsi
  const pageW = 595.28;
  const pageH = 841.89;
  const scale = 2;
  const margin = 46;
  const maxW = pageW - margin * 2;
  const lineH = 19;
  const hasRtlChars = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(content);
  const isRtl = hasRtlChars || document.documentElement.dir === 'rtl';

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  mctx.font = '400 12.5px "PingFang SC", "Noto Sans SC", "Microsoft YaHei", -apple-system, sans-serif';

  const lines = [];
  for (const para of content.split(/\r?\n/)) {
    if (!para) {
      lines.push('');
      continue;
    }
    let line = '';
    for (const ch of para) {
      const test = line + ch;
      if (mctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
  }

  const linesPerPage = Math.floor((pageH - margin * 2) / lineH);
  const totalPages = Math.max(1, Math.ceil(lines.length / linesPerPage));

  const pdfDoc = await window.PDFLib.PDFDocument.create();
  pdfDoc.setTitle(baseFilename || 'OCR_Output.pdf');
  pdfDoc.setCreator('PDF-OFD Pro Mobile');

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(pageW * scale);
  canvas.height = Math.round(pageH * scale);
  const ctx = canvas.getContext('2d');

  try {
    for (let p = 0; p < totalPages; p++) {
      ctx.save();
      ctx.scale(scale, scale);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageW, pageH);
      ctx.fillStyle = '#111827';
      ctx.font = '400 12.5px "PingFang SC", "Noto Sans SC", "Microsoft YaHei", -apple-system, sans-serif';
      ctx.direction = isRtl ? 'rtl' : 'ltr';
      ctx.textAlign = isRtl ? 'right' : 'left';
      const textX = isRtl ? (pageW - margin) : margin;
      const slice = lines.slice(p * linesPerPage, (p + 1) * linesPerPage);
      slice.forEach((ln, idx) => {
        ctx.fillText(ln, textX, margin + (idx + 1) * lineH);
      });
      ctx.restore();

      const png = await pdfDoc.embedPng(canvas.toDataURL('image/png'));
      const pg = pdfDoc.addPage([pageW, pageH]);
      pg.drawImage(png, { x: 0, y: 0, width: pageW, height: pageH });
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    measureCanvas.width = 0;
    measureCanvas.height = 0;
  }

  const outBytes = await pdfDoc.save();
  const outName = baseFilename || 'OCR_Text.pdf';
  const mode = await NativeBridge.saveFile(outName, 'application/pdf', outBytes, { clearDirty: false });
  if (mode === 'browser') showToast(`Saved ${outName}`);
  return mode;
}

/* ---------- Pages Tab (Real PDFLib Mutations + Lazy Thumbnails + Drag Reorder) ---------- */

let pagesRenderSeq = 0;
let pagesThumbObserver = null;

function teardownPagesGrid() {
  pagesRenderSeq++;
  if (pagesThumbObserver) {
    try { pagesThumbObserver.disconnect(); } catch (_) {}
    pagesThumbObserver = null;
  }
  const grid = $('pagesGrid');
  if (grid) {
    grid.querySelectorAll('canvas').forEach((c) => {
      c.width = 0;
      c.height = 0;
    });
  }
}

function clearUnsavedGradeMarksIfAny() {
  const hasMarks = Object.values(state.gradeMarks).some((arr) => arr && arr.length > 0);
  if (hasMarks) {
    state.gradeMarks = {};
    showToast('Unsaved Red-Pen marks cleared after page reorder/delete');
  }
}

async function ensurePdfForEditing() {
  if (state.docKind === 'ofd' && state.ofdDoc) {
    const bytes = await exportOfdToPdfBytes(state.ofdDoc);
    const pdfName = `${(state.filename || 'document').replace(/\.(ofd|xml)$/i, '')}.pdf`;
    await loadPdfBytes(bytes, pdfName, { resetUndo: true, dirty: true, switchToView: false });
    showToast('Converted OFD to editable PDF');
    return true;
  }
  return state.docKind === 'pdf' && Boolean(state.pdfBytes);
}

function remapGradeMarksOnRotate90(targets0Based) {
  for (const idx of targets0Based) {
    const pgKey = idx + 1;
    const marks = state.gradeMarks[pgKey];
    if (!marks || !marks.length) continue;
    for (const m of marks) {
      if (m.type === 'stamp') {
        const oldX = m.x;
        const oldY = m.y;
        m.x = Math.max(0.02, Math.min(0.98, 1 - oldY));
        m.y = Math.max(0.02, Math.min(0.98, oldX));
      } else if (m.type === 'stroke' && Array.isArray(m.pts)) {
        m.pts = m.pts.map((pt) => ({
          x: Math.max(0, Math.min(1, 1 - pt.y)),
          y: Math.max(0, Math.min(1, pt.x)),
        }));
      }
    }
  }
}

async function renderPagesGrid() {
  const grid = $('pagesGrid');
  const empty = $('pagesEmptyMsg');
  const convertBtn = $('btnPagesConvertOfd');
  teardownPagesGrid();
  const seq = pagesRenderSeq;

  if (state.docKind !== 'pdf' || !state.pdfDoc) {
    grid.innerHTML = '';
    empty.hidden = false;
    if (convertBtn) convertBtn.hidden = state.docKind !== 'ofd';
    return;
  }
  empty.hidden = true;
  if (convertBtn) convertBtn.hidden = true;
  grid.innerHTML = '';

  const renderQueue = [];
  let rendering = false;

  const drainQueue = async () => {
    if (rendering) return;
    rendering = true;
    try {
      while (renderQueue.length && seq === pagesRenderSeq && state.pdfDoc) {
        const item = renderQueue.shift();
        if (!item || !item.canvas || item.canvas.dataset.rendered === '1') continue;
        try {
          const page = await state.pdfDoc.getPage(item.p);
          if (seq !== pagesRenderSeq) {
            try { page.cleanup(); } catch (_) {}
            return;
          }
          try {
            const baseVp = page.getViewport({ scale: 1 });
            const scale = Math.min(200 / baseVp.width, 280 / baseVp.height);
            const vp = page.getViewport({ scale });
            item.canvas.width = Math.round(vp.width);
            item.canvas.height = Math.round(vp.height);
            const ctx = item.canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, vp.width, vp.height);
            await page.render({ canvasContext: ctx, viewport: vp }).promise;
            item.canvas.dataset.rendered = '1';
          } finally {
            try { page.cleanup(); } catch (_) {}
          }
        } catch (_) {}
      }
    } finally {
      rendering = false;
    }
  };

  const enqueueCard = (p, canvas) => {
    if (!canvas || canvas.dataset.rendered === '1' || canvas.dataset.queued === '1') return;
    canvas.dataset.queued = '1';
    renderQueue.push({ p, canvas });
    drainQueue();
  };

  const scrollRoot = $('view-pages') ? $('view-pages').querySelector('.scroll-pane') : null;
  if (typeof IntersectionObserver !== 'undefined') {
    pagesThumbObserver = new IntersectionObserver(
      (entries) => {
        if (seq !== pagesRenderSeq) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const card = entry.target;
            const p = Number(card.dataset.page);
            const canvas = card.querySelector('canvas');
            pagesThumbObserver.unobserve(card);
            enqueueCard(p, canvas);
          }
        }
      },
      { root: scrollRoot, rootMargin: '240px 0px' }
    );
  }

  for (let p = 1; p <= state.pageCount; p++) {
    const isSel = state.selectedPages.has(p);
    const card = document.createElement('div');
    card.className = `page-thumb-card${isSel ? ' selected' : ''}`;
    card.dataset.page = String(p);
    card.innerHTML = `
      <div class="thumb-canvas-wrap">
        <canvas data-thumb-page="${p}" data-rendered="0"></canvas>
        <button type="button" class="thumb-select-badge" data-action="select" aria-label="Select page ${p}">${isSel ? '✓' : ''}</button>
        <div class="thumb-drag-handle" data-action="drag" title="Drag to reorder" aria-label="Drag page ${p}">⠿</div>
      </div>
      <div class="thumb-footer">
        <span data-no-i18n="true">${p}</span>
        <div class="thumb-move-btns">
          <button type="button" class="thumb-move-btn" data-action="move-left" aria-label="Move page ${p} earlier" ${p === 1 ? 'disabled' : ''}>◀</button>
          <button type="button" class="thumb-move-btn" data-action="move-right" aria-label="Move page ${p} later" ${p === state.pageCount ? 'disabled' : ''}>▶</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
    if (pagesThumbObserver) {
      pagesThumbObserver.observe(card);
    } else {
      enqueueCard(p, card.querySelector('canvas'));
    }
  }
}

async function reorderPages(fromPage1, toPage1) {
  if (fromPage1 === toPage1) return;
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) return;
    pushUndoSnapshot();
    try {
      const src = await safeLoadPdfLib(state.pdfBytes);
      const count = src.getPageCount();
      const order = Array.from({ length: count }, (_, i) => i);
      const [moved] = order.splice(fromPage1 - 1, 1);
      order.splice(toPage1 - 1, 0, moved);

      const dst = await window.PDFLib.PDFDocument.create();
      const copied = await dst.copyPages(src, order);
      copied.forEach((pg) => dst.addPage(pg));

      const nextBytes = await dst.save();
      clearUnsavedGradeMarksIfAny();
      state.currentPage = toPage1;
      await loadPdfBytes(nextBytes, state.filename, { resetUndo: false, dirty: true });
      showToast(`Moved page ${fromPage1} to position ${toPage1}`);
    } catch (err) {
      state.undoStack.pop();
      showToast(`Reorder failed: ${err && err.message ? err.message : 'Unable to modify PDF'}`, 'error');
    }
  });
}

function getTargetPageIndices() {
  if (state.selectedPages.size > 0) {
    return Array.from(state.selectedPages).sort((a, b) => a - b).map((p) => p - 1);
  }
  if (state.pageCount > 0) return [state.currentPage - 1];
  return [];
}

async function mutatePagesRotate() {
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) return;
    const targets = getTargetPageIndices();
    if (!targets.length) return;
    pushUndoSnapshot();
    try {
      const doc = await safeLoadPdfLib(state.pdfBytes);
      for (const idx of targets) {
        const pg = doc.getPage(idx);
        const cur = (pg.getRotation().angle || 0);
        pg.setRotation(window.PDFLib.degrees((cur + 90) % 360));
      }
      const bytes = await doc.save();
      remapGradeMarksOnRotate90(targets);
      await loadPdfBytes(bytes, state.filename, { resetUndo: false, dirty: true });
      showToast(`Rotated ${targets.length} page(s) +90°`);
    } catch (err) {
      state.undoStack.pop();
      showToast(`Rotate failed: ${err && err.message ? err.message : 'Unable to modify PDF'}`, 'error');
    }
  });
}

async function mutatePagesDuplicate() {
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) return;
    const targets = getTargetPageIndices();
    if (!targets.length) return;
    pushUndoSnapshot();
    try {
      const src = await safeLoadPdfLib(state.pdfBytes);
      const dst = await window.PDFLib.PDFDocument.create();
      const order = [];
      for (let i = 0; i < src.getPageCount(); i++) {
        order.push(i);
        if (targets.includes(i)) order.push(i);
      }
      const copied = await dst.copyPages(src, order);
      copied.forEach((pg) => dst.addPage(pg));
      const bytes = await dst.save();
      clearUnsavedGradeMarksIfAny();
      await loadPdfBytes(bytes, state.filename, { resetUndo: false, dirty: true });
      showToast(`Duplicated ${targets.length} page(s)`);
    } catch (err) {
      state.undoStack.pop();
      showToast(`Duplicate failed: ${err && err.message ? err.message : 'Unable to modify PDF'}`, 'error');
    }
  });
}

async function mutatePagesDelete() {
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) return;
    const targets = getTargetPageIndices();
    if (!targets.length) return;
    if (targets.length >= state.pageCount) {
      showToast('Cannot delete all pages');
      return;
    }
    pushUndoSnapshot();
    try {
      const src = await safeLoadPdfLib(state.pdfBytes);
      const dst = await window.PDFLib.PDFDocument.create();
      const keep = [];
      for (let i = 0; i < src.getPageCount(); i++) {
        if (!targets.includes(i)) keep.push(i);
      }
      const copied = await dst.copyPages(src, keep);
      copied.forEach((pg) => dst.addPage(pg));
      const bytes = await dst.save();
      clearUnsavedGradeMarksIfAny();
      state.currentPage = Math.min(state.currentPage, keep.length);
      await loadPdfBytes(bytes, state.filename, { resetUndo: false, dirty: true });
      showToast(`Deleted ${targets.length} page(s)`);
    } catch (err) {
      state.undoStack.pop();
      showToast(`Delete failed: ${err && err.message ? err.message : 'Unable to modify PDF'}`, 'error');
    }
  });
}

async function mutatePagesInsertBlank() {
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) {
      await createBlankPdf(false, { skipConfirm: true });
      return;
    }
    pushUndoSnapshot();
    try {
      const doc = await safeLoadPdfLib(state.pdfBytes);
      doc.addPage([595.28, 841.89]);
      const bytes = await doc.save();
      await loadPdfBytes(bytes, state.filename, { resetUndo: false, dirty: true });
      showToast('Inserted blank page');
    } catch (err) {
      state.undoStack.pop();
      showToast(`Insert blank failed: ${err && err.message ? err.message : 'Unable to modify PDF'}`, 'error');
    }
  });
}

async function mutatePagesInsertBuffer(name, mime, buf) {
  if (!buf || !buf.byteLength) return;
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) {
      await createBlankPdf(false, { skipConfirm: true });
    }
    pushUndoSnapshot();
    try {
      const doc = await safeLoadPdfLib(state.pdfBytes);
      if (/\.pdf$/i.test(name || '') || /pdf/i.test(mime || '')) {
        const ext = await safeLoadPdfLib(buf);
        const pages = await doc.copyPages(ext, ext.getPageIndices());
        pages.forEach((pg) => doc.addPage(pg));
      } else {
        const imgPdfBytes = await imageBytesToPdfBytes(buf, mime || 'image/png', name || 'image');
        const ext = await safeLoadPdfLib(imgPdfBytes);
        const pages = await doc.copyPages(ext, ext.getPageIndices());
        pages.forEach((pg) => doc.addPage(pg));
      }
      const bytes = await doc.save();
      await loadPdfBytes(bytes, state.filename, { resetUndo: false, dirty: true });
      showToast(`Inserted ${name || 'file'}`);
    } catch (err) {
      state.undoStack.pop();
      showToast(`Insert failed: ${err && err.message ? err.message : 'Invalid file'}`, 'error');
    }
  });
}

async function mutatePagesInsertFile(file) {
  if (!file) return;
  const buf = new Uint8Array(await file.arrayBuffer());
  await mutatePagesInsertBuffer(file.name, file.type, buf);
}

async function mutatePagesExtract() {
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) return;
    const targets = getTargetPageIndices();
    if (!targets.length) return;
    try {
      const src = await safeLoadPdfLib(state.pdfBytes);
      const dst = await window.PDFLib.PDFDocument.create();
      const copied = await dst.copyPages(src, targets);
      copied.forEach((pg) => dst.addPage(pg));
      const bytes = await dst.save();
      const outName = `${(state.filename || 'document').replace(/\.pdf$/i, '')}_extracted.pdf`;
      const mode = await NativeBridge.saveFile(outName, 'application/pdf', bytes, { clearDirty: false });
      if (mode === 'browser') showToast(`Extracted ${targets.length} page(s) to ${outName}`);
    } catch (err) {
      showToast(`Extract failed: ${err && err.message ? err.message : 'Unable to extract pages'}`, 'error');
    }
  });
}

async function undoPdfMutation() {
  return await withPdfMutationLock(async () => {
    if (!state.undoStack.length) {
      showToast('Nothing to undo');
      return;
    }
    const prevBytes = state.undoStack.pop();
    clearUnsavedGradeMarksIfAny();
    await loadPdfBytes(prevBytes, state.filename, { resetUndo: false, dirty: true });
    showToast('Undid last change');
  });
}

function initPagesGridInteractions() {
  const grid = $('pagesGrid');
  let dragState = null;

  grid.addEventListener('click', async (e) => {
    const card = e.target.closest('.page-thumb-card');
    if (!card) return;
    const p = Number(card.dataset.page);
    const actionBtn = e.target.closest('[data-action]');
    const action = actionBtn ? actionBtn.dataset.action : 'select';

    if (action === 'move-left' && p > 1) {
      await reorderPages(p, p - 1);
      return;
    }
    if (action === 'move-right' && p < state.pageCount) {
      await reorderPages(p, p + 1);
      return;
    }
    if (action === 'drag') return;

    // Toggle selection
    if (state.selectedPages.has(p)) state.selectedPages.delete(p);
    else state.selectedPages.add(p);
    card.classList.toggle('selected', state.selectedPages.has(p));
    const badge = card.querySelector('.thumb-select-badge');
    if (badge) badge.textContent = state.selectedPages.has(p) ? '✓' : '';
  });

  const startAutoScroll = () => {
    const scrollPane = $('view-pages') ? $('view-pages').querySelector('.scroll-pane') : null;
    if (!scrollPane) return;
    const step = () => {
      if (!dragState) return;
      const rect = scrollPane.getBoundingClientRect();
      const edge = 64;
      if (dragState.clientY < rect.top + edge) {
        const ratio = Math.max(0.2, (rect.top + edge - dragState.clientY) / edge);
        scrollPane.scrollTop -= Math.round(12 * ratio);
      } else if (dragState.clientY > rect.bottom - edge) {
        const ratio = Math.max(0.2, (dragState.clientY - (rect.bottom - edge)) / edge);
        scrollPane.scrollTop += Math.round(12 * ratio);
      }
      dragState.rafId = requestAnimationFrame(step);
    };
    dragState.rafId = requestAnimationFrame(step);
  };

  // Pointer drag-and-drop reorder via drag handle
  grid.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('.thumb-drag-handle');
    if (!handle) return;
    const card = handle.closest('.page-thumb-card');
    if (!card) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);

    const rect = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    // Copy original thumbnail canvas bitmap onto cloned ghost canvas
    const origCanvas = card.querySelector('canvas');
    const ghostCanvas = ghost.querySelector('canvas');
    if (origCanvas && ghostCanvas && origCanvas.width > 0 && origCanvas.height > 0) {
      ghostCanvas.width = origCanvas.width;
      ghostCanvas.height = origCanvas.height;
      const gctx = ghostCanvas.getContext('2d');
      if (gctx) gctx.drawImage(origCanvas, 0, 0);
    }

    ghost.classList.add('drag-ghost');
    ghost.style.width = `${rect.width}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    document.body.appendChild(ghost);

    card.classList.add('dragging');
    dragState = {
      pointerId: e.pointerId,
      fromPage: Number(card.dataset.page),
      targetPage: Number(card.dataset.page),
      card,
      ghost,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      clientY: e.clientY,
      rafId: 0,
    };
    startAutoScroll();
  });

  grid.addEventListener('pointermove', (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    dragState.clientY = e.clientY;
    dragState.ghost.style.left = `${e.clientX - dragState.offsetX}px`;
    dragState.ghost.style.top = `${e.clientY - dragState.offsetY}px`;

    grid.querySelectorAll('.page-thumb-card.drop-before, .page-thumb-card.drop-after').forEach((el) => {
      el.classList.remove('drop-before', 'drop-after');
    });
    dragState.ghost.style.visibility = 'hidden';
    const under = document.elementFromPoint(e.clientX, e.clientY);
    dragState.ghost.style.visibility = 'visible';

    let overCard = under ? under.closest('.page-thumb-card') : null;
    if (!overCard) {
      // Pointer is over a grid gap: find nearest .page-thumb-card by Euclidean center distance
      let bestDist = Infinity;
      for (const candidate of grid.querySelectorAll('.page-thumb-card')) {
        const r = candidate.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        const maxDist = Math.max(r.width, r.height) * 1.4;
        if (dist < bestDist && dist <= maxDist) {
          bestDist = dist;
          overCard = candidate;
        }
      }
    }
    if (overCard && overCard !== dragState.card) {
      const targetPage = Number(overCard.dataset.page);
      dragState.targetPage = targetPage;
      overCard.classList.add(dragState.fromPage < targetPage ? 'drop-after' : 'drop-before');
    } else {
      dragState.targetPage = dragState.fromPage;
    }
  });

  const cleanupDrag = () => {
    if (!dragState) return null;
    const prev = dragState;
    dragState = null;
    if (prev.rafId) cancelAnimationFrame(prev.rafId);
    prev.card.classList.remove('dragging');
    const gc = prev.ghost.querySelector('canvas');
    if (gc) { gc.width = 0; gc.height = 0; }
    prev.ghost.remove();
    grid.querySelectorAll('.page-thumb-card.drop-before, .page-thumb-card.drop-after').forEach((el) => {
      el.classList.remove('drop-before', 'drop-after');
    });
    return prev;
  };

  grid.addEventListener('pointerup', async (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const prev = cleanupDrag();
    if (prev && prev.fromPage !== prev.targetPage) {
      await reorderPages(prev.fromPage, prev.targetPage);
    }
  });

  grid.addEventListener('pointercancel', (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    cleanupDrag(); // Abort cleanly without reordering
  });
}

/* ---------- Sign Tab (Vault, Draw/Type/Photo BG Removal, Placement & PDFLib Burn) ---------- */

function loadSigVault() {
  try {
    const raw = localStorage.getItem(SIG_VAULT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    state.sigVault = Array.isArray(parsed)
      ? parsed.filter((s) => s && safeImgSrc(s.dataUrl))
      : [];
  } catch (_) {
    state.sigVault = [];
  }
}

function saveSigVault() {
  try {
    localStorage.setItem(SIG_VAULT_KEY, JSON.stringify(state.sigVault));
    return true;
  } catch (err) {
    showToast('Storage quota exceeded: could not save signature');
    return false;
  }
}

function renderSigVault() {
  const strip = $('sigVaultStrip');
  const countEl = $('sigCountBadge');
  countEl.textContent = String(state.sigVault.length);

  if (!state.sigVault.length) {
    strip.innerHTML = '<div class="muted" style="padding:8px 0;">No saved signatures yet. Tap "+ Add / Import Signature" above.</div>';
    return;
  }

  strip.innerHTML = state.sigVault.map((sig) => {
    const src = safeImgSrc(sig.dataUrl);
    if (!src) return '';
    return `
      <div class="sig-card${sig.id === state.activeSigId ? ' active' : ''}" data-sig-id="${esc(sig.id)}">
        <div class="sig-preview-box">
          <img src="${src}" alt="${esc(sig.label || 'Signature')}" />
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
          <button type="button" class="btn btn-sm btn-primary" data-sig-action="place" style="flex:1;min-height:30px;">Place</button>
          <button type="button" class="btn btn-sm" data-sig-action="delete" style="min-height:30px;" aria-label="Delete signature">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

let signRenderSeq = 0;
let activeSignRenderTask = null;

async function renderSignStage() {
  const canvas = $('sigPageCanvas');
  const overlay = $('sigOverlayBox');
  const overlayImg = $('sigOverlayImg');
  const convertBtn = $('btnSignConvertOfd');
  $('sigPageNum').textContent = String(state.currentPage || 1);

  const seq = ++signRenderSeq;
  cancelRenderTask(activeSignRenderTask);
  activeSignRenderTask = null;

  if (state.docKind !== 'pdf' || !state.pdfDoc) {
    if (convertBtn) convertBtn.hidden = state.docKind !== 'ofd';
    const ctx = canvas.getContext('2d');
    canvas.width = 280;
    canvas.height = 360;
    canvas.style.width = '280px';
    canvas.style.height = '360px';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 280, 360);
    ctx.fillStyle = '#6b7280';
    ctx.font = '500 13px -apple-system, sans-serif';
    ctx.fillText(state.docKind === 'ofd' ? 'Convert OFD to PDF to sign' : 'Open or create a PDF first', 44, 180);
    overlay.hidden = true;
    return;
  }
  if (convertBtn) convertBtn.hidden = true;

  const page = await state.pdfDoc.getPage(state.currentPage);
  try {
    if (seq !== signRenderSeq) return;
    const baseVp = page.getViewport({ scale: 1 });
    const cardW = ($('sigPlaceCard')?.clientWidth || $('sigStageWrap')?.clientWidth || window.innerWidth) - 28;
    const maxW = Math.min(640, Math.max(240, cardW));
    const scale = maxW / baseVp.width;
    const vp = page.getViewport({ scale });
    const cssW = Math.max(1, Math.round(vp.width));
    const cssH = Math.max(1, Math.round(vp.height));
    const dpr = clampCanvasScale(cssW, cssH, Math.min(window.devicePixelRatio || 1, 2));

    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, vp.width, vp.height);
    const task = page.render({ canvasContext: ctx, viewport: vp });
    activeSignRenderTask = task;
    try {
      await task.promise;
    } catch (err) {
      if (!isRenderCancelled(err)) throw err;
      return;
    } finally {
      if (activeSignRenderTask === task) activeSignRenderTask = null;
      ctx.restore();
    }
    if (seq !== signRenderSeq) return;
  } finally {
    try { page.cleanup(); } catch (_) {}
  }

  const activeSig = state.sigVault.find((s) => s.id === state.activeSigId);
  if (activeSig && safeImgSrc(activeSig.dataUrl)) {
    overlayImg.onload = () => syncSigOverlayPosition();
    overlayImg.src = safeImgSrc(activeSig.dataUrl);
    overlay.hidden = false;
    syncSigOverlayPosition();
  } else {
    overlay.hidden = true;
  }
}

function syncSigOverlayPosition() {
  const wrap = $('sigStageWrap');
  const overlay = $('sigOverlayBox');
  const overlayImg = $('sigOverlayImg');
  const w = Math.max(1, wrap.clientWidth || 300);
  const h = Math.max(1, wrap.clientHeight || 400);
  const effWPct = Math.min(1, Math.max(48 / w, state.sigPos.wPct));
  const boxW = Math.max(48, Math.round(w * effWPct));
  const aspect =
    overlayImg && overlayImg.naturalWidth > 0 && overlayImg.naturalHeight > 0
      ? overlayImg.naturalHeight / overlayImg.naturalWidth
      : 0.42;
  const boxH = Math.max(18, Math.min(h, Math.round(boxW * aspect)));
  const maxLeft = Math.max(0, w - boxW);
  const maxTop = Math.max(0, h - boxH);
  const left = Math.max(0, Math.min(maxLeft, Math.round(w * state.sigPos.xPct)));
  const top = Math.max(0, Math.min(maxTop, Math.round(h * state.sigPos.yPct)));
  state.sigPos.effWPct = boxW / w;
  state.sigPos.xPct = left / w;
  state.sigPos.yPct = top / h;
  overlay.style.width = `${boxW}px`;
  overlay.style.height = `${boxH}px`;
  overlay.style.left = `${left}px`;
  overlay.style.top = `${top}px`;
  $('sigScaleVal').textContent = `${Math.round(state.sigPos.wPct * 100)}%`;
}

async function applyActiveSignatureToPdf() {
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) {
      showToast('Open or create a PDF first');
      return;
    }
    const activeSig = state.sigVault.find((s) => s.id === state.activeSigId);
    if (!activeSig || !safeImgSrc(activeSig.dataUrl)) {
      showToast('Select a signature first');
      return;
    }

    pushUndoSnapshot();
    try {
      const pdfDoc = await safeLoadPdfLib(state.pdfBytes);
      const page = pdfDoc.getPage(state.currentPage - 1);
      const png = await pdfDoc.embedPng(activeSig.dataUrl);

      const rot = (((page.getRotation && page.getRotation().angle) || 0) % 360 + 360) % 360;
      const box = (page.getCropBox ? page.getCropBox() : null) || page.getMediaBox();
      const visW = (rot === 90 || rot === 270) ? box.height : box.width;
      const visH = (rot === 90 || rot === 270) ? box.width : box.height;
      const aspect = png.height / Math.max(1, png.width);
      const wPct = state.sigPos.effWPct || state.sigPos.wPct;
      const hPct = (visW * wPct * aspect) / Math.max(1, visH);

      const draw = mapVisualRectToPdfDraw(page, state.sigPos.xPct, state.sigPos.yPct, wPct, hPct);
      page.drawImage(png, {
        x: draw.x,
        y: draw.y,
        width: draw.width,
        height: draw.height,
        rotate: draw.rotate,
      });
      const nextBytes = await pdfDoc.save();
      state.activeSigId = null;
      await loadPdfBytes(nextBytes, state.filename, { resetUndo: false, dirty: true });
      renderSigVault();
      if (state.activeTab !== 'sign') await renderSignStage();
      showToast('Signature applied to PDF');
    } catch (err) {
      state.undoStack.pop();
      showToast(`Signature apply failed: ${err && err.message ? err.message : 'Unable to modify PDF'}`, 'error');
    }
  });
}

/* Signature Creator Modal (Draw / Type / Photo with White-BG Removal) */

let sigDrawHasInk = false;

function trimCanvasToDataUrl(sourceCanvas, padPx = 8) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  if (!w || !h) return '';
  const ctx = sourceCanvas.getContext('2d');
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    return sourceCanvas.toDataURL('image/png');
  }
  const cropX = Math.max(0, minX - padPx);
  const cropY = Math.max(0, minY - padPx);
  const cropW = Math.min(w - cropX, maxX - minX + 1 + padPx * 2);
  const cropH = Math.min(h - cropY, maxY - minY + 1 + padPx * 2);
  const out = document.createElement('canvas');
  out.width = Math.max(1, cropW);
  out.height = Math.max(1, cropH);
  try {
    const octx = out.getContext('2d');
    octx.drawImage(sourceCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    return out.toDataURL('image/png');
  } finally {
    out.width = 0;
    out.height = 0;
  }
}

function initSigCreatorModal() {
  const drawCanvas = $('sigDrawCanvas');
  const dctx = drawCanvas.getContext('2d');
  let activeDrawPointerId = null;
  let currentStroke = null;
  let sigDrawStrokes = []; // [{ color, pts: [{ x, y }] }]
  let padCssW = 340;
  let padCssH = 170;
  let padDpr = 1;
  let padInitialized = false;

  const redrawSigDrawPad = () => {
    dctx.setTransform(padDpr, 0, 0, padDpr, 0, 0);
    dctx.clearRect(0, 0, padCssW, padCssH);
    for (const s of sigDrawStrokes) {
      if (!s.pts || !s.pts.length) continue;
      if (s.pts.length === 1) {
        dctx.beginPath();
        dctx.arc(s.pts[0].x, s.pts[0].y, 1.5, 0, Math.PI * 2);
        dctx.fillStyle = s.color;
        dctx.fill();
      } else {
        dctx.strokeStyle = s.color;
        dctx.lineWidth = 3.0;
        dctx.lineCap = 'round';
        dctx.lineJoin = 'round';
        dctx.beginPath();
        dctx.moveTo(s.pts[0].x, s.pts[0].y);
        for (let i = 1; i < s.pts.length; i++) {
          dctx.lineTo(s.pts[i].x, s.pts[i].y);
        }
        dctx.stroke();
      }
    }
    sigDrawHasInk = sigDrawStrokes.length > 0;
  };

  const ensureDrawPadSize = ({ resetStrokes = false } = {}) => {
    const nextW = drawCanvas.clientWidth || padCssW || 340;
    const nextH = 170;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (resetStrokes) {
      sigDrawStrokes = [];
      sigDrawHasInk = false;
      currentStroke = null;
      activeDrawPointerId = null;
    }
    if (!padInitialized || resetStrokes || nextW !== padCssW || nextDpr !== padDpr) {
      padCssW = nextW;
      padCssH = nextH;
      padDpr = nextDpr;
      drawCanvas.width = Math.round(padCssW * padDpr);
      drawCanvas.height = Math.round(padCssH * padDpr);
      padInitialized = true;
    }
    redrawSigDrawPad();
  };

  $('btnNewSig').addEventListener('click', () => {
    openModal('sigModal');
    setTimeout(() => ensureDrawPadSize({ resetStrokes: true }), 20);
  });

  $('btnSigDrawClear').addEventListener('click', () => ensureDrawPadSize({ resetStrokes: true }));

  if ($('btnSigDrawUndo')) {
    $('btnSigDrawUndo').addEventListener('click', () => {
      if (sigDrawStrokes.length) {
        sigDrawStrokes.pop();
        redrawSigDrawPad();
      } else {
        showToast('Nothing to undo');
      }
    });
  }

  document.querySelectorAll('[data-sig-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sigModalMode = btn.dataset.sigMode;
      document.querySelectorAll('[data-sig-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      $('sigModeDraw').hidden = state.sigModalMode !== 'draw';
      $('sigModeType').hidden = state.sigModalMode !== 'type';
      $('sigModePhoto').hidden = state.sigModalMode !== 'photo';
      if (state.sigModalMode === 'draw') setTimeout(() => ensureDrawPadSize({ resetStrokes: false }), 20);
      if (state.sigModalMode === 'type') renderTypedSignaturePreview();
    });
  });

  document.querySelectorAll('[data-sig-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sigDrawColor = btn.dataset.sigColor;
      document.querySelectorAll('[data-sig-color]').forEach((b) => b.classList.toggle('active', b === btn));
      if (state.sigModalMode === 'type') renderTypedSignaturePreview();
    });
  });

  const getPadPt = (e) => {
    const r = drawCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  drawCanvas.addEventListener('pointerdown', (e) => {
    if (activeDrawPointerId !== null) return; // Palm / multi-touch rejection
    e.preventDefault();
    activeDrawPointerId = e.pointerId;
    try { drawCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    const pt = getPadPt(e);
    currentStroke = { color: state.sigDrawColor, pts: [pt] };
    sigDrawStrokes.push(currentStroke);
    sigDrawHasInk = true;
    dctx.setTransform(padDpr, 0, 0, padDpr, 0, 0);
    dctx.beginPath();
    dctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
    dctx.fillStyle = currentStroke.color;
    dctx.fill();
  });

  drawCanvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activeDrawPointerId || !currentStroke) return;
    const prev = currentStroke.pts[currentStroke.pts.length - 1];
    const pt = getPadPt(e);
    currentStroke.pts.push(pt);
    dctx.setTransform(padDpr, 0, 0, padDpr, 0, 0);
    dctx.strokeStyle = currentStroke.color;
    dctx.lineWidth = 3.0;
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';
    dctx.beginPath();
    dctx.moveTo(prev.x, prev.y);
    dctx.lineTo(pt.x, pt.y);
    dctx.stroke();
  });

  const stopDraw = (e) => {
    if (e && e.pointerId !== activeDrawPointerId) return;
    activeDrawPointerId = null;
    currentStroke = null;
  };
  drawCanvas.addEventListener('pointerup', stopDraw);
  drawCanvas.addEventListener('pointercancel', stopDraw);

  // Type Signature (2x retina resolution 840x220 using selected ink color)
  function renderTypedSignaturePreview() {
    const c = $('sigTypePreview');
    if (c.width !== 840 || c.height !== 220) {
      c.width = 840;
      c.height = 220;
    }
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    const name = ($('sigTypeInput').value || '').trim();
    if (!name) return;
    ctx.fillStyle = state.sigDrawColor || '#111827';
    ctx.font = 'italic 104px "Snell Roundhand", "Brush Script MT", "Georgia", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, c.width / 2, c.height / 2, c.width - 48);
  }
  $('sigTypeInput').addEventListener('input', renderTypedSignaturePreview);

  // Photo Import with automatic near-white background removal
  function processSigPhoto() {
    const img = state.sigPhotoRawImg;
    if (!img) return;
    const maxDim = 640;
    const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round((img.naturalWidth || 300) * ratio));
    const h = Math.max(1, Math.round((img.naturalHeight || 120) * ratio));

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    let outUrl = '';
    try {
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      if ($('sigRemoveBgCheck').checked) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (lum > 218 && sat < 36) {
            d[i + 3] = 0;
          } else if (lum > 185 && sat < 36) {
            d[i + 3] = Math.round(((218 - lum) / 33) * d[i + 3]);
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      outUrl = safeImgSrc(c.toDataURL('image/png'));
    } finally {
      c.width = 0;
      c.height = 0;
    }

    state.sigPhotoProcessedUrl = outUrl;
    const prev = $('sigPhotoPreview');
    if (outUrl) {
      prev.src = outUrl;
      prev.style.display = 'block';
      $('sigPhotoPlaceholder').hidden = true;
    }
  }

  const loadSigPhotoBlob = (blob) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      state.sigPhotoRawImg = img;
      processSigPhoto();
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast('Could not load signature image', 'error');
    };
    img.src = url;
  };

  $('btnPickSigPhoto').addEventListener('click', () => {
    NativeBridge.pickFiles(false, 'image/png,image/jpeg,image/webp,image/*', $('sigPhotoInput'), (items) => {
      const first = items && items[0];
      if (!first || !first.bytes || !first.bytes.byteLength) return;
      loadSigPhotoBlob(new Blob([first.bytes], { type: stripMimeParams(first.mime || 'image/png') }));
    });
  });

  $('sigPhotoInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    loadSigPhotoBlob(file);
  });

  $('sigRemoveBgCheck').addEventListener('change', processSigPhoto);

  // Save created signature into vault
  $('btnSaveCreatedSig').addEventListener('click', async () => {
    let dataUrl = '';
    let label = 'Signature';

    if (state.sigModalMode === 'draw') {
      if (!sigDrawHasInk || !sigDrawStrokes.length) {
        showToast('Please draw your signature first');
        return;
      }
      dataUrl = safeImgSrc(trimCanvasToDataUrl(drawCanvas, 10));
      label = 'Drawn Signature';
    } else if (state.sigModalMode === 'type') {
      const txt = ($('sigTypeInput').value || '').trim();
      if (!txt) {
        showToast('Please type your signature first');
        return;
      }
      renderTypedSignaturePreview();
      dataUrl = safeImgSrc(trimCanvasToDataUrl($('sigTypePreview'), 10));
      label = txt;
    } else if (state.sigModalMode === 'photo') {
      if (!state.sigPhotoProcessedUrl) {
        showToast('Please choose a signature photo first');
        return;
      }
      dataUrl = safeImgSrc(state.sigPhotoProcessedUrl);
      label = 'Photo Signature';
    }

    if (!dataUrl) {
      showToast('Invalid signature image', 'error');
      return;
    }

    const sig = {
      id: `sig_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label,
      dataUrl,
    };
    state.sigVault.unshift(sig);
    if (!saveSigVault()) {
      state.sigVault.shift();
      return;
    }
    state.activeSigId = sig.id;
    state.sigPhotoRawImg = null;
    closeModal('sigModal');
    renderSigVault();
    await renderSignStage();
    showToast('Signature saved to vault');
  });

  // Draggable overlay placement on page
  const overlay = $('sigOverlayBox');
  let drag = null;
  overlay.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    overlay.setPointerCapture(e.pointerId);
    const wrap = $('sigStageWrap').getBoundingClientRect();
    const box = overlay.getBoundingClientRect();
    drag = {
      pointerId: e.pointerId,
      wrap,
      boxW: box.width,
      boxH: box.height,
      offsetX: e.clientX - box.left,
      offsetY: e.clientY - box.top,
    };
  });
  overlay.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const w = Math.max(1, drag.wrap.width);
    const h = Math.max(1, drag.wrap.height);
    const x = Math.max(0, Math.min(w - drag.boxW, e.clientX - drag.wrap.left - drag.offsetX));
    const y = Math.max(0, Math.min(h - drag.boxH, e.clientY - drag.wrap.top - drag.offsetY));
    state.sigPos.xPct = x / w;
    state.sigPos.yPct = y / h;
    syncSigOverlayPosition();
  });
  const endSigDrag = () => { drag = null; };
  overlay.addEventListener('pointerup', endSigDrag);
  overlay.addEventListener('pointercancel', endSigDrag);

  $('sigScaleSlider').addEventListener('input', (e) => {
    state.sigPos.wPct = (Number(e.target.value) || 28) / 100;
    syncSigOverlayPosition();
  });
}

/* ---------- Grade Tab (Red-Pen Studio: 3 Styles, Tally, Ink, Highlighter, Pan, Save to PDF) ---------- */

function parseStampPoints(label) {
  const s = String(label || '').trim().replace(/\u2212/g, '-');
  if (!s) return 0;
  if (/^total\b/i.test(s)) return 0;
  if (s === '✓' || s === '✔') return 1;
  // Handle mixed half-numbers like "+1½", "-1½", "1½"
  const mixedHalf = s.match(/(?:^|[\s(\[:])([+-]?)\s*(\d+)\s*½(?:$|[\s)\]:,;])/);
  if (mixedHalf) {
    const sign = mixedHalf[1] === '-' ? -1 : 1;
    return sign * (parseInt(mixedHalf[2], 10) + 0.5);
  }
  // Handle standalone "½", "+½", "-½"
  const halfOnly = s.match(/(?:^|[\s(\[:])([+-]?)\s*½(?:$|[\s)\]:,;])/);
  if (halfOnly) {
    return halfOnly[1] === '-' ? -0.5 : 0.5;
  }
  // Signed fractions like "-1/2", "−1/2", "+1/2", "-1/4" (must run before generic signed-number match)
  const signedFrac = s.match(/(?:^|[\s(\[:])([+-])\s*(\d+(?:\.\d+)?|\.\d+)\s*\/\s*(\d+(?:\.\d+)?|\.\d+)(?:$|[\s)\]:,;])/);
  if (signedFrac) {
    const num = parseFloat(signedFrac[2]);
    const den = parseFloat(signedFrac[3]);
    return den > 0 ? (signedFrac[1] === '-' ? -1 : 1) * (num / den) : 0;
  }
  // Signed numbers including leading-dot decimals like "+.5", "-.5", "EVALUATE +4", "-2"
  const signed = s.match(/(?:^|[\s(\[:])([+-]\s*(?:\d+(?:\.\d+)?|\.\d+))/);
  if (signed) return parseFloat(signed[1].replace(/\s+/g, ''));
  // Fraction stamps like "1/2", "Q1: 2/4", "3.5/5", "ROW B: E&C 4/4: Good"
  const frac = s.match(/(?:^|[\s:(\[])(\d+(?:\.\d+)?|\.\d+)\s*\/\s*(\d+(?:\.\d+)?)(?:$|[\s)\]:,;])/);
  if (frac) return parseFloat(frac[1]);
  // A-Level UK/Cambridge STEM mark-scheme codes
  if (/^(?:d?M1|A1|B1|FT|SC)$/i.test(s)) return 1;
  if (/^(?:d?M2|A2|B2)$/i.test(s)) return 2;
  if (/^(?:d?M0|A0|B0)$/i.test(s)) return 0;
  // Standalone numeric stamp like "3", "2.5", or ".5"
  const plain = s.match(/^(\d+(?:\.\d+)?|\.\d+)$/);
  if (plain) return parseFloat(plain[1]);
  return 0;
}

function formatGradeNumber(n) {
  const rounded = Math.round((Number(n) || 0) * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(Number(rounded.toFixed(2)));
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function computeGradeTotals() {
  let pageTotal = 0;
  let docTotal = 0;
  for (const [pgKey, marks] of Object.entries(state.gradeMarks)) {
    const pgNum = Number(pgKey);
    for (const m of marks) {
      if (m.type === 'stamp' && typeof m.points === 'number') {
        docTotal += m.points;
        if (pgNum === state.currentPage) pageTotal += m.points;
      }
    }
  }
  $('gradePageTotal').textContent = formatGradeNumber(pageTotal);
  $('gradeDocTotal').textContent = formatGradeNumber(docTotal);
  return { pageTotal, docTotal };
}

function drawGradeMarksOnContext(ctx, marks, cssW, cssH) {
  for (const m of marks || []) {
    if (m.type === 'stroke' && m.pts && m.pts.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (m.tool === 'highlight') {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
        ctx.lineWidth = Math.max(14, cssW * 0.032);
      } else {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = Math.max(2.4, cssW * 0.0055);
      }
      ctx.beginPath();
      ctx.moveTo(m.pts[0].x * cssW, m.pts[0].y * cssH);
      for (let i = 1; i < m.pts.length; i++) {
        ctx.lineTo(m.pts[i].x * cssW, m.pts[i].y * cssH);
      }
      ctx.stroke();
      ctx.restore();
    } else if (m.type === 'stamp') {
      ctx.save();
      const fontSize = Math.max(14, Math.round(cssW * (m.isTotal ? 0.044 : 0.036)));
      ctx.font = `800 ${fontSize}px -apple-system, "PingFang SC", sans-serif`;
      const textW = ctx.measureText(m.text).width;
      const padX = fontSize * 0.48;
      const padY = fontSize * 0.28;
      const boxW = textW + padX * 2;
      const boxH = fontSize + padY * 2;
      const cx = m.x * cssW;
      const cy = m.y * cssH;
      const rx = cx - boxW / 2;
      const ry = cy - boxH / 2;

      if (m.style === 'badge') {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        drawRoundedRect(ctx, rx, ry, boxW, boxH, 7);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
      } else if (m.style === 'outline') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
        ctx.beginPath();
        drawRoundedRect(ctx, rx, ry, boxW, boxH, 7);
        ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
      } else {
        ctx.fillStyle = '#dc2626';
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.text, cx, cy + 1);
      ctx.restore();
    }
  }
}

let gradeOverlayCssW = 320;
let gradeOverlayCssH = 440;
let gradeOverlayDpr = 1;
let gradeRenderSeq = 0;
let activeGradeRenderTask = null;

function redrawGradeOverlay() {
  const overlay = $('gradeOverlayCanvas');
  if (!overlay || !overlay.width || !overlay.height) {
    computeGradeTotals();
    return;
  }
  const ctx = overlay.getContext('2d');
  ctx.setTransform(gradeOverlayDpr, 0, 0, gradeOverlayDpr, 0, 0);
  ctx.clearRect(0, 0, gradeOverlayCssW, gradeOverlayCssH);

  const marks = state.gradeMarks[state.currentPage] || [];
  drawGradeMarksOnContext(ctx, marks, gradeOverlayCssW, gradeOverlayCssH);
  computeGradeTotals();
}

function drawIncrementalGradeSegment(tool, p1, p2) {
  const overlay = $('gradeOverlayCanvas');
  if (!overlay || !overlay.width || !overlay.height) return;
  const ctx = overlay.getContext('2d');
  ctx.save();
  ctx.setTransform(gradeOverlayDpr, 0, 0, gradeOverlayDpr, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (tool === 'highlight') {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.30)';
    ctx.lineWidth = Math.max(14, gradeOverlayCssW * 0.032);
  } else {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = Math.max(2.4, gradeOverlayCssW * 0.0055);
  }
  ctx.beginPath();
  ctx.moveTo(p1.x * gradeOverlayCssW, p1.y * gradeOverlayCssH);
  ctx.lineTo(p2.x * gradeOverlayCssW, p2.y * gradeOverlayCssH);
  ctx.stroke();
  ctx.restore();
}

function syncGradeOverlayInteractionMode() {
  const overlay = $('gradeOverlayCanvas');
  if (!overlay) return;
  const isPan = state.gradeTool === 'pan';
  overlay.style.pointerEvents = isPan ? 'none' : 'auto';
  overlay.style.touchAction = isPan ? 'pan-x pan-y' : 'none';
}

async function renderGradeStage() {
  const empty = $('gradeEmpty');
  const wrap = $('gradeStageWrap');
  const baseCanvas = $('gradeBaseCanvas');
  const overlay = $('gradeOverlayCanvas');
  const convertBtn = $('btnGradeConvertOfd');

  const seq = ++gradeRenderSeq;
  cancelRenderTask(activeGradeRenderTask);
  activeGradeRenderTask = null;

  if (state.docKind !== 'pdf' || !state.pdfDoc) {
    empty.hidden = false;
    wrap.hidden = true;
    if (convertBtn) convertBtn.hidden = state.docKind !== 'ofd';
    $('gradePageLabel').textContent = '0 / 0';
    computeGradeTotals();
    return;
  }

  empty.hidden = true;
  wrap.hidden = false;
  if (convertBtn) convertBtn.hidden = true;
  $('gradePageLabel').textContent = `${state.currentPage} / ${state.pageCount}`;

  const page = await state.pdfDoc.getPage(state.currentPage);
  try {
    if (seq !== gradeRenderSeq) return;
    const baseVp = page.getViewport({ scale: 1 });
    const stageW = Math.max(260, ($('gradeStage').clientWidth || window.innerWidth) - 28);
    const scale = Math.min(2.2, stageW / baseVp.width);
    const vp = page.getViewport({ scale });
    const cssW = Math.max(1, Math.round(vp.width));
    const cssH = Math.max(1, Math.round(vp.height));
    const dpr = clampCanvasScale(cssW, cssH, Math.min(window.devicePixelRatio || 1, 2));

    baseCanvas.width = Math.max(1, Math.round(cssW * dpr));
    baseCanvas.height = Math.max(1, Math.round(cssH * dpr));
    baseCanvas.style.width = `${cssW}px`;
    baseCanvas.style.height = `${cssH}px`;

    // Resize gradeOverlayCanvas ONLY here (not on every pointermove)
    gradeOverlayCssW = cssW;
    gradeOverlayCssH = cssH;
    gradeOverlayDpr = dpr;
    overlay.width = baseCanvas.width;
    overlay.height = baseCanvas.height;
    overlay.style.width = `${cssW}px`;
    overlay.style.height = `${cssH}px`;
    syncGradeOverlayInteractionMode();

    const ctx = baseCanvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, vp.width, vp.height);
    const task = page.render({ canvasContext: ctx, viewport: vp });
    activeGradeRenderTask = task;
    try {
      await task.promise;
    } catch (err) {
      if (!isRenderCancelled(err)) throw err;
      return;
    } finally {
      if (activeGradeRenderTask === task) activeGradeRenderTask = null;
      ctx.restore();
    }
    if (seq !== gradeRenderSeq) return;
  } finally {
    try { page.cleanup(); } catch (_) {}
  }

  redrawGradeOverlay();
}

function addGradeStamp(text, xNorm, yNorm, { isTotal = false } = {}) {
  if (state.docKind !== 'pdf') {
    showToast('Open or create a PDF first');
    return false;
  }
  if (!state.gradeMarks[state.currentPage]) state.gradeMarks[state.currentPage] = [];
  state.gradeMarks[state.currentPage].push({
    type: 'stamp',
    text: String(text || '+1'),
    style: state.gradeStyle,
    x: xNorm,
    y: yNorm,
    points: isTotal ? 0 : parseStampPoints(text),
    isTotal,
  });
  state.dirty = true;
  updateTopBar();
  redrawGradeOverlay();
  return true;
}

async function saveGradeMarksToPdf({ silent = false } = {}) {
  return await withPdfMutationLock(async () => {
    if (!(await ensurePdfForEditing())) {
      if (!silent) showToast('Open or create a PDF first');
      return false;
    }
    const markedPages = Object.keys(state.gradeMarks).filter((k) => (state.gradeMarks[k] || []).length > 0);
    if (!markedPages.length) {
      if (!silent) showToast('No grading marks to save');
      return false;
    }

    pushUndoSnapshot();
    const offscreen = document.createElement('canvas');
    try {
      const pdfDoc = await safeLoadPdfLib(state.pdfBytes);

      for (const pgKey of markedPages) {
        const pgIdx = Number(pgKey) - 1;
        if (pgIdx < 0 || pgIdx >= pdfDoc.getPageCount()) continue;
        const page = pdfDoc.getPage(pgIdx);
        const draw = mapVisualRectToPdfDraw(page, 0, 0, 1, 1);
        const scale = Math.min(
          clampCanvasScale(draw.visW, draw.visH, 2),
          4096 / Math.max(1, draw.visW, draw.visH)
        );
        offscreen.width = Math.max(1, Math.round(draw.visW * scale));
        offscreen.height = Math.max(1, Math.round(draw.visH * scale));
        const ctx = offscreen.getContext('2d');
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.clearRect(0, 0, draw.visW, draw.visH);
        drawGradeMarksOnContext(ctx, state.gradeMarks[pgKey], draw.visW, draw.visH);

        const png = await pdfDoc.embedPng(offscreen.toDataURL('image/png'));
        page.drawImage(png, {
          x: draw.x,
          y: draw.y,
          width: draw.width,
          height: draw.height,
          rotate: draw.rotate,
        });
      }

      const nextBytes = await pdfDoc.save();
      state.gradeMarks = {};
      await loadPdfBytes(nextBytes, state.filename, { resetUndo: false, dirty: true });
      if (!silent) showToast('Saved Red-Pen marks into PDF');
      return true;
    } catch (err) {
      state.undoStack.pop();
      showToast(`Failed to save marks: ${err && err.message ? err.message : 'Unable to modify PDF'}`, 'error');
      return false;
    } finally {
      offscreen.width = 0;
      offscreen.height = 0;
    }
  });
}

const MOBILE_CURRICULUM_STAMPS = {
  ib: ['+1', '+2', '+3', '+4', '1/2', '2/2', '✓', '✗', '?', 'EVALUATE +4', 'AO1', 'AO2', 'AO3', 'AO4'],
  alevel: ['+1', '+2', 'K', 'APP', 'AN', 'EVAL', 'L1', 'L2', 'L3', 'L4', 'M1', 'A1', 'B1', 'A*', 'A', 'B', '✓', '✗'],
  ap: ['+1', '+2', '1/1', '0/1', 'TH', 'CTX', 'E&C', 'HIPP', 'O/E', 'SOPH', 'AP 5', 'AP 4', 'AP 3', 'AP 2', 'AP 1', '✓', '✗'],
};

function renderMobileGradeStamps() {
  const wrap = $('gradeStampChips');
  if (!wrap) return;
  const curr = MOBILE_CURRICULUM_STAMPS[state.gradeCurriculum] ? state.gradeCurriculum : 'ib';
  const list = MOBILE_CURRICULUM_STAMPS[curr];
  if (!list.includes(state.activeStamp)) {
    state.activeStamp = list[0] || '+1';
  }
  wrap.innerHTML = '';
  for (const lbl of list) {
    const btn = document.createElement('button');
    const isActive = state.activeStamp === lbl;
    btn.type = 'button';
    btn.className = 'stamp-chip' + (isActive ? ' active' : '');
    btn.dataset.stamp = lbl;
    btn.dir = 'ltr';
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.setAttribute('data-no-i18n', 'true');
    btn.textContent = lbl;
    btn.addEventListener('click', () => {
      state.activeStamp = lbl;
      state.gradeTool = 'stamp';
      wrap.querySelectorAll('[data-stamp]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      document.querySelectorAll('[data-grade-tool]').forEach((b) => {
        const on = b.dataset.gradeTool === 'stamp';
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      syncGradeOverlayInteractionMode();
    });
    wrap.appendChild(btn);
  }
  document.querySelectorAll('[data-grade-curr]').forEach((b) => {
    const on = b.dataset.gradeCurr === curr;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const bar = $('gradeStampsBar');
  if (bar) bar.scrollLeft = 0;
}

function initGradeInteractions() {
  try {
    const savedCurr = localStorage.getItem('pdf_ofd_grade_curriculum');
    if (savedCurr && MOBILE_CURRICULUM_STAMPS[savedCurr]) state.gradeCurriculum = savedCurr;
  } catch (_) {}
  try {
    const savedStyle = localStorage.getItem('pdf_ofd_grade_stamp_style');
    if (savedStyle === 'badge' || savedStyle === 'outline' || savedStyle === 'plain') {
      state.gradeStyle = savedStyle;
    }
  } catch (_) {}

  document.querySelectorAll('[data-grade-curr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.gradeCurr;
      if (!MOBILE_CURRICULUM_STAMPS[next]) return;
      state.gradeCurriculum = next;
      try { localStorage.setItem('pdf_ofd_grade_curriculum', next); } catch (_) {}
      renderMobileGradeStamps();
      showToast(`Grading curriculum: ${next === 'alevel' ? 'A-Levels' : (next === 'ap' ? 'AP' : 'IB')}`);
    });
  });

  const syncToolBtns = () => {
    document.querySelectorAll('[data-grade-tool]').forEach((b) => {
      const on = b.dataset.gradeTool === state.gradeTool;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };
  syncToolBtns();
  document.querySelectorAll('[data-grade-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gradeTool = btn.dataset.gradeTool;
      syncToolBtns();
      syncGradeOverlayInteractionMode();
    });
  });

  const syncStyleBtns = () => {
    document.querySelectorAll('[data-grade-style]').forEach((b) => {
      const on = b.dataset.gradeStyle === state.gradeStyle;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };
  syncStyleBtns();
  document.querySelectorAll('[data-grade-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextStyle = btn.dataset.gradeStyle;
      if (nextStyle !== 'badge' && nextStyle !== 'outline' && nextStyle !== 'plain') return;
      state.gradeStyle = nextStyle;
      try { localStorage.setItem('pdf_ofd_grade_stamp_style', nextStyle); } catch (_) {}
      syncStyleBtns();
    });
  });

  renderMobileGradeStamps();

  $('btnUseCustomStamp').addEventListener('click', () => {
    const val = ($('customStampInput').value || '').trim();
    if (!val) {
      showToast('Enter custom stamp text');
      return;
    }
    state.activeStamp = val;
    state.gradeTool = 'stamp';
    document.querySelectorAll('[data-stamp]').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    syncToolBtns();
    syncGradeOverlayInteractionMode();
    showToast(`Stamp ready: ${val}`);
  });

  $('customStampInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('btnUseCustomStamp').click();
    }
  });

  $('btnStampTotal').addEventListener('click', () => {
    const { docTotal } = computeGradeTotals();
    const label = `TOTAL: ${formatGradeNumber(docTotal)}`;
    if (addGradeStamp(label, 0.80, 0.08, { isTotal: true })) {
      showToast(`Stamped ${label}`);
    }
  });

  $('btnGradeUndo').addEventListener('click', () => {
    const arr = state.gradeMarks[state.currentPage];
    if (arr && arr.length) {
      arr.pop();
      if (!hasUnsavedGradeMarks() && !state.nonGradeDirty) {
        state.dirty = false;
        updateTopBar();
      }
      redrawGradeOverlay();
    } else {
      showToast('No marks to undo on this page');
    }
  });

  $('btnGradeClear').addEventListener('click', () => {
    const cur = state.gradeMarks[state.currentPage] || [];
    if (!cur.length) {
      showToast('No marks to clear on this page');
      return;
    }
    if (!window.confirm(translateString('Clear all Red-Pen marks on this page?'))) return;
    state.gradeMarks[state.currentPage] = [];
    if (!hasUnsavedGradeMarks() && !state.nonGradeDirty) {
      state.dirty = false;
      updateTopBar();
    }
    redrawGradeOverlay();
  });

  $('btnGradeSave').addEventListener('click', () => saveGradeMarksToPdf());

  $('btnGradePrevPg').addEventListener('click', async () => {
    if (state.currentPage > 1) {
      state.currentPage--;
      await renderGradeStage();
    }
  });
  $('btnGradeNextPg').addEventListener('click', async () => {
    if (state.currentPage < state.pageCount) {
      state.currentPage++;
      await renderGradeStage();
    }
  });

  // Canvas pointer events for stamps and freehand pen / highlighter
  const overlay = $('gradeOverlayCanvas');
  let activeStroke = null;

  overlay.addEventListener('pointerdown', (e) => {
    if (state.docKind !== 'pdf' || state.gradeTool === 'pan') return;
    if (activeStroke) return;
    e.preventDefault();
    const r = overlay.getBoundingClientRect();
    const xNorm = Math.max(0.02, Math.min(0.98, (e.clientX - r.left) / Math.max(1, r.width)));
    const yNorm = Math.max(0.02, Math.min(0.98, (e.clientY - r.top) / Math.max(1, r.height)));

    if (state.gradeTool === 'stamp') {
      addGradeStamp(state.activeStamp, xNorm, yNorm);
      return;
    }

    try { overlay.setPointerCapture(e.pointerId); } catch (_) {}
    if (!state.gradeMarks[state.currentPage]) state.gradeMarks[state.currentPage] = [];
    activeStroke = {
      type: 'stroke',
      tool: state.gradeTool,
      pointerId: e.pointerId,
      pts: [{ x: xNorm, y: yNorm }],
    };
    state.gradeMarks[state.currentPage].push(activeStroke);
  });

  overlay.addEventListener('pointermove', (e) => {
    if (!activeStroke || e.pointerId !== activeStroke.pointerId) return;
    const r = overlay.getBoundingClientRect();
    const xNorm = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    const yNorm = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
    const prevPt = activeStroke.pts[activeStroke.pts.length - 1];
    const nextPt = { x: xNorm, y: yNorm };
    activeStroke.pts.push(nextPt);
    drawIncrementalGradeSegment(activeStroke.tool, prevPt, nextPt);
  });

  const endStroke = (e) => {
    if (!activeStroke || e.pointerId !== activeStroke.pointerId) return;
    const finished = activeStroke;
    activeStroke = null;
    const pageArr = state.gradeMarks[state.currentPage];
    if (finished.pts.length < 2) {
      if (pageArr && pageArr[pageArr.length - 1] === finished) {
        pageArr.pop();
      }
      return;
    }
    state.dirty = true;
    updateTopBar();
    redrawGradeOverlay();
  };
  overlay.addEventListener('pointerup', endStroke);
  overlay.addEventListener('pointercancel', endStroke);
}

/* ---------- OFD / Chinese e-Fapiao Tab & Ledger ---------- */

function renderOfdTab() {
  const card = $('ofdActiveCard');
  if (!state.ofdDoc || !state.ofdDoc.invoice) {
    card.innerHTML = '<p class="muted">Open any Chinese e-Fapiao (.ofd or .xml) to extract invoice fields, render offline, convert to PDF, or add to your Reimbursement Ledger.</p>';
  } else {
    const inv = state.ofdDoc.invoice;
    card.innerHTML = `
      <div class="row-wrap" style="justify-content:space-between;margin-bottom:8px;">
        <div>
          <strong data-no-i18n="true">${esc(inv.invoiceType || 'Electronic Fapiao')}</strong>
          <div class="muted" data-no-i18n="true">${esc(state.ofdDoc.filename)}</div>
        </div>
        <div class="money-big" data-no-i18n="true">¥${esc(Number(inv.total || 0).toFixed(2))}</div>
      </div>
      <div class="fapiao-grid">
        <div class="fapiao-field"><div class="fapiao-label">Invoice #</div><div class="fapiao-val" data-no-i18n="true">${esc(inv.invoiceNumber || '-')}</div></div>
        <div class="fapiao-field"><div class="fapiao-label">Issue Date</div><div class="fapiao-val" data-no-i18n="true">${esc(inv.issueDate || '-')}</div></div>
        <div class="fapiao-field full"><div class="fapiao-label">Buyer</div><div class="fapiao-val" data-no-i18n="true">${esc(inv.buyerName || '-')} ${inv.buyerTaxId ? `(${esc(inv.buyerTaxId)})` : ''}</div></div>
        <div class="fapiao-field full"><div class="fapiao-label">Seller</div><div class="fapiao-val" data-no-i18n="true">${esc(inv.sellerName || '-')} ${inv.sellerTaxId ? `(${esc(inv.sellerTaxId)})` : ''}</div></div>
        <div class="fapiao-field"><div class="fapiao-label">Subtotal</div><div class="fapiao-val" data-no-i18n="true">¥${esc(Number(inv.subtotal || 0).toFixed(2))}</div></div>
        <div class="fapiao-field"><div class="fapiao-label">Tax</div><div class="fapiao-val" data-no-i18n="true">¥${esc(Number(inv.tax || 0).toFixed(2))}</div></div>
        ${inv.itemDescription ? `<div class="fapiao-field full"><div class="fapiao-label">Item / Description</div><div class="fapiao-val" data-no-i18n="true">${esc(inv.itemDescription)}</div></div>` : ''}
        ${inv.itinerary ? `<div class="fapiao-field full"><div class="fapiao-label">Flight / Train Itinerary</div><div class="fapiao-val" data-no-i18n="true">${esc(inv.itinerary)}</div></div>` : ''}
      </div>
      <div class="row-wrap" style="margin-top:12px;">
        <button class="btn btn-ok" id="btnAddFapiaoLedger">Save to Fapiao Ledger</button>
        <button class="btn btn-primary" id="btnOfdConvertToPdf">Convert OFD to PDF</button>
        <button class="btn" id="btnOfdPreviewCanvas">View Page</button>
      </div>
    `;

    $('btnAddFapiaoLedger').addEventListener('click', () => {
      const res = addFapiaoToLedger(inv);
      renderLedgerList();
      if (res.duplicate) showToast('Duplicate invoice already in Fapiao Ledger');
      else if (res.saved === false) showToast('Storage quota exceeded: could not save Fapiao Ledger');
      else showToast('Added invoice to Fapiao Ledger');
    });

    $('btnOfdConvertToPdf').addEventListener('click', convertActiveOfdToPdf);
    $('btnOfdPreviewCanvas').addEventListener('click', () => switchTab('view'));
  }
  renderLedgerList();
}

function renderLedgerList() {
  const ledger = loadFapiaoLedger();
  const totals = getFapiaoLedgerTotals(ledger);
  $('ledgerCount').textContent = String(totals.count);
  $('ledgerSubTax').textContent = `¥${totals.subtotal.toFixed(2)} / ¥${totals.tax.toFixed(2)}`;
  $('ledgerTotal').textContent = `¥${totals.total.toFixed(2)}`;

  const listEl = $('ledgerList');
  if (!ledger.length) {
    listEl.innerHTML = '<p class="muted" style="margin:6px 0;">Ledger is empty. Open an .ofd or .xml invoice and tap "Save to Fapiao Ledger".</p>';
    return;
  }

  listEl.innerHTML = ledger.map((item) => `
    <div class="list-item">
      <div class="list-item-main">
        <div class="list-item-title" data-no-i18n="true">${esc(item.sellerName || item.sourceFile || 'Invoice')} · ¥${esc(Number(item.total || 0).toFixed(2))}</div>
        <div class="list-item-meta" data-no-i18n="true">${esc(item.invoiceNumber || 'No #')} · ${esc(item.issueDate || '-')} · ${esc(item.itemDescription || item.itinerary || '')}</div>
      </div>
      <button type="button" class="btn btn-sm" data-del-fapiao="${esc(item.id)}" aria-label="Delete invoice">✕</button>
    </div>
  `).join('');
}

async function convertActiveOfdToPdf() {
  if (!state.ofdDoc) return false;
  return await withPdfMutationLock(async () => {
    try {
      showToast('Converting OFD to PDF…');
      const bytes = await exportOfdToPdfBytes(state.ofdDoc);
      const pdfName = `${(state.filename || 'invoice').replace(/\.(ofd|xml)$/i, '')}.pdf`;
      await loadPdfBytes(bytes, pdfName, { resetUndo: true, dirty: true, switchToView: true });
      showToast(`Converted to ${pdfName}`);
      return true;
    } catch (err) {
      showToast(`Conversion failed: ${err && err.message ? err.message : err}`, 'error');
      return false;
    }
  });
}

/* ---------- Combine Files Modal ---------- */

function renderCombineQueue() {
  const host = $('combineQueueList');
  if (!state.combineQueue.length) {
    host.innerHTML = '<p class="muted">Add 2 or more PDF or image files to merge into a single PDF locally.</p>';
    return;
  }
  host.innerHTML = state.combineQueue.map((item, idx) => `
    <div class="list-item">
      <div class="list-item-main">
        <div class="list-item-title" data-no-i18n="true">${idx + 1}. ${esc(item.name)}</div>
        <div class="list-item-meta" data-no-i18n="true">${esc(item.kind.toUpperCase())} · ${Math.max(1, Math.round(item.bytes.byteLength / 1024))} KB</div>
      </div>
      <button type="button" class="btn btn-sm" data-rm-combine="${idx}" aria-label="Remove">✕</button>
    </div>
  `).join('');
}

async function runCombineQueue() {
  if (!state.combineQueue.length) {
    showToast('Add files first');
    return;
  }
  if (!confirmDiscardDirtyIfNeeded()) return;
  return await withPdfMutationLock(async () => {
    try {
      stopTtsIfActive();
      const merged = await window.PDFLib.PDFDocument.create();
      for (const item of state.combineQueue) {
        let srcBytes = item.bytes;
        if (item.kind === 'img') {
          srcBytes = await imageBytesToPdfBytes(item.bytes, item.mime, item.name);
        }
        const srcDoc = await safeLoadPdfLib(srcBytes);
        const copied = await merged.copyPages(srcDoc, srcDoc.getPageIndices());
        copied.forEach((pg) => merged.addPage(pg));
      }
      const outBytes = await merged.save();
      state.combineQueue = [];
      closeModal('combineModal');
      await loadPdfBytes(outBytes, 'Combined_Document.pdf', { resetUndo: true, dirty: true, switchToView: true });
      showToast(`Combined into ${state.pageCount}-page PDF`);
    } catch (err) {
      showToast(`Combine failed: ${err && err.message ? err.message : err}`, 'error');
    }
  });
}

/* ---------- Pinch-to-Zoom on Viewer Stage ---------- */

function initViewerPinchZoom() {
  const stage = $('viewerStage');
  const frame = $('viewerCanvasFrame');
  let startDist = 0;
  let startZoom = 1;
  let pinchRatio = 1;
  let focalXInStage = 0;
  let focalYInStage = 0;
  let contentX = 0;
  let contentY = 0;

  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      startDist = Math.hypot(dx, dy);
      startZoom = state.zoom;
      pinchRatio = 1;
      const stageRect = stage.getBoundingClientRect();
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      focalXInStage = midX - stageRect.left;
      focalYInStage = midY - stageRect.top;
      contentX = stage.scrollLeft + focalXInStage;
      contentY = stage.scrollTop + focalYInStage;
      if (frame) frame.style.transformOrigin = 'top center';
    }
  }, { passive: false });

  stage.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && startDist > 10) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextZoom = Math.max(0.4, Math.min(3.5, startZoom * (dist / startDist)));
      pinchRatio = nextZoom / Math.max(0.01, startZoom);
      if (frame) {
        frame.style.transform = `scale(${pinchRatio.toFixed(4)})`;
      }
      $('zoomLabel').textContent = `${Math.round(nextZoom * 100)}%`;
    }
  }, { passive: false });

  const endPinch = async () => {
    if (startDist > 0) {
      const ratio = pinchRatio;
      const nextZoom = Math.max(0.4, Math.min(3.5, startZoom * ratio));
      const savedContentX = contentX;
      const savedContentY = contentY;
      const savedFocalX = focalXInStage;
      const savedFocalY = focalYInStage;
      startDist = 0;
      pinchRatio = 1;
      if (frame) {
        frame.style.transform = '';
      }
      if (Math.abs(ratio - 1) < 0.02) {
        $('zoomLabel').textContent = `${Math.round(state.zoom * 100)}%`;
        return;
      }
      state.fitWidth = false;
      state.zoom = nextZoom;
      await renderViewerPage();
      stage.scrollLeft = Math.max(0, Math.round(savedContentX * ratio - savedFocalX));
      stage.scrollTop = Math.max(0, Math.round(savedContentY * ratio - savedFocalY));
    }
  };

  stage.addEventListener('touchend', endPinch, { passive: false });
  stage.addEventListener('touchcancel', endPinch, { passive: false });
}

/* ---------- Bootstrap & Event Wiring ---------- */

function wireEvents() {
  // Bottom navigation
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Theme toggle
  $('btnThemeToggle').addEventListener('click', () => {
    const next = document.body.classList.contains('light') ? 'dark' : 'light';
    applyTheme(next);
  });

  // Modal close buttons & backdrop click
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });

  // Save / Share Modal
  $('btnSaveShare').addEventListener('click', () => {
    if (state.docKind === 'none') {
      showToast('Open or create a document first');
      return;
    }
    const base = state.filename || 'Document.pdf';
    $('saveFilenameInput').value = base.endsWith('.pdf') ? base : `${base.replace(/\.[^.]+$/, '')}.pdf`;
    $('btnDoExportOfdPdf').hidden = state.docKind !== 'ofd';
    openModal('saveModal');
  });

  $('btnDoSaveLocal').addEventListener('click', async () => {
    if (saveInProgress) return;
    const outName = ($('saveFilenameInput').value || 'Document.pdf').trim();
    if (state.docKind === 'pdf' && state.pdfBytes) {
      if (hasUnsavedGradeMarks()) {
        const ok = await saveGradeMarksToPdf({ silent: true });
        if (!ok) return;
      }
      const mode = await NativeBridge.saveFile(outName, 'application/pdf', state.pdfBytes, { clearDirty: true });
      if (mode === 'native' || mode === 'browser' || mode === 'share') closeModal('saveModal');
      if (mode === 'browser') {
        state.dirty = false;
        state.nonGradeDirty = false;
        updateTopBar();
        showToast(`Saved ${outName}`);
      }
    } else if (state.docKind === 'ofd' && state.ofdDoc) {
      const bytes = await exportOfdToPdfBytes(state.ofdDoc);
      const mode = await NativeBridge.saveFile(outName, 'application/pdf', bytes, { clearDirty: true });
      if (mode === 'native' || mode === 'browser' || mode === 'share') closeModal('saveModal');
      if (mode === 'browser') {
        showToast(`Exported ${outName}`);
      }
    }
  });

  $('btnDoShareNative').addEventListener('click', async () => {
    if (saveInProgress) return;
    const outName = ($('saveFilenameInput').value || 'Document.pdf').trim();
    if (state.docKind === 'pdf' && state.pdfBytes && hasUnsavedGradeMarks()) {
      const ok = await saveGradeMarksToPdf({ silent: true });
      if (!ok) return;
    }
    let bytes = state.pdfBytes;
    if (state.docKind === 'ofd' && state.ofdDoc) {
      bytes = await exportOfdToPdfBytes(state.ofdDoc);
    }
    if (bytes) {
      const mode = await NativeBridge.shareFile(outName, 'application/pdf', bytes);
      if (mode === 'native' || mode === 'browser' || mode === 'share') closeModal('saveModal');
      if (mode === 'browser') {
        showToast(`Saved ${outName}`);
      } else if (mode === 'share') {
        showToast(`Shared ${outName}`);
      }
    }
  });

  $('btnDoExportOfdPdf').addEventListener('click', async () => {
    if (saveInProgress || !state.ofdDoc) return;
    const outName = ($('saveFilenameInput').value || `${(state.filename || 'invoice').replace(/\.(ofd|xml)$/i, '')}.pdf`).trim();
    const converted = await convertActiveOfdToPdf();
    if (!converted) return;
    if (state.docKind === 'pdf' && state.pdfBytes) {
      const mode = await NativeBridge.saveFile(outName, 'application/pdf', state.pdfBytes, { clearDirty: true });
      if (mode === 'native' || mode === 'browser' || mode === 'share') closeModal('saveModal');
      if (mode === 'browser') {
        state.dirty = false;
        state.nonGradeDirty = false;
        updateTopBar();
        showToast(`Saved ${outName}`);
      }
    }
  });

  // About modal
  $('btnOpenAbout').addEventListener('click', () => {
    const b = getRawBridge();
    if (b && (b.kind === 'ios' || b.kind === 'chromeos')) {
      const aboutEl = $('aboutModal');
      if (aboutEl) {
        const titleNode = $('aboutAppTitle') || Array.from(aboutEl.querySelectorAll('div')).find((d) => d.textContent.trim() === 'PDF-OFD Pro Mobile');
        if (titleNode) {
          titleNode.textContent = b.kind === 'ios'
            ? 'PDF-OFD Pro for iOS & iPadOS'
            : 'PDF-OFD Pro for Chromebook (ChromeOS)';
        }
      }
    }
    $('aboutPlatformInfo').textContent = NativeBridge.getPlatformInfo();
    openModal('aboutModal');
  });

  // Files Tab buttons
  const openAnyFile = () =>
    NativeBridge.pickFiles(false, '.pdf,.ofd,.xml,image/*', $('openFileInput'), async (items) => {
      const first = items && items[0];
      if (first) await openFileBuffer(first.name, first.mime, first.bytes);
    });
  $('btnFilesOpen').addEventListener('click', openAnyFile);
  $('btnEmptyOpen').addEventListener('click', openAnyFile);

  $('openFileInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    await openFileBuffer(file.name, file.type, buf);
  });

  $('btnFilesBlank').addEventListener('click', () => createBlankPdf(true));
  $('btnEmptyBlank').addEventListener('click', () => createBlankPdf(true));
  $('btnPagesCreateBlank').addEventListener('click', async () => {
    await createBlankPdf(false);
  });
  $('btnGradeCreateBlank').addEventListener('click', async () => {
    await createBlankPdf(false);
  });

  // Optional OFD-to-PDF conversion buttons inside Pages / Sign / Grade empty states
  if ($('btnPagesConvertOfd')) {
    $('btnPagesConvertOfd').addEventListener('click', async () => {
      await withPdfMutationLock(() => ensurePdfForEditing());
    });
  }
  if ($('btnSignConvertOfd')) {
    $('btnSignConvertOfd').addEventListener('click', async () => {
      await withPdfMutationLock(() => ensurePdfForEditing());
    });
  }
  if ($('btnGradeConvertOfd')) {
    $('btnGradeConvertOfd').addEventListener('click', async () => {
      await withPdfMutationLock(() => ensurePdfForEditing());
    });
  }

  $('btnFilesOpenOfd').addEventListener('click', () => switchTab('ofd'));
  $('btnClearRecent').addEventListener('click', () => {
    try { localStorage.removeItem(RECENT_KEY); } catch (_) {}
    renderRecentFiles();
    showToast('Cleared recent files list');
  });

  const handleRecentTap = (e) => {
    const item = e.target.closest('.list-item[data-recent-name]');
    if (!item) return;
    const name = item.dataset.recentName || 'this file';
    const kind = getRawBridge()?.kind || 'web';
    if (kind === 'ios') {
      showToast(`For device privacy, iOS sandbox requires re-selecting "${name}" via Open PDF / OFD / XML.`);
    } else if (kind === 'chromeos' || kind === 'web') {
      showToast(`For browser privacy, please re-select "${name}" via Open PDF / OFD / XML.`);
    } else {
      showToast(`For device privacy, please re-select "${name}" via Open PDF / OFD / XML.`);
    }
  };
  $('recentFilesList').addEventListener('click', handleRecentTap);
  $('recentFilesList').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const item = e.target.closest('.list-item[data-recent-name]');
      if (item) {
        e.preventDefault();
        handleRecentTap(e);
      }
    }
  });

  // Combine Modal
  $('btnFilesCombine').addEventListener('click', () => {
    renderCombineQueue();
    openModal('combineModal');
  });
  $('btnCombineAddFiles').addEventListener('click', () => {
    NativeBridge.pickFiles(true, '.pdf,image/*', $('combineFileInput'), (items) => {
      for (const f of items || []) {
        const isPdf = /\.pdf$/i.test(f.name || '') || /pdf/i.test(f.mime || '');
        state.combineQueue.push({
          name: f.name || (isPdf ? 'document.pdf' : 'image.png'),
          kind: isPdf ? 'pdf' : 'img',
          mime: stripMimeParams(f.mime || (isPdf ? 'application/pdf' : 'image/png')),
          bytes: f.bytes,
        });
      }
      renderCombineQueue();
    });
  });
  $('combineFileInput').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const isPdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf';
      state.combineQueue.push({
        name: f.name,
        kind: isPdf ? 'pdf' : 'img',
        mime: f.type || (isPdf ? 'application/pdf' : 'image/png'),
        bytes,
      });
    }
    renderCombineQueue();
  });
  $('combineQueueList').addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm-combine]');
    if (!rm) return;
    state.combineQueue.splice(Number(rm.dataset.rmCombine), 1);
    renderCombineQueue();
  });
  $('btnCombineRun').addEventListener('click', runCombineQueue);

  // View Tab controls
  $('btnZoomOut').addEventListener('click', () => {
    state.fitWidth = false;
    state.zoom = Math.max(0.4, Number((state.zoom - 0.15).toFixed(2)));
    renderViewerPage();
  });
  $('btnZoomIn').addEventListener('click', () => {
    state.fitWidth = false;
    state.zoom = Math.min(3.5, Number((state.zoom + 0.15).toFixed(2)));
    renderViewerPage();
  });
  $('btnZoomFit').addEventListener('click', () => {
    state.fitWidth = true;
    renderViewerPage();
  });
  $('btnBannerOfdToPdf').addEventListener('click', convertActiveOfdToPdf);

  $('btnPrevPage').addEventListener('click', () => {
    if (state.currentPage > 1) {
      state.currentPage--;
      renderViewerPage();
    }
  });
  $('btnNextPage').addEventListener('click', () => {
    if (state.currentPage < state.pageCount) {
      state.currentPage++;
      renderViewerPage();
    }
  });

  let scrubberRafId = 0;
  let scrubberPendingPage = null;
  $('pageScrubber').addEventListener('input', (e) => {
    const target = Number(e.target.value) || 1;
    scrubberPendingPage = target;
    $('pageCounter').textContent = `${target} / ${state.pageCount}`;
    if (!scrubberRafId) {
      scrubberRafId = requestAnimationFrame(() => {
        scrubberRafId = 0;
        const p = scrubberPendingPage;
        scrubberPendingPage = null;
        if (p != null && p !== state.currentPage) {
          state.currentPage = p;
          renderViewerPage();
        }
      });
    }
  });

  // Search bar
  $('btnToggleSearch').addEventListener('click', () => {
    const bar = $('viewerSearchBar');
    bar.hidden = !bar.hidden;
    if (!bar.hidden) {
      $('viewerSearchInput').focus();
    } else {
      clearViewerSearchHighlights();
    }
  });
  $('btnSearchClose').addEventListener('click', () => {
    $('viewerSearchBar').hidden = true;
    clearViewerSearchHighlights();
  });
  $('viewerSearchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runViewerSearch(e.target.value);
  });
  $('btnSearchNext').addEventListener('click', async () => {
    const curQ = ($('viewerSearchInput').value || '').trim().toLowerCase();
    if (!curQ) {
      clearViewerSearchHighlights();
      $('viewerSearchCount').textContent = '0/0';
      return;
    }
    if (curQ !== state.lastSearchQuery || !state.searchMatches.length) {
      await runViewerSearch(curQ);
      return;
    }
    state.searchIdx = (state.searchIdx + 1) % state.searchMatches.length;
    state.currentPage = state.searchMatches[state.searchIdx].page;
    $('viewerSearchCount').textContent = `${state.searchIdx + 1}/${state.searchMatches.length}`;
    await renderViewerPage();
  });
  $('btnSearchPrev').addEventListener('click', async () => {
    const curQ = ($('viewerSearchInput').value || '').trim().toLowerCase();
    if (!curQ) {
      clearViewerSearchHighlights();
      $('viewerSearchCount').textContent = '0/0';
      return;
    }
    if (curQ !== state.lastSearchQuery || !state.searchMatches.length) {
      await runViewerSearch(curQ);
      return;
    }
    state.searchIdx = (state.searchIdx - 1 + state.searchMatches.length) % state.searchMatches.length;
    state.currentPage = state.searchMatches[state.searchIdx].page;
    $('viewerSearchCount').textContent = `${state.searchIdx + 1}/${state.searchMatches.length}`;
    await renderViewerPage();
  });

  // Comfort mode cycle (CSS-only filter toggle, no expensive canvas re-render)
  $('btnComfortCycle').addEventListener('click', () => {
    const order = ['normal', 'sepia', 'invert'];
    const labels = { normal: 'Normal', sepia: 'Sepia', invert: 'Dark Invert' };
    state.comfortMode = order[(order.indexOf(state.comfortMode) + 1) % order.length];
    $('btnComfortCycle').textContent = labels[state.comfortMode];
    const frameEl = $('viewerCanvasFrame');
    if (frameEl) {
      frameEl.classList.remove('comfort-sepia', 'comfort-invert');
      if (state.comfortMode === 'sepia') frameEl.classList.add('comfort-sepia');
      if (state.comfortMode === 'invert') frameEl.classList.add('comfort-invert');
    }
  });

  // Read Aloud
  $('btnToggleReadAloud').addEventListener('click', () => {
    const bar = $('readAloudBar');
    bar.hidden = !bar.hidden;
  });
  $('btnTtsPlayPause').addEventListener('click', handleTtsPlayPause);
  $('btnTtsStop').addEventListener('click', () => {
    NativeBridge.stopSpeaking();
    state.ttsPlaying = false;
    state.ttsPaused = false;
    state.ttsMode = 'none';
    updateTtsUi('Stopped');
  });
  $('ttsRateSelect').addEventListener('change', async () => {
    const rate = parseFloat($('ttsRateSelect').value || '1') || 1;
    state.ttsRate = rate;
    if (state.ttsPlaying) {
      NativeBridge.stopSpeaking();
      state.ttsPlaying = false;
      state.ttsPaused = false;
      state.ttsMode = 'none';
      await startTtsCurrentPage();
    }
  });

  // OCR
  $('btnRunOcr').addEventListener('click', handleRunOcr);
  $('btnOcrCopy').addEventListener('click', async () => {
    const txt = $('ocrResultTextarea').value || '';
    if (!txt.trim()) {
      showToast('No text to copy');
      return;
    }
    const b = getRawBridge();
    if (b && typeof b.api.copyText === 'function') {
      try {
        const res = b.api.copyText(txt);
        if (res !== false) {
          showToast('Copied OCR text');
          return;
        }
      } catch (_) {}
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(txt);
        showToast('Copied OCR text');
        return;
      } catch (_) {}
    }
    try {
      $('ocrResultTextarea').select();
      const ok = document.execCommand('copy');
      if (ok) {
        showToast('Copied OCR text');
      } else {
        showToast('Copy failed. Please select and copy manually.', 'error');
      }
    } catch (_) {
      showToast('Copy failed. Please select and copy manually.', 'error');
    }
  });
  $('btnOcrSavePdf').addEventListener('click', async () => {
    const txt = $('ocrResultTextarea').value || '';
    const base = `${(state.filename || 'Document').replace(/\.[^.]+$/, '')}_OCR.pdf`;
    const mode = await saveTextAsPdf(txt, base);
    if (mode === 'native' || mode === 'browser') {
      closeModal('ocrModal');
    }
  });

  // Pages Tab buttons (toggle DOM classes directly without re-rendering all thumbnails)
  const syncPagesSelectionDom = () => {
    const grid = $('pagesGrid');
    if (!grid) return;
    grid.querySelectorAll('.page-thumb-card').forEach((card) => {
      const p = Number(card.dataset.page);
      const isSel = state.selectedPages.has(p);
      card.classList.toggle('selected', isSel);
      const badge = card.querySelector('.thumb-select-badge');
      if (badge) badge.textContent = isSel ? '✓' : '';
    });
  };
  $('btnPagesSelectAll').addEventListener('click', () => {
    state.selectedPages.clear();
    for (let i = 1; i <= state.pageCount; i++) state.selectedPages.add(i);
    syncPagesSelectionDom();
  });
  $('btnPagesClearSel').addEventListener('click', () => {
    state.selectedPages.clear();
    syncPagesSelectionDom();
  });
  $('btnPagesRotate').addEventListener('click', mutatePagesRotate);
  $('btnPagesDup').addEventListener('click', mutatePagesDuplicate);
  $('btnPagesDel').addEventListener('click', mutatePagesDelete);
  $('btnPagesBlank').addEventListener('click', mutatePagesInsertBlank);
  $('btnPagesInsert').addEventListener('click', () => {
    NativeBridge.pickFiles(false, '.pdf,image/*', $('insertFileInput'), async (items) => {
      const first = items && items[0];
      if (first) await mutatePagesInsertBuffer(first.name, first.mime, first.bytes);
    });
  });
  $('insertFileInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) await mutatePagesInsertFile(file);
  });
  $('btnPagesExtract').addEventListener('click', mutatePagesExtract);
  $('btnPagesUndo').addEventListener('click', undoPdfMutation);

  // Sign Tab actions
  $('sigVaultStrip').addEventListener('click', async (e) => {
    const card = e.target.closest('.sig-card');
    if (!card) return;
    const id = card.dataset.sigId;
    const actionBtn = e.target.closest('[data-sig-action]');
    const action = actionBtn ? actionBtn.dataset.sigAction : 'place';

    if (action === 'delete') {
      state.sigVault = state.sigVault.filter((s) => s.id !== id);
      if (state.activeSigId === id) state.activeSigId = null;
      saveSigVault();
      renderSigVault();
      await renderSignStage();
      return;
    }
    state.activeSigId = id;
    renderSigVault();
    await renderSignStage();
  });

  $('btnSigPrevPg').addEventListener('click', async () => {
    if (state.currentPage > 1) {
      state.currentPage--;
      await renderSignStage();
    }
  });
  $('btnSigNextPg').addEventListener('click', async () => {
    if (state.currentPage < state.pageCount) {
      state.currentPage++;
      await renderSignStage();
    }
  });
  $('btnSigCancel').addEventListener('click', async () => {
    state.activeSigId = null;
    renderSigVault();
    await renderSignStage();
  });
  $('btnSigApply').addEventListener('click', applyActiveSignatureToPdf);

  // OFD / Fapiao Tab actions
  $('btnOfdOpenFile').addEventListener('click', () => {
    NativeBridge.pickFiles(false, '.ofd,.xml', $('ofdFileInput'), async (items) => {
      const first = items && items[0];
      if (first) await openFileBuffer(first.name, first.mime || 'application/xml', first.bytes, 'ofd');
    });
  });
  $('ofdFileInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    await openFileBuffer(file.name, file.type || 'application/xml', buf, 'ofd');
  });
  $('ledgerList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del-fapiao]');
    if (!btn) return;
    const ok = deleteFapiaoFromLedger(btn.dataset.delFapiao);
    renderLedgerList();
    showToast(ok ? 'Removed invoice from ledger' : 'Storage error: could not update ledger');
  });
  $('btnLedgerClear').addEventListener('click', () => {
    const ledger = loadFapiaoLedger();
    if (!ledger.length) {
      showToast('Ledger is already empty');
      return;
    }
    if (!window.confirm(translateString('Clear all invoices from the Fapiao Ledger?'))) return;
    const ok = clearFapiaoLedger();
    renderLedgerList();
    showToast(ok ? 'Cleared Fapiao Ledger' : 'Storage error: could not clear ledger');
  });
  $('btnLedgerCsv').addEventListener('click', async () => {
    const ledger = loadFapiaoLedger();
    if (!ledger.length) {
      showToast('Ledger is empty');
      return;
    }
    const csv = exportLedgerToCsv(ledger);
    const mode = await NativeBridge.saveFile('Fapiao_Ledger.csv', 'text/csv;charset=utf-8', csv, { clearDirty: false });
    if (mode === 'browser') showToast('Exported Fapiao_Ledger.csv');
  });
  $('btnLedgerPdf').addEventListener('click', async () => {
    const ledger = loadFapiaoLedger();
    if (!ledger.length) {
      showToast('Ledger is empty');
      return;
    }
    const bytes = await exportLedgerSummaryPdfBytes(ledger);
    const mode = await NativeBridge.saveFile('Fapiao_Reimbursement_Summary.pdf', 'application/pdf', bytes, { clearDirty: false });
    if (mode === 'browser') showToast('Exported Fapiao_Reimbursement_Summary.pdf');
  });

  // Debounced orientation / viewport resize handler
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.activeTab === 'view' && state.docKind !== 'none' && state.fitWidth) {
        renderViewerPage();
      } else if (state.activeTab === 'sign' && state.docKind === 'pdf') {
        renderSignStage();
      } else if (state.activeTab === 'grade' && state.docKind === 'pdf') {
        renderGradeStage();
      }
    }, 180);
  });
}

function boot() {
  initTheme();
  initI18n();
  loadSigVault();
  wireEvents();
  initPagesGridInteractions();
  initSigCreatorModal();
  initGradeInteractions();
  initViewerPinchZoom();
  renderRecentFiles();
  renderSigVault();
  renderOfdTab();
  updateTopBar();
  updatePageControls();

  window.__PDF_OFD_MOBILE__ = Object.assign(window.__PDF_OFD_MOBILE__ || {}, {
    ready: true,
    getState: () => ({
      activeTab: state.activeTab,
      docKind: state.docKind,
      filename: state.filename,
      dirty: state.dirty,
      pageCount: state.pageCount,
      currentPage: state.currentPage,
      ttsPlaying: state.ttsPlaying,
      ttsMode: state.ttsMode,
      sigCount: state.sigVault.length,
      gradeMarksCount: Object.values(state.gradeMarks).reduce((a, b) => a + b.length, 0),
      ofdInvoice: state.ofdDoc ? state.ofdDoc.invoice : null,
      pdfBytes: state.pdfBytes,
      ofdDoc: state.ofdDoc,
    }),
    openFileBuffer,
    switchTab,
    createBlankPdf,
    addToCombine: window.__pdfOfdAddToCombine,
    showToast,
    applyActiveSignatureToPdf,
    saveGradeMarksToPdf,
    addGradeStamp,
    parseStampPoints,
    setSigPos: (pos) => { Object.assign(state.sigPos, pos); syncSigOverlayPosition(); },
    setActiveSig: (sig) => {
      if (sig) {
        state.sigVault.unshift(sig);
        state.activeSigId = sig.id;
      }
    },
    NativeBridge,
  });
  try {
    window.dispatchEvent(new CustomEvent('pdfofd:ready', { detail: window.__PDF_OFD_MOBILE__ }));
  } catch (_) {}
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
