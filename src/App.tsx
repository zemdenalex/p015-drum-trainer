import { useEffect, useState } from 'react';
import { useT } from './i18n';
import { useTheme } from './hooks/useTheme';
import { useStore, flushNow } from './store/store';
import { MetronomeScreen } from './ui/MetronomeScreen';
import { SettingsScreen } from './ui/SettingsScreen';
import { TodayScreen } from './ui/TodayScreen';
import { ExercisesScreen } from './ui/ExercisesScreen';
import { LeftHandScreen } from './ui/LeftHandScreen';
import { SongsScreen } from './ui/SongsScreen';
import { ProgressScreen } from './ui/ProgressScreen';
import { SessionScreen } from './ui/SessionScreen';
import { FloatingMetro } from './ui/FloatingMetro';
import { GlossaryScreen } from './ui/GlossaryScreen';
import { AchievementToasts } from './ui/Achievements';
import { endSession, useActiveSession } from './runtime';

export type Route = 'today' | 'left' | 'exercises' | 'metro' | 'songs' | 'progress' | 'glossary' | 'settings' | 'more';

const RAIL: Route[] = ['today', 'left', 'exercises', 'metro', 'songs', 'progress', 'glossary'];
const TABS: Route[] = ['today', 'left', 'metro', 'songs', 'more'];
const MORE_GROUP: Route[] = ['more', 'exercises', 'progress', 'glossary', 'settings'];

export function App() {
  useTheme();
  const { t } = useT();
  const [route, setRoute] = useState<Route>('today');
  const session = useActiveSession();
  const lang = useStore((s) => s.lang);
  const metroFab = useStore((s) => s.metroFab);
  // A running lesson stays mounted while other screens are open; leaving it pauses it.
  const [showSession, setShowSession] = useState(true);
  useEffect(() => {
    if (session) setShowSession(true);
  }, [session]);
  const go = (r: Route) => {
    setRoute(r);
    setShowSession(false);
  };
  const sessionShown = !!session && showSession;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('app.title');
  }, [lang, t]);

  useEffect(() => {
    const h = () => flushNow();
    window.addEventListener('beforeunload', h);
    window.addEventListener('pagehide', h);
    const vis = () => document.visibilityState === 'hidden' && flushNow();
    document.addEventListener('visibilitychange', vis);
    return () => {
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('beforeunload', h);
      window.removeEventListener('pagehide', h);
    };
  }, []);

  const screen = (() => {
    switch (route) {
      case 'today':
        return <TodayScreen go={go} />;
      case 'more':
        return (
          <div className="content-inner">
            <header><h1>{t('tab.more')}</h1></header>
            {(['exercises', 'progress', 'glossary', 'settings'] as Route[]).map((r) => (
              <button key={r} type="button" className="list-btn" onClick={() => go(r)}><b>{t('nav.' + r)}</b></button>
            ))}
          </div>
        );
      case 'songs':
        return <SongsScreen />;
      case 'progress':
        return <ProgressScreen />;
      case 'glossary':
        return <GlossaryScreen />;
      case 'left':
        return <LeftHandScreen />;
      case 'exercises':
        return <ExercisesScreen />;
      case 'metro':
        return <MetronomeScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <MetronomeScreen />;
    }
  })();

  return (
    <div className="app">
      <nav className="rail" aria-label={t('nav.main')}>
        <div className="brand"><i />Drum Trainer</div>
        {RAIL.map((r) => (
          <button key={r} type="button" className="nav-btn" aria-current={!sessionShown && route === r ? 'page' : undefined} onClick={() => go(r)}>
            {t('nav.' + r)}
          </button>
        ))}
        <div className="rail-foot">
          <button type="button" className="nav-btn" aria-current={!sessionShown && route === 'settings' ? 'page' : undefined} onClick={() => go('settings')}>
            {t('nav.settings')}
          </button>
        </div>
      </nav>
      <main className="content">
        {session && (
          <div className="session-wrap" hidden={!showSession}>
            <SessionScreen key={session.id} session={session} visible={showSession} />
          </div>
        )}
        {!sessionShown && (
          <>
            {session && (
              <div className="session-banner" role="status">
                <span><b>{t('ses.bannerTitle')}</b> · {t('ses.bannerText')}</span>
                <button type="button" className="btn primary sm" onClick={() => setShowSession(true)}>{t('ses.bannerBack')}</button>
                <button type="button" className="btn sm" onClick={endSession}>{t('ses.bannerEnd')}</button>
              </div>
            )}
            {screen}
          </>
        )}
        {metroFab && !sessionShown && route !== 'metro' && <FloatingMetro onOpenFull={() => go('metro')} />}
        <AchievementToasts />
      </main>
      <nav className="tabs" aria-label={t('nav.main')}>
        {TABS.map((r) => (
          <button key={r} type="button" aria-current={!sessionShown && (r === 'more' ? MORE_GROUP.includes(route) : route === r) ? 'page' : undefined} onClick={() => go(r)}>
            {t('tab.' + r)}
          </button>
        ))}
      </nav>
    </div>
  );
}
