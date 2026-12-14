/*
 * BG Remover Studio — Main Application Module
 * Non-destructive alpha editor, dual Dedicated Workers (ISNet + MODNet),
 * bounding-box Undo/Redo, GPU-composited mask overlay, and export tools.
 */

const dom = {
  gpuBadge: document.getElementById('gpuBadge'),
  gpuBadgeText: document.getElementById('gpuBadgeText'),
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('fileInput'),
  fileMeta: document.getElementById('fileMeta'),
  fileName: document.getElementById('fileName'),
  fileDetail: document.getElementById('fileDetail'),
  fileWarn: document.getElementById('fileWarn'),
  modelSelect: document.getElementById('modelSelect'),
  deviceSelect: document.getElementById('deviceSelect'),
  maxDimSelect: document.getElementById('maxDimSelect'),
  modelHint: document.getElementById('modelHint'),
  deviceHint: document.getElementById('deviceHint'),
  runBtn: document.getElementById('runBtn'),
  cancelBtn: document.getElementById('cancelBtn'),
  progressArea: document.getElementById('progressArea'),
  progressLabel: document.getElementById('progressLabel'),
  progressPercent: document.getElementById('progressPercent'),
  progressFill: document.getElementById('progressFill'),
  statusBox: document.getElementById('statusBox'),
  catBubbleText: document.getElementById('catBubbleText'),
  exportSection: document.getElementById('exportSection'),
  exportFormat: document.getElementById('exportFormat'),
  exportBgColorWrap: document.getElementById('exportBgColorWrap'),
  exportBgColor: document.getElementById('exportBgColor'),
  autoCropCheck: document.getElementById('autoCropCheck'),
  downloadBtn: document.getElementById('downloadBtn'),
  copyBtn: document.getElementById('copyBtn'),
  resetBtn: document.getElementById('resetBtn'),
  bgPresetGroup: document.getElementById('bgPresetGroup'),
  bgCustomColor: document.getElementById('bgCustomColor'),
  zoomOutBtn: document.getElementById('zoomOutBtn'),
  zoomInBtn: document.getElementById('zoomInBtn'),
  zoomReadout: document.getElementById('zoomReadout'),
  fitBtn: document.getElementById('fitBtn'),
  actualBtn: document.getElementById('actualBtn'),
  beforeWrap: document.getElementById('beforeWrap'),
  afterWrap: document.getElementById('afterWrap'),
  beforeResolution: document.getElementById('beforeResolution'),
  afterResolution: document.getElementById('afterResolution'),
  sizeInfo: document.getElementById('sizeInfo'),
  beforeCursorRing: document.getElementById('beforeCursorRing'),
  afterCursorRing: document.getElementById('afterCursorRing'),
  matteSelectionCount: document.getElementById('matteSelectionCount'),
  globalUndoBtn: document.getElementById('globalUndoBtn'),
  globalRedoBtn: document.getElementById('globalRedoBtn'),
  globalPreviewBtn: document.getElementById('globalPreviewBtn'),
  matteClearBtn: document.getElementById('matteClearBtn'),
  mattePaintBtn: document.getElementById('mattePaintBtn'),
  matteRestoreBtn: document.getElementById('matteRestoreBtn'),
  matteBgRemoveBtn: document.getElementById('matteBgRemoveBtn'),
  solidBrushBtn: document.getElementById('solidBrushBtn'),
  magicWandBtn: document.getElementById('magicWandBtn'),
  matteEraseBtn: document.getElementById('matteEraseBtn'),
  solidBrushSubbar: document.getElementById('solidBrushSubbar'),
  solidBrushRestoreBtn: document.getElementById('solidBrushRestoreBtn'),
  solidBrushDeleteBtn: document.getElementById('solidBrushDeleteBtn'),
  solidBrushTransparencyBtn: document.getElementById('solidBrushTransparencyBtn'),
  solidTransparencyControl: document.getElementById('solidTransparencyControl'),
  solidTransparency: document.getElementById('solidTransparency'),
  solidTransparencyValue: document.getElementById('solidTransparencyValue'),
  magicWandSubbar: document.getElementById('magicWandSubbar'),
  wandActionRemoveBtn: document.getElementById('wandActionRemoveBtn'),
  wandActionRestoreBtn: document.getElementById('wandActionRestoreBtn'),
  wandTolerance: document.getElementById('wandTolerance'),
  wandToleranceValue: document.getElementById('wandToleranceValue'),
  wandContiguous: document.getElementById('wandContiguous'),
  globalBrushSize: document.getElementById('globalBrushSize'),
  globalBrushSizeValue: document.getElementById('globalBrushSizeValue'),
  globalBrushHardBtn: document.getElementById('globalBrushHardBtn'),
  globalBrushSoftBtn: document.getElementById('globalBrushSoftBtn'),
  matteStrengthControl: document.getElementById('matteStrengthControl'),
  matteStrengthLabel: document.getElementById('matteStrengthLabel'),
  matteStrength: document.getElementById('matteStrength'),
  matteStrengthValue: document.getElementById('matteStrengthValue'),
  matteHelp: document.getElementById('matteHelp'),
  solidProtectStrength: document.getElementById('solidProtectStrength'),
  solidProtectValue: document.getElementById('solidProtectValue'),
  solidProtectBtn: document.getElementById('solidProtectBtn'),
  sharpenStrength: document.getElementById('sharpenStrength'),
  sharpenValue: document.getElementById('sharpenValue'),
  applySharpenBtn: document.getElementById('applySharpenBtn'),
  resetSharpenBtn: document.getElementById('resetSharpenBtn'),
  sharpenHint: document.getElementById('sharpenHint'),
  edgeSharpenStrength: document.getElementById('edgeSharpenStrength'),
  edgeSharpenValue: document.getElementById('edgeSharpenValue'),
  applyEdgeSharpenBtn: document.getElementById('applyEdgeSharpenBtn'),
  resetEdgeSharpenBtn: document.getElementById('resetEdgeSharpenBtn'),
  edgeSharpenHint: document.getElementById('edgeSharpenHint'),
  fringeCleanupStrength: document.getElementById('fringeCleanupStrength'),
  fringeCleanupValue: document.getElementById('fringeCleanupValue'),
  applyFringeCleanupBtn: document.getElementById('applyFringeCleanupBtn'),
  resetFringeCleanupBtn: document.getElementById('resetFringeCleanupBtn'),
  fringeCleanupHint: document.getElementById('fringeCleanupHint'),
  qualityNoteText: document.getElementById('qualityNoteText'),
};

// ---- Constants ----
const MASK_TYPES = ['matte', 'restore', 'background', 'solid', 'solidDelete', 'solidTransparency'];
const MASK_COLORS = {
  matte: 'rgb(151, 112, 255)',
  restore: 'rgb(63, 220, 145)',
  background: 'rgb(255, 105, 130)',
  solid: 'rgb(70, 205, 235)',
  solidDelete: 'rgb(255, 105, 130)',
  solidTransparency: 'rgb(160, 130, 255)',
};
const MAX_HISTORY = 40;
const MIN_ZOOM = 1;
const BASE_MAX_ZOOM = 8;

// ---- Application State ----
const state = {
  currentFile: null,
  sourceDimensions: null,
  webGpuAvailable: false,
  isProcessing: false,
  hasResult: false,
  imageWidth: 0,
  imageHeight: 0,

  beforeObjectUrl: null,
  baseIsnetBlob: null,
  basePixels: null,       // ImageData of raw ISNet output
  sourcePixels: null,     // ImageData of source image scaled to basePixels dimensions
  mattingPixels: null,    // ImageData after non-destructive masks (before post-enhancements)
  finalPixels: null,      // ImageData after post-enhancements
  resultPngBlob: null,    // Cached PNG blob of finalPixels
  blobEncodeVersion: 0,

  modnetAlphaCache: null,
  modnetCacheSize: null,

  // Canvases
  beforeStage: null,
  afterStage: null,
  afterCanvas: null,
  overlayCanvas: null,
  tintCanvas: null,
  strokeCanvas: null,
  masks: {},
  maskHasPixels: {},
  maskPixelCounts: {},
  maskAlphaCache: {},
  solidTransparencyTarget: null, // Uint8ClampedArray(w * h)

  // Brush & Tool State
  editing: false,
  isComputing: false,
  pendingCompositeTimer: null,
  pendingCompositeDirty: false,
  pendingCompositePromise: null,
  activeToolKey: null,         // 'paint' | 'restore' | 'background' | 'solid' | 'wand' | 'erase' | null
  activeSelectionType: 'matte',
  lastMaskType: 'matte',
  solidBrushAction: 'restore', // 'restore' | 'delete' | 'transparency'
  wandAction: 'remove',        // 'remove' | 'restore'
  brushMode: 'hard',           // 'hard' | 'soft'
  showMaskPreview: true,
  toolStrengths: {
    matte: 70,
    restore: 100,
    background: 100,
    solid: 100,
    solidDelete: 100,
  },

  // Active stroke tracking
  pointerDown: false,
  lastPoint: null,
  strokeBounds: null,
  lastPointerClient: null,

  // Post-processing state
  sharpen: { applied: false, strength: 0 },
  edgeSharpen: { applied: false, strength: 0 },
  fringeCleanup: { applied: false, strength: 0 },

  // Unified single-step Undo/Redo history
  history: [],
  historyIndex: 0,
  historyBusy: false,

  // Viewport Zoom / Pan
  zoom: 1,
  panX: 0,
  panY: 0,
  navDrag: null,
  spacePanHeld: false,
  isActual1to1: false,
  previewBg: 'checker-light',
  previewCustomColor: '#3b82f6',
};

// ---- Helpers ----
function setCatMood(text) {
  if (dom.catBubbleText && text) dom.catBubbleText.textContent = text;
}

function setStatus(text, isError = false) {
  dom.statusBox.textContent = text;
  dom.statusBox.classList.toggle('error', isError);
}

function logError(label, err) {
  const detail = err?.message || String(err);
  console.error(label, err);
  setStatus(`⚠️ ${label}: ${detail}`.slice(0, 500), true);
  setCatMood('Meow! Ada kendala kecil, cek pesan status ya.');
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function setProgress(percent, label) {
  const pct = Math.max(0, Math.min(100, Math.round(percent || 0)));
  dom.progressFill.style.width = `${pct}%`;
  dom.progressPercent.textContent = `${pct}%`;
  if (label) dom.progressLabel.textContent = label;
}

function nextPaint() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

function makeCanvas(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function createPlaceholder(container, icon, text, preserveRing) {
  const div = document.createElement('div');
  div.className = 'placeholder';
  const sym = document.createElement('span');
  sym.className = 'placeholder-icon';
  sym.textContent = icon;
  const msg = document.createElement('span');
  msg.textContent = text;
  div.append(sym, msg);
  if (preserveRing) {
    container.replaceChildren(div, preserveRing);
  } else {
    container.replaceChildren(div);
  }
}

async function blobToImageData(blob) {
  const bitmap = await createImageBitmap(blob);
  const canvas = makeCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return data;
}

async function fileToScaledFile(file, maxDim) {
  if (!maxDim || maxDim <= 0) return file;
  const bitmap = await createImageBitmap(file);
  const longest = Math.max(bitmap.width, bitmap.height);
  if (longest <= maxDim) {
    bitmap.close?.();
    return file;
  }
  const scale = maxDim / longest;
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal mengubah ukuran gambar.'))), 'image/png')
  );
  return new File([blob], file.name || 'gambar.png', { type: 'image/png' });
}

// ---- WebGPU Capability Detection ----
async function detectWebGpuSupport() {
  try {
    if ('gpu' in navigator && typeof navigator.gpu?.requestAdapter === 'function') {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        state.webGpuAvailable = true;
        dom.gpuBadge.classList.add('gpu-ready');
        dom.gpuBadgeText.textContent = 'WebGPU Siap';
        updateModelControls();
        return;
      }
    }
  } catch (_) {
    // Ignore adapter probe failures and fall back to CPU notice
  }
  state.webGpuAvailable = false;
  dom.gpuBadge.classList.remove('gpu-ready');
  dom.gpuBadgeText.textContent = 'Mode CPU/WASM';
  dom.deviceSelect.value = 'cpu';
  updateModelControls();
}

function updateModelControls() {
  const mode = dom.modelSelect.value;
  dom.modelHint.textContent =
    mode === 'isnet_fp16'
      ? 'ISNet FP16 adalah engine utama dengan detail alpha penuh.'
      : 'ISNet QUINT8 lebih ringan dan cepat di perangkat dengan RAM terbatas.';

  if (dom.deviceSelect.value === 'gpu') {
    dom.deviceHint.textContent = state.webGpuAvailable
      ? 'WebGPU terdeteksi aktif. Inferensi akan berjalan cepat di GPU.'
      : 'WebGPU tidak terdeteksi di browser ini; Worker akan otomatis beralih ke CPU/WASM jika GPU gagal.';
  } else {
    dom.deviceHint.textContent = 'CPU/WASM kompatibel di hampir semua browser dan perangkat.';
  }
}

// ---- Dedicated Workers (ISNet + MODNet) ----
let isnetWorker = null;
let isnetReadyPromise = null;
let activeIsnetTask = null;
let isnetTaskSeq = 0;

let modnetWorker = null;
let modnetReadyPromise = null;
let activeModnetTask = null;
let modnetTaskSeq = 0;

function terminateIsnetWorker(cancelMessage = null) {
  if (activeIsnetTask) {
    const task = activeIsnetTask;
    activeIsnetTask = null;
    if (cancelMessage) {
      const err = new Error(cancelMessage);
      err.cancelled = true;
      task.reject(err);
    }
  }
  if (isnetWorker) {
    try { isnetWorker.terminate(); } catch (_) {}
  }
  isnetWorker = null;
  isnetReadyPromise = null;
}

function terminateModnetWorker(cancelMessage = null) {
  if (activeModnetTask) {
    const task = activeModnetTask;
    activeModnetTask = null;
    if (cancelMessage) {
      const err = new Error(cancelMessage);
      err.cancelled = true;
      task.reject(err);
    }
  }
  if (modnetWorker) {
    try { modnetWorker.terminate(); } catch (_) {}
  }
  modnetWorker = null;
  modnetReadyPromise = null;
}

function cancelAllWorkers() {
  if (!state.isProcessing) return;
  terminateIsnetWorker('Proses dibatalkan oleh pengguna.');
  terminateModnetWorker('Proses matting dibatalkan oleh pengguna.');
}

