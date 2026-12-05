/*
 * BG Remover Studio — ISNet Dedicated Worker
 * Must be served from the same origin and kept beside bg-remover-responsive-worker-v3.html.
 * No main-thread fallback is implemented by design.
 */
let removeBackgroundPromise = null;

async function loadRemoveBackground() {
  if (!removeBackgroundPromise) {
    removeBackgroundPromise = import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm')
      .then((mod) => {
        const fn = mod.removeBackground || mod.default;
        if (typeof fn !== 'function') {
          throw new Error('Paket IMG.LY termuat, tetapi fungsi removeBackground tidak ditemukan.');
        }
        return fn;
      })
      .catch((error) => {
        removeBackgroundPromise = null;
        throw error;
      });
  }
  return removeBackgroundPromise;
}

self.addEventListener('message', async (event) => {
  const message = event.data || {};
  if (message.type !== 'remove') return;
  const id = message.id;
  let stage = 'module';

  try {
    self.postMessage({ type: 'stage', id, label: 'Memuat engine ISNet di Worker…' });
    const removeBackground = await loadRemoveBackground();
    stage = 'engine';

    const run = async (device) => removeBackground(message.file, {
      model: message.options.model,
      device,
      // The whole IMG.LY pipeline is already running in this dedicated worker.
      // Disable nested proxying; do not route inference back to the UI thread.
      proxyToWorker: false,
      output: message.options.output,
      progress: (key, current, total) => {
        self.postMessage({ type: 'progress', id, key, current, total, device });
      }
    });

    const requestedDevice = message.options.device || 'gpu';
    let result;
    let usedDevice = requestedDevice;
    try {
      self.postMessage({
        type: 'stage', id,
        label: requestedDevice === 'gpu'
          ? 'ISNet berjalan pada GPU di Worker…'
          : 'ISNet berjalan pada CPU/WASM di Worker…'
      });
      result = await run(requestedDevice);
    } catch (firstError) {
      // A GPU initialization/execution failure may retry on CPU, but still
      // inside this same Worker. Nothing is ever retried on the main thread.
      if (requestedDevice !== 'gpu') throw firstError;
      usedDevice = 'cpu';
      self.postMessage({
        type: 'stage', id,
        label: `GPU Worker gagal (${firstError?.message || firstError}). Mencoba CPU/WASM di Worker…`
      });
      result = await run('cpu');
    }

    self.postMessage({ type: 'done', id, blob: result, device: usedDevice });
  } catch (error) {
    self.postMessage({
      type: 'error',
      id,
      stage,
      message: error && error.message ? error.message : String(error)
    });
  }
});

// The main thread waits for this handshake before sending the image.
self.postMessage({ type: 'worker-ready' });
