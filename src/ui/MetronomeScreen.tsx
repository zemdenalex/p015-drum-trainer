import { useEffect, useRef, useState } from 'react';
import { BPM_MAX, BPM_MIN, clampBpm, tapTempo } from '../audio/clock';
import { SOUND_OPTIONS } from '../audio/sounds';
import { clickBuffer, ensureRunning, isSample, pitchRate, playBuffer, SAMPLE_KIND_GAIN } from '../audio/engine';
import { useT } from '../i18n';
import { useMetroState, useTick } from '../hooks/useMetro';
import { fitVoices, useStore, type BeatVoice } from '../store/store';
import { nudgeBpm, patchMetro, toggleMetro } from '../audio/controls';
import { Chips, NumberField, Switch, Field } from './bits';

const BEATS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16];
const PITCH_MIN = -12;
const PITCH_MAX = 12;

/** Plays one click right now, for choosing a sound. */
export function previewSound(sound: string, pitch: number, volume: number) {
  void ensureRunning().then((c) => {
    const g = isSample(sound) ? volume * SAMPLE_KIND_GAIN.accent : volume;
    playBuffer(clickBuffer(sound, 'accent'), c.currentTime + 0.01, g, pitchRate(pitch));
  });
}

export function SoundSelect({ value, onChange, withDefault, label }: { value: string; onChange: (v: string) => void; withDefault?: boolean; label: string }) {
  const { t, lang } = useT();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
      {withDefault && <option value="default">{t('metro.voiceDefault')}</option>}
      <optgroup label={t('metro.synth')}>
        {SOUND_OPTIONS.filter((o) => !o.recorded).map((o) => (
          <option key={o.id} value={o.id}>{t(o.key!)}</option>
        ))}
      </optgroup>
      {SOUND_OPTIONS.some((o) => o.recorded) && (
        <optgroup label={t('metro.recorded')}>
          {SOUND_OPTIONS.filter((o) => o.recorded).map((o) => (
            <option key={o.id} value={o.id}>{o.label![lang]}</option>
          ))}
        </optgroup>
      )}
    </select>
  );
}

