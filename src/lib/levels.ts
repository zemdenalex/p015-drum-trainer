// От замеров к уровням навыков (0..5). Границы подобраны для коврика-пэда и восьмых.
// Верх шкалы темпа поднят 11.10.2026 по слову Дениса: он играет одиночные за 300, и 150 не должно быть потолком.
import type { SkillId } from '../data/types';

export interface DiagInputs {
  dropL?: number;
  dropR?: number;
  singlesBpm?: number;
  leftSoloBpm?: number;
  doublesBpm?: number;
  paraBpm?: number;
  tensionSec?: number;
  rudiments?: number;
  volumeRatio?: number | null;
  secondL?: number | null;
  secondR?: number | null;
  timingSdPct?: number | null;
  lagLMs?: number | null;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Линейно: lo даёт уровень 1, hi даёт уровень 5. */
export function lerpLevel(v: number, lo: number, hi: number): number {
  return clamp(1 + ((v - lo) / (hi - lo)) * 4, 1, 5);
}

export function estimateSkills(inp: DiagInputs): Partial<Record<SkillId, number>> {
  const out: Partial<Record<SkillId, number>> = {};
  if (inp.dropL !== undefined && inp.dropR !== undefined && inp.dropR > 0) {
    out.relax = lerpLevel(inp.dropL / inp.dropR, 0.25, 1.0);
  }
  if (inp.singlesBpm) out.singles = lerpLevel(inp.singlesBpm, 60, 300);
  if (inp.leftSoloBpm) out.leftSolo = lerpLevel(inp.leftSoloBpm, 60, 250);
  if (inp.doublesBpm) {
    let l = lerpLevel(inp.doublesBpm, 50, 220);
    if (inp.secondL != null) l = (l + lerpLevel(inp.secondL, 0.5, 0.95)) / 2;
    out.doubles = l;
  } else if (inp.secondL != null) {
    out.doubles = lerpLevel(inp.secondL, 0.5, 0.95);
  }
  if (inp.paraBpm) out.paradiddles = lerpLevel(inp.paraBpm, 60, 250);
  if (inp.tensionSec) out.endurance = lerpLevel(Math.log(inp.tensionSec), Math.log(60), Math.log(900));
  if (inp.rudiments) out.rudiments = clamp(inp.rudiments, 1, 5);
  if (inp.volumeRatio != null && inp.volumeRatio > 0) {
    const r = Math.min(inp.volumeRatio, 1 / inp.volumeRatio);
    out.dynamics = lerpLevel(r, 0.55, 1.0);
  }
  if (inp.timingSdPct != null) out.groove = lerpLevel(-inp.timingSdPct, -12, -3);
  return out;
}

/** Слияние: первый замер заменяет оценку, повторные сдвигают её на 70% к новому значению. */
export function mergeSkills(
  prev: Record<SkillId, number>,
  est: Partial<Record<SkillId, number>>,
  first: boolean,
): Record<SkillId, number> {
  const out = { ...prev };
  for (const [k, v] of Object.entries(est) as [SkillId, number][]) {
    out[k] = first ? v : prev[k] * 0.3 + v * 0.7;
  }
  return out;
}

export type AdviceKey = 'relax' | 'second' | 'volume' | 'tension' | 'timing' | 'lag' | 'ok';

export interface AdviceInput {
  dropL?: number;
  dropR?: number;
  secondL?: number | null;
  secondR?: number | null;
  volumeRatio?: number | null;
  tensionSec?: number;
  timingSdPct?: number | null;
  lagLMs?: number | null;
}

/** Что делать в первую очередь: список по убыванию важности, не больше трёх. */
export function adviceFor(a: AdviceInput): AdviceKey[] {
  const out: AdviceKey[] = [];
  if (a.dropL !== undefined && a.dropR && a.dropL / a.dropR < 0.7) out.push('relax');
  if (a.secondL != null && a.secondL < 0.85) out.push('second');
  if (a.tensionSec !== undefined && a.tensionSec < 300) out.push('tension');
  if (a.volumeRatio != null && Math.min(a.volumeRatio, 1 / a.volumeRatio) < 0.8) out.push('volume');
  if (a.timingSdPct != null && a.timingSdPct > 7) out.push('timing');
  if (a.lagLMs != null && Math.abs(a.lagLMs) > 15) out.push('lag');
  return out.length ? out.slice(0, 3) : ['ok'];
}
