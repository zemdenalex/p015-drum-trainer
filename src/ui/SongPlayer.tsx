import { useEffect, useRef, useState, type ReactNode } from 'react';
import { metronome } from '../audio/metronome';
import { getCtx } from '../audio/engine';
import { loadAudio } from '../lib/audioStore';
import { plural, useT } from '../i18n';
import { clampSpeed, displayBar, loopRange, markAt, nextSpeed, secondsPerBar, sectionAt, totalBars } from '../lib/songs';
import { useTick } from '../hooks/useMetro';
import { setState, type SongMeta } from '../store/store';
import { Chips, Switch, fmtTime } from './bits';

export function SongPlayer({ song, onBack, onEdit, editor }: { song: SongMeta; onBack: () => void; onEdit: () => void; editor: ReactNode }) {
  const { t } = useT();
  const [speed, setSpeed] = useState(song.lastSpeed || 100);
  const [countIn, setCountIn] = useState(true);
  const [loopSection, setLoopSection] = useState<number | null>(null);
  const [loopOn, setLoopOn] = useState(false);
  const [ladder, setLadder] = useState(false);
  const [step, setStep] = useState(5);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const patch = (p: Partial<SongMeta>) => setState((s) => ({ songs: s.songs.map((x) => (x.id === song.id ? { ...x, ...p } : x)) }));
  useEffect(() => {
    patch({ lastSpeed: speed });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed]);

  const common = { speed, setSpeed, countIn, setCountIn, ladder, setLadder, step, setStep, song, patch, loopOn, setLoopOn, loopSection, setLoopSection, speedRef };

  return (
    <div className="content-inner">
      <header className="row between wrap">
        <div>
          <button type="button" className="btn sm" onClick={onBack}>← {t('songs.title')}</button>
          <h1 style={{ marginTop: 10 }}>{song.title}</h1>
          <p className="lede tnum">{song.bpm} {t('metro.bpm')} · {song.beatsPerBar}/4 · {song.hasAudio ? t('songs.withAudio') : t('songs.timerOnly')}</p>
        </div>
        <button type="button" className="btn" onClick={onEdit}>{t('songs.edit')}</button>
      </header>
      {song.hasAudio ? <AudioMode {...common} /> : <TimerMode {...common} />}
      {editor}
    </div>
  );
}

interface Common {
  speed: number;
  setSpeed: (n: number) => void;
  countIn: boolean;
  setCountIn: (b: boolean) => void;
  ladder: boolean;
  setLadder: (b: boolean) => void;
  step: number;
  setStep: (n: number) => void;
  song: SongMeta;
  patch: (p: Partial<SongMeta>) => void;
  loopOn: boolean;
  setLoopOn: (b: boolean) => void;
  loopSection: number | null;
  setLoopSection: (n: number | null) => void;
  speedRef: React.MutableRefObject<number>;
}

function SpeedControls({ c }: { c: Common }) {
  const { t } = useT();
  return (
    <section className="card">
      <div className="row between wrap">
        <h2>{t('songs.speed')}: <span className="tnum" data-testid="speed">{c.speed}%</span></h2>
        <div className="row">
          <button type="button" className="btn sm" onClick={() => c.setSpeed(clampSpeed(c.speed - 5))}>−5</button>
          <button type="button" className="btn sm" onClick={() => c.setSpeed(clampSpeed(c.speed + 5))}>+5</button>
        </div>
      </div>
      <input type="range" min={40} max={125} step={1} value={c.speed} onChange={(e) => c.setSpeed(Number(e.target.value))} aria-label={t('songs.speed')} />
      <div className="row wrap" style={{ gap: 18 }}>
        <Switch checked={c.ladder} onChange={c.setLadder}>{t('songs.ladder', { target: c.song.targetSpeed })}</Switch>
        {c.ladder && (
          <Chips value={c.step} onChange={c.setStep} options={[2, 5, 10].map((n) => ({ value: n, label: `+${n}%` }))} />
        )}
        <Switch checked={c.countIn} onChange={c.setCountIn}>{t('songs.countIn')}</Switch>
      </div>
      {c.ladder && <p className="note">{t('songs.ladderNote')}</p>}
    </section>
  );
}

