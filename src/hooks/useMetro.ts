import { useEffect, useState } from 'react';
import { metronome } from '../audio/metronome';
import type { TickInfo } from '../audio/clock';

/** Подписка на состояние метронома (идёт/стоит, текущий BPM). */
export function useMetroState() {
  const [, force] = useState(0);
  useEffect(() => {
    const off = metronome.onState(() => force((x) => x + 1));
    return () => {
      off();
    };
  }, []);
  return { running: metronome.running, bpm: metronome.currentBpm, cfg: metronome.cfg };
}

/** Последний подсвеченный слот (с учётом задержки наушников). */
export function useTick(): TickInfo | null {
  const [tick, setTick] = useState<TickInfo | null>(null);
  useEffect(() => {
    const off = metronome.subscribe((t) => setTick(t));
    // после остановки старый такт не должен висеть: иначе следующий запуск увидит устаревший номер такта
    const offState = metronome.onState(() => {
      if (!metronome.running) setTick(null);
    });
    return () => {
      off();
      offState();
    };
  }, []);
  return tick;
}
