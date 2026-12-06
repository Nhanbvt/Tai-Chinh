import { useData } from './store';
import { fmtMoney } from './utils';
import { DICT } from './dict';
import type { Lang } from '../types';

export function tr(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const entry = DICT[key];
  let s = entry ? (lang === 'en' ? entry[1] : entry[0]) : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}

export function useT() {
  const lang = useData().settings.lang;
  return (key: string, vars?: Record<string, string | number>) => tr(lang, key, vars);
}

export function useLang(): Lang {
  return useData().settings.lang;
}

/** Hàm định dạng tiền theo cài đặt (mặc định: tiền tệ gốc) */
export function useMoney() {
  const s = useData().settings;
  return (n: number, cur?: string) => fmtMoney(n, cur ?? s.currency, s.lang);
}
