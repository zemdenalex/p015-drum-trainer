import { useState } from 'react';
import type { Lang } from '../store/store';
import type { Picture } from '../data/content-types';

/**
 * Picture from public/. Hidden until it has actually loaded, so pages look finished
 * before the art exists (a missing file never shows a broken box or alt text).
 */
export function Pic({ pic, lang, className }: { pic: Picture; lang: Lang; className?: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'broken'>('loading');
  if (state === 'broken') return null;
  return (
    <img
      className={className ?? 'pic'}
      src={pic.src}
      alt={pic.alt[lang]}
      style={state === 'ok' ? undefined : { display: 'none' }}
      onLoad={(e) => setState(e.currentTarget.naturalWidth > 0 ? 'ok' : 'broken')}
      onError={() => setState('broken')}
    />
  );
}
