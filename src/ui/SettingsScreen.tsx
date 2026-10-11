import { useRef, useState } from 'react';
import { useT } from '../i18n';
import { Switch } from './bits';
import { exportJSON, flushNow, importJSON, resetAll, setState, todayStr, useStore } from '../store/store';
import { Chips, download, Modal } from './bits';
import { LatencyPanel } from './LatencyPanel';

export function SettingsScreen() {
  const { t } = useT();
  const lang = useStore((s) => s.lang);
  const theme = useStore((s) => s.theme);
  const grip = useStore((s) => s.grip);
  const metroFab = useStore((s) => s.metroFab);
  const weakHand = useStore((s) => s.weakHand);
  const [msg, setMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const file = useRef<HTMLInputElement>(null);

  function doExport() {
    flushNow();
    const text = exportJSON();
    try {
      download(`drum-trainer-${todayStr()}.json`, text);
      setMsg(t('set.exported'));
    } catch {
      void navigator.clipboard?.writeText(text);
      setMsg(t('set.copied'));
    }
  }

  async function onFile(f: File | undefined) {
    if (!f) return;
    const ok = importJSON(await f.text());
    setMsg(ok ? t('set.imported') : t('set.importFail'));
  }

  return (
    <div className="content-inner">
      <header>
        <h1>{t('set.title')}</h1>
      </header>

      <section className="card">
        <div className="grid2">
          <div className="stack">
            <h3>{t('set.lang')}</h3>
            <Chips value={lang} onChange={(v) => setState({ lang: v })} options={[{ value: 'ru', label: 'Русский' }, { value: 'en', label: 'English' }]} />
          </div>
          <div className="stack">
            <h3>{t('set.theme')}</h3>
            <Chips
              value={theme}
              onChange={(v) => setState({ theme: v })}
              options={[
                { value: 'system', label: t('set.themeSystem') },
                { value: 'light', label: t('set.themeLight') },
                { value: 'dark', label: t('set.themeDark') },
              ]}
            />
          </div>
        </div>
        <hr />
        <div className="stack">
          <h3>{t('set.weakHand')}</h3>
          <Chips value={weakHand} onChange={(v) => setState({ weakHand: v })} options={[{ value: 'L', label: t('set.weakL') }, { value: 'R', label: t('set.weakR') }]} />
          <p className="note">{t('set.weakNote')}</p>
        </div>
        <hr />
        <div className="stack">
          <h3>{t('set.grip')}</h3>
          <Chips
            value={grip}
            onChange={(v) => setState({ grip: v })}
            options={[
              { value: 'matched', label: t('grip.matched') },
              { value: 'traditional', label: t('grip.traditional') },
            ]}
          />
          <p className="note">{t('set.gripNote')}</p>
        </div>
        <hr />
        <Switch checked={metroFab} onChange={(v) => setState({ metroFab: v })}>{t('set.metroFab')}</Switch>
      </section>

      <LatencyPanel />

      <section className="card">
        <h2>{t('set.data')}</h2>
        <p className="note">{t('set.dataNote')}</p>
        <div className="row wrap">
          <button type="button" className="btn" onClick={doExport}>{t('set.export')}</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>{t('set.import')}</button>
          <button type="button" className="btn" onClick={() => setPasteOpen(true)}>{t('set.paste')}</button>
          <button type="button" className="btn danger" onClick={() => setConfirmReset(true)}>{t('set.reset')}</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
        </div>
        {msg && <p role="status">{msg}</p>}
      </section>

      <section className="card">
        <h2>{t('set.safety')}</h2>
        <p className="note">{t('set.safetyText')}</p>
      </section>

      {confirmReset && (
        <Modal title={t('set.reset')} onClose={() => setConfirmReset(false)}>
          <p>{t('set.resetAsk')}</p>
          <div className="row">
            <button type="button" className="btn danger" onClick={() => { resetAll(); setConfirmReset(false); setMsg(t('set.resetDone')); }}>{t('set.resetYes')}</button>
            <button type="button" className="btn" onClick={() => setConfirmReset(false)}>{t('common.cancel')}</button>
          </div>
        </Modal>
      )}
      {pasteOpen && (
        <Modal title={t('set.paste')} onClose={() => setPasteOpen(false)}>
          <textarea rows={8} value={pasteText} onChange={(e) => setPasteText(e.target.value)} aria-label="JSON" />
          <div className="row">
            <button type="button" className="btn primary" onClick={() => { setMsg(importJSON(pasteText) ? t('set.imported') : t('set.importFail')); setPasteOpen(false); }}>{t('set.import')}</button>
            <button type="button" className="btn" onClick={() => setPasteOpen(false)}>{t('common.cancel')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
