// Калибровка задержки: чистые функции (без Web Audio), чтобы их можно было тестировать.
//
// Модель. Метроном планирует клик на момент T по часам аудио. Слышим мы его в T + Ls
// (Ls: задержка вывода, у Bluetooth до 200-300 мс). Подсветку мы рисуем в T + D.
// Нужно D = Ls, тогда вспышка и звук совпадают.
//
// Тап-калибровка: человек стучит под звук (без картинки) и под вспышку (без звука).
//   тап под звук   = T + Ls + b_a
//   тап под вспышку = T + Lv + b_v
// Если считать смещения привычки b одинаковыми, D = Ls - Lv = (медиана звуковых) - (медиана световых).
// Это приближение: люди стучат под звук чуть раньше, чем под картинку. Поэтому результат
// надо уточнить «проверкой синхронности» вручную.

export interface LatencyProfile {
  id: string;
  name: string;
  mode: 'auto' | 'manual';
  /** Ручная задержка подсветки, мс */
  manualMs: number;
  /** Поправка к автоматической оценке, мс */
  autoTrimMs: number;
}

export const MANUAL_MIN = -50;
export const MANUAL_MAX = 500;

export function defaultProfile(): LatencyProfile {
  return { id: 'default', name: 'default', mode: 'auto', manualMs: 0, autoTrimMs: 0 };
}

export function clampManual(ms: number): number {
  return Math.min(MANUAL_MAX, Math.max(MANUAL_MIN, Math.round(ms)));
}

/** Итоговая задержка подсветки в секундах. `systemSec` берётся из AudioContext. */
export function effectiveDelaySec(p: LatencyProfile, systemSec: number): number {
  const ms = p.mode === 'auto' ? systemSec * 1000 + p.autoTrimMs : p.manualMs;
  return Math.max(0, ms) / 1000;
}

export function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Медиана абсолютных отклонений: устойчивая оценка разброса, мс. */
export function mad(xs: number[]): number {
  if (!xs.length) return NaN;
  const m = median(xs);
  return median(xs.map((x) => Math.abs(x - m)));
}

/**
 * Для каждого тапа ищем ближайший сигнал; смещение = тап - сигнал (мс).
 * Тапы дальше чем `windowMs` от любого сигнала отбрасываются.
 * Первые `skip` сигналов пропускаются как разгон.
 */
export function tapOffsets(cueMs: number[], tapMs: number[], windowMs: number, skip = 2): number[] {
  const cues = cueMs.slice(skip);
  const out: number[] = [];
  const used = new Set<number>();
  for (const tap of tapMs) {
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < cues.length; i++) {
      const d = Math.abs(tap - cues[i]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    if (best < 0 || bestD > windowMs || used.has(best)) continue;
    used.add(best);
    out.push(tap - cues[best]);
  }
  return out;
}

/** Отбрасываем выбросы дальше 2.5 MAD (но не меньше 25 мс) от медианы. */
export function trimOutliers(xs: number[]): number[] {
  if (xs.length < 4) return xs;
  const m = median(xs);
  const lim = Math.max(25, 2.5 * 1.4826 * mad(xs));
  return xs.filter((x) => Math.abs(x - m) <= lim);
}

export interface CalibrationResult {
  delayMs: number;
  /** Разброс (MAD) по более шумной фазе, мс */
  spreadMs: number;
  nSound: number;
  nFlash: number;
  /** good: можно доверять; shaky: повторите или уточните вручную; bad: мало данных */
  quality: 'good' | 'shaky' | 'bad';
}

export function computeDelay(soundOffsetsMs: number[], flashOffsetsMs: number[]): CalibrationResult {
  const s = trimOutliers(soundOffsetsMs);
  const f = trimOutliers(flashOffsetsMs);
  if (s.length < 5 || f.length < 5) {
    return { delayMs: 0, spreadMs: NaN, nSound: s.length, nFlash: f.length, quality: 'bad' };
  }
  const delayMs = clampManual(median(s) - median(f));
  const spreadMs = Math.max(mad(s), mad(f));
  return { delayMs, spreadMs, nSound: s.length, nFlash: f.length, quality: spreadMs <= 25 ? 'good' : 'shaky' };
}