type StatusKey = 'none' | 'work' | 'better' | 'ready';
const NEXT_STATUS: Record<StatusKey, 'work' | 'better' | 'ready' | undefined> = { none: 'work', work: 'better', better: 'ready', ready: undefined };

/** Режим без аудио: метроном и разметка по разделам. */
function TimerMode(c: Common) {
  const { t, lang } = useT();
  const { song, speed } = c;
  const [running, setRunning] = useState(false);
  const tick = useTick();
  const total = totalBars(song.sections);
  const range = loopRange(song.sections, c.loopSection);
  const loop = c.loopOn;

  const rawBar = tick && !tick.countIn ? tick.bar : -1;
  const bar = rawBar < 0 ? 0 : displayBar(rawBar, range, loop);
  const pos = sectionAt(song.sections, bar);
  const bpmNow = song.bpm * (speed / 100);

  // последний такт без цикла: останавливаемся
  useEffect(() => {
    if (running && !loop && rawBar >= total && total > 0) {
      metronome.stopIf('song');
      setRunning(false);
    }
  }, [rawBar, running, loop, total]);

  // карта репетиции: полный проход зацикленного раздела записывает лучшую скорость этого раздела
  const bestPass = useRef(0);
  useEffect(() => {
    if (!running || !loop || c.loopSection === null || rawBar < 0) return;
    const len = range.to - range.from;
    const pass = len > 0 ? Math.floor(rawBar / len) : 0;
    if (pass > bestPass.current) {
      bestPass.current = pass;
      const i = c.loopSection;
      const sp = Math.round(c.speedRef.current);
      if ((song.sections[i]?.best ?? 0) < sp) c.patch({ sections: song.sections.map((s, j) => (j === i ? { ...s, best: sp } : s)) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawBar]);

  // лесенка скорости: на каждом проходе цикла прибавляем
  const lastPass = useRef(0);
  useEffect(() => {
    if (!running || !c.ladder || !loop || rawBar < 0) return;
    const len = range.to - range.from;
    const pass = len > 0 ? Math.floor(rawBar / len) : 0;
    if (pass > lastPass.current) {
      lastPass.current = pass;
      c.setSpeed(nextSpeed(c.speedRef.current, song.targetSpeed, c.step));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawBar]);

  useEffect(() => {
    if (running) metronome.configure({ bpm: bpmNow });
  }, [bpmNow, running]);

  useEffect(() => () => metronome.stopIf('song'), []);

  async function toggle() {
    if (running) {
      metronome.stopIf('song');
      setRunning(false);
      return;
    }
    lastPass.current = 0;
    bestPass.current = 0;
    metronome.configure({
      bpm: bpmNow,
      beatsPerBar: song.beatsPerBar,
      subdiv: 1,
      accents: Array.from({ length: song.beatsPerBar }, (_, i) => (i === 0 ? 'A' : 'N')),
      clickSub: false,
      countInBars: c.countIn ? 1 : 0,
      gap: null,
      trainer: null,
      voices: [],
    });
    await metronome.start({ owner: 'song' });
    setRunning(true);
  }

  const remainingSec = Math.max(0, (total - bar) * secondsPerBar(song.bpm, song.beatsPerBar, speed));

  return (
    <>
      <section className="card">
        <div className="row between wrap">
          <div>
            <p className="note">{rawBar < 0 && running ? t('songs.countingIn') : t('songs.section')}</p>
            <div className="bigbpm" style={{ fontSize: 64 }} data-testid="section-name">{song.sections[pos.index]?.name ?? '—'}</div>
            <p className="tnum" data-testid="bar-pos">{t('songs.barOf', { n: Math.min(pos.barInSection + 1, pos.sectionBars), total: pos.sectionBars })}</p>
          </div>
          <div className="stack" style={{ alignItems: 'flex-end' }}>
            <span className="timer tnum">{fmtTime(remainingSec)}</span>
            <span className="note tnum">{Math.round(bpmNow)} {t('metro.bpm')}</span>
            <button type="button" className="btn primary" onClick={() => void toggle()} data-testid="song-play" style={{ minWidth: 140 }}>{running ? t('metro.stop') : t('metro.start')}</button>
          </div>
        </div>
        <div className="segs" aria-hidden="true">
          {song.sections.map((s, i) => (
            <i key={i} className={`${i < pos.index ? 'done' : i === pos.index ? 'cur' : ''} st-${s.status ?? 'none'}`} style={{ flexGrow: s.bars }} />
          ))}
        </div>
      </section>

      <section className="card">
        <div className="row between wrap">
          <h2>{t('songs.mapTitle')}</h2>
          <span className="mute tnum">{t('songs.mapReady', { n: song.sections.filter((s) => s.status === 'ready').length, total: song.sections.length })}</span>
          <Switch checked={loop} onChange={c.setLoopOn}>{t('songs.loop')}</Switch>
        </div>
        <div className="stack">
          {song.sections.map((s, i) => (
            <div key={i} className={`map-row ${c.loopSection === i ? 'sel' : ''}`} data-testid={`map-${i}`}>
              <button type="button" className="list-btn" aria-pressed={c.loopSection === i} onClick={() => { const next = c.loopSection === i ? null : i; c.setLoopSection(next); if (next !== null) c.setLoopOn(true); }}>
                <div className="row between">
                  <b>{s.name}</b>
                  <span className="note tnum">
                    {lang === 'ru' ? `${s.bars} ${plural('ru', s.bars, ['такт', 'такта', 'тактов'])}` : t('songs.barsCount', { n: s.bars })}
                    {s.best ? ` · ${t('songs.best', { n: s.best })}` : ''}
                  </span>
                </div>
              </button>
              <button
                type="button"
                className={`chip st-chip st-${s.status ?? 'none'}`}
                onClick={() => c.patch({ sections: song.sections.map((x, j) => (j === i ? { ...x, status: NEXT_STATUS[x.status ?? 'none'] } : x)) })}
                data-testid={`map-status-${i}`}
              >
                {t('songs.st.' + (s.status ?? 'none'))}
              </button>
              <input
                type="text"
                className="map-note"
                value={s.note ?? ''}
                placeholder={t('songs.secNote')}
                aria-label={t('songs.secNote')}
                onChange={(e) => c.patch({ sections: song.sections.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)) })}
              />
            </div>
          ))}
        </div>
        <p className="note">{t('songs.loopNote')}</p>
      </section>
      <SpeedControls c={c} />
    </>
  );
}

/** Режим с аудиофайлом: скорость без смены высоты, цикл A–B, метки. */
function AudioMode(c: Common) {
  const { t } = useT();
  const { song, speed } = c;
  const audio = useRef<HTMLAudioElement | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [dur, setDur] = useState(0);
  const [a, setA] = useState<number | null>(null);
  const [b, setB] = useState<number | null>(null);
  const [loopAB, setLoopAB] = useState(false);
  const [peaks, setPeaks] = useState<Float32Array | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [markName, setMarkName] = useState('');
  const abRef = useRef({ a, b, loopAB, ladder: c.ladder, step: c.step, target: song.targetSpeed });
  abRef.current = { a, b, loopAB, ladder: c.ladder, step: c.step, target: song.targetSpeed };
  const blobRef = useRef<Blob | null>(null);

  useEffect(() => {
    let revoked = false;
    let u = '';
    loadAudio(song.id)
      .then((blob) => {
        if (!blob || revoked) return setErr(!blob);
        blobRef.current = blob;
        u = URL.createObjectURL(blob);
        setUrl(u);
      })
      .catch(() => setErr(true));
    return () => {
      revoked = true;
      if (u) URL.revokeObjectURL(u);
    };
  }, [song.id]);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    el.playbackRate = speed / 100;
    const e = el as HTMLAudioElement & { webkitPreservesPitch?: boolean; mozPreservesPitch?: boolean };
    e.preservesPitch = true;
    e.webkitPreservesPitch = true;
    e.mozPreservesPitch = true;
  }, [speed, url]);

  // позиция и цикл A-B
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const el = audio.current;
      if (el) {
        setNow(el.currentTime);
        const s = abRef.current;
        if (s.loopAB && s.a !== null && s.b !== null && s.b > s.a && el.currentTime >= s.b) {
          el.currentTime = s.a;
          if (s.ladder) c.setSpeed(nextSpeed(c.speedRef.current, s.target, s.step));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const countTimer = useRef<number | null>(null);
  const cancelCount = () => {
    if (countTimer.current != null) clearTimeout(countTimer.current);
    countTimer.current = null;
  };
  useEffect(
    () => () => {
      cancelCount();
      metronome.stopIf('song');
    },
    [],
  );

  async function play() {
    const el = audio.current;
    if (!el) return;
    if (countTimer.current != null) {
      // нажали паузу во время отсчёта
      cancelCount();
      metronome.stopIf('song');
      setPlaying(false);
      return;
    }
    if (!el.paused) {
      el.pause();
      setPlaying(false);
      return;
    }
    if (c.countIn) {
      const bpm = song.bpm * (speed / 100);
      metronome.configure({ bpm, beatsPerBar: song.beatsPerBar, subdiv: 1, accents: Array.from({ length: song.beatsPerBar }, (_, i) => (i === 0 ? 'A' : 'N')), clickSub: false, countInBars: 1, gap: null, trainer: null, voices: [] });
      await metronome.start({ owner: 'song' });
      const wait = secondsPerBar(song.bpm, song.beatsPerBar, speed) * 1000;
      setPlaying(true);
      countTimer.current = window.setTimeout(() => {
        countTimer.current = null;
        metronome.stopIf('song');
        void audio.current?.play();
      }, wait + 80);
    } else {
      await el.play();
      setPlaying(true);
    }
  }

  function seek(sec: number) {
    if (audio.current) audio.current.currentTime = Math.max(0, Math.min(dur || sec, sec));
  }

  async function showWave() {
    const blob = blobRef.current;
    if (!blob) return;
    try {
      const buf = await getCtx().decodeAudioData(await blob.arrayBuffer());
      const ch = buf.getChannelData(0);
      const bins = 900;
      const out = new Float32Array(bins);
      const size = Math.floor(ch.length / bins);
      for (let i = 0; i < bins; i++) {
        let m = 0;
        for (let j = i * size; j < (i + 1) * size; j += 8) m = Math.max(m, Math.abs(ch[j]));
        out[i] = m;
      }
      setPeaks(out);
    } catch {
      setErr(true);
    }
  }

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !peaks || !dur) return;
    const ctx = cv.getContext('2d')!;
    const w = (cv.width = cv.clientWidth * 2);
    const h = (cv.height = cv.clientHeight * 2);
    const css = getComputedStyle(document.documentElement);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css.getPropertyValue('--R');
    for (let i = 0; i < peaks.length; i++) {
      const x = (i / peaks.length) * w;
      const bh = Math.max(2, peaks[i] * h * 0.9);
      ctx.fillRect(x, (h - bh) / 2, Math.max(1, w / peaks.length - 1), bh);
    }
    ctx.fillStyle = css.getPropertyValue('--L');
    if (a !== null) ctx.fillRect((a / dur) * w, 0, 4, h);
    if (b !== null) ctx.fillRect((b / dur) * w, 0, 4, h);
    ctx.fillStyle = css.getPropertyValue('--ink');
    ctx.fillRect((now / dur) * w, 0, 3, h);
  }, [peaks, now, dur, a, b]);

  const markIdx = markAt(song.marks, now);

  return (
    <>
      <section className="card">
        {err && <p className="warn" role="alert">{t('songs.audioErr')}</p>}
        {url && (
          <audio
            ref={audio}
            src={url}
            data-testid="audio"
            onLoadedMetadata={(e) => setDur((e.target as HTMLAudioElement).duration)}
            onEnded={() => setPlaying(false)}
            onPause={() => setPlaying(false)}
            onPlay={() => setPlaying(true)}
          />
        )}
        <div className="row between wrap">
          <span className="timer tnum" data-testid="audio-time">{fmtTime(now)} / {fmtTime(dur)}</span>
          <div className="row wrap">
            <button type="button" className="btn sm" onClick={() => seek(now - 5)}>−5 {t('common.sec')}</button>
            <button type="button" className="btn sm" onClick={() => seek(now + 5)}>+5 {t('common.sec')}</button>
            <button type="button" className="btn primary" onClick={() => void play()} data-testid="audio-play" style={{ minWidth: 120 }}>{playing ? t('ses.pause') : t('songs.play')}</button>
          </div>
        </div>
        <input type="range" min={0} max={Math.max(1, dur)} step={0.1} value={now} onChange={(e) => seek(Number(e.target.value))} aria-label={t('songs.position')} />
        {peaks ? (
          <canvas ref={canvas} className="wave" onClick={(e) => { const r = (e.target as HTMLCanvasElement).getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * dur); }} aria-label={t('songs.wave')} />
        ) : (
          <div className="row"><button type="button" className="btn sm" onClick={() => void showWave()}>{t('songs.showWave')}</button></div>
        )}
      </section>

      <section className="card">
        <div className="row between wrap">
          <h2>{t('songs.ab')}</h2>
          <Switch checked={loopAB} onChange={setLoopAB}>{t('songs.loop')}</Switch>
        </div>
        <div className="row wrap">
          <button type="button" className="btn sm" onClick={() => setA(now)} data-testid="set-a">{t('songs.setA')}: {a !== null ? fmtTime(a) : '–'}</button>
          <button type="button" className="btn sm" onClick={() => setB(now)} data-testid="set-b">{t('songs.setB')}: {b !== null ? fmtTime(b) : '–'}</button>
          <button type="button" className="btn sm" onClick={() => { setA(null); setB(null); setLoopAB(false); }}>{t('songs.clear')}</button>
        </div>
        <p className="note">{t('songs.abNote')}</p>
      </section>

      <section className="card">
        <h2>{t('songs.marks')}</h2>
        <div className="row wrap">
          <input type="text" value={markName} placeholder={t('songs.markName')} aria-label={t('songs.markName')} onChange={(e) => setMarkName(e.target.value)} />
          <button type="button" className="btn sm" onClick={() => { c.patch({ marks: [...song.marks, { name: markName.trim() || `#${song.marks.length + 1}`, t: Math.round(now * 10) / 10 }].sort((x, y) => x.t - y.t) }); setMarkName(''); }} data-testid="mark-add">{t('songs.markAdd')}</button>
        </div>
        <div className="stack">
          {song.marks.map((m, i) => {
            const next = song.marks[i + 1];
            return (
              <div key={i} className="row between wrap" style={markIdx === i ? { fontWeight: 700 } : undefined}>
                <button type="button" className="btn sm" onClick={() => seek(m.t)}>{m.name} · {fmtTime(m.t)}</button>
                <span className="row">
                  <button type="button" className="btn sm" onClick={() => { setA(m.t); setB(next ? next.t : dur); setLoopAB(true); seek(m.t); }}>{t('songs.loopThis')}</button>
                  <button type="button" className="btn sm" aria-label={t('songs.secRemove')} onClick={() => c.patch({ marks: song.marks.filter((_, j) => j !== i) })}>×</button>
                </span>
              </div>
            );
          })}
        </div>
      </section>
      <SpeedControls c={c} />
    </>
  );
}

