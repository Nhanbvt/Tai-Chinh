import { useMemo } from 'react';
import { Icon, Logo } from '../icons';
import { useApp } from '../ctx';
import {
  aggregateByRoot,
  budgetSpent,
  catMap,
  isCounted,
  isFoodCat,
  totalBalance,
  totalsFor,
  txBase,
  txsInRange,
  walletBalance,
} from '../lib/calc';
import { actions, nextDueDate, useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { daysIn, diffDays, fmtDate, periodRange, todayISO } from '../lib/utils';
import { TxRow } from '../components/TxRow';
import { Empty, IconBadge, Progress } from '../ui';

export default function Home() {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const app = useApp();
  const today = todayISO();
  const s = d.settings;
  const range = periodRange('month', today, s.monthStartDay, s.weekStart);
  const monthTx = useMemo(() => txsInRange(d, range), [d, range.start, range.end]);
  const totals = totalsFor(d, monthTx);
  const cm = catMap(d);
  const balance = totalBalance(d);
  const live = d.wallets.filter((w) => !w.archived);
  const cashW = live.find((w) => w.id === 'w_cash') ?? live[0];
  const bankW = live.find((w) => w.id === 'w_bank') ?? live.find((w) => w.id !== cashW?.id);
  const hide = s.hideBalance;
  const mask = (v: string) => (hide ? '••••••' : v);

  const dayIdx = Math.max(1, diffDays(today, range.start) + 1);
  const foodTx = monthTx.filter((x) => x.type === 'expense' && isCounted(x, cm) && isFoodCat(cm, x.categoryId));
  const foodTotal = foodTx.reduce((a, x) => a + txBase(d, x), 0);
  const todaySpent = d.txs
    .filter((x) => x.date === today && x.type === 'expense' && isCounted(x, cm))
    .reduce((a, x) => a + txBase(d, x), 0);

  const budgets = d.budgets
    .map((b) => {
      const spent = budgetSpent(d, b, today);
      return { b, spent, pct: b.amount > 0 ? (spent / b.amount) * 100 : 0 };
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);

  const bills = d.recurrings
    .filter((r) => r.active && !r.autoRecord)
    .map((r) => ({ r, due: nextDueDate(r) }))
    .filter((x): x is { r: typeof x.r; due: string } => !!x.due && diffDays(x.due, today) <= Math.max(x.r.remindDays, 7))
    .sort((a, b) => (a.due < b.due ? -1 : 1));

  const recent = [...d.txs].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1)).slice(0, 6);
  const top = aggregateByRoot(d, monthTx, 'expense').slice(0, 1)[0];
  const hour = new Date().getHours();
  const greet = hour < 11 ? t('greet_morning') : hour < 18 ? t('greet_afternoon') : t('greet_evening');

  return (
    <div className="page">
      <div className="page-head">
        <div className="brand">
          <Logo size={36} />
          <div>
            <div className="muted small">{greet}</div>
            <h1>{t('app_name')}</h1>
          </div>
        </div>
        <div className="row">
          <button className="icon-btn ring" onClick={() => actions.setSettings({ hideBalance: !hide })} aria-label={t('hide_balance')} aria-pressed={hide}>
            <Icon name={hide ? 'eyeoff' : 'eye'} size={20} />
          </button>
          {s.pinHash && (
            <button className="icon-btn ring" onClick={app.lock} aria-label={t('lock_now')}>
              <Icon name="lock" size={20} />
            </button>
          )}
          <button className="icon-btn ring" onClick={() => app.goTab('settings')} aria-label={t('settings')}>
            <Icon name="sliders" size={20} />
          </button>
        </div>
      </div>

      <div className="hero card">
        <div className="small hero-label">{t('total_balance')}</div>
        <div className="hero-amount">{mask(money(balance))}</div>
        <div className="hero-grid">
          <div>
            <div className="small hero-label">{t('income')}</div>
            <div className="hero-sub">{mask(money(totals.income))}</div>
          </div>
          <div>
            <div className="small hero-label">{t('expense')}</div>
            <div className="hero-sub">{mask(money(totals.expense))}</div>
          </div>
          <div>
            <div className="small hero-label">{t('net')}</div>
            <div className="hero-sub">{mask(money(totals.net))}</div>
          </div>
        </div>
        <div className="small hero-label">
          {t('this_period')}: {fmtDate(range.start, lang, false)} – {fmtDate(range.end, lang, false)}
        </div>
      </div>

      <div className="scroll-x">
        {d.wallets
          .filter((w) => !w.archived)
          .map((w) => (
            <button key={w.id} className="wallet-chip" onClick={() => app.goTx({ walletId: w.id })}>
              <IconBadge icon={w.icon} color={w.color} size={34} />
              <div>
                <div className="small muted">{w.name}</div>
                <strong>{mask(money(walletBalance(d, w), w.currency))}</strong>
              </div>
            </button>
          ))}
      </div>

      {d.wallets.filter((w) => !w.archived).length >= 2 && (
        <div className="quick-transfer">
          <button className="btn" onClick={() => app.openTx({ prefill: { type: 'transfer', walletId: bankW?.id, toWalletId: cashW?.id } })}>
            <Icon name="arrowin" size={16} /> {t('bank_to_cash')}
          </button>
          <button className="btn" onClick={() => app.openTx({ prefill: { type: 'transfer', walletId: cashW?.id, toWalletId: bankW?.id } })}>
            <Icon name="arrowout" size={16} /> {t('cash_to_bank')}
          </button>
        </div>
      )}

      <div className="grid2">
        <div className="card stat">
          <div className="small muted">{t('spent_today')}</div>
          <strong>{mask(money(todaySpent))}</strong>
          <div className="small muted">
            {t('avg_per_day')}: {mask(money(totals.expense / dayIdx))}
          </div>
        </div>
        <button className="card stat link" onClick={() => app.goTab('reports')}>
          <div className="small muted stat-label">
            <Icon name="food" size={16} /> {t('food_this_period')}
          </div>
          <strong>{mask(money(foodTotal))}</strong>
          <div className="small muted">
            {t('avg_per_day')}: {mask(money(foodTotal / dayIdx))}
          </div>
        </button>
      </div>

      {bills.length > 0 && (
        <div className="card">
          <div className="card-head">
            <h3 className="h-ic">
              <Icon name="bell" size={18} /> {t('upcoming_bills')}
            </h3>
            <button className="link-btn" onClick={() => app.goTab('plan')}>
              {t('see_all')}
            </button>
          </div>
          {bills.map(({ r, due }) => {
            const left = diffDays(due, today);
            const cat = r.categoryId ? cm.get(r.categoryId) : undefined;
            return (
              <div key={r.id} className="list-row">
                <IconBadge icon={cat?.icon ?? 'receipt'} color={cat?.color ?? '#8A6335'} size={36} />
                <div className="grow">
                  <div className="tx-title">{r.note || cat?.name || t('bill')}</div>
                  <div className={'small ' + (left < 0 ? 'danger' : 'muted')}>
                    {left < 0 ? t('overdue_days', { n: -left }) : left === 0 ? t('due_today') : t('due_in_days', { n: left })} · {fmtDate(due, lang)}
                  </div>
                </div>
                <div className="right">
                  <strong>{money(r.amount)}</strong>
                  <div>
                    <button className="btn mini" onClick={() => actions.payRecurring(r.id)}>
                      {t('mark_paid')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <h3 className="h-ic">
            <Icon name="target" size={18} /> {t('budgets')}
          </h3>
          <button className="link-btn" onClick={() => app.goTab('plan')}>
            {t('see_all')}
          </button>
        </div>
        {budgets.length === 0 ? (
          <div className="muted small">{t('no_budget_hint')}</div>
        ) : (
          budgets.map(({ b, spent, pct }) => (
            <div key={b.id} className="budget-mini">
              <div className="row between">
                <span>{b.name}</span>
                <span className={'small ' + (pct >= 100 ? 'danger' : 'muted')}>
                  {money(spent)} / {money(b.amount)}
                </span>
              </div>
              <Progress pct={pct} warn={pct >= 100} color={pct >= 80 ? 'var(--warn)' : undefined} />
            </div>
          ))
        )}
      </div>

      {top && (
        <div className="card insight">
          <Icon name="bulb" size={20} />
          <span>{t('insight_top', { cat: top.cat ? (lang === 'en' && top.cat.nameEn ? top.cat.nameEn : top.cat.name) : t('uncategorized'), pct: Math.round((top.total / Math.max(totals.expense, 1)) * 100) })}</span>
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <h3>{t('recent_tx')}</h3>
          <button className="link-btn" onClick={() => app.goTab('tx')}>
            {t('see_all')}
          </button>
        </div>
        {recent.length === 0 ? (
          <Empty
            icon="receipt"
            text={t('no_tx_hint')}
            action={
              <div className="row gap center-row">
                <button className="btn primary" onClick={() => app.openTx()}>
                  {t('add_tx')}
                </button>
                <button className="btn" onClick={() => actions.loadDemo()}>
                  {t('load_demo')}
                </button>
              </div>
            }
          />
        ) : (
          recent.map((x) => <TxRow key={x.id} tx={x} onClick={() => app.openTx({ tx: x })} />)
        )}
      </div>
    </div>
  );
}
