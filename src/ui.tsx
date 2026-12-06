import { ReactNode, useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { COLORS } from './lib/defaults';
import { ICON_GROUPS, Icon } from './icons';
import { useData } from './lib/store';
import { useLang, useT } from './lib/i18n';
import { mixWhite, periodRange, rangeLabel, shiftRef, todayISO } from './lib/utils';
import type { PeriodKind } from './types';

/** Đang ở giao diện tối? (theo cài đặt hoặc theo hệ thống) */
const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
const subMq = (cb: () => void) => {
  mq?.addEventListener?.('change', cb);
  return () => mq?.removeEventListener?.('change', cb);
};
export function useDark(): boolean {
  const theme = useData().settings.theme;
  const sys = useSyncExternalStore(subMq, () => !!mq?.matches, () => false);
  return theme === 'dark' || (theme === 'auto' && sys);
}

/** Màu dùng cho icon / biểu đồ: sáng hơn một chút ở nền tối để đủ tương phản */
export function useTone(): (hex: string) => string {
  const dark = useDark();
  return (hex: string) => (dark ? mixWhite(hex, 0.42) : hex);
}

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
  const t = useT();
  useEffect(() => {
    document.body.classList.add('noscroll');
    return () => {
      document.body.classList.remove('noscroll');
    };
  }, []);
  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'sheet' + (tall ? ' tall' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-grab" aria-hidden="true" />
        <div className="sheet-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label={t('close')}>
            <Icon name="close" size={20} />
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
    <div className={'seg' + (small ? ' small' : '')} role="tablist">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="tab"
          aria-selected={value === o.v}
          className={value === o.v ? 'active' : ''}
          style={value === o.v && o.color ? { background: o.color, color: 'var(--on-solid)' } : undefined}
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
  const t = useT();
  return (
    <div className="icon-groups">
      {ICON_GROUPS.map((g) => (
        <div key={g.key}>
          <div className="mini-label">{t(g.key)}</div>
          <div className="picker">
            {g.names.map((n) => (
              <button type="button" key={n} className={'pick' + (value === n ? ' on' : '')} onClick={() => onChange(n)} aria-label={n} aria-pressed={value === n}>
                <Icon name={n} size={22} />
              </button>
            ))}
          </div>
        </div>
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
          aria-pressed={value === c}
        />
      ))}
    </div>
  );
}

export function Progress({ pct, color, warn }: { pct: number; color?: string; warn?: boolean }) {
  const p = Math.max(0, Math.min(100, pct));
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)}>
      <div className="bar" style={{ width: p + '%', background: warn ? 'var(--danger)' : color || 'var(--gold-grad)' }} />
    </div>
  );
}

export function Empty({ icon, text, action }: { icon: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon name={icon} size={34} />
      </div>
      <p>{text}</p>
      {action}
    </div>
  );
}

/** Ô icon bo góc, nền nhạt theo màu danh mục */
export function IconBadge({ icon, color, size = 40 }: { icon: string; color: string; size?: number }) {
  const tone = useTone();
  const c = tone(color);
  return (
    <div className="badge" style={{ width: size, height: size, background: c + '24', color: c, borderRadius: Math.round(size * 0.32) }}>
      <Icon name={icon} size={Math.round(size * 0.56)} />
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
      <button className="icon-btn" aria-label={t('prev')} onClick={() => onChange(kind, shiftRef(kind, refDate, -1, s.monthStartDay, s.weekStart))}>
        <Icon name="back" size={20} />
      </button>
      <div className="period-label">
        <strong>{label}</strong>
        {ks.length > 1 && (
          <select value={kind} onChange={(e) => onChange(e.target.value as PeriodKind, refDate)} aria-label={t('period')}>
            {ks.map((k) => (
              <option key={k} value={k}>
                {t('period_' + k)}
              </option>
            ))}
          </select>
        )}
      </div>
      <button className="icon-btn" aria-label={t('next_period')} onClick={() => onChange(kind, shiftRef(kind, refDate, 1, s.monthStartDay, s.weekStart))}>
        <Icon name="next" size={20} />
      </button>
      <button className="link-btn" onClick={() => onChange(kind, todayISO())}>
        {t('today')}
      </button>
    </div>
  );
}
