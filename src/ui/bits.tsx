import { useEffect, useState, type ReactNode } from 'react';

export function Chips<T extends string | number>({
  value,
  options,
  onChange,
  label,
  cls,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label?: string;
  cls?: string;
}) {
  return (
    <div className="row wrap" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" className={`chip ${cls ?? ''}`} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

/**
 * Number input that keeps what is being typed and clamps on blur, so "250" can be typed
 * even when min is 10. With `optional`, an empty field means "not set" and shows `placeholder`.
 */
export function NumberField(props: {
  label: string;
  min: number;
  max: number;
  step?: number;
  placeholder?: number;
} & ({ optional?: false; value: number; onChange: (v: number) => void } | { optional: true; value: number | undefined; onChange: (v: number | undefined) => void })) {
  const { label, min, max, step = 1, placeholder } = props;
  const [text, setText] = useState(props.value === undefined ? '' : String(props.value));
  useEffect(() => {
    setText((cur) => {
      const n = cur.trim() === '' ? undefined : Number(cur);
      return n === props.value ? cur : props.value === undefined ? '' : String(props.value);
    });
  }, [props.value]);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const emit = (raw: string, final: boolean) => {
    if (raw.trim() === '') {
      if (props.optional) props.onChange(undefined);
      else if (final) setText(String(props.value));
      return;
    }
    const v = Number(raw);
    if (!Number.isFinite(v)) return;
    if (final) {
      const c = clamp(v);
      setText(String(c));
      if (props.optional) props.onChange(c);
      else props.onChange(c);
    } else if (v >= min && v <= max) {
      if (props.optional) props.onChange(v);
      else props.onChange(v);
    }
  };
  return (
    <Field label={label}>
      <input
        type="number"
        inputMode="numeric"
        value={text}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder === undefined ? undefined : String(placeholder)}
        onChange={(e) => {
          setText(e.target.value);
          emit(e.target.value, false);
        }}
        onBlur={(e) => emit(e.target.value, true)}
      />
    </Field>
  );
}

export function Dots({ n, max = 3 }: { n: number; max?: number }) {
  return (
    <span className="dots" aria-label={`${n}/${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <i key={i} className={i < n ? 'on' : ''} />
      ))}
    </span>
  );
}

export function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="bar">
      <i style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function fmtDate(d: string, lang: 'ru' | 'en'): string {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'short' }).replace(/\.$/, '');
}

export function download(name: string, text: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