export function MetronomeScreen() {
  const { t } = useT();
  const m = useStore((s) => s.metro);
  const { running, bpm } = useMetroState();
  const tick = useTick();
  const taps = useRef<number[]>([]);
  const [tapBpm, setTapBpm] = useState<number | null>(null);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) && (el as HTMLInputElement).type !== 'range') return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleMetro();
      } else if (e.key === 'ArrowUp') nudgeBpm(1);
      else if (e.key === 'ArrowDown') nudgeBpm(-1);
      else if (e.key === 'ArrowRight') nudgeBpm(5);
      else if (e.key === 'ArrowLeft') nudgeBpm(-5);
      else if (e.key.toLowerCase() === 't') doTap();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  function doTap() {
    const now = performance.now();
    const last = taps.current[taps.current.length - 1];
    if (last !== undefined && now - last > 2000) taps.current = [];
    taps.current.push(now);
    const b = tapTempo(taps.current);
    setTapBpm(b);
    if (b) patchMetro({ bpm: clampBpm(b) });
  }

  const lit = tick && tick.sub === 0 && !tick.silent && !tick.countIn ? tick.beat : tick && tick.sub === 0 && tick.countIn ? -2 : -1;
  const shown = running ? Math.round(bpm) : m.bpm;

  function cycleAccent(i: number) {
    const order: ('A' | 'N' | 'M')[] = ['A', 'N', 'M'];
    const a = [...m.accents];
    a[i] = order[(order.indexOf(a[i]) + 1) % 3];
    patchMetro({ accents: a });
  }

  function setBeats(n: number) {
    const a = Array.from({ length: n }, (_, i) => m.accents[i] ?? (i === 0 ? 'A' : 'N'));
    patchMetro({ beatsPerBar: n, accents: a, voices: fitVoices(m.voices, n) });
  }

  const voices = fitVoices(m.voices, m.beatsPerBar);
  function setVoice(i: number, patch: Partial<BeatVoice>) {
    const v = voices.map((x, j) => (j === i ? { ...x, ...patch } : x));
    patchMetro({ voices: v });
    const nv = v[i];
    previewSound(nv.sound === 'default' ? m.sound : nv.sound, nv.pitch, m.volume);
  }

  return (
    <div className="content-inner">
      <header>
        <h1>{t('metro.title')}</h1>
        <p className="lede">{t('metro.lede')}</p>
      </header>

      <section className="card" aria-label="BPM">
        <div className="row between wrap">
          <div className="row" style={{ gap: 16 }}>
            <div className="bigbpm" aria-live="off" data-testid="bpm">{shown}</div>
            <span className="mute">{t('metro.bpm')}</span>
          </div>
          <div className="row wrap">
            {[-5, -1, 1, 5].map((d) => (
              <button key={d} type="button" className="btn round" onClick={() => nudgeBpm(d)} aria-label={`${d > 0 ? '+' : ''}${d}`}>
                {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
              </button>
            ))}
            <button type="button" className="btn primary" onClick={toggleMetro} data-testid="startstop" style={{ minWidth: 120 }}>
              {running ? t('metro.stop') : t('metro.start')}
            </button>
          </div>
        </div>
        <input type="range" min={BPM_MIN} max={BPM_MAX} value={m.bpm} onChange={(e) => patchMetro({ bpm: Number(e.target.value) })} aria-label={t('metro.bpm')} />
        <div className="row wrap">
          <div style={{ width: 120 }}>
            <NumberField label={t('metro.bpmExact')} value={m.bpm} min={BPM_MIN} max={BPM_MAX} onChange={(v) => patchMetro({ bpm: v })} />
          </div>
          <button type="button" className="btn" onClick={doTap}>
            {t('metro.tap')} {tapBpm ? <span className="mute tnum">· {tapBpm}</span> : null}
          </button>
          <span className="note">{t('metro.keys')}</span>
        </div>
      </section>

      <section className="card">
        <h2>{t('metro.bar')}</h2>
        <div className="row wrap" style={{ gap: 18 }}>
          <Field label={t('metro.beats')}>
            <select value={m.beatsPerBar} onChange={(e) => setBeats(Number(e.target.value))}>
              {BEATS.map((b) => (
                <option key={b} value={b}>
                  {b}/4
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('metro.subdiv')}>
            <Chips
              value={m.subdiv}
              onChange={(v) => patchMetro({ subdiv: v })}
              options={[
                { value: 1, label: t('metro.sub1') },
                { value: 2, label: t('metro.sub2') },
                { value: 3, label: t('metro.sub3') },
                { value: 4, label: t('metro.sub4') },
              ]}
            />
          </Field>
        </div>
        <div className="dotrow" role="group" aria-label={t('metro.accents')}>
          {m.accents.map((a, i) => (
            <button
              key={i}
              type="button"
              className={`beatdot ${a} ${lit === i ? 'lit' : ''}`}
              onClick={() => cycleAccent(i)}
              aria-label={`${i + 1}: ${t('metro.acc.' + a)}`}
              data-testid={`beat-${i}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <p className="note">{t('metro.accentsHint')}</p>
        <details>
          <summary>{t('metro.voicesTitle')}</summary>
          <p className="note">{t('metro.voicesHint')}</p>
          <div className="voices">
            {voices.map((v, i) => (
              <div key={i} className={`voice ${lit === i ? 'lit' : ''}`} data-testid={`voice-${i}`}>
                <b className="tnum">{i + 1}</b>
                <SoundSelect value={v.sound} withDefault onChange={(sound) => setVoice(i, { sound })} label={t('metro.voiceSound', { n: i + 1 })} />
                <div className="row" style={{ gap: 6 }}>
                  <button type="button" className="btn sm" disabled={v.pitch <= PITCH_MIN} onClick={() => setVoice(i, { pitch: v.pitch - 1 })} aria-label={t('metro.pitchDown')}>−</button>
                  <span className="tnum mute" style={{ minWidth: 34, textAlign: 'center' }} title={t('metro.pitch')}>{v.pitch > 0 ? `+${v.pitch}` : v.pitch}</span>
                  <button type="button" className="btn sm" disabled={v.pitch >= PITCH_MAX} onClick={() => setVoice(i, { pitch: v.pitch + 1 })} aria-label={t('metro.pitchUp')}>+</button>
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="btn sm" onClick={() => patchMetro({ voices: fitVoices([], m.beatsPerBar) })}>{t('metro.voicesReset')}</button>
        </details>
      </section>

      <div className="grid2">
        <section className="card">
          <h2>{t('metro.sound')}</h2>
          <div className="row" style={{ gap: 8 }}>
            <SoundSelect value={m.sound} onChange={(v) => { patchMetro({ sound: v }); previewSound(v, 0, m.volume); }} label={t('metro.sound')} />
            <button type="button" className="btn sm" onClick={() => previewSound(m.sound, 0, m.volume)}>{t('metro.preview')}</button>
          </div>
          <Field label={t('metro.volume')}>
            <input type="range" min={0} max={1} step={0.05} value={m.volume} onChange={(e) => patchMetro({ volume: Number(e.target.value) })} />
          </Field>
          <Switch checked={m.clickSub} onChange={(v) => patchMetro({ clickSub: v })}>
            {t('metro.clickSub')}
          </Switch>
          <NumberField label={t('metro.countIn')} value={m.countInBars} min={0} max={4} onChange={(v) => patchMetro({ countInBars: v })} />
        </section>

        <section className="card">
          <h2>{t('metro.gap')}</h2>
          <Switch checked={!!m.gap} onChange={(v) => patchMetro({ gap: v ? { barsOn: 3, barsOff: 1 } : null })}>
            {t('metro.gapOn')}
          </Switch>
          {m.gap && (
            <div className="grid2 keep">
              <NumberField label={t('metro.barsOn')} value={m.gap.barsOn} min={1} max={16} onChange={(v) => patchMetro({ gap: { ...m.gap!, barsOn: v } })} />
              <NumberField label={t('metro.barsOff')} value={m.gap.barsOff} min={1} max={16} onChange={(v) => patchMetro({ gap: { ...m.gap!, barsOff: v } })} />
            </div>
          )}
          <p className="note">{t('metro.gapHint')}</p>
          <hr />
          <h2>{t('metro.trainer')}</h2>
          <Switch checked={!!m.trainer} onChange={(v) => patchMetro({ trainer: v ? { everyBars: 4, step: 5, maxBpm: clampBpm(m.bpm + 30) } : null })}>
            {t('metro.trainerOn')}
          </Switch>
          {m.trainer && (
            <div className="grid3">
              <NumberField label={t('metro.everyBars')} value={m.trainer.everyBars} min={1} max={32} onChange={(v) => patchMetro({ trainer: { ...m.trainer!, everyBars: v } })} />
              <NumberField label={t('metro.step')} value={m.trainer.step} min={1} max={20} onChange={(v) => patchMetro({ trainer: { ...m.trainer!, step: v } })} />
              <NumberField label={t('metro.maxBpm')} value={m.trainer.maxBpm} min={BPM_MIN} max={BPM_MAX} onChange={(v) => patchMetro({ trainer: { ...m.trainer!, maxBpm: v } })} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
