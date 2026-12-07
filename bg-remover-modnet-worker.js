/*
 * BG Remover Studio — MODNet Dedicated Worker
 * Runs selective portrait alpha matting off the main UI thread.
 * Must be served from the same origin beside index.html.
 */
const TRANSFORMERS_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const MODNET_MODEL_ID = 'Xenova/modnet';

let transformersPromise = null;
let modnetPipePromise = null;

async function ensureTransformers() {
  if (!transformersPromise) {
    transformersPromise = import(TRANSFORMERS_CDN)
      .then((mod) => {
        if (mod.env) {
          mod.env.useBrowserCache = true;
          mod.env.useWasmCache = true;
          mod.env.cacheKey = 'bg-remover-modnet-cache-v1';
        }
        if (typeof mod.pipeline !== 'function' || typeof mod.RawImage !== 'function') {
          throw new Error('Transformers.js termuat, tetapi pipeline/RawImage tidak ditemukan.');
        }
        return mod;
      })
      .catch((error) => {
        transformersPromise = null;
        throw error;
      });
  }
  return transformersPromise;
}

async function getModnetPipe(id) {
  if (modnetPipePromise) return modnetPipePromise;
  const { pipeline } = await ensureTransformers();
  self.postMessage({ type: 'stage', id, label: 'Mengunduh/menyiapkan model MODNet INT8…' });

  modnetPipePromise = pipeline('background-removal', MODNET_MODEL_ID, {
    dtype: 'q8',
    device: 'wasm',
    progress_callback: (event) => {
      const progress = Number(event?.progress);
      const file = event?.file || event?.name || 'model';
      if (Number.isFinite(progress)) {
        self.postMessage({ type: 'progress', id, progress, file });
      } else if (event?.status) {
        self.postMessage({ type: 'stage', id, label: `Memuat MODNet: ${event.status}…` });
      }
    }
  }).catch((error) => {
    modnetPipePromise = null;
    throw error;
  });

  return modnetPipePromise;
}

self.addEventListener('message', async (event) => {
  const message = event.data || {};
  if (message.type !== 'matte') return;
  const id = message.id;
  let stage = 'module';

  try {
    const { RawImage } = await ensureTransformers();
    const pipe = await getModnetPipe(id);
    stage = 'engine';

    self.postMessage({ type: 'stage', id, label: 'Menghitung alpha matte di Worker…' });
    const rawImage = new RawImage(
      new Uint8ClampedArray(message.buffer),
      message.width,
      message.height,
      4
    );
    const output = await pipe(rawImage);
    const result = Array.isArray(output) ? output[0] : output;

    if (!result || !result.data || !result.width || !result.height) {
      throw new Error('Output MODNet tidak valid.');
    }
    if (result.channels !== 4 && result.channels !== 1) {
      throw new Error(`Output MODNet memiliki ${result.channels} channel yang tidak didukung.`);
    }

    const expectedLength = result.width * result.height * result.channels;
    if (result.data.length !== expectedLength) {
      throw new Error('Ukuran buffer hasil MODNet tidak sesuai dimensinya.');
    }

    const copy = new Uint8ClampedArray(result.data);
    self.postMessage(
      {
        type: 'done',
        id,
        width: result.width,
        height: result.height,
        channels: result.channels,
        buffer: copy.buffer
      },
      [copy.buffer]
    );
  } catch (error) {
    self.postMessage({
      type: 'error',
      id,
      stage,
      message: error && error.message ? error.message : String(error)
    });
  }
});

self.postMessage({ type: 'worker-ready' });