function spawnWorker({ scriptName, readyPromiseGetter, readyPromiseSetter, setWorker, onMessage, onFatalError }) {
  const existing = readyPromiseGetter();
  if (existing) return existing;

  if (typeof Worker === 'undefined') {
    return Promise.reject(Object.assign(new Error('Browser tidak mendukung Dedicated Worker.'), { workerUnavailable: true }));
  }
  if (window.location.protocol === 'file:') {
    return Promise.reject(
      Object.assign(
        new Error('Halaman dibuka melalui file://. Jalankan melalui localhost atau HTTPS (contoh: python -m http.server 8000).'),
        { workerUnavailable: true }
      )
    );
  }

  const workerUrl = new URL(scriptName, window.location.href);
  const promise = new Promise((resolve, reject) => {
    let settled = false;
    let workerInstance = null;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      onFatalError(new Error(`Worker ${scriptName} tidak merespons dalam 12 detik.`));
      reject(Object.assign(new Error(`Worker ${scriptName} timeout.`), { workerUnavailable: true }));
    }, 12000);

    try {
      workerInstance = new Worker(workerUrl.href, { type: 'module', name: scriptName });
      setWorker(workerInstance);
    } catch (err) {
      clearTimeout(timer);
      settled = true;
      reject(Object.assign(new Error(`Gagal membuat Worker ${scriptName}: ${err.message || err}`), { workerUnavailable: true }));
      return;
    }

    workerInstance.addEventListener('message', (event) => {
      const msg = event.data || {};
      if (msg.type === 'worker-ready') {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(workerInstance);
        }
        return;
      }
      onMessage(msg);
    });

    workerInstance.addEventListener('error', (event) => {
      const detail = [event.message, event.filename, event.lineno ? `baris ${event.lineno}` : ''].filter(Boolean).join(' · ');
      const err = Object.assign(new Error(detail || `Worker ${scriptName} gagal dimuat.`), { workerUnavailable: true });
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        onFatalError(err);
        reject(err);
      } else {
        onFatalError(err);
      }
    });

    workerInstance.addEventListener('messageerror', () => {
      const err = Object.assign(new Error(`Pesan dari ${scriptName} gagal dibaca.`), { workerUnavailable: true });
      if (!settled) {
        settled = true;
        clearTimeout(timer);
      }
      onFatalError(err);
    });
  });

  readyPromiseSetter(promise);
  return promise;
}

function getIsnetWorker() {
  return spawnWorker({
    scriptName: './bg-remover-isnet-worker.js',
    readyPromiseGetter: () => isnetReadyPromise,
    readyPromiseSetter: (p) => { isnetReadyPromise = p; },
    setWorker: (w) => { isnetWorker = w; },
    onMessage: (msg) => {
      const task = activeIsnetTask;
      if (!task || msg.id !== task.id) return;
      if (msg.type === 'stage') task.onStage?.(msg.label);
      else if (msg.type === 'progress') task.onProgress?.(msg.key, msg.current, msg.total, msg.device);
      else if (msg.type === 'done') {
        activeIsnetTask = null;
        task.resolve({ blob: msg.blob, device: msg.device });
      } else if (msg.type === 'error') {
        activeIsnetTask = null;
        const err = new Error(msg.message || 'ISNet gagal dijalankan.');
        err.workerStage = msg.stage || 'engine';
        task.reject(err);
      }
    },
    onFatalError: (err) => {
      const task = activeIsnetTask;
      activeIsnetTask = null;
      terminateIsnetWorker();
      task?.reject(err);
    },
  });
}

function getModnetWorker() {
  return spawnWorker({
    scriptName: './bg-remover-modnet-worker.js',
    readyPromiseGetter: () => modnetReadyPromise,
    readyPromiseSetter: (p) => { modnetReadyPromise = p; },
    setWorker: (w) => { modnetWorker = w; },
    onMessage: (msg) => {
      const task = activeModnetTask;
      if (!task || msg.id !== task.id) return;
      if (msg.type === 'stage') task.onStage?.(msg.label);
      else if (msg.type === 'progress') task.onProgress?.(msg.progress, msg.file);
      else if (msg.type === 'done') {
        activeModnetTask = null;
        task.resolve(msg);
      } else if (msg.type === 'error') {
        activeModnetTask = null;
        const err = new Error(msg.message || 'MODNet gagal dijalankan.');
        err.workerStage = msg.stage || 'engine';
        task.reject(err);
      }
    },
    onFatalError: (err) => {
      const task = activeModnetTask;
      activeModnetTask = null;
      terminateModnetWorker();
      task?.reject(err);
    },
  });
}

async function runIsnetInWorker(file, options, onProgress, onStage) {
  const worker = await getIsnetWorker();
  if (activeIsnetTask) throw new Error('ISNet Worker masih memproses gambar.');
  const id = ++isnetTaskSeq;
  return new Promise((resolve, reject) => {
    activeIsnetTask = { id, resolve, reject, onProgress, onStage };
    worker.postMessage({ type: 'remove', id, file, options });
  });
}

async function ensureModnetAlphaCache() {
  const w = state.imageWidth;
  const h = state.imageHeight;
  if (
    state.modnetAlphaCache &&
    state.modnetCacheSize?.width === w &&
    state.modnetCacheSize?.height === h
  ) {
    return state.modnetAlphaCache;
  }

  const worker = await getModnetWorker();
  if (activeModnetTask) throw new Error('MODNet Worker masih sibuk.');
  const id = ++modnetTaskSeq;
  const bufferCopy = new Uint8ClampedArray(state.sourcePixels.data);

  const result = await new Promise((resolve, reject) => {
    activeModnetTask = {
      id,
      resolve,
      reject,
      onStage: (label) => setStatus(label),
      onProgress: (pct, file) => {
        setProgress(Math.min(85, pct), `Mengunduh ${file}…`);
        setStatus(`Memuat MODNet INT8: ${file} (${Math.round(pct)}%)`);
      },
    };
    worker.postMessage(
      { type: 'matte', id, width: w, height: h, buffer: bufferCopy.buffer },
      [bufferCopy.buffer]
    );
  });

  // Convert MODNet result (4-channel RGBA or 1-channel mask) into alpha scaled to (w, h)
  const rawCanvas = makeCanvas(result.width, result.height);
  const rawCtx = rawCanvas.getContext('2d', { willReadFrequently: true });
  const rawData = new Uint8ClampedArray(result.buffer);
  const rgba = new Uint8ClampedArray(result.width * result.height * 4);
  if (result.channels === 4) {
    rgba.set(rawData);
  } else {
    for (let p = 0, i = 0; p < rawData.length; p++, i += 4) {
      rgba[i] = rgba[i + 1] = rgba[i + 2] = 255;
      rgba[i + 3] = rawData[p];
    }
  }
  rawCtx.putImageData(new ImageData(rgba, result.width, result.height), 0, 0);

  const scaledCanvas = makeCanvas(w, h);
  const scaledCtx = scaledCanvas.getContext('2d', { willReadFrequently: true });
  scaledCtx.imageSmoothingEnabled = true;
  scaledCtx.imageSmoothingQuality = 'high';
  scaledCtx.drawImage(rawCanvas, 0, 0, w, h);
  const scaledRgba = scaledCtx.getImageData(0, 0, w, h).data;
  const alpha = new Uint8ClampedArray(w * h);
  for (let p = 0, i = 3; p < alpha.length; p++, i += 4) {
    alpha[p] = scaledRgba[i];
  }
  state.modnetAlphaCache = alpha;
  state.modnetCacheSize = { width: w, height: h };
  return alpha;
}

// ---- UI Control Synchronization ----
function updateBusyState(busy) {
  state.isProcessing = busy;
  dom.runBtn.disabled = busy || !state.currentFile;
  dom.cancelBtn.classList.toggle('hidden', !busy);
  dom.resetBtn.disabled = busy;
  dom.fileInput.disabled = busy;
  dom.modelSelect.disabled = busy;
  dom.deviceSelect.disabled = busy;
  dom.maxDimSelect.disabled = busy;
  dom.progressArea.style.display = busy ? 'grid' : 'none';

  const ready = state.hasResult && !busy;
  dom.downloadBtn.disabled = !ready || !state.finalPixels;
  dom.copyBtn.disabled = !ready || !state.finalPixels;
  dom.exportFormat.disabled = !ready;
  dom.exportBgColor.disabled = !ready;
  dom.autoCropCheck.disabled = !ready;

  for (const btn of [
    dom.mattePaintBtn,
    dom.matteRestoreBtn,
    dom.matteBgRemoveBtn,
    dom.solidBrushBtn,
    dom.magicWandBtn,
    dom.matteEraseBtn,
    dom.globalPreviewBtn,
    dom.solidBrushRestoreBtn,
    dom.solidBrushDeleteBtn,
    dom.solidBrushTransparencyBtn,
    dom.wandActionRemoveBtn,
    dom.wandActionRestoreBtn,
    dom.solidProtectBtn,
  ]) {
    if (btn) btn.disabled = !ready;
  }

  const isWand = state.activeToolKey === 'wand';
  dom.globalBrushSize.disabled = !ready || isWand;
  dom.globalBrushHardBtn.disabled = !ready || isWand;
  dom.globalBrushSoftBtn.disabled = !ready || isWand;
  dom.matteStrength.disabled = !ready;
  dom.solidProtectStrength.disabled = !ready;
  dom.solidTransparency.disabled = !ready || state.solidBrushAction !== 'transparency';
  dom.wandTolerance.disabled = !ready;
  dom.wandContiguous.disabled = !ready;

  updateHistoryButtons();
  updateEnhancementControls();
  updateClearButtonState();
}

function updateEnhancementControls() {
  const ready = state.hasResult && !state.isProcessing;
  dom.sharpenStrength.disabled = !ready;
  dom.applySharpenBtn.disabled = !ready || Number(dom.sharpenStrength.value) <= 0;
  dom.resetSharpenBtn.disabled = !ready || !state.sharpen.applied;
  dom.sharpenValue.textContent = `${dom.sharpenStrength.value}%`;
  dom.sharpenHint.textContent = state.sharpen.applied
    ? `Penajaman detail ${state.sharpen.strength}% aktif (otomatis ikut diterapkan saat menyapu kuas).`
    : 'Opsional. Mulai dari 25–40% jika foto terasa sedikit lunak.';

  dom.edgeSharpenStrength.disabled = !ready;
  dom.applyEdgeSharpenBtn.disabled = !ready || Number(dom.edgeSharpenStrength.value) <= 0;
  dom.resetEdgeSharpenBtn.disabled = !ready || !state.edgeSharpen.applied;
  dom.edgeSharpenValue.textContent = `${dom.edgeSharpenStrength.value}%`;
  dom.edgeSharpenHint.textContent = state.edgeSharpen.applied
    ? `Penajaman tepi ${state.edgeSharpen.strength}% aktif.`
    : 'Opsional. Mulai dari 20–35%; terlalu tinggi bisa mengikis helai rambut halus.';

  dom.fringeCleanupStrength.disabled = !ready;
  dom.applyFringeCleanupBtn.disabled = !ready || Number(dom.fringeCleanupStrength.value) <= 0;
  dom.resetFringeCleanupBtn.disabled = !ready || !state.fringeCleanup.applied;
  dom.fringeCleanupValue.textContent = `${dom.fringeCleanupStrength.value}%`;
  dom.fringeCleanupHint.textContent = state.fringeCleanup.applied
    ? `Pembersihan halo ${state.fringeCleanup.strength}% aktif.`
    : 'Opsional. Alpha tetap utuh; disarankan mulai dari 25–40%.';

  const notes = [];
  if (hasAnyMaskEdits()) notes.push('koreksi kuas/solid');
  if (state.sharpen.applied) notes.push(`detail ${state.sharpen.strength}%`);
  if (state.edgeSharpen.applied) notes.push(`tepi ${state.edgeSharpen.strength}%`);
  if (state.fringeCleanup.applied) notes.push(`halo ${state.fringeCleanup.strength}%`);
  dom.qualityNoteText.textContent = notes.length
    ? `Aktif (non-destruktif): ${notes.join(' + ')}`
    : 'Hasil AI asli · penajaman dan pembersihan halo bersifat opsional';
}

function hasAnyMaskEdits() {
  return MASK_TYPES.some((t) => state.maskHasPixels[t]);
}

function invalidateMaskCache(types = MASK_TYPES) {
  for (const t of types) {
    state.maskAlphaCache[t] = null;
  }
}

function countNonZeroAlpha(alpha) {
  if (!alpha) return 0;
  let c = 0;
  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i] > 8) c++;
  }
  return c;
}

function updateMaskCountFromPatch(type, beforeAlpha, afterAlpha) {
  const delta = countNonZeroAlpha(afterAlpha) - countNonZeroAlpha(beforeAlpha);
  const next = Math.max(0, (state.maskPixelCounts[type] || 0) + delta);
  state.maskPixelCounts[type] = next;
  state.maskHasPixels[type] = next > 0;
}

function recomputeMaskFlagsAndCount(forceFullScan = false) {
  const totalPixels = state.imageWidth * state.imageHeight;
  if (!totalPixels) {
    dom.matteSelectionCount.textContent = 'Menunggu hasil BG removal';
    updateClearButtonState();
    return 0;
  }

  let activeSelected = 0;
  let totalModified = 0;
  for (const type of MASK_TYPES) {
    const canvas = state.masks[type];
    if (!canvas) {
      state.maskPixelCounts[type] = 0;
      state.maskHasPixels[type] = false;
      continue;
    }
    let count = state.maskPixelCounts[type] ?? 0;
    if (forceFullScan) {
      const data = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height).data;
      count = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 8) count++;
      }
      state.maskPixelCounts[type] = count;
    }
    state.maskHasPixels[type] = count > 0;
    totalModified += count;
    if (type === state.activeSelectionType) activeSelected = count;
  }

  if (totalModified === 0) {
    dom.matteSelectionCount.textContent = state.hasResult ? 'Belum ada sapuan kuas' : 'Menunggu hasil BG removal';
  } else if (activeSelected > 0) {
    const pct = (100 * activeSelected) / totalPixels;
    dom.matteSelectionCount.textContent = `Alat aktif: ${pct.toFixed(1)}% area`;
  } else {
    dom.matteSelectionCount.textContent = 'Ada koreksi di kuas lain';
  }
  updateClearButtonState();
  return totalModified;
}

function updateClearButtonState() {
  dom.matteClearBtn.disabled = !state.hasResult || state.isProcessing || state.historyBusy || !hasAnyMaskEdits();
}

// ---- Loading Spinner Cursor & Deferred Post-Brush Processing ----
function setComputingCursor(active) {
  state.isComputing = active;
  document.body.classList.toggle('is-computing', active);
  state.beforeStage?.classList.toggle('is-computing', active);
  dom.beforeCursorRing.classList.toggle('loading', active);
  if (active && state.lastPointerClient) {
    dom.beforeCursorRing.style.display = 'block';
    const wrapRect = dom.beforeWrap.getBoundingClientRect();
    dom.beforeCursorRing.style.left = `${state.lastPointerClient.x - wrapRect.left}px`;
    dom.beforeCursorRing.style.top = `${state.lastPointerClient.y - wrapRect.top}px`;
    dom.afterCursorRing.style.display = 'none';
  } else if (!active && state.lastPointerClient) {
    updateCursorRings(state.lastPointerClient.x, state.lastPointerClient.y);
  } else if (!active) {
    hideCursorRings();
  }
}

