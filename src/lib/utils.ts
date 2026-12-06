import type { Lang, PeriodKind } from '../types';

export const uid = (): string => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
export const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
export const todayISO = () => toISO(new Date());

export function addDays(iso: string, n: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function addMonths(iso: string, n: number): string {
  const d = fromISO(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
}

export function diffDays(a: string, b: string): number {
  return Math.round((fromISO(a).getTime() - fromISO(b).getTime()) / 86400000);
}

export interface Range {
  start: string;
  end: string; // gồm cả ngày cuối
}

export function periodRange(kind: PeriodKind, ref: string, monthStartDay = 1, weekStart: 0 | 1 = 1): Range {
  const d = fromISO(ref);
  if (kind === 'week') {
    const dow = d.getDay(); // 0 = CN
    const diff = weekStart === 1 ? (dow + 6) % 7 : dow;
    const start = addDays(ref, -diff);
    return { start, end: addDays(start, 6) };
  }
  if (kind === 'year') {
    return { start: `${d.getFullYear()}-01-01`, end: `${d.getFullYear()}-12-31` };
  }
  const sd = Math.min(Math.max(monthStartDay, 1), 28);
  const y = d.getFullYear();
  let m = d.getMonth();
  if (d.getDate() < sd) m -= 1;
  const start = new Date(y, m, sd);
  const end = new Date(y, m + 1, sd - 1);
  return { start: toISO(start), end: toISO(end) };
}

export function shiftRef(kind: PeriodKind, ref: string, n: number, monthStartDay = 1, weekStart: 0 | 1 = 1): string {
  if (kind === 'week') return addDays(ref, 7 * n);
  if (kind === 'year') return addMonths(ref, 12 * n);
  return addMonths(periodRange('month', ref, monthStartDay, weekStart).start, n);
}

export function inRange(date: string, r: Range): boolean {
  return date >= r.start && date <= r.end;
}

export function daysIn(r: Range): number {
  return diffDays(r.end, r.start) + 1;
}

export function fmtDate(iso: string, lang: Lang, withYear = true): string {
  const d = fromISO(iso);
  return lang === 'vi'
    ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}${withYear ? '/' + d.getFullYear() : ''}`
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: withYear ? 'numeric' : undefined });
}

export function weekdayName(iso: string, lang: Lang): string {
  const d = fromISO(iso);
  if (lang === 'vi') return ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][d.getDay()];
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

export function rangeLabel(kind: PeriodKind, r: Range, lang: Lang, monthStartDay: number): string {
  const s = fromISO(r.start);
  if (kind === 'year') return String(s.getFullYear());
  if (kind === 'month' && monthStartDay === 1) {
    return lang === 'vi' ? `Tháng ${s.getMonth() + 1}/${s.getFullYear()}` : s.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }
  return `${fmtDate(r.start, lang, false)} – ${fmtDate(r.end, lang, false)}`;
}

const ZERO_DEC = ['VND', 'JPY', 'KRW', 'IDR', 'CLP'];

export function fmtMoney(n: number, cur: string, lang: Lang): string {
  try {
    return new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: cur,
      maximumFractionDigits: ZERO_DEC.includes(cur) ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${Math.round(n).toLocaleString()} ${cur}`;
  }
}

export function fmtNum(n: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 2 }).format(n);
}

export function fmtCompact(n: number, lang: Lang): string {
  const a = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  const f = (v: number) => {
    const s = (Math.round(v * 10) / 10).toString();
    return lang === 'vi' ? s.replace('.', ',') : s;
  };
  if (a >= 1e9) return sign + f(a / 1e9) + (lang === 'vi' ? ' tỷ' : 'B');
  if (a >= 1e6) return sign + f(a / 1e6) + (lang === 'vi' ? 'tr' : 'M');
  if (a >= 1e3) return sign + f(a / 1e3) + 'k';
  return sign + Math.round(a).toString();
}

/** Đọc số tiền: hỗ trợ 50k, 1.5tr, 2m, 1,2 tỷ, 50k+20k*2 ... */
export function parseAmount(input: string): number | null {
  let s = input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/tỷ|ty|tỉ/g, 'b')
    .replace(/triệu|trieu/g, 'tr')
    .replace(/[×x]/g, '*')
    .replace(/÷/g, '/');
  if (!s) return null;
  // "3tr5" = 3,5 triệu; "2k5" = 2,5 nghìn
  s = s.replace(/(\d+)(tr|k|m|b)(\d+)(?![\d.])/g, '$1.$3$2');
  s = s.replace(/\d{1,3}(\.\d{3})+(?!\d)/g, (m) => m.replace(/\./g, ''));
  s = s.replace(/\d{1,3}(,\d{3})+(?!\d)/g, (m) => m.replace(/,/g, ''));
  s = s.replace(/,/g, '.');
  const re = /(\d+(?:\.\d+)?|\.\d+)(tr|k|m|b)?|[+\-*/()]/g;
  const tokens: string[] = [];
  let consumed = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index !== consumed) return null;
    tokens.push(m[0]);
    consumed = re.lastIndex;
  }
  if (consumed !== s.length || tokens.length === 0) return null;
  const mult: Record<string, number> = { k: 1e3, tr: 1e6, m: 1e6, b: 1e9 };
  let pos = 0;
  const peek = () => tokens[pos];
  const num = (tok: string): number => {
    const mm = /^(\d+(?:\.\d+)?|\.\d+)(tr|k|m|b)?$/.exec(tok);
    if (!mm) return NaN;
    return parseFloat(mm[1]) * (mm[2] ? mult[mm[2]] : 1);
  };
  const factor = (): number => {
    const t = tokens[pos++];
    if (t === undefined) return NaN;
    if (t === '-') return -factor();
    if (t === '+') return factor();
    if (t === '(') {
      const v = expr();
      if (tokens[pos++] !== ')') return NaN;
      return v;
    }
    return num(t);
  };
  const term = (): number => {
    let v = factor();
    while (peek() === '*' || peek() === '/') {
      const op = tokens[pos++];
      const r = factor();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  };
  const expr = (): number => {
    let v = term();
    while (peek() === '+' || peek() === '-') {
      const op = tokens[pos++];
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  };
  const out = expr();
  if (pos !== tokens.length || !isFinite(out)) return null;
  return Math.round(out * 100) / 100;
}

export async function sha256(text: string): Promise<string> {
  try {
    if (globalThis.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('chitieu:' + text));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    /* fallthrough */
  }
  let h = 5381;
  const s = 'chitieu:' + text;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'x' + (h >>> 0).toString(16);
}

export async function exportFile(name: string, content: string, mime: string): Promise<void> {
  const blob = new Blob([content], { type: mime });
  try {
    const file = new File([blob], name, { type: mime });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare && nav.canShare({ files: [file] })) {
      await nav.share({ files: [file], title: name });
      return;
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function csvEscape(v: string | number | undefined): string {
  const s = v === undefined ? '' : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export const clamp = (n: number, a: number, b: number) => Math.min(Math.max(n, a), b);

/** Trộn màu hex với trắng (t: 0..1) – dùng để làm sáng màu icon/biểu đồ ở giao diện tối */
export function mixWhite(hex: string, t: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = (v: number) => Math.round(v + (255 - v) * t);
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}
