import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './icons';
import { Ctx, Tab } from './ctx';
import { actions, nextDueDate, useData } from './lib/store';
import { useT } from './lib/i18n';
import { diffDays, todayISO } from './lib/utils';
import type { Tx, TxFilter } from './types';
import { TxForm } from './components/TxForm';
import LockScreen from './components/LockScreen';
import Home from './pages/Home';
import Transactions from './pages/Transactions';
import Reports from './pages/Reports';
import Plan from './pages/Plan';
import Settings from './pages/Settings';

export default function App() {
  const d = useData();
  const t = useT();
  const s = d.settings;
  const [tab, setTab] = useState<Tab>('home');
  const [filter, setFilter] = useState<TxFilter>({});
  const [sheet, setSheet] = useState<{ tx?: Tx; prefill?: Partial<Tx> } | null>(null);
  const [locked, setLocked] = useState(!!s.pinHash);
  const [toast, setToast] = useState('');
  const hiddenAt = useRef(0);
  const toastTimer = useRef<number>();

  // Giao diện & ngôn ngữ
  useEffect(() => {
    const r = document.documentElement;
    if (s.theme === 'auto') r.removeAttribute('data-theme');
    else r.setAttribute('data-theme', s.theme);
    r.lang = s.lang;
    const dark = s.theme === 'dark' || (s.theme === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#17171A' : '#25262B');
  }, [s.theme, s.lang]);

  // Tự ghi giao dịch định kỳ + khóa lại khi ẩn app lâu
  useEffect(() => {
    actions.runRecurring();
    const onVis = () => {
      if (document.hidden) hiddenAt.current = Date.now();
      else {
        actions.runRecurring();
        if (getPin() && hiddenAt.current && Date.now() - hiddenAt.current > 60_000) setLocked(true);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const getPin = () => !!document.documentElement.dataset.pin;
  useEffect(() => {
    if (s.pinHash) document.documentElement.dataset.pin = '1';
    else {
      delete document.documentElement.dataset.pin;
      setLocked(false);
    }
  }, [s.pinHash]);

  // Nhắc hóa đơn (Notification API, mỗi ngày một lần)
  useEffect(() => {
    if (!s.notify || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const today = todayISO();
    if (s.lastNotified === today) return;
    const due = d.recurrings.filter((r) => {
      if (!r.active || r.autoRecord) return false;
      const dd = nextDueDate(r);
      return !!dd && diffDays(dd, today) <= r.remindDays;
    });
    if (due.length === 0) return;
    try {
      new Notification(t('app_name'), {
        body: due.map((r) => r.note || t('bill')).join(', '),
        icon: './icon-192.png',
      });
    } catch {
      /* ignore */
    }
    actions.setSettings({ lastNotified: today });
  }, [s.notify, d.recurrings]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2200);
  }, []);

  const ctx = useMemo(
    () => ({
      openTx: (o?: { tx?: Tx; prefill?: Partial<Tx> }) => setSheet(o ?? {}),
      goTx: (f: TxFilter) => {
        setFilter(f);
        setTab('tx');
        window.scrollTo(0, 0);
      },
      goTab: (x: Tab) => {
        setTab(x);
        window.scrollTo(0, 0);
      },
      toast: showToast,
      lock: () => setLocked(true),
    }),
    [showToast]
  );

  if (locked && s.pinHash) return <LockScreen onUnlock={() => setLocked(false)} />;

  const nav: { id: Tab; icon: string; label: string }[] = [
    { id: 'home', icon: 'dashboard', label: t('nav_home') },
    { id: 'tx', icon: 'list', label: t('nav_tx') },
    { id: 'reports', icon: 'chart', label: t('nav_reports') },
    { id: 'plan', icon: 'target', label: t('nav_plan') },
  ];

  return (
    <Ctx.Provider value={ctx}>
      <div className="app">
        <main>
          {tab === 'home' && <Home />}
          {tab === 'tx' && <Transactions filter={filter} setFilter={setFilter} />}
          {tab === 'reports' && <Reports />}
          {tab === 'plan' && <Plan />}
          {tab === 'settings' && <Settings />}
        </main>

        <nav className="bottom-nav">
          {nav.slice(0, 2).map((n) => (
            <button key={n.id} className={tab === n.id ? 'active' : ''} onClick={() => ctx.goTab(n.id)}>
              <Icon name={n.icon} size={24} />
              <small>{n.label}</small>
            </button>
          ))}
          <button className="fab" onClick={() => setSheet({})} aria-label={t('add_tx')}>
            <Icon name="plus" size={26} />
          </button>
          {nav.slice(2).map((n) => (
            <button key={n.id} className={tab === n.id ? 'active' : ''} onClick={() => ctx.goTab(n.id)}>
              <Icon name={n.icon} size={24} />
              <small>{n.label}</small>
            </button>
          ))}
        </nav>

        {sheet && <TxForm initial={sheet.tx} prefill={sheet.prefill} onClose={() => setSheet(null)} />}
        {toast && <div className="toast">{toast}</div>}
      </div>
    </Ctx.Provider>
  );
}