function waitForPaint() {
  return new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 16)))
  );
}

function cancelPendingCompositeTimer() {
  if (state.pendingCompositeTimer !== null) {
    clearTimeout(state.pendingCompositeTimer);
    state.pendingCompositeTimer = null;
  }
}

async function runPendingCompositeNow() {
  cancelPendingCompositeTimer();
  if (state.pendingCompositePromise) {
    await state.pendingCompositePromise;
  }
  if (!state.pendingCompositeDirty || !state.hasResult) return;

  const task = (async () => {
    while (state.pendingCompositeDirty && state.hasResult) {
      state.pendingCompositeDirty = false;
      const needsModnet = state.maskHasPixels.matte && !state.modnetAlphaCache;

      setComputingCursor(true);
      if (needsModnet) {
        updateBusyState(true);
        setProgress(5, 'Menyiapkan MODNet di Worker…');
      }
      setStatus(needsModnet ? 'Menyiapkan MODNet untuk menghaluskan rambut…' : 'Memproses sapuan kuas…');
      setCatMood(needsModnet ? 'Sebentar ya, kucing lagi menghaluskan rambut… ✨' : 'Sedang merapikan sapuan kuas… 🐾');
      await waitForPaint();

      try {
        await recomputeCompositeAndRender();
        if (needsModnet) {
          setProgress(100, 'Selesai');
          setStatus('Haluskan Rambut (MODNet) diterapkan.');
        } else {
          setStatus('Sapuan kuas selesai diterapkan.');
        }
        setCatMood('Mantap! Sapuan kuas sudah diterapkan~ 😺');
      } catch (err) {
        if (!err?.cancelled) logError('Gagal memproses sapuan kuas', err);
      } finally {
        setComputingCursor(false);
        if (needsModnet) updateBusyState(false);
      }
    }
  })();

  state.pendingCompositePromise = task;
  try {
    await task;
  } finally {
    if (state.pendingCompositePromise === task) state.pendingCompositePromise = null;
  }
}

function schedulePostBrushComposite() {
  state.pendingCompositeDirty = true;
  cancelPendingCompositeTimer();
  setStatus('Sapuan dicatat — memproses otomatis setelah selesai menyapu…');
  state.pendingCompositeTimer = setTimeout(() => {
    state.pendingCompositeTimer = null;
    if (!state.pointerDown) {
      runPendingCompositeNow();
    }
  }, 260);
}

async function flushPendingComposite() {
  if (state.pendingCompositePromise) {
    await state.pendingCompositePromise;
  }
  if (state.pendingCompositeTimer !== null || state.pendingCompositeDirty) {
    await runPendingCompositeNow();
  }
}

// ---- GPU-Composited Mask Overlay (Zero getImageData) ----
function redrawOverlay() {
  const overlay = state.overlayCanvas;
  if (!overlay) return;
  const ctx = overlay.getContext('2d');
  const w = overlay.width;
  const h = overlay.height;
  ctx.clearRect(0, 0, w, h);

  if (!state.showMaskPreview) {
    overlay.style.opacity = '0';
    return;
  }

  const tint = state.tintCanvas;
  const tintCtx = tint.getContext('2d');

  for (const type of MASK_TYPES) {
    if (!state.maskHasPixels[type]) continue;
    const mask = state.masks[type];
    if (!mask) continue;
    tintCtx.globalCompositeOperation = 'source-over';
    tintCtx.clearRect(0, 0, w, h);
    tintCtx.drawImage(mask, 0, 0);
    tintCtx.globalCompositeOperation = 'source-in';
    tintCtx.fillStyle = MASK_COLORS[type];
    tintCtx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.56;
    ctx.drawImage(tint, 0, 0);
    ctx.restore();
  }

  overlay.style.opacity = '1';
}

function getActiveStrokeStrength() {
  if (state.activeSelectionType === 'solidTransparency') return 1;
  if (state.activeSelectionType === 'solid') return state.toolStrengths.solid / 100;
  if (state.activeSelectionType === 'solidDelete') return state.toolStrengths.solidDelete / 100;
  return (state.toolStrengths[state.activeSelectionType] ?? 100) / 100;
}

// ---- Ultra-Lightweight Live Brush Drawing (Zero Overlay Redraw During Drag) ----
function drawBrushDab(ctx, x, y, radius, mode, colorCss = '255, 255, 255') {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  if (mode === 'hard') {
    ctx.fillStyle = `rgb(${colorCss})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const grad = ctx.createRadialGradient(x, y, Math.max(1, radius * 0.25), x, y, radius);
    grad.addColorStop(0, `rgba(${colorCss}, 1)`);
    grad.addColorStop(0.7, `rgba(${colorCss}, 0.88)`);
    grad.addColorStop(1, `rgba(${colorCss}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function getLiveStrokeRgb() {
  if (state.activeToolKey === 'erase') return '255, 255, 255';
  const map = {
    matte: '151, 112, 255',
    restore: '63, 220, 145',
    background: '255, 105, 130',
    solid: '70, 205, 235',
    solidDelete: '255, 105, 130',
    solidTransparency: '160, 130, 255',
  };
  return map[state.activeSelectionType] || '151, 112, 255';
}

function expandStrokeBounds(x, y, radius) {
  const pad = Math.ceil(radius) + 3;
  const x0 = Math.max(0, Math.floor(x - pad));
  const y0 = Math.max(0, Math.floor(y - pad));
  const x1 = Math.min(state.imageWidth, Math.ceil(x + pad));
  const y1 = Math.min(state.imageHeight, Math.ceil(y + pad));
  if (!state.strokeBounds) {
    state.strokeBounds = { x0, y0, x1, y1 };
  } else {
    state.strokeBounds.x0 = Math.min(state.strokeBounds.x0, x0);
    state.strokeBounds.y0 = Math.min(state.strokeBounds.y0, y0);
    state.strokeBounds.x1 = Math.max(state.strokeBounds.x1, x1);
    state.strokeBounds.y1 = Math.max(state.strokeBounds.y1, y1);
  }
}

function paintStrokeSegment(point) {
  if (!state.strokeCanvas) return;
  const ctx = state.strokeCanvas.getContext('2d');
  const radius = Number(dom.globalBrushSize.value) / 2;
  const colorCss = getLiveStrokeRgb();

  if (state.lastPoint) {
    const dx = point.x - state.lastPoint.x;
    const dy = point.y - state.lastPoint.y;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / Math.max(2, radius * 0.25)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = state.lastPoint.x + dx * t;
      const py = state.lastPoint.y + dy * t;
      drawBrushDab(ctx, px, py, radius, state.brushMode, colorCss);
      expandStrokeBounds(px, py, radius);
    }
  } else {
    drawBrushDab(ctx, point.x, point.y, radius, state.brushMode, colorCss);
    expandStrokeBounds(point.x, point.y, radius);
  }
  state.lastPoint = point;
}

// ---- Bounding-Box Patch Undo/Redo (Instant & Memory-Efficient) ----
function extractAlphaPatch(canvas, bounds) {
  const { x0, y0, x1, y1 } = bounds;
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0) return null;
  const rgba = canvas.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, w, h).data;
  const alpha = new Uint8ClampedArray(w * h);
  for (let p = 0, i = 3; p < alpha.length; p++, i += 4) alpha[p] = rgba[i];
  return alpha;
}

function applyAlphaPatch(canvas, bounds, alpha) {
  const { x0, y0, x1, y1 } = bounds;
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0 || !alpha) return;
  const img = new ImageData(w, h);
  const d = img.data;
  for (let p = 0, i = 0; p < alpha.length; p++, i += 4) {
    const a = alpha[p];
    if (a > 0) {
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = a;
    }
  }
  canvas.getContext('2d').putImageData(img, x0, y0);
}

function extractTransparencyTargetPatch(bounds) {
  const { x0, y0, x1, y1 } = bounds;
  const w = x1 - x0;
  const h = y1 - y0;
  const out = new Uint8ClampedArray(w * h);
  const src = state.solidTransparencyTarget;
  for (let row = 0; row < h; row++) {
    const srcStart = (y0 + row) * state.imageWidth + x0;
    out.set(src.subarray(srcStart, srcStart + w), row * w);
  }
  return out;
}

function applyTransparencyTargetPatch(bounds, patch) {
  const { x0, y0, x1, y1 } = bounds;
  const w = x1 - x0;
  const h = y1 - y0;
  const dst = state.solidTransparencyTarget;
  for (let row = 0; row < h; row++) {
    const dstStart = (y0 + row) * state.imageWidth + x0;
    dst.set(patch.subarray(row * w, row * w + w), dstStart);
  }
}

function captureEnhancementSnapshot() {
  return {
    sharpen: { ...state.sharpen },
    edgeSharpen: { ...state.edgeSharpen },
    fringeCleanup: { ...state.fringeCleanup },
  };
}

function restoreEnhancementSnapshot(snap) {
  if (!snap) return;
  state.sharpen = { ...snap.sharpen };
  state.edgeSharpen = { ...snap.edgeSharpen };
  state.fringeCleanup = { ...snap.fringeCleanup };
  if (snap.sharpen.applied) dom.sharpenStrength.value = String(snap.sharpen.strength);
  if (snap.edgeSharpen.applied) dom.edgeSharpenStrength.value = String(snap.edgeSharpen.strength);
  if (snap.fringeCleanup.applied) dom.fringeCleanupStrength.value = String(snap.fringeCleanup.strength);
}

function pushHistory(entry) {
  state.history.splice(state.historyIndex);
  state.history.push(entry);
  if (state.history.length > MAX_HISTORY) state.history.shift();
  state.historyIndex = state.history.length;
  updateHistoryButtons();
}

function updateHistoryButtons() {
  const ready = state.hasResult && !state.isProcessing && !state.historyBusy;
  const canUndo = ready && state.historyIndex > 0;
  const canRedo = ready && state.historyIndex < state.history.length;

  dom.globalUndoBtn.disabled = !canUndo;
  dom.globalRedoBtn.disabled = !canRedo;
  dom.globalUndoBtn.title = canUndo
    ? `Undo · ${state.history[state.historyIndex - 1]?.label || 'Edit'} (Ctrl+Z)`
    : 'Tidak ada yang bisa di-Undo (Ctrl+Z)';
  dom.globalRedoBtn.title = canRedo
    ? `Redo · ${state.history[state.historyIndex]?.label || 'Edit'} (Ctrl+Y)`
    : 'Tidak ada yang bisa di-Redo (Ctrl+Y)';
}

async function applyHistoryStep(direction) {
  if (state.historyBusy || state.isProcessing || !state.hasResult) return;
  await flushPendingComposite();
  const isUndo = direction === 'undo';
  if (isUndo ? state.historyIndex <= 0 : state.historyIndex >= state.history.length) return;

  const entry = isUndo ? state.history[state.historyIndex - 1] : state.history[state.historyIndex];
  const phase = isUndo ? 'before' : 'after';
  const prevPhase = isUndo ? 'after' : 'before';

  state.historyBusy = true;
  updateHistoryButtons();
  setComputingCursor(true);
  await waitForPaint();
  try {
    if (entry.maskPatches) {
      for (const [type, pair] of Object.entries(entry.maskPatches)) {
        const canvas = state.masks[type];
        if (canvas && pair[phase]) {
          applyAlphaPatch(canvas, entry.bounds, pair[phase]);
          updateMaskCountFromPatch(type, pair[prevPhase], pair[phase]);
          invalidateMaskCache([type]);
        }
      }
    }
    if (entry.targetAlphaPatch) {
      applyTransparencyTargetPatch(entry.bounds, entry.targetAlphaPatch[phase]);
    }
    if (entry.enhancements) {
      restoreEnhancementSnapshot(entry.enhancements[phase]);
    }
    if (isUndo) state.historyIndex--;
    else state.historyIndex++;

    recomputeMaskFlagsAndCount(false);
    redrawOverlay();
    await recomputeCompositeAndRender();
    setStatus(`${isUndo ? 'Undo' : 'Redo'}: ${entry.label} ${isUndo ? 'dibatalkan' : 'dipulihkan'}.`);
  } catch (err) {
    logError(`Gagal ${isUndo ? 'Undo' : 'Redo'}`, err);
  } finally {
    setComputingCursor(false);
    state.historyBusy = false;
    updateHistoryButtons();
    updateEnhancementControls();
    updateClearButtonState();
  }
}

// ---- Non-Destructive Pixel Compositor ----
function readMaskAlpha(type, featherPx = 0) {
  if (!state.maskHasPixels[type]) {
    state.maskAlphaCache[type] = null;
    return null;
  }
  if (state.maskAlphaCache[type]) {
    return state.maskAlphaCache[type];
  }
  const maskCanvas = state.masks[type];
  if (!maskCanvas) return null;
  const w = state.imageWidth;
  const h = state.imageHeight;
  let data;
  if (featherPx > 0) {
    const temp = makeCanvas(w, h);
    const tCtx = temp.getContext('2d', { willReadFrequently: true });
    tCtx.filter = `blur(${featherPx}px)`;
    tCtx.drawImage(maskCanvas, 0, 0);
    tCtx.filter = 'none';
    data = tCtx.getImageData(0, 0, w, h).data;
  } else {
    data = maskCanvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  }
  state.maskAlphaCache[type] = data;
  return data;
}

