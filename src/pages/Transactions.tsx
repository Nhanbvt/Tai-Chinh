import { useMemo } from 'react';
import { Icon } from '../icons';
import { useApp } from '../ctx';
import { catLabel, catMap, matchesFilter, totalsFor, txBase } from '../lib/calc';
import { useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { fmtDate, inRange, periodRange, todayISO, weekdayName } from '../lib/utils';
import type { Tx, TxFilter } from '../types';
import { TxRow } from '../components/TxRow';
import { Empty, PeriodNav, Segmented } from '../ui';

export default function Transactions({ filter, setFilter }: { filter: TxFilter; setFilter: (f: TxFilter) => void }) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const app = useApp();
  const cm = catMap(d);
  const s = d.settings;
  const kind = filter.kind ?? 'month';
  const ref = filter.ref ?? todayISO();
  const range = periodRange(kind, ref, s.monthStartDay, s.weekStart);
  const searching = !!filter.q?.trim();

  const list = useMemo(
    () =>
      d.txs
        .filter((x) => (searching ? true : inRange(x.date, range)) && matchesFilter(d, x, filter, cm))
        .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1)),
    [d, filter, range.start, range.end, searching]
  );

  const totals = totalsFor(d, list);
  const groups = useMemo(() => {
    const m = new Map<string, Tx[]>();
    for (const x of list) {
      const arr = m.get(x.date);
      if (arr) arr.push(x);
      else m.set(x.date, [x]);
    }
    return [...m.entries()];
  }, [list]);

  const roots = d.categories.filter((c) => !c.parentId);
  const hasFilter = !!(filter.walletId || filter.categoryId || filter.tag || (filter.type && filter.type !== 'all') || filter.q);
  const catSel = filter.categoryId ? cm.get(filter.categoryId) : undefined;

  return (
    <div className="page">
      <div className="page-head">
        <h1>{t('transactions')}</h1>
      </div>

      <PeriodNav kind={kind} refDate={ref} onChange={(k, r) => setFilter({ ...filter, kind: k, ref: r })} />

      <div className="search">
        <Icon name="search" size={18} className="muted" />
        <input
          type="search"
          placeholder={t('search_ph')}
          value={filter.q ?? ''}
          onChange={(e) => setFilter({ ...filter, q: e.target.value })}
        />
      </div>
      {searching && <div className="hint">{t('searching_all')}</div>}

      <Segmented
        small
        value={(filter.type ?? 'all') as 'all' | 'expense' | 'income' | 'transfer'}
        onChange={(v) => setFilter({ ...filter, type: v })}
        options={[
          { v: 'all', label: t('all') },
          { v: 'expense', label: t('expense') },
          { v: 'income', label: t('income') },
          { v: 'transfer', label: t('transfer') },
        ]}
      />

      <div className="row gap filters">
        <select value={filter.walletId ?? ''} onChange={(e) => setFilter({ ...filter, walletId: e.target.value || undefined })}>
          <option value="">{t('all_wallets')}</option>
          {d.wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        <select value={filter.categoryId ?? ''} onChange={(e) => setFilter({ ...filter, categoryId: e.target.value || undefined })}>
          <option value="">{t('all_categories')}</option>
          {roots.map((c) => (
            <option key={c.id} value={c.id}>
              {catLabel(c, lang)}
            </option>
          ))}
          {catSel?.parentId && <option value={catSel.id}>— {catLabel(catSel, lang)}</option>}
        </select>
      </div>

      {(filter.tag || hasFilter) && (
        <div className="chips">
          {filter.tag && (
            <button className="chip on" onClick={() => setFilter({ ...filter, tag: undefined })}>
              #{filter.tag} <Icon name="close" size={12} />
            </button>
          )}
          {hasFilter && (
            <button className="chip" onClick={() => setFilter({ kind, ref })}>
              {t('clear_filters')}
            </button>
          )}
        </div>
      )}

      <div className="summary-bar">
        <div>
          <span className="small muted">{t('income')}</span>
          <strong className="pos">{money(totals.income)}</strong>
        </div>
        <div>
          <span className="small muted">{t('expense')}</span>
          <strong className="exp">{money(totals.expense)}</strong>
        </div>
        <div>
          <span className="small muted">{t('net')}</span>
          <strong>{money(totals.net)}</strong>
        </div>
      </div>

      {groups.length === 0 ? (
        <Empty icon="receipt" text={t('no_results')} />
      ) : (
        groups.map(([date, items]) => {
          const dt = totalsFor(d, items);
          return (
            <div key={date} className="day-group">
              <div className="day-head">
                <div>
                  <strong>{weekdayName(date, lang)}</strong> <span className="muted small">{fmtDate(date, lang)}</span>
                </div>
                <div className="small muted">
                  {dt.income > 0 && <span className="pos">+{money(dt.income)} </span>}
                  {dt.expense > 0 && <span className="exp">−{money(dt.expense)}</span>}
                </div>
              </div>
              <div className="card flush">
                {items.map((x) => (
                  <TxRow key={x.id} tx={x} onClick={() => app.openTx({ tx: x })} />
                ))}
              </div>
            </div>
          );
        })
      )}
      <div className="muted small center">
        {list.length} {t('transactions_count')}
        {list.length > 0 && ` · ${t('total')}: ${money(list.reduce((a, x) => a + (x.type === 'transfer' ? 0 : txBase(d, x)), 0))}`}
      </div>
    </div>
  );
}
