import { useSyncExternalStore } from 'react';
import type { AppData, Budget, Category, Debt, Goal, InvFlow, Investment, Recurring, Settings, Tx, Wallet } from '../types';
import { COLORS, DEFAULT_CATEGORIES, DEFAULT_WALLETS, OLD_COLORS, defaultData } from './defaults';
import { EMOJI_MAP, hasIcon } from '../icons';
import { addDays, addMonths, fromISO, toISO, todayISO, uid } from './utils';

const KEY = 'chitieu.data.v1';

function fixIcon(icon: string | undefined, fallback: string): string {
  if (hasIcon(icon)) return icon;
  return (icon && EMOJI_MAP[icon]) || fallback;
}

function fixColor(color: string | undefined): string {
  if (!color) return COLORS[0];
  const i = OLD_COLORS.indexOf(color.toLowerCase());
  return i >= 0 ? COLORS[i] : color;
}

function migrate(raw: Partial<AppData>): AppData {
  const base = defaultData();
  const catDef = new Map(DEFAULT_CATEGORIES.map((c) => [c.id, c]));
  const walDef = new Map(DEFAULT_WALLETS.map((w) => [w.id, w]));
  const categories = (Array.isArray(raw.categories) && raw.categories.length ? raw.categories : base.categories).map((c) => {
    const d = catDef.get(c.id);
    // danh mục mặc định: luôn dùng icon & màu của bản thiết kế mới
    if (d) return { ...c, icon: d.icon, color: d.color };
    return { ...c, icon: fixIcon(c.icon, 'box'), color: fixColor(c.color) };
  });
  for (const id of ['c_inv_out', 'c_inv_in']) {
    const d = catDef.get(id);
    if (d && !categories.some((c) => c.id === id)) categories.push({ ...d });
  }
  const wallets = (Array.isArray(raw.wallets) && raw.wallets.length ? raw.wallets : base.wallets).map((w) => {
    const d = walDef.get(w.id);
    if (d) return { ...w, icon: d.icon, color: d.color };
    return { ...w, icon: fixIcon(w.icon, 'card'), color: fixColor(w.color) };
  });
  const goals = (Array.isArray(raw.goals) ? raw.goals : []).map((g) => ({ ...g, icon: fixIcon(g.icon, 'target'), color: fixColor(g.color) }));
  return {
    version: 1,
    wallets,
    categories,
    txs: Array.isArray(raw.txs) ? raw.txs : [],
    budgets: Array.isArray(raw.budgets) ? raw.budgets : [],
    goals,
    recurrings: Array.isArray(raw.recurrings) ? raw.recurrings : [],
    debts: Array.isArray(raw.debts) ? raw.debts : [],
    investments: Array.isArray(raw.investments) ? raw.investments : [],
    settings: { ...base.settings, ...(raw.settings || {}) },
  };
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch {
    /* ignore */
  }
  return defaultData();
}

let data: AppData = load();
const listeners = new Set<() => void>();

function commit(next: AppData) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* quota */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useData = (): AppData => useSyncExternalStore(subscribe, () => data);
export const getData = () => data;

function upsert<T extends { id: string }>(arr: T[], item: T): T[] {
  const i = arr.findIndex((x) => x.id === item.id);
  if (i < 0) return [...arr, item];
  const copy = arr.slice();
  copy[i] = item;
  return copy;
}

/** Ngày của kỳ thứ k của giao dịch định kỳ */
export function occurrence(r: Recurring, k: number): string {
  const n = k * Math.max(1, r.interval);
  switch (r.frequency) {
    case 'daily':
      return addDays(r.startDate, n);
    case 'weekly':
      return addDays(r.startDate, 7 * n);
    case 'monthly':
      return addMonths(r.startDate, n);
    default:
      return addMonths(r.startDate, 12 * n);
  }
}

export function nextDueDate(r: Recurring): string | null {
  const d = occurrence(r, r.nextK);
  if (r.endDate && d > r.endDate) return null;
  return d;
}

function recurringTx(r: Recurring, date: string): Tx {
  return {
    id: uid(),
    type: r.type,
    amount: r.amount,
    walletId: r.walletId,
    categoryId: r.categoryId,
    date,
    note: r.note,
    tags: [],
    recurringId: r.id,
  };
}