function applyEnhancementsToImageData(inputImageData) {
  const rgbPct = state.sharpen.applied ? state.sharpen.strength : 0;
  const edgePct = state.edgeSharpen.applied ? state.edgeSharpen.strength : 0;
  const fringePct = state.fringeCleanup.applied ? state.fringeCleanup.strength : 0;

  if (rgbPct <= 0 && edgePct <= 0 && fringePct <= 0) {
    return inputImageData;
  }

  const w = inputImageData.width;
  const h = inputImageData.height;
  const out = new ImageData(new Uint8ClampedArray(inputImageData.data), w, h);
  const d = out.data;
  const src = state.sourcePixels.data;

  const baseCanvas = makeCanvas(w, h);
  baseCanvas.getContext('2d').putImageData(inputImageData, 0, 0);

  let edgeBlurData = null;
  if (edgePct > 0) {
    const edgeS = edgePct / 100;
    const edgeCanvas = makeCanvas(w, h);
    const eCtx = edgeCanvas.getContext('2d', { willReadFrequently: true });
    const edgeRadius = 0.9 + edgeS * 1.5;
    eCtx.filter = `blur(${edgeRadius.toFixed(2)}px)`;
    eCtx.drawImage(baseCanvas, 0, 0);
    eCtx.filter = 'none';
    edgeBlurData = eCtx.getImageData(0, 0, w, h).data;
  }

  let blurRgbData = null;
  if (rgbPct > 0) {
    // Fill transparent region with source RGB on an opaque canvas so blur never
    // bleeds transparent black zeros across cutout edges.
    const opaqueImg = new ImageData(w, h);
    const od = opaqueImg.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 0) {
        od[i] = d[i];
        od[i + 1] = d[i + 1];
        od[i + 2] = d[i + 2];
      } else {
        od[i] = src[i];
        od[i + 1] = src[i + 1];
        od[i + 2] = src[i + 2];
      }
      od[i + 3] = 255;
    }
    const opaqueCanvas = makeCanvas(w, h);
    opaqueCanvas.getContext('2d').putImageData(opaqueImg, 0, 0);

    const rgbBlurCanvas = makeCanvas(w, h);
    const rCtx = rgbBlurCanvas.getContext('2d', { willReadFrequently: true });
    const rgbRadius = 0.75 + (rgbPct / 100) * 1.45;
    rCtx.filter = `blur(${rgbRadius.toFixed(2)}px)`;
    rCtx.drawImage(opaqueCanvas, 0, 0);
    rCtx.filter = 'none';
    blurRgbData = rCtx.getImageData(0, 0, w, h).data;
  }

  let bgData = null;
  let fgData = null;
  if (fringePct > 0) {
    const f = fringePct / 100;
    const bgSeedImg = new ImageData(w, h);
    const bgSeed = bgSeedImg.data;
    const fgSeedImg = new ImageData(w, h);
    const fgSeed = fgSeedImg.data;

    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a <= 18) {
        bgSeed[i] = src[i];
        bgSeed[i + 1] = src[i + 1];
        bgSeed[i + 2] = src[i + 2];
        bgSeed[i + 3] = 255;
      } else if (a >= 235) {
        fgSeed[i] = d[i];
        fgSeed[i + 1] = d[i + 1];
        fgSeed[i + 2] = d[i + 2];
        fgSeed[i + 3] = 255;
      }
    }

    const bgSeedCanvas = makeCanvas(w, h);
    bgSeedCanvas.getContext('2d').putImageData(bgSeedImg, 0, 0);
    const bgBlurCanvas = makeCanvas(w, h);
    const bCtx = bgBlurCanvas.getContext('2d', { willReadFrequently: true });
    const bgRadius = 8 + Math.round(f * 12);
    bCtx.filter = `blur(${bgRadius}px)`;
    bCtx.drawImage(bgSeedCanvas, 0, 0);
    bCtx.filter = 'none';
    bgData = bCtx.getImageData(0, 0, w, h).data;

    const fgSeedCanvas = makeCanvas(w, h);
    fgSeedCanvas.getContext('2d').putImageData(fgSeedImg, 0, 0);
    const fgBlurCanvas = makeCanvas(w, h);
    const fgCtx = fgBlurCanvas.getContext('2d', { willReadFrequently: true });
    const fgRadius = 6 + Math.round(f * 10);
    fgCtx.filter = `blur(${fgRadius}px)`;
    fgCtx.drawImage(fgSeedCanvas, 0, 0);
    fgCtx.filter = 'none';
    fgData = fgCtx.getImageData(0, 0, w, h).data;
  }

  const rgbAmount = rgbPct > 0 ? (rgbPct / 100) * 2.85 : 0;
  const edgeS = edgePct > 0 ? edgePct / 100 : 0;
  const edgeAmount = edgeS * 2.4;
  const edgeGain = 1 + edgeS * 5.0;
  const fringeS = fringePct > 0 ? fringePct / 100 : 0;

  for (let i = 0; i < d.length; i += 4) {
    const alpha = d[i + 3];
    if (alpha === 0) continue;

    // 1. Strong Edge-Safe Detail Sharpen
    if (rgbPct > 0 && blurRgbData) {
      const visibleWeight = Math.min(1, alpha / 48);
      const k = rgbAmount * visibleWeight;
      d[i] = Math.max(0, Math.min(255, Math.round(d[i] + k * (d[i] - blurRgbData[i]))));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(d[i + 1] + k * (d[i + 1] - blurRgbData[i + 1]))));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(d[i + 2] + k * (d[i + 2] - blurRgbData[i + 2]))));
    }

    // 2. Strong Dual-Color Fringe / Halo Decontamination (alpha untouched)
    if (fringePct > 0 && bgData && alpha >= 4 && alpha <= 250) {
      const a = alpha / 255;
      const bgConfidence = Math.min(1, bgData[i + 3] / 64);
      if (bgConfidence > 0.05) {
        const safeAlpha = Math.max(0.2, a);
        const edgeFactor = Math.min(1, (1 - a) / 0.22);
        const blend = Math.min(1, fringeS * 1.2 * edgeFactor * bgConfidence);
        if (blend > 0.002) {
          const fgConfidence = fgData ? Math.min(1, fgData[i + 3] / 64) : 0;
          const fgPull = fgConfidence * Math.max(0, Math.min(1, (0.45 - a) / 0.4)) * 0.65;
          for (let c = 0; c < 3; c++) {
            const composite = d[i + c];
            const background = bgData[i + c];
            const unmixed = Math.max(0, Math.min(255, (composite - background * (1 - a)) / safeAlpha));
            const cleanTarget = fgPull > 0 ? unmixed * (1 - fgPull) + fgData[i + c] * fgPull : unmixed;
            d[i + c] = Math.max(0, Math.min(255, Math.round(composite + (cleanTarget - composite) * blend)));
          }
        }
      }
    }

    // 3. Strong Alpha Edge Tightening (Unsharp + S-curve contrast)
    if (edgePct > 0 && edgeBlurData && (alpha < 255 || edgeBlurData[i + 3] < 254)) {
      const blurredAlpha = edgeBlurData[i + 3];
      const unsharp = Math.max(0, Math.min(1, (alpha + edgeAmount * (alpha - blurredAlpha)) / 255));
      const curved = unsharp < 0.5
        ? 0.5 * Math.pow(2 * unsharp, edgeGain)
        : 1 - 0.5 * Math.pow(2 * (1 - unsharp), edgeGain);
      const finalA = unsharp * (1 - edgeS * 0.85) + curved * (edgeS * 0.85);
      d[i + 3] = Math.max(0, Math.min(255, Math.round(finalA * 255)));
    }
  }

  return out;
}

async function recomputeCompositeAndRender() {
  if (!state.basePixels || !state.sourcePixels) return;

  const w = state.imageWidth;
  const h = state.imageHeight;
  const base = state.basePixels.data;
  const src = state.sourcePixels.data;

  // Lazy-compute MODNet alpha only if the hair/matting mask actually has strokes
  let modnetAlpha = null;
  if (state.maskHasPixels.matte) {
    modnetAlpha = await ensureModnetAlphaCache();
  }

  const matteData = readMaskAlpha('matte', 1.6);
  const restoreData = readMaskAlpha('restore', 1.1);
  const bgData = readMaskAlpha('background', 1.1);
  const solidData = readMaskAlpha('solid', 1.0);
  const solidDeleteData = readMaskAlpha('solidDelete', 1.0);
  const solidTransData = readMaskAlpha('solidTransparency', 1.0);

  const composited = new ImageData(new Uint8ClampedArray(base), w, h);
  const out = composited.data;
  const transTargets = state.solidTransparencyTarget;

  for (let p = 0, i = 0; p < w * h; p++, i += 4) {
    const baseA = base[i + 3];
    let r = base[i];
    let g = base[i + 1];
    let b = base[i + 2];
    let a = baseA;

    // 1. Selective Hair Matting (MODNet blend)
    if (matteData && modnetAlpha) {
      const mw = matteData[i + 3] / 255;
      if (mw > 0) {
        a = Math.round(a * (1 - mw) + modnetAlpha[p] * mw);
        if (a > baseA && baseA < 16) {
          r = src[i];
          g = src[i + 1];
          b = src[i + 2];
        }
      }
    }

    // 2. Solid Opacity Protection (auto + manual solid restore)
    if (solidData) {
      const sw = solidData[i + 3] / 255;
      if (sw > 0) {
        const rgbBlend = baseA < 16 ? 1 : sw;
        r = Math.round(r * (1 - rgbBlend) + src[i] * rgbBlend);
        g = Math.round(g * (1 - rgbBlend) + src[i + 1] * rgbBlend);
        b = Math.round(b * (1 - rgbBlend) + src[i + 2] * rgbBlend);
        a = Math.max(a, Math.round(255 * sw));
      }
    }

    // 3. Restore Subject Brush
    if (restoreData) {
      const rw = restoreData[i + 3] / 255;
      if (rw > 0) {
        const rgbBlend = baseA < 16 ? 1 : rw;
        r = Math.round(r * (1 - rgbBlend) + src[i] * rgbBlend);
        g = Math.round(g * (1 - rgbBlend) + src[i + 1] * rgbBlend);
        b = Math.round(b * (1 - rgbBlend) + src[i + 2] * rgbBlend);
        a = Math.max(a, Math.round(255 * rw));
      }
    }

    // 4. Remove Background & Solid Delete Brushes
    if (bgData) {
      const bw = bgData[i + 3] / 255;
      if (bw > 0) a = Math.round(a * (1 - bw));
    }
    if (solidDeleteData) {
      const dw = solidDeleteData[i + 3] / 255;
      if (dw > 0) a = Math.round(a * (1 - dw));
    }

    // 5. Solid Custom Transparency Brush
    if (solidTransData && transTargets) {
      const tw = solidTransData[i + 3] / 255;
      if (tw > 0) {
        const targetA = transTargets[p];
        a = Math.round(a * (1 - tw) + targetA * tw);
        if (a > baseA && baseA < 16) {
          r = src[i];
          g = src[i + 1];
          b = src[i + 2];
        }
      }
    }

    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = a;
  }

  state.mattingPixels = composited;
  state.finalPixels = applyEnhancementsToImageData(composited);

  if (state.afterCanvas) {
    state.afterCanvas.getContext('2d').putImageData(state.finalPixels, 0, 0);
  }

  // Asynchronous PNG size estimation & cached blob
  const version = ++state.blobEncodeVersion;
  state.resultPngBlob = null;
  dom.sizeInfo.textContent = 'Menghitung…';
  if (state.afterCanvas) {
    state.afterCanvas.toBlob((blob) => {
      if (version !== state.blobEncodeVersion || !blob) return;
      state.resultPngBlob = blob;
      dom.sizeInfo.textContent = formatBytes(blob.size);
    }, 'image/png');
  }
}

// ---- Automatic Solid Subject Protection ----
async function buildSolidCoreAlpha(baseImageData) {
  const fullW = baseImageData.width;
  const fullH = baseImageData.height;
  const scale = Math.min(1, 900 / Math.max(fullW, fullH));
  const w = Math.max(1, Math.round(fullW * scale));
  const h = Math.max(1, Math.round(fullH * scale));

  const srcCanvas = makeCanvas(fullW, fullH);
  srcCanvas.getContext('2d').putImageData(baseImageData, 0, 0);

  const workCanvas = makeCanvas(w, h);
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  workCtx.imageSmoothingEnabled = true;
  workCtx.imageSmoothingQuality = 'high';
  workCtx.drawImage(srcCanvas, 0, 0, w, h);

  const rgba = workCtx.getImageData(0, 0, w, h).data;
  const count = w * h;
  let binary = new Uint8Array(count);
  for (let i = 0, p = 3; i < count; i++, p += 4) binary[i] = rgba[p] >= 12 ? 1 : 0;

  const dilate3 = (src) => {
    const dst = new Uint8Array(count);
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        let val = 0;
        for (let dy = -1; dy <= 1 && !val; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (src[row + dy * w + x + dx]) { val = 1; break; }
          }
        }
        dst[row + x] = val;
      }
    }
    return dst;
  };
  const erode3 = (src) => {
    const dst = new Uint8Array(count);
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        let val = 1;
        for (let dy = -1; dy <= 1 && val; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!src[row + dy * w + x + dx]) { val = 0; break; }
          }
        }
        dst[row + x] = val;
      }
    }
    return dst;
  };

  binary = erode3(dilate3(binary));

  const visited = new Uint8Array(count);
  const queue = new Int32Array(count);
  let queueEnd = 0;
  let bestStart = -1;
  let bestLen = 0;

  for (let seed = 0; seed < count; seed++) {
    if (!binary[seed] || visited[seed]) continue;
    const start = queueEnd;
    queue[queueEnd++] = seed;
    visited[seed] = 1;
    for (let head = start; head < queueEnd; head++) {
      const idx = queue[head];
      const x = idx % w;
      const y = (idx / w) | 0;
      if (x > 0 && binary[idx - 1] && !visited[idx - 1]) { visited[idx - 1] = 1; queue[queueEnd++] = idx - 1; }
      if (x + 1 < w && binary[idx + 1] && !visited[idx + 1]) { visited[idx + 1] = 1; queue[queueEnd++] = idx + 1; }
      if (y > 0 && binary[idx - w] && !visited[idx - w]) { visited[idx - w] = 1; queue[queueEnd++] = idx - w; }
      if (y + 1 < h && binary[idx + w] && !visited[idx + w]) { visited[idx + w] = 1; queue[queueEnd++] = idx + w; }
    }
    const len = queueEnd - start;
    if (len > bestLen) { bestStart = start; bestLen = len; }
  }

  if (bestStart < 0 || bestLen < Math.max(30, count * 0.0005)) {
    throw new Error('Area inti subjek tidak cukup jelas. Gunakan kuas Pulihkan Objek secara manual.');
  }

  const largest = new Uint8Array(count);
  for (let i = bestStart; i < bestStart + bestLen; i++) largest[queue[i]] = 1;

  const inset1 = erode3(largest);
  let core = erode3(inset1);
  let coreCount = 0;
  for (let i = 0; i < core.length; i++) coreCount += core[i];
  if (coreCount < bestLen * 0.025) {
    core = inset1;
    coreCount = 0;
    for (let i = 0; i < core.length; i++) coreCount += core[i];
  }
  if (!coreCount) {
    throw new Error('Tidak ditemukan area inti yang cukup solid.');
  }

  const coreCanvas = makeCanvas(w, h);
  const coreImg = new ImageData(w, h);
  for (let i = 0, p = 0; i < count; i++, p += 4) {
    if (core[i]) {
      coreImg.data[p] = 255;
      coreImg.data[p + 1] = 255;
      coreImg.data[p + 2] = 255;
      coreImg.data[p + 3] = 255;
    }
  }
  coreCanvas.getContext('2d').putImageData(coreImg, 0, 0);

  const fullCore = makeCanvas(fullW, fullH);
  const fCtx = fullCore.getContext('2d');
  fCtx.imageSmoothingEnabled = true;
  fCtx.imageSmoothingQuality = 'high';
  fCtx.drawImage(coreCanvas, 0, 0, fullW, fullH);
  return fullCore;
}

