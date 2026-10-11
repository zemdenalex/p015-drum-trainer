// Непостоянное состояние: какая сессия сейчас идёт. В localStorage не пишется.
import { useSyncExternalStore } from 'react';
import type { PlanBlock } from './lib/planner';
import { EXERCISE_BY_ID } from './data/exercises';
import { getState } from './store/store';
import { startBpm } from './lib/planner';

export interface ActiveSession {
  /** Unique per start, so starting the same plan again is a new lesson. */
  id?: number;
  blocks: PlanBlock[];
  planMin: number;
  /** Одно упражнение вне плана */
  single: boolean;
}

let active: ActiveSession | null = null;
const subs = new Set<() => void>();

let seq = 0;
export function startSession(s: ActiveSession) {
  active = { ...s, id: ++seq };
  for (const f of subs) f();
}

export function endSession() {
  active = null;
  for (const f of subs) f();
}

export function useActiveSession(): ActiveSession | null {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => active,
  );
}

/** Быстрый старт одного упражнения. */
export function startSingle(exId: string, minutes: number) {
  const ex = EXERCISE_BY_ID[exId];
  if (!ex) return;
  const st = getState();
  startSession({
    single: true,
    planMin: minutes,
    blocks: [{ kind: 'main', exId, minutes, bpm: startBpm(ex, st.tempo, st.handState), lead: 'R', heavy: ex.leftLoad >= 2 }],
  });
}
