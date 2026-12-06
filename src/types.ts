export type Lang = 'vi' | 'en';
export type TxType = 'expense' | 'income' | 'transfer';
export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Wallet {
  id: string;
  name: string;
  icon: string;
  color: string;
  currency: string;
  initial: number;
  archived?: boolean;
  excludeFromTotal?: boolean;
}

export interface Category {
  id: string;
  name: string;
  nameEn?: string;
  icon: string;
  color: string;
  type: 'expense' | 'income';
  parentId?: string;
  isFood?: boolean; // chỉ đặt ở danh mục gốc, con kế thừa
  excluded?: boolean; // không tính vào báo cáo/ngân sách (tiết kiệm, nợ...)
}

export interface Tx {
  id: string;
  type: TxType;
  amount: number; // theo tiền tệ của ví nguồn
  walletId: string;
  toWalletId?: string; // chuyển khoản
  toAmount?: number; // số tiền nhận (khi khác tiền tệ)
  categoryId?: string;
  date: string; // yyyy-mm-dd
  note: string;
  place?: string;
  tags: string[];
  recurringId?: string;
}

export interface Budget {
  id: string;
  name: string;
  categoryIds: string[]; // rỗng = tất cả chi tiêu
  amount: number;
  period: 'month' | 'week';
  rollover?: boolean;
}

export interface GoalDeposit {
  id: string;
  date: string;
  amount: number; // âm = rút
  note: string;
}

export interface Goal {
  id: string;
  name: string;
  icon: string;
  color: string;
  target: number;
  deadline?: string;
  deposits: GoalDeposit[];
}

export interface Recurring {
  id: string;
  type: 'expense' | 'income';
  amount: number;
  walletId: string;
  categoryId?: string;
  note: string;
  frequency: Frequency;
  interval: number;
  startDate: string;
  endDate?: string;
  nextK: number; // chỉ số kỳ tiếp theo chưa ghi
  active: boolean;
  autoRecord: boolean; // true: tự ghi giao dịch; false: nhắc hóa đơn, bấm "Đã trả"
  remindDays: number;
}

export interface DebtPayment {
  id: string;
  date: string;
  amount: number; // tổng đã trả (gốc + lãi)
  interest?: number; // phần lãi trong khoản trả (không trừ vào dư nợ gốc)
  note: string;
}

export type DebtCat = 'person' | 'vehicle' | 'bank' | 'house' | 'land' | 'other';

export interface Debt {
  id: string;
  kind: 'borrow' | 'lend'; // borrow: mình đi vay (nợ người ta); lend: mình cho vay
  person: string;
  amount: number;
  date: string;
  due?: string;
  note: string;
  payments: DebtPayment[];
  cat?: DebtCat; // loại: người, xe, ngân hàng, nhà, đất...
  monthly?: number; // số tiền trả góp mỗi tháng
  payDay?: number; // ngày trả hằng tháng (1..28)
}

export type InvKind = 'finance' | 'crypto' | 'gold' | 'estate' | 'business' | 'other';

export interface InvFlow {
  id: string;
  date: string;
  type: 'in' | 'out'; // in: rót tiền vào khoản đầu tư; out: rút/thu về
  amount: number;
  note: string;
}

export interface Investment {
  id: string;
  name: string;
  kind: InvKind;
  color: string;
  value?: number; // giá trị hiện tại do người dùng cập nhật
  valueDate?: string;
  note: string;
  flows: InvFlow[];
}

export interface Settings {
  lang: Lang;
  theme: 'auto' | 'light' | 'dark';
  currency: string; // tiền tệ gốc
  rates: Record<string, number>; // 1 đơn vị ngoại tệ = ? tiền tệ gốc
  monthStartDay: number; // 1..28
  weekStart: 0 | 1; // 0 = CN, 1 = T2
  pinHash?: string;
  notify: boolean;
  lastNotified?: string;
  hideBalance: boolean;
}

export interface AppData {
  version: 1;
  wallets: Wallet[];
  categories: Category[];
  txs: Tx[];
  budgets: Budget[];
  goals: Goal[];
  recurrings: Recurring[];
  debts: Debt[];
  investments: Investment[];
  settings: Settings;
}

export type PeriodKind = 'week' | 'month' | 'year';

export interface TxFilter {
  q?: string;
  type?: TxType | 'all';
  walletId?: string;
  categoryId?: string; // gốc hoặc con
  tag?: string;
  kind?: PeriodKind;
  ref?: string;
}