async function runAutoSolidProtection() {
  if (!state.hasResult || state.isProcessing) return;
  await flushPendingComposite();
  const strength = Number(dom.solidProtectStrength.value) / 100;
  updateBusyState(true);
  setComputingCursor(true);
  setProgress(15, 'Menganalisis area inti objek…');
  setStatus('Mencari area inti subjek untuk proteksi opasitas…');
  await waitForPaint();

  try {
    const coreCanvas = await buildSolidCoreAlpha(state.basePixels);
    const bounds = { x0: 0, y0: 0, x1: state.imageWidth, y1: state.imageHeight };
    const beforeSolid = extractAlphaPatch(state.masks.solid, bounds);

    const sCtx = state.masks.solid.getContext('2d');
    sCtx.save();
    sCtx.globalCompositeOperation = 'source-over';
    sCtx.globalAlpha = strength;
    sCtx.drawImage(coreCanvas, 0, 0);
    sCtx.restore();

    const afterSolid = extractAlphaPatch(state.masks.solid, bounds);
    updateMaskCountFromPatch('solid', beforeSolid, afterSolid);
    invalidateMaskCache(['solid']);
    pushHistory({
      bounds,
      maskPatches: { solid: { before: beforeSolid, after: afterSolid } },
      label: `Proteksi Area Solid (${Math.round(strength * 100)}%)`,
    });

    recomputeMaskFlagsAndCount(false);
    redrawOverlay();
    await recomputeCompositeAndRender();
    setProgress(100, 'Selesai');
    setStatus(`Proteksi Area Solid ${Math.round(strength * 100)}% berhasil diterapkan pada inti objek.`);
  } catch (err) {
    logError('Proteksi Area Solid gagal', err);
  } finally {
    setComputingCursor(false);
    updateBusyState(false);
  }
}

// ---- Tool Selection & Brush Mode ----
function getToolHelpText() {
  if (!state.editing || !state.activeToolKey) {
    return 'Mode normal aktif: seret gambar untuk menggeser, atau pilih kuas di atas untuk mengedit pada area SEBELUM.';
  }
  const shape = state.brushMode === 'hard' ? 'Tegas' : 'Lembut';
  if (state.activeToolKey === 'paint') {
    return `Haluskan Rambut (MODNet · ${shape}): sapukan di tepi rambut/bulu pada gambar SEBELUM.`;
  }
  if (state.activeToolKey === 'restore') {
    return `Pulihkan Objek (${shape}): sapukan pada bagian subjek yang terhapus oleh AI.`;
  }
  if (state.activeToolKey === 'background') {
    return `Hapus Latar (${shape}): sapukan pada sisa background yang masih terbawa.`;
  }
  if (state.activeToolKey === 'erase') {
    return `Penghapus Kuas (${shape}): sapukan untuk membatalkan efek kuas aktif dan kembali ke hasil AI asli.`;
  }
  if (state.activeToolKey === 'wand') {
    const mode = state.wandAction === 'restore' ? 'memulihkan objek' : 'menghapus latar';
    const scope = dom.wandContiguous.checked ? 'area berdampingan' : 'seluruh warna serupa di foto';
    return `Magic Wand (${mode}): klik pada gambar SEBELUM untuk memilih ${scope} (toleransi ${dom.wandTolerance.value}).`;
  }
  if (state.activeToolKey === 'solid') {
    const act =
      state.solidBrushAction === 'delete'
        ? 'menghapus alpha'
        : state.solidBrushAction === 'transparency'
        ? `mengatur transparansi ke ${dom.solidTransparency.value}%`
        : 'memulihkan opasitas dari foto asli';
    return `Area Solid (${shape}): sapukan untuk ${act}.`;
  }
  return '';
}

function syncStrengthSliderToTool() {
  const isSolidTrans = state.activeSelectionType === 'solidTransparency';
  dom.matteStrengthControl.classList.toggle('hidden', isSolidTrans);

  if (!isSolidTrans) {
    const labels = {
      matte: 'Intensitas matting',
      restore: 'Intensitas pulihkan',
      background: 'Intensitas hapus',
      solid: 'Intensitas solid',
      solidDelete: 'Intensitas hapus',
    };
    dom.matteStrengthLabel.textContent = labels[state.activeSelectionType] || 'Intensitas';
    const val = state.toolStrengths[state.activeSelectionType] ?? 100;
    dom.matteStrength.value = String(val);
    dom.matteStrengthValue.textContent = `${val}%`;
  }
}

function selectBrushTool(toolKey) {
  if (!state.hasResult || state.isProcessing) return;

  // Toggle off when clicking currently active tool
  if (state.editing && state.activeToolKey === toolKey) {
    deactivateBrushTools();
    return;
  }

  state.activeToolKey = toolKey;
  state.editing = true;

  if (toolKey === 'paint') {
    state.activeSelectionType = 'matte';
    state.lastMaskType = 'matte';
  } else if (toolKey === 'restore') {
    state.activeSelectionType = 'restore';
    state.lastMaskType = 'restore';
  } else if (toolKey === 'background') {
    state.activeSelectionType = 'background';
    state.lastMaskType = 'background';
  } else if (toolKey === 'solid') {
    state.activeSelectionType =
      state.solidBrushAction === 'delete'
        ? 'solidDelete'
        : state.solidBrushAction === 'transparency'
        ? 'solidTransparency'
        : 'solid';
    state.lastMaskType = state.activeSelectionType;
  } else if (toolKey === 'wand') {
    state.activeSelectionType = state.wandAction === 'restore' ? 'restore' : 'background';
    state.lastMaskType = state.activeSelectionType;
  } else if (toolKey === 'erase') {
    state.activeSelectionType = state.lastMaskType || 'matte';
  }

  dom.solidBrushSubbar.classList.toggle('hidden', toolKey !== 'solid' && !(toolKey === 'erase' && String(state.activeSelectionType).startsWith('solid')));
  dom.magicWandSubbar.classList.toggle('hidden', toolKey !== 'wand');
  for (const btn of [dom.mattePaintBtn, dom.matteRestoreBtn, dom.matteBgRemoveBtn, dom.solidBrushBtn, dom.magicWandBtn, dom.matteEraseBtn]) {
    btn.classList.toggle('active', btn.dataset.tool === toolKey);
  }
  state.beforeStage?.classList.add('editing');
  state.beforeStage?.classList.toggle('wand-mode', toolKey === 'wand');
  if (toolKey === 'wand' && !state.isComputing) hideCursorRings();
  updateBusyState(state.isProcessing);
  syncStrengthSliderToTool();
  recomputeMaskFlagsAndCount();
  redrawOverlay();
  dom.matteHelp.textContent = getToolHelpText();
}

function deactivateBrushTools() {
  state.editing = false;
  state.activeToolKey = null;
  state.pointerDown = false;
  state.lastPoint = null;
  state.strokeBounds = null;
  state.beforeStage?.classList.remove('editing', 'wand-mode');
  dom.solidBrushSubbar.classList.add('hidden');
  dom.magicWandSubbar.classList.add('hidden');
  for (const btn of [dom.mattePaintBtn, dom.matteRestoreBtn, dom.matteBgRemoveBtn, dom.solidBrushBtn, dom.magicWandBtn, dom.matteEraseBtn]) {
    btn.classList.remove('active');
  }
  updateBusyState(state.isProcessing);
  if (!state.isComputing) hideCursorRings();
  dom.matteHelp.textContent = getToolHelpText();
}

function setWandAction(action) {
  state.wandAction = action === 'restore' ? 'restore' : 'remove';
  dom.wandActionRemoveBtn.classList.toggle('active', state.wandAction === 'remove');
  dom.wandActionRestoreBtn.classList.toggle('active', state.wandAction === 'restore');
  dom.wandActionRemoveBtn.setAttribute('aria-pressed', state.wandAction === 'remove' ? 'true' : 'false');
  dom.wandActionRestoreBtn.setAttribute('aria-pressed', state.wandAction === 'restore' ? 'true' : 'false');
  if (state.activeToolKey === 'wand') {
    state.activeSelectionType = state.wandAction === 'restore' ? 'restore' : 'background';
    state.lastMaskType = state.activeSelectionType;
    syncStrengthSliderToTool();
    recomputeMaskFlagsAndCount();
    dom.matteHelp.textContent = getToolHelpText();
  }
}

function setSolidBrushAction(action) {
  state.solidBrushAction = action;
  for (const [key, btn] of [
    ['restore', dom.solidBrushRestoreBtn],
    ['delete', dom.solidBrushDeleteBtn],
    ['transparency', dom.solidBrushTransparencyBtn],
  ]) {
    btn.classList.toggle('active', key === action);
    btn.setAttribute('aria-pressed', key === action ? 'true' : 'false');
  }
  dom.solidTransparencyControl.classList.toggle('hidden', action !== 'transparency');
  dom.solidTransparency.disabled = !state.hasResult || state.isProcessing || action !== 'transparency';

  if (state.activeToolKey === 'solid' || (state.activeToolKey === 'erase' && String(state.activeSelectionType).startsWith('solid'))) {
    state.activeSelectionType =
      action === 'delete' ? 'solidDelete' : action === 'transparency' ? 'solidTransparency' : 'solid';
    state.lastMaskType = state.activeSelectionType;
    syncStrengthSliderToTool();
    recomputeMaskFlagsAndCount();
    dom.matteHelp.textContent = getToolHelpText();
  }
}

// ---- Live Brush Cursor Ring & Mirrored After Ring ----
function hideCursorRings() {
  dom.beforeCursorRing.style.display = 'none';
  dom.afterCursorRing.style.display = 'none';
}

function updateCursorRings(clientX, clientY) {
  if (state.isComputing) {
    const wrapRect = dom.beforeWrap.getBoundingClientRect();
    dom.beforeCursorRing.style.display = 'block';
    dom.beforeCursorRing.classList.add('loading');
    dom.beforeCursorRing.style.left = `${clientX - wrapRect.left}px`;
    dom.beforeCursorRing.style.top = `${clientY - wrapRect.top}px`;
    dom.afterCursorRing.style.display = 'none';
    return;
  }
  if (!state.editing || state.activeToolKey === 'wand' || state.spacePanHeld || !state.beforeStage || !state.afterStage) {
    hideCursorRings();
    return;
  }
  const stageRect = state.beforeStage.getBoundingClientRect();
  if (!stageRect.width || !stageRect.height) return;

  const wrapRect = dom.beforeWrap.getBoundingClientRect();
  const relX = clientX - wrapRect.left;
  const relY = clientY - wrapRect.top;
  const diameter = Math.max(4, Number(dom.globalBrushSize.value) * (stageRect.width / state.imageWidth));

  const ring = dom.beforeCursorRing;
  ring.style.display = 'block';
  ring.style.width = `${diameter}px`;
  ring.style.height = `${diameter}px`;
  ring.style.left = `${relX}px`;
  ring.style.top = `${relY}px`;
  ring.classList.toggle('soft', state.brushMode === 'soft');

  // Mirror onto SESUDAH at normalized image coordinates
  const normX = (clientX - stageRect.left) / stageRect.width;
  const normY = (clientY - stageRect.top) / stageRect.height;
  const afterStageRect = state.afterStage.getBoundingClientRect();
  const afterWrapRect = dom.afterWrap.getBoundingClientRect();
  const mRing = dom.afterCursorRing;
  if (afterStageRect.width && afterWrapRect.width) {
    mRing.style.display = 'block';
    mRing.style.width = `${diameter}px`;
    mRing.style.height = `${diameter}px`;
    mRing.style.left = `${afterStageRect.left - afterWrapRect.left + normX * afterStageRect.width}px`;
    mRing.style.top = `${afterStageRect.top - afterWrapRect.top + normY * afterStageRect.height}px`;
    mRing.classList.toggle('soft', state.brushMode === 'soft');
  }
}

// ---- Editor Stage Initialization ----
function initializeEditorForResult(baseBlob, sourceFile) {
  return Promise.all([blobToImageData(baseBlob), createImageBitmap(sourceFile)]).then(([baseData, srcBitmap]) => {
    const w = baseData.width;
    const h = baseData.height;
    state.imageWidth = w;
    state.imageHeight = h;
    state.basePixels = baseData;

    const srcCanvas = makeCanvas(w, h);
    const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
    srcCtx.drawImage(srcBitmap, 0, 0, w, h);
    srcBitmap.close?.();
    state.sourcePixels = srcCtx.getImageData(0, 0, w, h);

    // Initialize masks
    state.masks = {};
    state.maskHasPixels = {};
    state.maskPixelCounts = {};
    state.maskAlphaCache = {};
    for (const type of MASK_TYPES) {
      state.masks[type] = makeCanvas(w, h);
      state.maskHasPixels[type] = false;
      state.maskPixelCounts[type] = 0;
      state.maskAlphaCache[type] = null;
    }
    state.solidTransparencyTarget = new Uint8ClampedArray(w * h);
    state.solidTransparencyTarget.fill(128);
    state.tintCanvas = makeCanvas(w, h);
    state.strokeCanvas = makeCanvas(w, h);
    state.strokeCanvas.className = 'live-stroke-overlay';

    // Build AFTER canvas stage
    const afterCanvas = makeCanvas(w, h);
    afterCanvas.className = 'result-canvas';
    afterCanvas.getContext('2d').putImageData(baseData, 0, 0);
    state.afterCanvas = afterCanvas;
    state.mattingPixels = baseData;
    state.finalPixels = baseData;
    state.resultPngBlob = baseBlob;

    const afterStage = document.createElement('div');
    afterStage.className = 'matte-stage';
    afterStage.appendChild(afterCanvas);
    state.afterStage = afterStage;
    dom.afterWrap.replaceChildren(afterStage, dom.afterCursorRing);
    fitStageToViewport(afterStage, w, h);

    // Build overlay + live stroke canvases on BEFORE stage
    if (state.overlayCanvas?.parentNode) state.overlayCanvas.remove();
    const existingLive = state.beforeStage.querySelector('.live-stroke-overlay');
    if (existingLive) existingLive.remove();
    const overlay = makeCanvas(w, h);
    overlay.className = 'mask-overlay';
    overlay.setAttribute('aria-label', 'Area seleksi kuas');
    state.overlayCanvas = overlay;
    state.beforeStage.append(overlay, state.strokeCanvas);
    attachOverlayPointerHandlers(overlay);

    state.hasResult = true;
    state.history = [];
    state.historyIndex = 0;
    state.modnetAlphaCache = null;
    state.modnetCacheSize = null;
    state.sharpen = { applied: false, strength: 0 };
    state.edgeSharpen = { applied: false, strength: 0 };
    state.fringeCleanup = { applied: false, strength: 0 };

    deactivateBrushTools();
    applyPreviewTransform();
    recomputeMaskFlagsAndCount();
    redrawOverlay();

    dom.exportSection.classList.remove('hidden');
    dom.afterResolution.textContent = `${w.toLocaleString('id-ID')} × ${h.toLocaleString('id-ID')} px`;
    dom.sizeInfo.textContent = formatBytes(baseBlob.size);
  });
}

