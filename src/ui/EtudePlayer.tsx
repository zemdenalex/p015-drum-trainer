import { useEffect, useMemo, useRef, useState } from 'react';
import { metronome } from '../audio/metronome';
import { kitBuffer, playBuffer, playHand, type KitSound } from '../audio/engine';
import { clampBpm } from '../audio/clock';
import { pushPrefs } from '../audio/glue';
import type { Etude, KitVoice } from '../data/content-types';
import { useMetroState, useTick } from '../hooks/useMetro';
import { useT } from '../i18n';
import { forHand, physicalStrokes } from '../lib/hands';
import { parsePattern, type Stroke } from '../lib/pattern';
import { getState, setState, todayStr, useStore } from '../store/store';
import { Switch } from './bits';
import { Strip } from './Strip';

const KIT_ORDER: KitVoice[] = ['CR', 'RD', 'HH', 'T1', 'T2', 'SD', 'FT', 'BD', 'HHf'];
const STEP_GAIN: Record<string, number> = { x: 0.7, X: 1, o: 0.7, g: 0.25 };

/** Plays one etude or kit piece on the shared metronome, with a moving cursor. */
export function EtudePlayer({ etude, onClose }: { etude: Etude; onClose: () => void }) {
  const { t, lang } = useT();
  const weak = useStore((s) => s.weakHand);
  const [bpm, setBpm] = useState(etude.bpm.start);
  const [loop, setLoop] = useState(true);
  const [click, setClick] = useState(true);
  const { running } = useMetroState();
  // derived, so a stop from anywhere else (floating panel) shows up here too
  const playing = running && metronome.owner === 'etude';
  const tick = useTick();
  const slotsPerBar = etude.beatsPerBar * etude.subdiv;
  const total = slotsPerBar * etude.bars.length;
  // own etudes follow the weaker-hand convention (L = weaker); public-domain stickings stay as printed
  const mirror = etude.origin === 'original';

  const padBars: Stroke[][] = useMemo(
    () => (etude.kind === 'pad' ? etude.bars.map((b) => (mirror ? physicalStrokes(parsePattern(b), weak) : parsePattern(b))) : []),
    [etude, weak, mirror],
  );
  const voices = useMemo(() => (etude.kind === 'kit' ? KIT_ORDER.filter((v) => etude.bars.some((b) => b[v])) : []), [etude]);

  const pos = playing && running && tick && !tick.countIn ? (loop ? tick.abs % total : tick.abs) : -1;
  const curBar = pos >= 0 && pos < total ? Math.floor(pos / slotsPerBar) : -1;
  const curSlot = pos >= 0 ? pos % slotsPerBar : -1;

  const live = useRef({ loop, padBars });
  live.current = { loop, padBars };

  // a full pass is logged for achievements at the slowest tempo used during it
  const pass = useRef({ n: 0, minBpm: bpm });
  useEffect(() => {
    if (!playing || !tick || tick.countIn) return;
    pass.current.minBpm = Math.min(pass.current.minBpm, bpm);
    const n = Math.floor(tick.abs / total);
    if (n > pass.current.n) {
      const done = { id: etude.id, date: todayStr(), bpm: pass.current.minBpm };
      setState((s) => ({ etudeLog: [...s.etudeLog.slice(-499), done] }));
      pass.current = { n, minBpm: bpm };
    }
  }, [tick, playing, total, bpm, etude.id]);

  function start() {
    pass.current = { n: 0, minBpm: bpm };
    metronome.configure({
      bpm: clampBpm(bpm),
      beatsPerBar: etude.beatsPerBar,
      subdiv: etude.subdiv,
      accents: Array.from({ length: etude.beatsPerBar }, (_, i) => (click ? (i === 0 ? 'A' : 'N') : 'M')),
      clickSub: false,
      countInBars: 1,
      gap: null,
      trainer: null,
      voices: [],
    });
    metronome.voice = (tk, bus) => {
      if (tk.countIn || tk.silent) return;
      if (!live.current.loop && tk.abs >= total) return;
      const p = tk.abs % total;
      const bar = Math.floor(p / slotsPerBar);
      const slot = p % slotsPerBar;
      if (etude.kind === 'pad') {
        const s = live.current.padBars[bar][slot];
        if (s.hand !== '-') playHand(s.hand, tk.time, { accent: s.accent, ghost: s.ghost, flam: s.flam, volume: 0.75, dest: bus });
      } else {
        const b = etude.bars[bar];
        for (const v of voices) {
          const c = b[v]?.[slot];
          if (!c || c === '-') continue;
          const sound: KitSound = v === 'HH' && c === 'o' ? 'HHo' : v;
          playBuffer(kitBuffer(sound), tk.time, STEP_GAIN[c] ?? 0.7, 1, bus);
        }
      }
    };
    void metronome.start({ owner: 'etude' });
  }

  function stop() {
    metronome.stopIf('etude');
    // the metronome screen and the floating button get the player's own settings back
    pushPrefs(getState().metro);
  }

  // one pass without loop: stop after the last bar
  useEffect(() => {
    if (playing && !loop && tick && !tick.countIn && tick.abs >= total) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, loop, playing, total]);

  useEffect(() => {
    if (playing && running) metronome.configure({ bpm: clampBpm(bpm) });
  }, [bpm, playing, running]);

  useEffect(() => () => { if (metronome.owner === 'etude') stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const title = mirror ? forHand(etude.title[lang], weak) : etude.title[lang];

  return (
    <section className="card" data-testid={`etude-${etude.id}`}>
      <div className="row between wrap">
        <div>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <p className="mute" style={{ margin: '4px 0 0', fontSize: 14 }}>
            {t('ex.levelName.' + etude.level)} · {etude.kind === 'kit' ? `${t('et.kit')} · ${etude.style}` : t('et.pad')}
            {etude.form ? ` · ${t('et.form')}: ${etude.form}` : ''}
          </p>
        </div>
        <button type="button" className="btn sm" onClick={() => { stop(); onClose(); }}>{t('et.back')}</button>
      </div>
      <p>{mirror ? forHand(etude.notes[lang], weak) : etude.notes[lang]}</p>
      {etude.origin === 'public-domain' && etude.kind === 'pad' && <p className="note">{t('et.pd')}: {etude.source}</p>}

      <div className="row wrap" style={{ gap: 10 }}>
        <button type="button" className="btn primary" onClick={playing ? stop : start} data-testid="etude-play">{playing ? t('metro.stop') : t('et.play')}</button>
        <button type="button" className="btn round" onClick={() => setBpm((b) => Math.max(etude.bpm.min, b - 5))}>−5</button>
        <b className="tnum" style={{ fontSize: 24, minWidth: 48, textAlign: 'center' }}>{bpm}</b>
        <button type="button" className="btn round" onClick={() => setBpm((b) => clampBpm(b + 5))}>+5</button>
        <span className="mute">{t('metro.bpm')} · {t('et.goal', { bpm: etude.bpm.max })}</span>
        <Switch checked={loop} onChange={setLoop}>{t('et.loop')}</Switch>
        <Switch checked={click} onChange={(v) => { setClick(v); if (playing) metronome.configure({ accents: Array.from({ length: etude.beatsPerBar }, (_, i) => (v ? (i === 0 ? 'A' : 'N') : 'M')) }); }}>{t('et.click')}</Switch>
      </div>

      {etude.kind === 'pad' ? (
        <div className="etude-bars">
          {padBars.map((b, i) => (
            <div key={i} className={`etude-bar ${i === curBar ? 'cur' : ''}`}>
              <span className="mute tnum">{i + 1}</span>
              <Strip strokes={b} active={i === curBar ? curSlot : -1} lang={lang} compact />
            </div>
          ))}
        </div>
      ) : (
        <div className="kit-scroll">
          {etude.bars.map((b, i) => (
            <table key={i} className={`kit-grid ${i === curBar ? 'cur' : ''}`} aria-label={t('et.bar', { n: i + 1 })}>
              <tbody>
                {voices.map((v) => (
                  <tr key={v}>
                    <th>{t('et.v.' + v)}</th>
                    {Array.from({ length: slotsPerBar }, (_, s) => {
                      const c = b[v]?.[s] ?? '-';
                      return (
                        <td key={s} className={`${s % etude.subdiv === 0 ? 'beat' : ''} ${i === curBar && s === curSlot ? 'on' : ''}`}>
                          {c === '-' ? '' : <i className={`k-${c === 'X' ? 'acc' : c === 'g' ? 'ghost' : c === 'o' ? 'open' : 'hit'}`} />}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
          <p className="note">{t('et.kitLegend')}</p>
        </div>
      )}
    </section>
  );
}
