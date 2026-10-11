// Тикер в Web Worker: таймеры в основном потоке замедляются, когда окно свёрнуто
// или перекрыто, а в воркере продолжают идти ровно. Если воркер недоступен, setInterval.
const WORKER_SRC = `
let id = null;
self.onmessage = (e) => {
  if (e.data && e.data.start) {
    if (id) clearInterval(id);
    id = setInterval(() => self.postMessage(0), e.data.start);
  } else {
    if (id) clearInterval(id);
    id = null;
  }
};`;

export interface Ticker {
  start(ms: number, fn: () => void): void;
  stop(): void;
}

export function createTicker(): Ticker {
  let worker: Worker | null = null;
  let url: string | null = null;
  let fallback: ReturnType<typeof setInterval> | null = null;

  function ensureWorker(): Worker | null {
    if (worker) return worker;
    try {
      url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
      worker = new Worker(url);
      return worker;
    } catch {
      worker = null;
      return null;
    }
  }

  return {
    start(ms, fn) {
      this.stop();
      const w = ensureWorker();
      if (w) {
        w.onmessage = fn;
        w.postMessage({ start: ms });
      } else {
        fallback = setInterval(fn, ms);
      }
    },
    stop() {
      if (worker) worker.postMessage({ stop: true });
      if (fallback) clearInterval(fallback);
      fallback = null;
    },
  };
}