function attachOverlayPointerHandlers(overlay) {
  const toImagePoint = (event) => {
    const rect = overlay.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * overlay.width) / rect.width,
      y: ((event.clientY - rect.top) * overlay.height) / rect.height,
    };
  };

  overlay.addEventListener('pointerdown', (event) => {
    if (!state.editing || state.isProcessing || state.isComputing || state.spacePanHeld || event.button !== 0) return;
    event.preventDefault();
    cancelPendingCompositeTimer();
    const pt = toImagePoint(event);
    if (state.activeToolKey === 'wand') {
      applyMagicWandAt(pt.x, pt.y);
      return;
    }
    overlay.setPointerCapture(event.pointerId);
    state.pointerDown = true;
    state.lastPoint = null;
    state.strokeBounds = null;
    state.strokeCanvas.classList.toggle('is-erase', state.activeToolKey === 'erase');
    state.strokeCanvas.getContext('2d').clearRect(0, 0, state.imageWidth, state.imageHeight);
    paintStrokeSegment(pt);
    updateCursorRings(event.clientX, event.clientY);
  });

  overlay.addEventListener('pointermove', (event) => {
    state.lastPointerClient = { x: event.clientX, y: event.clientY };
    updateCursorRings(event.clientX, event.clientY);
    if (!state.editing || !state.pointerDown || state.isProcessing) return;
    event.preventDefault();
    paintStrokeSegment(toImagePoint(event));
  });

  overlay.addEventListener('pointerleave', () => {
    state.lastPointerClient = null;
    if (!state.pointerDown && !state.isComputing) hideCursorRings();
  });

  const finishStroke = async () => {
    if (!state.pointerDown) return;
    state.pointerDown = false;
    state.lastPoint = null;
    const bounds = state.strokeBounds;
    state.strokeBounds = null;
    if (!bounds) {
      redrawOverlay();
      return;
    }

    const isErase = state.activeToolKey === 'erase';
    const targetType = state.activeSelectionType;
    const strength = getActiveStrokeStrength();

    // Determine all masks affected by this stroke (target + mutual exclusions)
    const affectedTypes = [targetType];
    if (!isErase) {
      if (targetType === 'restore' && state.maskHasPixels.background) affectedTypes.push('background');
      else if (targetType === 'background' && state.maskHasPixels.restore) affectedTypes.push('restore');
      else if (targetType === 'solid') {
        if (state.maskHasPixels.solidDelete) affectedTypes.push('solidDelete');
        if (state.maskHasPixels.solidTransparency) affectedTypes.push('solidTransparency');
      } else if (targetType === 'solidDelete') {
        if (state.maskHasPixels.solid) affectedTypes.push('solid');
        if (state.maskHasPixels.solidTransparency) affectedTypes.push('solidTransparency');
      } else if (targetType === 'solidTransparency') {
        if (state.maskHasPixels.solid) affectedTypes.push('solid');
        if (state.maskHasPixels.solidDelete) affectedTypes.push('solidDelete');
      }
    }

    const maskPatches = {};
    for (const t of affectedTypes) {
      maskPatches[t] = { before: extractAlphaPatch(state.masks[t], bounds), after: null };
    }
    const needTargetAlpha = !isErase && targetType === 'solidTransparency';
    const targetAlphaPatch = needTargetAlpha
      ? { before: extractTransparencyTargetPatch(bounds), after: null }
      : null;

    // Commit strokeCanvas onto target mask
    const targetCtx = state.masks[targetType].getContext('2d');
    targetCtx.save();
    if (isErase) {
      targetCtx.globalCompositeOperation = 'destination-out';
      targetCtx.globalAlpha = 1;
    } else {
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.globalAlpha = strength;
    }
    targetCtx.drawImage(state.strokeCanvas, 0, 0);
    targetCtx.restore();

    // Mutual exclusion cleanup
    for (const t of affectedTypes) {
      if (t === targetType) continue;
      const oCtx = state.masks[t].getContext('2d');
      oCtx.save();
      oCtx.globalCompositeOperation = 'destination-out';
      oCtx.globalAlpha = 1;
      oCtx.drawImage(state.strokeCanvas, 0, 0);
      oCtx.restore();
    }

    // Update target alpha array for solidTransparency strokes
    if (needTargetAlpha) {
      const { x0, y0, x1, y1 } = bounds;
      const bw = x1 - x0;
      const bh = y1 - y0;
      const strokeAlpha = state.strokeCanvas.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, bw, bh).data;
      const targetVal = Math.round(255 * (1 - Number(dom.solidTransparency.value) / 100));
      for (let row = 0; row < bh; row++) {
        for (let col = 0; col < bw; col++) {
          if (strokeAlpha[(row * bw + col) * 4 + 3] > 8) {
            state.solidTransparencyTarget[(y0 + row) * state.imageWidth + (x0 + col)] = targetVal;
          }
        }
      }
      targetAlphaPatch.after = extractTransparencyTargetPatch(bounds);
    }

    for (const t of affectedTypes) {
      maskPatches[t].after = extractAlphaPatch(state.masks[t], bounds);
      updateMaskCountFromPatch(t, maskPatches[t].before, maskPatches[t].after);
    }
    invalidateMaskCache(affectedTypes);

    const labels = {
      matte: 'Kuas Haluskan Rambut',
      restore: 'Kuas Pulihkan Objek',
      background: 'Kuas Hapus Latar',
      solid: 'Kuas Pulihkan Solid',
      solidDelete: 'Kuas Hapus Solid',
      solidTransparency: 'Kuas Transparansi Solid',
    };
    pushHistory({
      bounds,
      maskPatches,
      targetAlphaPatch,
      label: isErase ? `Penghapus (${labels[targetType] || 'Kuas'})` : labels[targetType] || 'Sapuan Kuas',
    });

    state.strokeCanvas.getContext('2d').clearRect(0, 0, state.imageWidth, state.imageHeight);
    recomputeMaskFlagsAndCount(false);
    redrawOverlay();

    // Defer heavy compositing until brushing stops so multiple strokes feel silky smooth.
    schedulePostBrushComposite();
  };

  overlay.addEventListener('pointerup', finishStroke);
  overlay.addEventListener('pointercancel', finishStroke);
  overlay.addEventListener('lostpointercapture', finishStroke);
}

// ---- Magic Wand Selection (Contiguous BFS or Global Color Match) ----
async function applyMagicWandAt(imageX, imageY) {
  if (!state.hasResult || !state.sourcePixels || state.isProcessing) return;
  await flushPendingComposite();
  setComputingCursor(true);
  setStatus('Magic Wand memproses seleksi warna…');
  await waitForPaint();
  try {
    const w = state.imageWidth;
    const h = state.imageHeight;
    const sx = Math.max(0, Math.min(w - 1, Math.floor(imageX)));
    const sy = Math.max(0, Math.min(h - 1, Math.floor(imageY)));
    const src = state.sourcePixels.data;
    const seedIdx = sy * w + sx;
    const seedOffset = seedIdx * 4;
    const r0 = src[seedOffset];
    const g0 = src[seedOffset + 1];
    const b0 = src[seedOffset + 2];

    const tolerance = Math.max(1, Math.min(100, Number(dom.wandTolerance.value) || 28));
    const tol = (tolerance / 100) * 255 * 1.15;
    const tolSq = tol * tol;
    const softStart = tol * 0.85;
    const contiguous = dom.wandContiguous.checked;

    const total = w * h;
    const selAlpha = new Uint8ClampedArray(total);
    let minX = w, minY = h, maxX = -1, maxY = -1;
    let selectedCount = 0;

    const matchPixel = (idx) => {
      const o = idx * 4;
      const dr = src[o] - r0;
      const dg = src[o + 1] - g0;
      const db = src[o + 2] - b0;
      const distSq = (dr * dr + dg * dg + db * db) / 3;
      if (distSq > tolSq) return 0;
      const dist = Math.sqrt(distSq);
      if (dist <= softStart) return 255;
      return Math.max(1, Math.round(255 * (1 - (dist - softStart) / Math.max(1, tol - softStart))));
    };

    if (contiguous) {
      const visited = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;
      visited[seedIdx] = 1;
      queue[tail++] = seedIdx;

      while (head < tail) {
        const idx = queue[head++];
        const weight = matchPixel(idx);
        if (weight <= 0) continue;

        selAlpha[idx] = weight;
        selectedCount++;
        const x = idx % w;
        const y = (idx / w) | 0;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        if (x > 0 && !visited[idx - 1]) { visited[idx - 1] = 1; queue[tail++] = idx - 1; }
        if (x + 1 < w && !visited[idx + 1]) { visited[idx + 1] = 1; queue[tail++] = idx + 1; }
        if (y > 0 && !visited[idx - w]) { visited[idx - w] = 1; queue[tail++] = idx - w; }
        if (y + 1 < h && !visited[idx + w]) { visited[idx + w] = 1; queue[tail++] = idx + w; }
      }
    } else {
      for (let idx = 0; idx < total; idx++) {
        const weight = matchPixel(idx);
        if (weight <= 0) continue;
        selAlpha[idx] = weight;
        selectedCount++;
        const x = idx % w;
        const y = (idx / w) | 0;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }

    if (!selectedCount || maxX < minX || maxY < minY) {
      setStatus('Magic Wand: tidak ada area warna serupa yang cocok pada titik tersebut.');
      return;
    }

    const bounds = { x0: minX, y0: minY, x1: maxX + 1, y1: maxY + 1 };
    const bw = bounds.x1 - bounds.x0;
    const bh = bounds.y1 - bounds.y0;

    const patchImg = new ImageData(bw, bh);
    const pd = patchImg.data;
    for (let row = 0; row < bh; row++) {
      const srcRow = (bounds.y0 + row) * w + bounds.x0;
      for (let col = 0; col < bw; col++) {
        const a = selAlpha[srcRow + col];
        if (a > 0) {
          const di = (row * bw + col) * 4;
          pd[di] = 255;
          pd[di + 1] = 255;
          pd[di + 2] = 255;
          pd[di + 3] = a;
        }
      }
    }
    const sCtx = state.strokeCanvas.getContext('2d');
    sCtx.clearRect(0, 0, w, h);
    sCtx.putImageData(patchImg, bounds.x0, bounds.y0);

    const isRestore = state.wandAction === 'restore';
    const targetType = isRestore ? 'restore' : 'background';
    const oppositeType = isRestore ? 'background' : 'restore';
    const strength = (state.toolStrengths[targetType] ?? 100) / 100;

    const affectedTypes = [targetType];
    if (state.maskHasPixels[oppositeType]) affectedTypes.push(oppositeType);

    const maskPatches = {};
    for (const t of affectedTypes) {
      maskPatches[t] = { before: extractAlphaPatch(state.masks[t], bounds), after: null };
    }

    const tCtx = state.masks[targetType].getContext('2d');
    tCtx.save();
    tCtx.globalCompositeOperation = 'source-over';
    tCtx.globalAlpha = strength;
    tCtx.drawImage(state.strokeCanvas, 0, 0);
    tCtx.restore();

    if (state.maskHasPixels[oppositeType]) {
      const oCtx = state.masks[oppositeType].getContext('2d');
      oCtx.save();
      oCtx.globalCompositeOperation = 'destination-out';
      oCtx.globalAlpha = 1;
      oCtx.drawImage(state.strokeCanvas, 0, 0);
      oCtx.restore();
    }

    for (const t of affectedTypes) {
      maskPatches[t].after = extractAlphaPatch(state.masks[t], bounds);
      updateMaskCountFromPatch(t, maskPatches[t].before, maskPatches[t].after);
    }
    invalidateMaskCache(affectedTypes);

    pushHistory({
      bounds,
      maskPatches,
      label: `Magic Wand (${isRestore ? 'Pulihkan Objek' : 'Hapus Latar'})`,
    });

    sCtx.clearRect(bounds.x0, bounds.y0, bw, bh);
    recomputeMaskFlagsAndCount(false);
    redrawOverlay();
    await recomputeCompositeAndRender();

    const pct = ((selectedCount / total) * 100).toFixed(1);
    setStatus(`Magic Wand: ${pct}% area ${isRestore ? 'dipulihkan' : 'dihapus'} (toleransi ${tolerance}).`);
  } finally {
    setComputingCursor(false);
  }
}

// ---- Clear All Brushes ----
async function clearAllBrushEdits() {
  if (!state.hasResult || state.isProcessing || state.historyBusy || !hasAnyMaskEdits()) return;
  cancelPendingCompositeTimer();
  state.pendingCompositeDirty = false;
  setComputingCursor(true);
  await waitForPaint();
  try {
    const bounds = { x0: 0, y0: 0, x1: state.imageWidth, y1: state.imageHeight };
    const maskPatches = {};
    for (const t of MASK_TYPES) {
      if (state.maskHasPixels[t]) {
        maskPatches[t] = { before: extractAlphaPatch(state.masks[t], bounds), after: null };
        state.masks[t].getContext('2d').clearRect(0, 0, state.imageWidth, state.imageHeight);
        maskPatches[t].after = new Uint8ClampedArray(state.imageWidth * state.imageHeight);
        state.maskPixelCounts[t] = 0;
        state.maskHasPixels[t] = false;
      }
    }
    invalidateMaskCache();
    pushHistory({ bounds, maskPatches, label: 'Reset seluruh sapuan kuas' });
    recomputeMaskFlagsAndCount(false);
    redrawOverlay();
    await recomputeCompositeAndRender();
    dom.matteHelp.textContent = 'Semua sapuan kuas dibersihkan. Efek penajaman/halo yang aktif tetap dipertahankan.';
    setStatus('Seluruh seleksi kuas direset ke hasil AI asli.');
  } finally {
    setComputingCursor(false);
  }
}

// ---- Post-Processing Enhancements ----
async function toggleOrApplyEnhancement(kind, apply) {
  if (!state.hasResult || state.isProcessing) return;
  await flushPendingComposite();
  const before = captureEnhancementSnapshot();

  if (kind === 'sharpen') {
    state.sharpen = { applied: apply, strength: apply ? Number(dom.sharpenStrength.value) : 0 };
  } else if (kind === 'edge') {
    state.edgeSharpen = { applied: apply, strength: apply ? Number(dom.edgeSharpenStrength.value) : 0 };
  } else if (kind === 'fringe') {
    state.fringeCleanup = { applied: apply, strength: apply ? Number(dom.fringeCleanupStrength.value) : 0 };
  }

  const after = captureEnhancementSnapshot();
  const names = { sharpen: 'Penajaman Detail', edge: 'Penajaman Tepi', fringe: 'Bersihkan Halo Warna' };
  pushHistory({
    enhancements: { before, after },
    label: apply ? `Terapkan ${names[kind]}` : `Reset ${names[kind]}`,
  });

  updateBusyState(true);
  setComputingCursor(true);
  setProgress(35, apply ? `Menerapkan ${names[kind]}…` : `Mereset ${names[kind]}…`);
  await waitForPaint();
  try {
    await recomputeCompositeAndRender();
    setProgress(100, 'Selesai');
    setStatus(apply ? `${names[kind]} diterapkan.` : `${names[kind]} dikembalikan.`);
  } catch (err) {
    logError(`Gagal memproses ${names[kind]}`, err);
  } finally {
    setComputingCursor(false);
    updateBusyState(false);
  }
}

// ---- Zoom & Pan ----
function fitStageToViewport(stage, naturalWidth, naturalHeight) {
  if (!stage || !naturalWidth || !naturalHeight) return;
  const wrap = stage.parentElement;
  if (!wrap) return;
  const availW = Math.max(1, wrap.clientWidth - 16);
  const availH = Math.max(1, wrap.clientHeight - 16);
  const scale = Math.min(availW / naturalWidth, availH / naturalHeight);
  stage.style.width = `${Math.max(1, naturalWidth * scale)}px`;
  stage.style.height = `${Math.max(1, naturalHeight * scale)}px`;
  stage.dataset.naturalWidth = String(naturalWidth);
  stage.dataset.naturalHeight = String(naturalHeight);
}

function fitAllStages() {
  for (const stage of [state.beforeStage, state.afterStage]) {
    if (!stage) continue;
    const nw = Number(stage.dataset.naturalWidth);
    const nh = Number(stage.dataset.naturalHeight);
    if (nw && nh) fitStageToViewport(stage, nw, nh);
  }
  applyPreviewTransform();
}

function getEffectiveMaxZoom() {
  const stage = state.beforeStage || state.afterStage;
  if (!stage || !stage.offsetWidth) return BASE_MAX_ZOOM;
  const nw = state.hasResult ? state.imageWidth : (Number(stage.dataset.naturalWidth) || 0);
  const oneToOne = nw ? nw / stage.offsetWidth : 1;
  return Math.max(BASE_MAX_ZOOM, oneToOne * 2);
}

function clampPan() {
  if (state.zoom <= 1.001) {
    state.panX = 0;
    state.panY = 0;
    return;
  }
  let maxX = Infinity;
  let maxY = Infinity;
  let count = 0;
  for (const [wrap, stage] of [[dom.beforeWrap, state.beforeStage], [dom.afterWrap, state.afterStage]]) {
    if (!stage || !stage.offsetWidth) continue;
    count++;
    maxX = Math.min(maxX, Math.max(0, (stage.offsetWidth * state.zoom - wrap.clientWidth) / 2));
    maxY = Math.min(maxY, Math.max(0, (stage.offsetHeight * state.zoom - wrap.clientHeight) / 2));
  }
  if (!count) {
    state.panX = state.panY = 0;
    return;
  }
  state.panX = Math.max(-maxX, Math.min(maxX, state.panX));
  state.panY = Math.max(-maxY, Math.min(maxY, state.panY));
}

function updateZoomUI() {
  const stage = state.beforeStage || state.afterStage;
  const nw = state.hasResult ? state.imageWidth : (Number(stage?.dataset.naturalWidth) || 0);
  const oneToOneFactor = stage?.offsetWidth && nw ? nw / stage.offsetWidth : 0;
  state.isActual1to1 = oneToOneFactor > 0 && Math.abs(state.zoom - oneToOneFactor) < 0.03;

  dom.zoomReadout.textContent = state.zoom <= 1.005 ? 'Fit' : `${Math.round(state.zoom * 100)}%`;
  dom.fitBtn.classList.toggle('active', state.zoom <= 1.005 && !state.isActual1to1);
  dom.actualBtn.classList.toggle('active', state.isActual1to1);

  const hasImg = !!(state.beforeStage || state.afterStage);
  dom.fitBtn.disabled = !hasImg;
  dom.actualBtn.disabled = !hasImg;
  dom.zoomOutBtn.disabled = !hasImg || state.zoom <= MIN_ZOOM + 0.001;
  dom.zoomInBtn.disabled = !hasImg || state.zoom >= getEffectiveMaxZoom() - 0.001;
}

function applyPreviewTransform() {
  clampPan();
  for (const stage of [state.beforeStage, state.afterStage]) {
    if (!stage) continue;
    stage.style.transform = `translate3d(${state.panX}px, ${state.panY}px, 0) scale(${state.zoom})`;
  }
  updateZoomUI();
}

function resetPreviewView() {
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  state.navDrag = null;
  applyPreviewTransform();
}

function zoomAround(nextZoom, wrap = null, clientX = null, clientY = null) {
  const oldZoom = state.zoom;
  const clamped = Math.max(MIN_ZOOM, Math.min(getEffectiveMaxZoom(), nextZoom));
  if (Math.abs(clamped - oldZoom) < 0.001) return;
  if (wrap && clientX !== null && clientY !== null) {
    const rect = wrap.getBoundingClientRect();
    const px = clientX - rect.left - rect.width / 2;
    const py = clientY - rect.top - rect.height / 2;
    const ratio = clamped / oldZoom;
    state.panX = px - (px - state.panX) * ratio;
    state.panY = py - (py - state.panY) * ratio;
  }
  state.zoom = clamped;
  applyPreviewTransform();
}

function setActualPixelZoom() {
  const stage = state.beforeStage || state.afterStage;
  if (!stage || !stage.offsetWidth) return;
  const nw = state.hasResult ? state.imageWidth : Number(stage.dataset.naturalWidth);
  if (!nw) return;
  state.zoom = Math.max(MIN_ZOOM, Math.min(getEffectiveMaxZoom(), nw / stage.offsetWidth));
  state.panX = 0;
  state.panY = 0;
  applyPreviewTransform();
}

// ---- Preview Background Switcher ----
function applyPreviewBackground(mode, customColor = null) {
  state.previewBg = mode;
  if (customColor) state.previewCustomColor = customColor;

  const classes = ['bg-checker-light', 'bg-solid-white', 'bg-solid-black', 'bg-chroma-green', 'bg-custom'];
  dom.afterWrap.classList.remove(...classes);
  dom.afterWrap.style.backgroundColor = '';

  if (mode !== 'checker-dark') {
    dom.afterWrap.classList.add(`bg-${mode}`);
  }
  if (mode === 'custom') {
    dom.afterWrap.style.backgroundColor = state.previewCustomColor;
  }

  for (const btn of dom.bgPresetGroup.querySelectorAll('.bg-swatch')) {
    btn.classList.toggle('active', btn.dataset.bg === mode);
  }
}

// ---- Export & Clipboard ----
function findAlphaCropBounds(imageData) {
  const w = imageData.width;
  const h = imageData.height;
  const d = imageData.data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 2) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return { x: 0, y: 0, w, h };
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

async function buildExportBlob(format, bgColor, autoCrop) {
  if (!state.finalPixels || !state.afterCanvas) return null;
  const box = autoCrop ? findAlphaCropBounds(state.finalPixels) : { x: 0, y: 0, w: state.imageWidth, h: state.imageHeight };
  const needsSolidBg = format === 'image/jpeg' || format === 'png-bg';

  // Fast path: full-size transparent PNG already cached
  if (!autoCrop && format === 'image/png' && state.resultPngBlob) {
    return { blob: state.resultPngBlob, ext: 'png' };
  }

  const outCanvas = makeCanvas(box.w, box.h);
  const ctx = outCanvas.getContext('2d');
  if (needsSolidBg) {
    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, box.w, box.h);
  }
  ctx.drawImage(state.afterCanvas, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);

  const mime = format === 'png-bg' ? 'image/png' : format;
  const ext = mime === 'image/jpeg' ? 'jpg' : mime === 'image/webp' ? 'webp' : 'png';
  const quality = mime === 'image/png' ? undefined : 0.94;
  const blob = await new Promise((resolve, reject) =>
    outCanvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat file ekspor.'))), mime, quality)
  );
  return { blob, ext };
}

