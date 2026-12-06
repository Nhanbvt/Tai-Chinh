import type { AppData, Budget, Category, Debt, Tx, Wallet } from '../types';
import { Range, addMonths, inRange, periodRange } from './utils';

export function catMap(d: AppData): Map<string, Category> {
  return new Map(d.categories.map((c) => [c.id, c]));
}

export function rootCat(cm: Map<string, Category>, id?: string): Category | undefined {
  if (!id) return undefined;
  let c = cm.get(id);
  let guard = 0;
  while (c?.parentId && guard++ < 5) {
    const p = cm.get(c.parentId);
    if (!p) break;
    c = p;
  }
  return c;
}

export function isFoodCat(cm: Map<string, Category>, id?: string): boolean {
  return !!rootCat(cm, id)?.isFood;
}

export function catLabel(c: Category | undefined, lang: 'vi' | 'en', fallback = '—'): string {
  if (!c) return fallback;
  return lang === 'en' && c.nameEn ? c.nameEn : c.name;
}

export function toBase(d: AppData, amount: number, currency: string): number {
  if (currency === d.settings.currency) return amount;
  return amount * (d.settings.rates[currency] ?? 1);
}

export function walletOf(d: AppData, id: string): Wallet | undefined {
  return d.wallets.find((w) => w.id === id);
}

export function walletBalance(d: AppData, w: Wallet): number {
  let b = w.initial;
  for (const t of d.txs) {
    if (t.walletId === w.id) {
      if (t.type === 'income') b += t.amount;
      else b -= t.amount; // expense & transfer đi
    }
    if (t.type === 'transfer' && t.toWalletId === w.id) b += t.toAmount ?? t.amount;
  }
  return b;
}

export function totalBalance(d: AppData): number {
  return d.wallets
    .filter((w) => !w.archived && !w.excludeFromTotal)
    .reduce((s, w) => s + toBase(d, walletBalance(d, w), w.currency), 0);
}

/** Số tiền của giao dịch quy về tiền tệ gốc */
export function txBase(d: AppData, t: Tx): number {
  const w = walletOf(d, t.walletId);
  return toBase(d, t.amount, w?.currency ?? d.settings.currency);
}

/** Giao dịch được tính vào báo cáo (loại chuyển khoản & danh mục bị loại trừ) */
export function isCounted(t: Tx, cm: Map<string, Category>): boolean {
  if (t.type === 'transfer') return false;
  const c = t.categoryId ? cm.get(t.categoryId) : undefined;
  return !c?.excluded;
}

export interface Totals {
  income: number;
  expense: number;
  net: number;
}

export function totalsFor(d: AppData, txs: Tx[]): Totals {
  const cm = catMap(d);
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (!isCounted(t, cm)) continue;
    const v = txBase(d, t);
    if (t.type === 'income') income += v;
    else expense += v;
  }
  return { income, expense, net: income - expense };
}

export function txsInRange(d: AppData, r: Range): Tx[] {
  return d.txs.filter((t) => inRange(t.date, r));
}

export interface CatAgg {
  id: string; // danh mục gốc
  cat?: Category;
  total: number;
  count: number;
  children: Map<string, number>;
}

/** Gom theo danh mục gốc */
export function aggregateByRoot(d: AppData, txs: Tx[], type: 'expense' | 'income'): CatAgg[] {
  const cm = catMap(d);
  const map = new Map<string, CatAgg>();
  for (const t of txs) {
    if (t.type !== type || !isCounted(t, cm)) continue;
    const root = rootCat(cm, t.categoryId);
    const id = root?.id ?? '_none';
    let a = map.get(id);
    if (!a) {
      a = { id, cat: root, total: 0, count: 0, children: new Map() };
      map.set(id, a);
    }
    const v = txBase(d, t);
    a.total += v;
    a.count += 1;
    const key = t.categoryId ?? '_none';
    a.children.set(key, (a.children.get(key) ?? 0) + v);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

export function budgetRange(b: Budget, d: AppData, ref: string): Range {
  return periodRange(b.period, ref, d.settings.monthStartDay, d.settings.weekStart);
}

export function budgetSpent(d: AppData, b: Budget, ref: string): number {
  const cm = catMap(d);
  const r = budgetRange(b, d, ref);
  const set = new Set(b.categoryIds);
  let s = 0;
  for (const t of d.txs) {
    if (t.type !== 'expense' || !inRange(t.date, r) || !isCounted(t, cm)) continue;
    if (set.size) {
      const root = rootCat(cm, t.categoryId);
      if (!(t.categoryId && set.has(t.categoryId)) && !(root && set.has(root.id))) continue;
    }
    s += txBase(d, t);
  }
  return s;
}

/** Tổng số dư còn nợ của một khoản vay/mượn */
export function debtRemaining(debt: { amount: number; payments: { amount: number; interest?: number }[] }): number {
  return Math.max(0, debt.amount - debt.payments.reduce((s, p) => s + p.amount - (p.interest ?? 0), 0));
}

export function invTotals(inv: { flows: { type: 'in' | 'out'; amount: number }[]; value?: number }) {
  const inn = inv.flows.filter((f) => f.type === 'in').reduce((a, f) => a + f.amount, 0);
  const out = inv.flows.filter((f) => f.type === 'out').reduce((a, f) => a + f.amount, 0);
  const net = inn - out; // vốn còn nằm trong khoản đầu tư (theo dòng tiền)
  const value = inv.value ?? Math.max(0, net);
  const pl = value + out - inn; // lãi/lỗ = giá trị hiện tại + đã thu về − đã bỏ vào
  return { inn, out, net, value, pl, roi: inn > 0 ? (pl / inn) * 100 : 0 };
}

export function goalSaved(g: { deposits: { amount: number }[] }): number {
  return g.deposits.reduce((s, p) => s + p.amount, 0);
}

export function matchesFilter(
  d: AppData,
  t: Tx,
  f: { q?: string; type?: string; walletId?: string; categoryId?: string; tag?: string },
  cm: Map<string, Category>
): boolean {
  if (f.type && f.type !== 'all' && t.type !== f.type) return false;
  if (f.walletId && t.walletId !== f.walletId && t.toWalletId !== f.walletId) return false;
  if (f.categoryId) {
    const root = rootCat(cm, t.categoryId);
    if (t.categoryId !== f.categoryId && root?.id !== f.categoryId) return false;
  }
  if (f.tag && !t.tags.includes(f.tag)) return false;
  if (f.q) {
    const q = f.q.toLowerCase();
    const cat = t.categoryId ? cm.get(t.categoryId) : undefined;
    const hay = [t.note, t.place ?? '', cat?.name ?? '', cat?.nameEn ?? '', t.tags.join(' '), String(t.amount)].join(' ').toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

/** Lịch trả góp theo tháng: kỳ tới, số kỳ còn lại, tháng dự kiến tất toán */
export function debtSchedule(debt: Debt) {
  const rem = debtRemaining(debt);
  if (!debt.monthly || debt.monthly <= 0 || rem <= 0) return null;
  const monthsLeft = Math.ceil(rem / debt.monthly);
  const day = Math.min(28, Math.max(1, debt.payDay ?? Number(debt.date.slice(8, 10)) ?? 1));
  const start = debt.date.slice(0, 8) + '01';
  const paid = debt.payments.length;
  const first = addMonths(start, 1 + paid);
  const next = first.slice(0, 8) + String(day).padStart(2, '0');
  const end = addMonths(next, monthsLeft - 1);
  return { rem, monthsLeft, next, end, monthly: Math.min(debt.monthly, rem) };
}
