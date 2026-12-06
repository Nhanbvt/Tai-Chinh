import { createContext, useContext } from 'react';
import type { Tx, TxFilter } from './types';

export type Tab = 'home' | 'tx' | 'reports' | 'plan' | 'settings';

export interface AppCtx {
  openTx: (o?: { tx?: Tx; prefill?: Partial<Tx> }) => void;
  goTx: (f: TxFilter) => void;
  goTab: (t: Tab) => void;
  toast: (msg: string) => void;
  lock: () => void;
}

export const Ctx = createContext<AppCtx>({
  openTx: () => {},
  goTx: () => {},
  goTab: () => {},
  toast: () => {},
  lock: () => {},
});

export const useApp = () => useContext(Ctx);