export const actions = {
  saveTx(tx: Tx) {
    commit({ ...data, txs: upsert(data.txs, tx) });
  },
  saveTxs(list: Tx[]) {
    let txs = data.txs;
    for (const t of list) txs = upsert(txs, t);
    commit({ ...data, txs });
  },
  deleteTx(id: string) {
    commit({ ...data, txs: data.txs.filter((t) => t.id !== id) });
  },

  saveWallet(w: Wallet) {
    commit({ ...data, wallets: upsert(data.wallets, w) });
  },
  /** Xóa ví nếu chưa có giao dịch, ngược lại lưu trữ. Trả về 'deleted' | 'archived' */
  removeWallet(id: string): 'deleted' | 'archived' {
    const used = data.txs.some((t) => t.walletId === id || t.toWalletId === id);
    if (used) {
      commit({ ...data, wallets: data.wallets.map((w) => (w.id === id ? { ...w, archived: true } : w)) });
      return 'archived';
    }
    commit({
      ...data,
      wallets: data.wallets.filter((w) => w.id !== id),
      recurrings: data.recurrings.filter((r) => r.walletId !== id),
    });
    return 'deleted';
  },

  saveCategory(cat: Category) {
    commit({ ...data, categories: upsert(data.categories, cat) });
  },
  removeCategory(id: string) {
    const ids = new Set([id, ...data.categories.filter((c) => c.parentId === id).map((c) => c.id)]);
    commit({
      ...data,
      categories: data.categories.filter((c) => !ids.has(c.id)),
      txs: data.txs.map((t) => (t.categoryId && ids.has(t.categoryId) ? { ...t, categoryId: undefined } : t)),
      budgets: data.budgets.map((b) => ({ ...b, categoryIds: b.categoryIds.filter((x) => !ids.has(x)) })),
      recurrings: data.recurrings.map((r) => (r.categoryId && ids.has(r.categoryId) ? { ...r, categoryId: undefined } : r)),
    });
  },

  saveBudget(b: Budget) {
    commit({ ...data, budgets: upsert(data.budgets, b) });
  },
  deleteBudget(id: string) {
    commit({ ...data, budgets: data.budgets.filter((b) => b.id !== id) });
  },

  saveGoal(g: Goal) {
    commit({ ...data, goals: upsert(data.goals, g) });
  },
  deleteGoal(id: string) {
    commit({ ...data, goals: data.goals.filter((g) => g.id !== id) });
  },
  depositGoal(goalId: string, amount: number, note: string, date: string, walletId?: string) {
    const g = data.goals.find((x) => x.id === goalId);
    if (!g || !amount) return;
    const goals = upsert(data.goals, { ...g, deposits: [...g.deposits, { id: uid(), date, amount, note }] });
    let txs = data.txs;
    if (walletId) {
      txs = [
        ...txs,
        {
          id: uid(),
          type: amount > 0 ? 'expense' : 'income',
          amount: Math.abs(amount),
          walletId,
          categoryId: amount > 0 ? 'c_saving' : 'c_saving_in',
          date,
          note: note || g.name,
          tags: [],
        },
      ];
    }
    commit({ ...data, goals, txs });
  },

  saveRecurring(r: Recurring) {
    commit({ ...data, recurrings: upsert(data.recurrings, r) });
  },
  deleteRecurring(id: string) {
    commit({ ...data, recurrings: data.recurrings.filter((r) => r.id !== id) });
  },
  /** Ghi một kỳ hóa đơn (bấm "Đã trả") */
  payRecurring(id: string, date = todayISO()) {
    const r = data.recurrings.find((x) => x.id === id);
    if (!r) return;
    commit({
      ...data,
      txs: [...data.txs, recurringTx(r, date)],
      recurrings: upsert(data.recurrings, { ...r, nextK: r.nextK + 1 }),
    });
  },
  skipRecurring(id: string) {
    const r = data.recurrings.find((x) => x.id === id);
    if (!r) return;
    commit({ ...data, recurrings: upsert(data.recurrings, { ...r, nextK: r.nextK + 1 }) });
  },
  /** Tự ghi các khoản định kỳ đã đến hạn */
  runRecurring() {
    const today = todayISO();
    let changed = false;
    const newTxs: Tx[] = [];
    const recs = data.recurrings.map((r) => {
      if (!r.active || !r.autoRecord) return r;
      let k = r.nextK;
      let guard = 0;
      while (guard++ < 400) {
        const d = occurrence(r, k);
        if (d > today || (r.endDate && d > r.endDate)) break;
        newTxs.push(recurringTx(r, d));
        k++;
      }
      if (k !== r.nextK) {
        changed = true;
        return { ...r, nextK: k };
      }
      return r;
    });
    if (changed) commit({ ...data, txs: [...data.txs, ...newTxs], recurrings: recs });
  },

  saveDebt(d: Debt, walletId?: string) {
    const isNew = !data.debts.some((x) => x.id === d.id);
    let txs = data.txs;
    if (isNew && walletId) {
      txs = [
        ...txs,
        {
          id: uid(),
          type: d.kind === 'borrow' ? 'income' : 'expense',
          amount: d.amount,
          walletId,
          categoryId: d.kind === 'borrow' ? 'c_debt_in' : 'c_debt_out',
          date: d.date,
          note: d.person,
          tags: [],
        },
      ];
    }
    commit({ ...data, debts: upsert(data.debts, d), txs });
  },
  deleteDebt(id: string) {
    commit({ ...data, debts: data.debts.filter((d) => d.id !== id) });
  },
  payDebt(id: string, amount: number, date: string, note: string, walletId?: string, interest?: number) {
    const d = data.debts.find((x) => x.id === id);
    if (!d || !(amount > 0)) return;
    let txs = data.txs;
    if (walletId) {
      txs = [
        ...txs,
        {
          id: uid(),
          type: d.kind === 'borrow' ? 'expense' : 'income',
          amount,
          walletId,
          categoryId: d.kind === 'borrow' ? 'c_debt_out' : 'c_debt_in',
          date,
          note: note || d.person,
          tags: [],
        },
      ];
    }
    commit({
      ...data,
      debts: upsert(data.debts, { ...d, payments: [...d.payments, { id: uid(), date, amount, interest: interest && interest > 0 ? interest : undefined, note }] }),
      txs,
    });
  },

  saveInvestment(inv: Investment) {
    commit({ ...data, investments: upsert(data.investments, inv) });
  },
  deleteInvestment(id: string) {
    commit({ ...data, investments: data.investments.filter((x) => x.id !== id) });
  },
  addInvFlow(id: string, type: 'in' | 'out', amount: number, date: string, note: string, walletId?: string) {
    const inv = data.investments.find((x) => x.id === id);
    if (!inv || !(amount > 0)) return;
    const flow: InvFlow = { id: uid(), date, type, amount, note };
    let txs = data.txs;
    if (walletId) {
      txs = [
        ...txs,
        {
          id: uid(),
          type: type === 'in' ? 'expense' : 'income',
          amount,
          walletId,
          categoryId: type === 'in' ? 'c_inv_out' : 'c_inv_in',
          date,
          note: note || inv.name,
          tags: [],
        },
      ];
    }
    commit({ ...data, investments: upsert(data.investments, { ...inv, flows: [...inv.flows, flow] }), txs });
  },

  setSettings(patch: Partial<Settings>) {
    commit({ ...data, settings: { ...data.settings, ...patch } });
  },
  replaceAll(next: Partial<AppData>) {
    commit(migrate(next));
  },
  reset() {
    commit(defaultData());
  },
  loadDemo() {
    const d = data;
    const wallet = d.wallets.find((w) => !w.archived);
    if (!wallet) return;
    const cats = d.categories;
    const pick = (id: string) => cats.find((c) => c.id === id)?.id;
    const demo: Array<[string, number, number, string, string?]> = [
      ['c_breakfast', 25000, 55000, 'Bánh mì, phở', 'Quán cô Lan'],
      ['c_lunch', 40000, 90000, 'Cơm trưa', 'Cơm tấm Sài Gòn'],
      ['c_dinner', 60000, 180000, 'Cơm tối', undefined],
      ['c_coffee', 25000, 65000, 'Cà phê / trà sữa', 'Highlands'],
      ['c_snack', 15000, 60000, 'Ăn vặt', undefined],
      ['c_grocery', 120000, 450000, 'Đi chợ', 'WinMart'],
      ['c_delivery', 70000, 150000, 'Grab Food', 'GrabFood'],
      ['c_fuel', 50000, 100000, 'Đổ xăng', undefined],
      ['c_ride', 30000, 90000, 'Grab', undefined],
      ['c_movie', 60000, 200000, 'Xem phim', undefined],
      ['c_clothes', 150000, 600000, 'Mua đồ', undefined],
    ];
    const txs: Tx[] = [];
    const today = todayISO();
    for (let i = 0; i < 75; i++) {
      const day = addDays(today, -i);
      const n = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < n; j++) {
        const [cid, lo, hi, note, place] = demo[Math.floor(Math.random() * (j === 0 ? 5 : demo.length))];
        const amount = Math.round((lo + Math.random() * (hi - lo)) / 1000) * 1000;
        txs.push({ id: uid(), type: 'expense', amount, walletId: wallet.id, categoryId: pick(cid), date: day, note, place, tags: [] });
      }
    }
    for (let m = 0; m < 3; m++) {
      const dt = fromISO(today);
      dt.setMonth(dt.getMonth() - m);
      dt.setDate(5);
      txs.push({ id: uid(), type: 'income', amount: 15000000, walletId: wallet.id, categoryId: 'c_salary', date: toISO(dt), note: 'Lương tháng', tags: [] });
      dt.setDate(15);
      txs.push({ id: uid(), type: 'income', amount: 2000000, walletId: wallet.id, categoryId: 'c_side', date: toISO(dt), note: 'Làm thêm', tags: [] });
      dt.setDate(3);
      txs.push({ id: uid(), type: 'expense', amount: 3500000, walletId: wallet.id, categoryId: 'c_rent', date: toISO(dt), note: 'Tiền nhà', tags: [] });
    }
    const budgets: Budget[] = [
      { id: uid(), name: 'Ăn uống', categoryIds: ['c_food'], amount: 4000000, period: 'month' },
      { id: uid(), name: 'Di chuyển', categoryIds: ['c_transport'], amount: 1000000, period: 'month' },
      { id: uid(), name: 'Tổng chi tiêu', categoryIds: [], amount: 12000000, period: 'month' },
    ];
    const goals: Goal[] = [
      { id: uid(), name: 'Mua laptop', icon: 'laptop', color: COLORS[0], target: 25000000, deposits: [{ id: uid(), date: addDays(today, -20), amount: 5000000, note: '' }] },
    ];
    commit({
      ...d,
      txs: [...d.txs, ...txs],
      budgets: d.budgets.length ? d.budgets : budgets,
      goals: d.goals.length ? d.goals : goals,
    });
  },
};
