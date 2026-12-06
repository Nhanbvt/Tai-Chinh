import { ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { COLORS, EMOJIS } from './lib/defaults';
import { useData } from './lib/store';
import { useLang, useT } from './lib/i18n';
import { periodRange, rangeLabel, shiftRef, todayISO } from './lib/utils';
import type { PeriodKind } from './types';

export function Sheet({
  title,
  onClose,
  children,
  footer,
  tall,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  tall?: boolean;
}) {
  useEffect(() => {
    document.body.classList.add('noscroll');
    return () => {
      document.body.classList.remove('noscroll');
    };
  }, []);
  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'sheet' + (tall ? ' tall' : '')} role="dialog" aria-modal="true">
        <div className="sheet-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="close">
            ✕
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  small,
}: {
  value: T;
  options: { v: T; label: string; color?: string }[];
  onChange: (v: T) => void;
  small?: boolean;
}) {
  return (
    <div className={'seg' + (small ? ' small' : '')}>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          className={value === o.v ? 'active' : ''}
          style={value === o.v && o.color ? { background: o.color, color: '#fff' } : undefined}
          onClick={() => onChange(o.v)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="picker">
      {EMOJIS.map((e) => (
        <button type="button" key={e} className={'pick' + (value === e ? ' on' : '')} onClick={() => onChange(e)}>
          {e}
        </button>
      ))}
    </div>
  );
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="colors">
      {COLORS.map((c) => (
        <button
          type="button"
          key={c}
          className={'swatch' + (value === c ? ' on' : '')}
          style={{ background: c }}
          onClick={() => onChange(c)}
          aria-label={c}
        />
      ))}
    </div>
  );
}

export function Progress({ pct, color, warn }: { pct: number; color?: string; warn?: boolean }) {
  const p = Math.max(0, Math.min(100, pct));
  return (
    <div className="progress">
      <div className="bar" style={{ width: p + '%', background: warn ? 'var(--red)' : color || 'var(--accent)' }} />
    </div>
  );
}

export function Empty({ icon, text, action }: { icon: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function IconBadge({ icon, color, size = 40 }: { icon: string; color: string; size?: number }) {
  return (
    <div className="badge" style={{ width: size, height: size, background: color + '26', fontSize: size * 0.5 }}>
      {icon}
    </div>
  );
}

export function PeriodNav({
  kind,
  refDate,
  onChange,
  kinds,
}: {
  kind: PeriodKind;
  refDate: string;
  onChange: (kind: PeriodKind, ref: string) => void;
  kinds?: PeriodKind[];
}) {
  const s = useData().settings;
  const lang = useLang();
  const t = useT();
  const r = periodRange(kind, refDate, s.monthStartDay, s.weekStart);
  const label = rangeLabel(kind, r, lang, s.monthStartDay);
  const ks = kinds ?? ['week', 'month', 'year'];
  return (
    <div className="period-nav">
      <button className="icon-btn" onClick={() => onChange(kind, shiftRef(kind, refDate, -1, s.monthStartDay, s.weekStart))}>
        ‹
      </button>
      <div className="period-label">
        <strong>{label}</strong>
        {ks.length > 1 && (
          <select
            value={kind}
            onChange={(e) => onChange(e.target.value as PeriodKind, refDate)}
            aria-label="period"
          >
            {ks.map((k) => (
              <option key={k} value={k}>
                {t('period_' + k)}
              </option>
            ))}
          </select>
        )}
      </div>
      <button className="icon-btn" onClick={() => onChange(kind, shiftRef(kind, refDate, 1, s.monthStartDay, s.weekStart))}>
        ›
      </button>
      <button className="link-btn" onClick={() => onChange(kind, todayISO())}>
        {t('today')}
      </button>
    </div>
  );
}