// ---- File Handling ----
async function handleFile(file) {
  if (state.isProcessing) return;
  if (!file || !file.type.startsWith('image/')) {
    setStatus('File tidak dikenali sebagai gambar. Gunakan JPG, PNG, atau WEBP.', true);
    return;
  }

  cancelPendingCompositeTimer();
  state.pendingCompositeDirty = false;
  setComputingCursor(false);

  state.currentFile = file;
  state.hasResult = false;
  state.imageWidth = 0;
  state.imageHeight = 0;
  state.baseIsnetBlob = null;
  state.basePixels = null;
  state.sourcePixels = null;
  state.mattingPixels = null;
  state.finalPixels = null;
  state.resultPngBlob = null;
  state.modnetAlphaCache = null;
  state.modnetCacheSize = null;
  state.masks = {};
  state.maskHasPixels = {};
  state.maskPixelCounts = {};
  state.maskAlphaCache = {};
  state.solidTransparencyTarget = null;
  state.history = [];
  state.historyIndex = 0;
  state.sharpen = { applied: false, strength: 0 };
  state.edgeSharpen = { applied: false, strength: 0 };
  state.fringeCleanup = { applied: false, strength: 0 };
  dom.sharpenStrength.value = '35';
  dom.edgeSharpenStrength.value = '30';
  dom.fringeCleanupStrength.value = '35';

  if (state.beforeObjectUrl) URL.revokeObjectURL(state.beforeObjectUrl);
  state.beforeObjectUrl = URL.createObjectURL(file);

  const img = document.createElement('img');
  img.alt = 'Gambar original';
  img.decoding = 'async';
  const stage = document.createElement('div');
  stage.className = 'matte-stage';
  stage.appendChild(img);
  state.beforeStage = stage;
  state.afterStage = null;
  state.afterCanvas = null;
  state.overlayCanvas = null;

  dom.beforeWrap.replaceChildren(stage, dom.beforeCursorRing);
  createPlaceholder(dom.afterWrap, '✧', 'Hasil transparan akan tampil di sini.', dom.afterCursorRing);
  resetPreviewView();

  img.addEventListener('load', () => {
    fitStageToViewport(stage, img.naturalWidth, img.naturalHeight);
    applyPreviewTransform();
  }, { once: true });
  img.src = state.beforeObjectUrl;

  dom.exportSection.classList.add('hidden');
  dom.resetBtn.classList.remove('hidden');
  dom.fileMeta.style.display = 'block';
  dom.fileName.textContent = file.name || 'clipboard-image.png';
  dom.fileDetail.textContent = `${formatBytes(file.size)} · ${file.type || 'image'}`;
  dom.fileWarn.classList.add('hidden');
  dom.beforeResolution.textContent = 'Membaca…';
  dom.afterResolution.textContent = '—';
  dom.sizeInfo.textContent = '—';

  deactivateBrushTools();
  recomputeMaskFlagsAndCount();
  updateBusyState(false);

  try {
    const bitmap = await createImageBitmap(file);
    const w = bitmap.width;
    const h = bitmap.height;
    bitmap.close?.();
    state.sourceDimensions = { width: w, height: h };
    fitStageToViewport(stage, w, h);
    applyPreviewTransform();
    dom.beforeResolution.textContent = `${w.toLocaleString('id-ID')} × ${h.toLocaleString('id-ID')} px`;

    const mp = (w * h) / 1_000_000;
    if (mp > 16) {
      dom.fileWarn.textContent = `Resolusi sangat tinggi (${mp.toFixed(1)} MP). Jika lambat, ubah Batas Resolusi ke 2560 px.`;
      dom.fileWarn.classList.remove('hidden');
    }
    setStatus(`Gambar siap: ${file.name || 'Gambar dari clipboard'}. Klik "Hapus Background".`);
    setCatMood('Fotonya keren! Klik "Hapus Background" yuk~ 🐾');
  } catch (_) {
    state.sourceDimensions = null;
    dom.beforeResolution.textContent = '—';
    setStatus('Gambar dimuat, tetapi dimensi tidak dapat dibaca.', true);
  }
}

function resetEverything() {
  if (state.isProcessing) return;
  cancelPendingCompositeTimer();
  state.pendingCompositeDirty = false;
  setComputingCursor(false);
  if (state.beforeObjectUrl) URL.revokeObjectURL(state.beforeObjectUrl);
  state.beforeObjectUrl = null;
  state.currentFile = null;
  state.sourceDimensions = null;
  state.hasResult = false;
  state.imageWidth = 0;
  state.imageHeight = 0;
  state.baseIsnetBlob = null;
  state.basePixels = null;
  state.sourcePixels = null;
  state.mattingPixels = null;
  state.finalPixels = null;
  state.resultPngBlob = null;
  state.modnetAlphaCache = null;
  state.modnetCacheSize = null;
  state.beforeStage = null;
  state.afterStage = null;
  state.afterCanvas = null;
  state.overlayCanvas = null;
  state.masks = {};
  state.maskHasPixels = {};
  state.maskPixelCounts = {};
  state.maskAlphaCache = {};
  state.history = [];
  state.historyIndex = 0;
  state.sharpen = { applied: false, strength: 0 };
  state.edgeSharpen = { applied: false, strength: 0 };
  state.fringeCleanup = { applied: false, strength: 0 };

  dom.sharpenStrength.value = '35';
  dom.edgeSharpenStrength.value = '30';
  dom.fringeCleanupStrength.value = '35';
  dom.solidProtectStrength.value = '100';
  dom.solidProtectValue.textContent = '100%';
  dom.globalBrushSize.value = '72';
  dom.globalBrushSizeValue.textContent = '72 px';
  dom.fileInput.value = '';
  dom.fileMeta.style.display = 'none';
  dom.fileWarn.classList.add('hidden');
  dom.exportSection.classList.add('hidden');
  dom.resetBtn.classList.add('hidden');
  dom.beforeResolution.textContent = '—';
  dom.afterResolution.textContent = '—';
  dom.sizeInfo.textContent = '—';

  createPlaceholder(dom.beforeWrap, '🐱', 'Gambar original akan tampil di sini.', dom.beforeCursorRing);
  createPlaceholder(dom.afterWrap, '✨', 'Hasil transparan akan tampil di sini.', dom.afterCursorRing);
  deactivateBrushTools();
  resetPreviewView();
  recomputeMaskFlagsAndCount();
  updateBusyState(false);
  setStatus('Pilih gambar atau tekan Ctrl+V untuk memulai.');
  setCatMood('Meow! Pilih foto atau tempel pakai Ctrl+V ya~');
}

// ---- Event Listeners ----
dom.modelSelect.addEventListener('change', updateModelControls);
dom.deviceSelect.addEventListener('change', updateModelControls);

dom.dropzone.addEventListener('click', () => dom.fileInput.click());
dom.dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    dom.fileInput.click();
  }
});
dom.dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dom.dropzone.classList.add('drag');
});
dom.dropzone.addEventListener('dragleave', () => dom.dropzone.classList.remove('drag'));
dom.dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dom.dropzone.classList.remove('drag');
  if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
});
dom.fileInput.addEventListener('change', (e) => {
  if (e.target.files?.[0]) handleFile(e.target.files[0]);
});

// Paste from clipboard (Ctrl+V)
window.addEventListener('paste', (event) => {
  if (state.isProcessing) return;
  const items = event.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        event.preventDefault();
        handleFile(file);
        return;
      }
    }
  }
});

