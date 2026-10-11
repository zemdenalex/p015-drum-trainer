import { useRef, useState } from 'react';
import { deleteAudio, saveAudio } from '../lib/audioStore';
import { useT } from '../i18n';
import { setState, uid, useStore, type SongMeta } from '../store/store';
import { Field, Modal, NumberField } from './bits';
import { SongPlayer } from './SongPlayer';

const SEEDS = ['Experience', 'I Will Survive', 'Clair Obscur: Expedition 33', 'Метель'];

function newSong(title: string): SongMeta {
  return {
    id: uid(),
    title,
    hasAudio: false,
    bpm: 100,
    beatsPerBar: 4,
    sections: [{ name: 'A', bars: 8 }],
    marks: [],
    targetSpeed: 100,
    lastSpeed: 70,
  };
}

export function SongsScreen() {
  const { t } = useT();
  const songs = useStore((s) => s.songs);
  const [openId, setOpenId] = useState<string | null>(null);
  const [edit, setEdit] = useState<SongMeta | null>(null);

  const open = songs.find((s) => s.id === openId);
  if (open) return <SongPlayer song={open} onBack={() => setOpenId(null)} onEdit={() => setEdit(open)} editor={edit && <SongEditor song={edit} onClose={() => setEdit(null)} onDeleted={() => { setEdit(null); setOpenId(null); }} />} />;

  const missing = SEEDS.filter((s) => !songs.some((x) => x.title === s));

  return (
    <div className="content-inner">
      <header>
        <h1>{t('songs.title')}</h1>
        <p className="lede">{t('songs.lede')}</p>
      </header>

      <div className="row wrap">
        <button type="button" className="btn primary" onClick={() => setEdit(newSong(''))} data-testid="song-add">{t('songs.add')}</button>
      </div>
      {missing.length > 0 && (
        <section className="card">
          <h3>{t('songs.repertoire')}</h3>
          <div className="row wrap">
            {missing.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => { const n = newSong(s); setState((st) => ({ songs: [...st.songs, n] })); }}>
                + {s}
              </button>
            ))}
          </div>
          <p className="note">{t('songs.repertoireNote')}</p>
        </section>
      )}

      <div className="grid2">
        {songs.map((s) => (
          <button key={s.id} type="button" className="list-btn" onClick={() => setOpenId(s.id)} data-testid={`song-${s.title}`}>
            <b>{s.title}</b>
            <span className="note tnum">
              {s.bpm} {t('metro.bpm')} · {s.beatsPerBar}/4 · {s.hasAudio ? t('songs.withAudio') : t('songs.timerOnly')}
            </span>
          </button>
        ))}
      </div>
      {songs.length === 0 && <p className="note">{t('songs.empty')}</p>}
      {edit && <SongEditor song={edit} onClose={() => setEdit(null)} onDeleted={() => setEdit(null)} />}
    </div>
  );
}

export function SongEditor({ song, onClose, onDeleted }: { song: SongMeta; onClose: () => void; onDeleted: () => void }) {
  const { t } = useT();
  const exists = useStore((s) => s.songs.some((x) => x.id === song.id));
  const [d, setD] = useState<SongMeta>(song);
  const file = useRef<HTMLInputElement>(null);
  const [fileMsg, setFileMsg] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);

  async function save() {
    let meta = { ...d, title: d.title.trim() || t('songs.untitled') };
    if (pendingFile) {
      try {
        await saveAudio(meta.id, pendingFile);
        meta = { ...meta, hasAudio: true };
      } catch {
        setFileMsg(t('songs.fileFail'));
        return;
      }
    }
    setState((st) => ({ songs: exists ? st.songs.map((x) => (x.id === meta.id ? meta : x)) : [...st.songs, meta] }));
    onClose();
  }

  async function remove() {
    await deleteAudio(d.id).catch(() => undefined);
    setState((st) => ({ songs: st.songs.filter((x) => x.id !== d.id) }));
    onDeleted();
  }

  return (
    <Modal title={exists ? t('songs.edit') : t('songs.new')} onClose={onClose}>
      <Field label={t('songs.name')}>
        <input type="text" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} autoFocus data-testid="song-title" />
      </Field>
      <div className="grid2 keep">
        <NumberField label={t('songs.bpm')} value={d.bpm} min={30} max={300} onChange={(v) => setD({ ...d, bpm: v })} />
        <NumberField label={t('songs.beats')} value={d.beatsPerBar} min={1} max={12} onChange={(v) => setD({ ...d, beatsPerBar: v })} />
      </div>
      <div className="stack">
        <h3>{t('songs.sections')}</h3>
        <p className="note">{t('songs.sectionsNote')}</p>
        {d.sections.map((s, i) => (
          <div key={i} className="row">
            <input type="text" value={s.name} aria-label={t('songs.secName')} style={{ flex: 1, minWidth: 0 }} onChange={(e) => setD({ ...d, sections: d.sections.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
            <input type="number" value={s.bars} min={1} max={256} aria-label={t('songs.secBars')} style={{ width: 80 }} onChange={(e) => setD({ ...d, sections: d.sections.map((x, j) => (j === i ? { ...x, bars: Math.max(1, Number(e.target.value) || 1) } : x)) })} />
            <button type="button" className="btn sm" onClick={() => setD({ ...d, sections: d.sections.filter((_, j) => j !== i) })} aria-label={t('songs.secRemove')}>×</button>
          </div>
        ))}
        <div className="row">
          <button type="button" className="btn sm" onClick={() => setD({ ...d, sections: [...d.sections, { name: String.fromCharCode(65 + d.sections.length), bars: 8 }] })}>{t('songs.secAdd')}</button>
        </div>
      </div>
      <div className="stack">
        <h3>{t('songs.audio')}</h3>
        <p className="note">{d.hasAudio || pendingFile ? t('songs.audioHas', { name: pendingFile?.name ?? '' }) : t('songs.audioNone')}</p>
        <div className="row wrap">
          <button type="button" className="btn sm" onClick={() => file.current?.click()}>{t('songs.pick')}</button>
          {d.hasAudio && <button type="button" className="btn sm" onClick={async () => { await deleteAudio(d.id).catch(() => undefined); setD({ ...d, hasAudio: false }); setPendingFile(null); }}>{t('songs.dropAudio')}</button>}
          <input ref={file} type="file" accept="audio/*" hidden data-testid="song-file" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPendingFile(f); setFileMsg(''); } }} />
        </div>
        {fileMsg && <p className="warn">{fileMsg}</p>}
      </div>
      <div className="row wrap">
        <button type="button" className="btn primary" onClick={() => void save()} data-testid="song-save">{t('common.save')}</button>
        <button type="button" className="btn" onClick={onClose}>{t('common.cancel')}</button>
        {exists && <button type="button" className="btn danger" onClick={() => setConfirmDel(true)}>{t('songs.delete')}</button>}
      </div>
      {confirmDel && (
        <div className="warn stack">
          <p>{t('songs.deleteAsk')}</p>
          <div className="row">
            <button type="button" className="btn danger" onClick={() => void remove()}>{t('songs.deleteYes')}</button>
            <button type="button" className="btn" onClick={() => setConfirmDel(false)}>{t('common.cancel')}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
