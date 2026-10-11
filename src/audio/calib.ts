// Тап-калибровка: прогон сигналов (звук или вспышка) и запись тапов пользователя.
// Времена сигналов переводятся в шкалу performance.now() по свежим парам (currentTime, performance.now()).
import { clickBuffer, ensureRunning, getCtx, playBuffer } from './engine';
import { computeDelay, tapOffsets, type CalibrationResult } from './latency';

export type CueKind = 'sound' | 'flash';

export interface CueRun {
  cuesMs: number[];
  tapsMs: number[];
}

export interface CueRunOptions {
  kind: CueKind;
  count?: number;
  bpm?: number;
  /** Включить/выключить вспышку на экране */
  onFlash: (on: boolean) => void;
  /** Номер текущего сигнала для подсказки */
  onProgress?: (i: number, total: number) => void;
  /** Отмена */
  signal?: AbortSignal;
}

/** Регистрирует тапы (пробел или нажатие) на время прогона. Возвращает функцию снятия. */
function listenTaps(target: Window | HTMLElement, push: (ms: number) => void): () => void {
  const kd = (e: Event) => {
    const ke = e as KeyboardEvent;
    if (ke.code === 'Space' && !ke.repeat) {
      ke.preventDefault();
      push(ke.timeStamp);
    }
  };
  const pd = (e: Event) => push((e as PointerEvent).timeStamp);
  window.addEventListener('keydown', kd);
  target.addEventListener('pointerdown', pd);
  return () => {
    window.removeEventListener('keydown', kd);
    target.removeEventListener('pointerdown', pd);
  };
}

export async function runCueRun(tapTarget: HTMLElement, o: CueRunOptions): Promise<CueRun> {
  const count = o.count ?? 14;
  const bpm = o.bpm ?? 75;
  const period = 60 / bpm;
  const ctx = await ensureRunning();
  const t0 = ctx.currentTime + 1.2;
  const cuesCtx = Array.from({ length: count }, (_, i) => t0 + i * period);
  const taps: number[] = [];
  const offs: number[] = [];

  if (o.kind === 'sound') for (const T of cuesCtx) playBuffer(clickBuffer('wood', 'accent'), T, 0.9);

  const stopTaps = listenTaps(tapTarget, (ms) => taps.push(ms));
  let shown = -1;
  let flashOff = 0;

  await new Promise<void>((resolve) => {
    const loop = () => {
      const c = getCtx();
      offs.push(performance.now() - c.currentTime * 1000);
      const now = c.currentTime;
      if (o.kind === 'flash') {
        for (let i = shown + 1; i < count; i++) {
          if (now >= cuesCtx[i]) {
            shown = i;
            o.onFlash(true);
            o.onProgress?.(i + 1, count);
            clearTimeout(flashOff);
            flashOff = window.setTimeout(() => o.onFlash(false), 90);
          }
        }
      } else {
        const i = cuesCtx.findIndex((T) => T > now) - 1;
        const idx = i < -1 ? count - 1 : i;
        if (idx > shown) {
          shown = idx;
          o.onProgress?.(idx + 1, count);
        }
      }
      if (o.signal?.aborted || now > cuesCtx[count - 1] + period * 0.9) {
        resolve();
        return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  stopTaps();
  o.onFlash(false);

  const sorted = [...offs].sort((a, b) => a - b);
  const mapOffset = sorted[sorted.length >> 1] ?? 0;
  return { cuesMs: cuesCtx.map((T) => T * 1000 + mapOffset), tapsMs: taps };
}

export function resultFromRuns(sound: CueRun, flash: CueRun, bpm = 75): CalibrationResult {
  const win = (60000 / bpm) * 0.5;
  const so = tapOffsets(sound.cuesMs, sound.tapsMs, win, 2);
  const fo = tapOffsets(flash.cuesMs, flash.tapsMs, win, 2);
  return computeDelay(so, fo);
}