// Main AI Run + Cancel
dom.runBtn.addEventListener('click', async () => {
  if (!state.currentFile || state.isProcessing) return;
  cancelPendingCompositeTimer();
  state.pendingCompositeDirty = false;
  updateBusyState(true);
  setComputingCursor(true);
  setProgress(0, 'Menyiapkan gambar…');
  setStatus('Memulai proses penghapusan background di Worker…');
  setCatMood('Meow! Lagi fokus memotong background nih… ✨');

  try {
    const maxDim = Number(dom.maxDimSelect.value) || 0;
    const processFile = await fileToScaledFile(state.currentFile, maxDim);
    const selectedModel = dom.modelSelect.value;
    const selectedDevice = dom.deviceSelect.value;

    await nextPaint();
    const { blob, device } = await runIsnetInWorker(
      processFile,
      {
        model: selectedModel,
        device: selectedDevice,
        output: { format: 'image/png', quality: 1.0, type: 'foreground' },
      },
      (key, current, total, actualDevice) => {
        if (total > 0) {
          const pct = Math.round((current / total) * 100);
          setProgress(pct, key || 'Memproses gambar…');
          const devName = actualDevice === 'cpu' ? 'CPU/WASM' : 'WebGPU';
          setStatus(`Worker (${devName}) · ${key} (${pct}%)`);
        }
      },
      (label) => setStatus(label)
    );

    state.baseIsnetBlob = blob;
    await initializeEditorForResult(blob, processFile);

    // Update BEFORE stage dimensions if scaled
    if (processFile !== state.currentFile) {
      dom.beforeResolution.textContent = `${state.imageWidth.toLocaleString('id-ID')} × ${state.imageHeight.toLocaleString('id-ID')} px (disesuaikan)`;
    }

    setProgress(100, 'Selesai');
    const engineLabel = selectedModel === 'isnet_fp16' ? 'ISNet FP16' : 'ISNet QUINT8';
    const devLabel = device === 'cpu' ? 'CPU/WASM' : 'GPU/WebGPU';
    setStatus(`Selesai dengan ${engineLabel} (${devLabel}). Pilih kuas di bawah jika ingin menyempurnakan tepi atau memulihkan bagian objek.`);
    setCatMood('Purrfect! Hasil tajam langsung di browser! 🐾');
  } catch (err) {
    if (err?.cancelled) {
      setStatus(err.message);
      setCatMood('Oke, proses dibatalkan! Mau coba lagi?');
    } else {
      logError('Gagal menghapus background', err);
    }
  } finally {
    setComputingCursor(false);
    updateBusyState(false);
  }
});

dom.cancelBtn.addEventListener('click', cancelAllWorkers);
dom.resetBtn.addEventListener('click', resetEverything);

// Export & Copy
dom.exportFormat.addEventListener('change', () => {
  const f = dom.exportFormat.value;
  dom.exportBgColorWrap.classList.toggle('hidden', f !== 'image/jpeg' && f !== 'png-bg');
});

dom.downloadBtn.addEventListener('click', async () => {
  if (!state.finalPixels || !state.currentFile || state.isProcessing) return;
  await flushPendingComposite();
  try {
    const res = await buildExportBlob(dom.exportFormat.value, dom.exportBgColor.value, dom.autoCropCheck.checked);
    if (!res) return;
    const url = URL.createObjectURL(res.blob);
    const a = document.createElement('a');
    a.href = url;
    const base = (state.currentFile.name || 'hasil').replace(/\.[^.]+$/, '') || 'hasil';
    a.download = `${base}_nobg.${res.ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch (err) {
    logError('Gagal mengekspor gambar', err);
  }
});

dom.copyBtn.addEventListener('click', async () => {
  if (!state.finalPixels || state.isProcessing) return;
  await flushPendingComposite();
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
    setStatus('Browser tidak mendukung penyalinan gambar ke clipboard.', true);
    return;
  }
  try {
    const res = await buildExportBlob('image/png', '#ffffff', dom.autoCropCheck.checked);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': res.blob })]);
    setStatus('Hasil PNG berhasil disalin ke clipboard!');
  } catch (err) {
    logError('Gagal menyalin ke clipboard', err);
  }
});

// Background Switcher
dom.bgPresetGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.bg-swatch');
  if (btn?.dataset.bg) applyPreviewBackground(btn.dataset.bg);
});
dom.bgCustomColor.addEventListener('input', (e) => {
  applyPreviewBackground('custom', e.target.value);
});

// Brush Tool & Parameter Listeners
dom.mattePaintBtn.addEventListener('click', () => selectBrushTool('paint'));
dom.matteRestoreBtn.addEventListener('click', () => selectBrushTool('restore'));
dom.matteBgRemoveBtn.addEventListener('click', () => selectBrushTool('background'));
dom.solidBrushBtn.addEventListener('click', () => selectBrushTool('solid'));
dom.magicWandBtn.addEventListener('click', () => selectBrushTool('wand'));
dom.matteEraseBtn.addEventListener('click', () => selectBrushTool('erase'));

dom.wandActionRemoveBtn.addEventListener('click', () => setWandAction('remove'));
dom.wandActionRestoreBtn.addEventListener('click', () => setWandAction('restore'));
dom.wandTolerance.addEventListener('input', () => {
  dom.wandToleranceValue.textContent = dom.wandTolerance.value;
  if (state.editing && state.activeToolKey === 'wand') dom.matteHelp.textContent = getToolHelpText();
});
dom.wandContiguous.addEventListener('change', () => {
  if (state.editing && state.activeToolKey === 'wand') dom.matteHelp.textContent = getToolHelpText();
});

dom.solidBrushRestoreBtn.addEventListener('click', () => setSolidBrushAction('restore'));
dom.solidBrushDeleteBtn.addEventListener('click', () => setSolidBrushAction('delete'));
dom.solidBrushTransparencyBtn.addEventListener('click', () => setSolidBrushAction('transparency'));
dom.solidTransparency.addEventListener('input', () => {
  dom.solidTransparencyValue.textContent = `${dom.solidTransparency.value}%`;
  if (state.editing && state.activeToolKey === 'solid') {
    dom.matteHelp.textContent = getToolHelpText();
  }
});

dom.globalBrushSize.addEventListener('input', () => {
  dom.globalBrushSizeValue.textContent = `${dom.globalBrushSize.value} px`;
});
dom.globalBrushHardBtn.addEventListener('click', () => {
  state.brushMode = 'hard';
  dom.globalBrushHardBtn.classList.add('active');
  dom.globalBrushSoftBtn.classList.remove('active');
  dom.globalBrushHardBtn.setAttribute('aria-pressed', 'true');
  dom.globalBrushSoftBtn.setAttribute('aria-pressed', 'false');
  dom.matteHelp.textContent = getToolHelpText();
});
dom.globalBrushSoftBtn.addEventListener('click', () => {
  state.brushMode = 'soft';
  dom.globalBrushSoftBtn.classList.add('active');
  dom.globalBrushHardBtn.classList.remove('active');
  dom.globalBrushSoftBtn.setAttribute('aria-pressed', 'true');
  dom.globalBrushHardBtn.setAttribute('aria-pressed', 'false');
  dom.matteHelp.textContent = getToolHelpText();
});
dom.matteStrength.addEventListener('input', () => {
  const val = Number(dom.matteStrength.value);
  dom.matteStrengthValue.textContent = `${val}%`;
  if (state.activeSelectionType in state.toolStrengths) {
    state.toolStrengths[state.activeSelectionType] = val;
  }
});

dom.globalPreviewBtn.addEventListener('click', () => {
  state.showMaskPreview = !state.showMaskPreview;
  dom.globalPreviewBtn.classList.toggle('active', state.showMaskPreview);
  dom.globalPreviewBtn.setAttribute('aria-pressed', state.showMaskPreview ? 'true' : 'false');
  dom.globalPreviewBtn.querySelector('span').textContent = state.showMaskPreview ? 'Mask: AKTIF' : 'Mask: NONAKTIF';
  redrawOverlay();
});

dom.globalUndoBtn.addEventListener('click', () => applyHistoryStep('undo'));
dom.globalRedoBtn.addEventListener('click', () => applyHistoryStep('redo'));
dom.matteClearBtn.addEventListener('click', clearAllBrushEdits);

// Enhancements
dom.solidProtectStrength.addEventListener('input', () => {
  dom.solidProtectValue.textContent = `${dom.solidProtectStrength.value}%`;
});
dom.solidProtectBtn.addEventListener('click', runAutoSolidProtection);

dom.sharpenStrength.addEventListener('input', updateEnhancementControls);
dom.applySharpenBtn.addEventListener('click', () => toggleOrApplyEnhancement('sharpen', true));
dom.resetSharpenBtn.addEventListener('click', () => toggleOrApplyEnhancement('sharpen', false));

dom.edgeSharpenStrength.addEventListener('input', updateEnhancementControls);
dom.applyEdgeSharpenBtn.addEventListener('click', () => toggleOrApplyEnhancement('edge', true));
dom.resetEdgeSharpenBtn.addEventListener('click', () => toggleOrApplyEnhancement('edge', false));

dom.fringeCleanupStrength.addEventListener('input', updateEnhancementControls);
dom.applyFringeCleanupBtn.addEventListener('click', () => toggleOrApplyEnhancement('fringe', true));
dom.resetFringeCleanupBtn.addEventListener('click', () => toggleOrApplyEnhancement('fringe', false));

// Zoom & Pan Events
for (const wrap of [dom.beforeWrap, dom.afterWrap]) {
  wrap.addEventListener(
    'pointerdown',
    (event) => {
      const canPan = !state.editing || state.spacePanHeld || event.button === 1 || wrap === dom.afterWrap;
      if (!canPan || state.isProcessing || state.zoom <= 1.001) return;
      if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 1) return;
      event.preventDefault();
      if (state.editing && wrap === dom.beforeWrap) event.stopPropagation();
      state.navDrag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        panX: state.panX,
        panY: state.panY,
        wrap,
      };
      wrap.classList.add('is-panning');
      try { wrap.setPointerCapture(event.pointerId); } catch (_) {}
    },
    true
  );

  wrap.addEventListener('pointermove', (event) => {
    if (!state.navDrag || state.navDrag.pointerId !== event.pointerId || state.navDrag.wrap !== wrap) return;
    event.preventDefault();
    state.panX = state.navDrag.panX + (event.clientX - state.navDrag.startX);
    state.panY = state.navDrag.panY + (event.clientY - state.navDrag.startY);
    applyPreviewTransform();
  });

  const endPan = (event) => {
    if (!state.navDrag || (event && state.navDrag.pointerId !== event.pointerId)) return;
    const w = state.navDrag.wrap;
    state.navDrag = null;
    w?.classList.remove('is-panning');
    try {
      if (event && w?.hasPointerCapture(event.pointerId)) w.releasePointerCapture(event.pointerId);
    } catch (_) {}
  };
  wrap.addEventListener('pointerup', endPan);
  wrap.addEventListener('pointercancel', endPan);
  wrap.addEventListener('lostpointercapture', endPan);

  wrap.addEventListener(
    'wheel',
    (event) => {
      if (!state.beforeStage && !state.afterStage) return;
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0015);
      zoomAround(state.zoom * factor, wrap, event.clientX, event.clientY);
      if (wrap === dom.beforeWrap) updateCursorRings(event.clientX, event.clientY);
    },
    { passive: false }
  );

  wrap.addEventListener('dblclick', (event) => {
    if (state.editing && wrap === dom.beforeWrap) return;
    event.preventDefault();
    resetPreviewView();
  });
}

dom.zoomInBtn.addEventListener('click', () => zoomAround(state.zoom * 1.25));
dom.zoomOutBtn.addEventListener('click', () => zoomAround(state.zoom / 1.25));
dom.fitBtn.addEventListener('click', resetPreviewView);
dom.actualBtn.addEventListener('click', setActualPixelZoom);

// Keyboard Shortcuts
window.addEventListener('keydown', (event) => {
  const target = event.target;
  const typing = target && (target.matches('input, textarea, select') || target.isContentEditable);
  const cmd = event.ctrlKey || event.metaKey;

  if (!typing && cmd && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    applyHistoryStep(event.shiftKey ? 'redo' : 'undo');
    return;
  }
  if (!typing && cmd && event.key.toLowerCase() === 'y') {
    event.preventDefault();
    applyHistoryStep('redo');
    return;
  }
  if (event.code === 'Space' && !typing) {
    state.spacePanHeld = true;
    if (state.editing) {
      dom.beforeWrap.classList.add('space-pan-ready');
      state.beforeStage?.classList.add('space-panning');
      hideCursorRings();
    }
    event.preventDefault();
    return;
  }
  if (typing || event.altKey || cmd) return;

  const key = event.key.toLowerCase();
  if (event.key === '+' || event.key === '=') zoomAround(state.zoom * 1.25);
  else if (event.key === '-') zoomAround(state.zoom / 1.25);
  else if (event.key === '0') resetPreviewView();
  else if (event.key === '[' && !dom.globalBrushSize.disabled) {
    dom.globalBrushSize.value = String(Math.max(8, Number(dom.globalBrushSize.value) - 8));
    dom.globalBrushSizeValue.textContent = `${dom.globalBrushSize.value} px`;
    if (state.lastPointerClient) updateCursorRings(state.lastPointerClient.x, state.lastPointerClient.y);
  } else if (event.key === ']' && !dom.globalBrushSize.disabled) {
    dom.globalBrushSize.value = String(Math.min(320, Number(dom.globalBrushSize.value) + 8));
    dom.globalBrushSizeValue.textContent = `${dom.globalBrushSize.value} px`;
    if (state.lastPointerClient) updateCursorRings(state.lastPointerClient.x, state.lastPointerClient.y);
  } else if (key === 'b' && !dom.mattePaintBtn.disabled) selectBrushTool('paint');
  else if (key === 'r' && !dom.matteRestoreBtn.disabled) selectBrushTool('restore');
  else if (key === 'x' && !dom.matteBgRemoveBtn.disabled) selectBrushTool('background');
  else if (key === 's' && !dom.solidBrushBtn.disabled) selectBrushTool('solid');
  else if (key === 'w' && !dom.magicWandBtn.disabled) selectBrushTool('wand');
  else if (key === 'e' && !dom.matteEraseBtn.disabled) selectBrushTool('erase');
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') {
    state.spacePanHeld = false;
    dom.beforeWrap.classList.remove('space-pan-ready');
    state.beforeStage?.classList.remove('space-panning');
  }
});

window.addEventListener('blur', () => {
  state.spacePanHeld = false;
  state.navDrag = null;
  dom.beforeWrap.classList.remove('is-panning', 'space-pan-ready');
  dom.afterWrap.classList.remove('is-panning');
  state.beforeStage?.classList.remove('space-panning');
  if (!state.isComputing) hideCursorRings();
});

// Resize Observer for Preview Panels
let resizeRaf = 0;
const scheduleFit = () => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(fitAllStages);
};
window.addEventListener('resize', scheduleFit);
if ('ResizeObserver' in window) {
  const ro = new ResizeObserver(scheduleFit);
  ro.observe(dom.beforeWrap);
  ro.observe(dom.afterWrap);
}

// Initial Setup
detectWebGpuSupport();
updateModelControls();
updateBusyState(false);
resetPreviewView();
