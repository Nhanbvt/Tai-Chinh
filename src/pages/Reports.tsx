import { useMemo, useState } from 'react';
import { Icon } from '../icons';
import { BarChart, Donut, Slice } from '../charts';
import { useApp } from '../ctx';
import { aggregateByRoot, catLabel, catMap, isCounted, isFoodCat, rootCat, totalsFor, txBase, txsInRange } from '../lib/calc';
import { CHART_COLORS } from '../lib/defaults';
import { useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { Range, addDays, daysIn, fmtCompact, fromISO, periodRange, shiftRef, todayISO, weekdayName } from '../lib/utils';
import type { PeriodKind } from '../types';
import { Empty, IconBadge, PeriodNav, Progress, Segmented, useTone } from '../ui';

type Tab = 'overview' | 'trend' | 'food';

export default function Reports() {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const app = useApp();
  const s = d.settings;
  const cm = catMap(d);
  const [kind, setKind] = useState<PeriodKind>('month');
  const [ref, setRef] = useState(todayISO());
  const [tab, setTab] = useState<Tab>('overview');
  const [flow, setFlow] = useState<'expense' | 'income'>('expense');

  const range = periodRange(kind, ref, s.monthStartDay, s.weekStart);
  const prevRange = periodRange(kind, shiftRef(kind, ref, -1, s.monthStartDay, s.weekStart), s.monthStartDay, s.weekStart);
  const txs = useMemo(() => txsInRange(d, range), [d, range.start, range.end]);
  const prevTxs = useMemo(() => txsInRange(d, prevRange), [d, prevRange.start, prevRange.end]);
  const totals = totalsFor(d, txs);
  const days = daysIn(range);
  const today = todayISO();
  const elapsed = today >= range.start && today <= range.end ? Math.max(1, daysIn({ start: range.start, end: today })) : days;

  const drill = (categoryId?: string) => app.goTx({ categoryId, kind, ref });

  return (
    <div className="page">
      <div className="page-head">
        <h1>{t('reports')}</h1>
      </div>
      <PeriodNav
        kind={kind}
        refDate={ref}
        onChange={(k, r) => {
          setKind(k);
          setRef(r);
        }}
      />
      <Segmented<Tab>
        value={tab}
        onChange={setTab}
        options={[
          { v: 'overview', label: t('overview') },
          { v: 'trend', label: t('trend') },
          { v: 'food', label: t('food') },
        ]}
      />

      {tab === 'overview' && (
        <Overview
          totals={totals}
          flow={flow}
          setFlow={setFlow}
          txs={txs}
          elapsed={elapsed}
          drill={drill}
        />
      )}
      {tab === 'trend' && <Trend kind={kind} ref_={ref} range={range} txs={txs} elapsed={elapsed} />}
      {tab === 'food' && <Food range={range} txs={txs} prevTxs={prevTxs} days={days} elapsed={elapsed} drill={drill} />}
    </div>
  );
}

function Overview({
  totals,
  flow,
  setFlow,
  txs,
  elapsed,
  drill,
}: {
  totals: { income: number; expense: number; net: number };
  flow: 'expense' | 'income';
  setFlow: (f: 'expense' | 'income') => void;
  txs: ReturnType<typeof txsInRange>;
  elapsed: number;
  drill: (id?: string) => void;
}) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const tone = useTone();
  const agg = aggregateByRoot(d, txs, flow);
  const total = flow === 'expense' ? totals.expense : totals.income;
  const slices: Slice[] = agg.map((a, i) => ({
    label: catLabel(a.cat, lang, t('uncategorized')),
    value: a.total,
    color: tone(CHART_COLORS[i % CHART_COLORS.length]),
  }));
  const rate = totals.income > 0 ? Math.round((totals.net / totals.income) * 100) : null;
  return (
    <>
      <div className="grid2">
        <div className="card stat">
          <div className="small muted">{t('income')}</div>
          <strong className="pos">{money(totals.income)}</strong>
        </div>
        <div className="card stat">
          <div className="small muted">{t('expense')}</div>
          <strong className="exp">{money(totals.expense)}</strong>
        </div>
        <div className="card stat">
          <div className="small muted">{t('net')}</div>
          <strong className={totals.net >= 0 ? 'pos' : 'exp'}>{money(totals.net)}</strong>
        </div>
        <div className="card stat">
          <div className="small muted">{t('savings_rate')}</div>
          <strong>{rate === null ? '—' : rate + '%'}</strong>
          <div className="small muted">
            {t('avg_per_day')}: {money(totals.expense / elapsed)}
          </div>
        </div>
      </div>

      <Segmented
        small
        value={flow}
        onChange={setFlow}
        options={[
          { v: 'expense', label: t('expense'), color: 'var(--c-expense)' },
          { v: 'income', label: t('income'), color: 'var(--c-income)' },
        ]}
      />

      {agg.length === 0 ? (
        <Empty icon="chart" text={t('no_data')} />
      ) : (
        <div className="card">
          <div className="center-row">
            <Donut data={slices} center={money(total)} sub={flow === 'expense' ? t('expense') : t('income')} />
          </div>
          {agg.map((a, i) => {
            const pct = total > 0 ? (a.total / total) * 100 : 0;
            return (
              <button key={a.id} className="cat-row" onClick={() => drill(a.id === '_none' ? undefined : a.id)}>
                <IconBadge icon={a.cat?.icon ?? 'box'} color={a.cat?.color ?? '#7C7770'} size={36} />
                <div className="grow">
                  <div className="row between">
                    <span>{slices[i].label}</span>
                    <strong>{money(a.total)}</strong>
                  </div>
                  <div className="row between small muted">
                    <span>
                      {a.count} {t('transactions_count')}
                    </span>
                    <span>{pct.toFixed(1)}%</span>
                  </div>
                  <Progress pct={pct} color={slices[i].color} />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

function Trend({
  kind,
  ref_,
  range,
  txs,
  elapsed,
}: {
  kind: PeriodKind;
  ref_: string;
  range: Range;
  txs: ReturnType<typeof txsInRange>;
  elapsed: number;
}) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const app = useApp();
  const s = d.settings;
  const cm = catMap(d);

  // 1) So sánh các kỳ gần nhất
  const periods = useMemo(() => {
    const n = kind === 'year' ? 5 : kind === 'week' ? 8 : 6;
    const out: { label: string; income: number; expense: number }[] = [];
    for (let i = n - 1; i >= 0; i--) {
      const r = periodRange(kind, shiftRef(kind, ref_, -i, s.monthStartDay, s.weekStart), s.monthStartDay, s.weekStart);
      const tt = totalsFor(d, txsInRange(d, r));
      const st = fromISO(r.start);
      const label = kind === 'year' ? String(st.getFullYear()) : kind === 'month' ? `T${st.getMonth() + 1}` : `${st.getDate()}/${st.getMonth() + 1}`;
      out.push({ label: lang === 'en' && kind === 'month' ? `${st.getMonth() + 1}` : label, income: tt.income, expense: tt.expense });
    }
    return out;
  }, [d, kind, ref_, lang]);

  // 2) Chi tiêu theo ngày (hoặc theo tháng nếu xem năm)
  const daily = useMemo(() => {
    const cmm = catMap(d);
    const arr: { label: string; v: number; date: string }[] = [];
    if (kind === 'year') {
      for (let m = 0; m < 12; m++) arr.push({ label: String(m + 1), v: 0, date: '' });
      for (const x of txs) {
        if (x.type === 'expense' && isCounted(x, cmm)) arr[fromISO(x.date).getMonth()].v += txBase(d, x);
      }
    } else {
      const n = daysIn(range);
      for (let i = 0; i < n; i++) {
        const dt = addDays(range.start, i);
        arr.push({ label: String(fromISO(dt).getDate()), v: 0, date: dt });
      }
      const idx = new Map(arr.map((a, i) => [a.date, i]));
      for (const x of txs) {
        if (x.type === 'expense' && isCounted(x, cmm)) {
          const i = idx.get(x.date);
          if (i !== undefined) arr[i].v += txBase(d, x);
        }
      }
    }
    return arr;
  }, [d, txs, kind, range.start, range.end]);

  const maxDay = daily.reduce((m, x) => (x.v > m.v ? x : m), daily[0] ?? { label: '', v: 0, date: '' });
  const biggest = txs
    .filter((x) => x.type === 'expense' && isCounted(x, cm))
    .sort((a, b) => txBase(d, b) - txBase(d, a))
    .slice(0, 5);
  const totalExp = daily.reduce((a, x) => a + x.v, 0);

  return (
    <>
      <div className="card">
        <h3>{t('income_vs_expense')}</h3>
        <BarChart groups={periods.map((p) => ({ label: p.label, a: p.expense, b: p.income }))} />
        <div className="legend">
          <span>
            <i style={{ background: 'var(--chart-exp)' }} /> {t('expense')}
          </span>
          <span>
            <i style={{ background: 'var(--gold)' }} /> {t('income')}
          </span>
        </div>
      </div>

      <div className="card">
        <h3>{kind === 'year' ? t('spend_by_month') : t('spend_by_day')}</h3>
        <BarChart
          groups={daily.map((x) => ({ label: x.label, a: x.v }))}
          colorA="var(--gold)"
          labelEvery={kind === 'year' ? 1 : daily.length > 20 ? 5 : daily.length > 10 ? 2 : 1}
        />
        <div className="grid2 small-gap">
          <div>
            <div className="small muted">{t('avg_per_day')}</div>
            <strong>{money(totalExp / elapsed)}</strong>
          </div>
          <div>
            <div className="small muted">{t('biggest_day')}</div>
            <strong>{maxDay && maxDay.v > 0 ? money(maxDay.v) : '—'}</strong>
            {maxDay?.date && maxDay.v > 0 && <div className="small muted">{weekdayName(maxDay.date, lang)} {maxDay.label}</div>}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>{t('top_expenses')}</h3>
        {biggest.length === 0 ? (
          <div className="muted small">{t('no_data')}</div>
        ) : (
          biggest.map((x) => {
            const c = x.categoryId ? cm.get(x.categoryId) : undefined;
            return (
              <button key={x.id} className="list-row btn-row" onClick={() => app.openTx({ tx: x })}>
                <IconBadge icon={c?.icon ?? 'box'} color={c?.color ?? '#7C7770'} size={36} />
                <div className="grow left">
                  <div>{x.note || catLabel(c, lang, t('uncategorized'))}</div>
                  <div className="small muted">{x.date}</div>
                </div>
                <strong className="exp">{money(txBase(d, x))}</strong>
              </button>
            );
          })
        )}
      </div>
    </>
  );
}

function Food({
  range,
  txs,
  prevTxs,
  days,
  elapsed,
  drill,
}: {
  range: Range;
  txs: ReturnType<typeof txsInRange>;
  prevTxs: ReturnType<typeof txsInRange>;
  days: number;
  elapsed: number;
  drill: (id?: string) => void;
}) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const app = useApp();
  const cm = catMap(d);
  const tone = useTone();
  const isFood = (x: (typeof txs)[number]) => x.type === 'expense' && isCounted(x, cm) && isFoodCat(cm, x.categoryId);
  const food = txs.filter(isFood);
  const prevFood = prevTxs.filter(isFood);
  const total = food.reduce((a, x) => a + txBase(d, x), 0);
  const prevTotal = prevFood.reduce((a, x) => a + txBase(d, x), 0);
  const allExp = totalsFor(d, txs).expense;
  const change = prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : null;
  const foodDays = new Set(food.map((x) => x.date)).size;

  const bySub = useMemo(() => {
    const m = new Map<string, number>();
    for (const x of food) {
      const k = x.categoryId ?? '_none';
      m.set(k, (m.get(k) ?? 0) + txBase(d, x));
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [food, d]);

  const byWeekday = useMemo(() => {
    const arr = new Array(7).fill(0) as number[];
    const cnt = new Array(7).fill(0) as number[];
    for (const x of food) arr[fromISO(x.date).getDay()] += txBase(d, x);
    // đếm số ngày mỗi thứ trong kỳ để tính trung bình
    for (let i = 0; i < days; i++) cnt[fromISO(addDays(range.start, i)).getDay()] += 1;
    const order = d.settings.weekStart === 1 ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
    const names = lang === 'vi' ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    return order.map((i) => ({ label: names[i], a: cnt[i] ? arr[i] / cnt[i] : 0 }));
  }, [food, days, range.start, d.settings.weekStart, lang]);

  const places = useMemo(() => {
    const m = new Map<string, { total: number; n: number }>();
    for (const x of food) {
      if (!x.place) continue;
      const k = x.place.trim();
      const cur = m.get(k) ?? { total: 0, n: 0 };
      cur.total += txBase(d, x);
      cur.n += 1;
      m.set(k, cur);
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 6);
  }, [food, d]);

  const topItems = useMemo(() => {
    const m = new Map<string, { total: number; n: number }>();
    for (const x of food) {
      const k = x.note.trim().toLowerCase();
      if (!k) continue;
      const cur = m.get(k) ?? { total: 0, n: 0 };
      cur.total += txBase(d, x);
      cur.n += 1;
      m.set(k, cur);
    }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 5);
  }, [food, d]);

  const foodBudget = d.budgets.find((b) => b.categoryIds.includes('c_food'));

  if (food.length === 0) return <Empty icon="food" text={t('no_food_data')} />;

  const slices: Slice[] = bySub.map(([id], i) => ({
    label: catLabel(cm.get(id), lang, t('uncategorized')),
    value: bySub[i][1],
    color: tone(CHART_COLORS[i % CHART_COLORS.length]),
  }));

  return (
    <>
      <div className="grid2">
        <div className="card stat">
          <div className="small muted">{t('food_total')}</div>
          <strong>{money(total)}</strong>
          {change !== null && (
            <div className={'small ' + (change > 0 ? 'exp' : 'pos')}>
              <Icon name={change > 0 ? 'arrowout' : 'arrowin'} size={13} className="inline-ic" /> {Math.abs(change)}% {t('vs_prev')}
            </div>
          )}
        </div>
        <div className="card stat">
          <div className="small muted">{t('share_of_spending')}</div>
          <strong>{allExp > 0 ? Math.round((total / allExp) * 100) : 0}%</strong>
          <div className="small muted">{food.length} {t('transactions_count')}</div>
        </div>
        <div className="card stat">
          <div className="small muted">{t('avg_per_day')}</div>
          <strong>{money(total / elapsed)}</strong>
        </div>
        <div className="card stat">
          <div className="small muted">{t('avg_per_meal')}</div>
          <strong>{money(total / food.length)}</strong>
          <div className="small muted">{foodDays} {t('days_with_food')}</div>
        </div>
      </div>

      {foodBudget && (
        <div className="card insight">
          <Icon name="target" size={20} />
          <span>{foodBudget.name}: {money(total)} / {money(foodBudget.amount)} ({Math.round((total / Math.max(foodBudget.amount, 1)) * 100)}%)</span>
        </div>
      )}

      <div className="card">
        <h3>{t('food_breakdown')}</h3>
        <div className="center-row">
          <Donut data={slices} center={money(total)} sub={t('food')} />
        </div>
        {bySub.map(([id, v], i) => {
          const c = cm.get(id);
          const pct = (v / total) * 100;
          return (
            <button key={id} className="cat-row" onClick={() => drill(id === '_none' ? undefined : id)}>
              <IconBadge icon={c?.icon ?? 'box'} color={c?.color ?? '#7C7770'} size={34} />
              <div className="grow">
                <div className="row between">
                  <span>{catLabel(c, lang, t('uncategorized'))}</span>
                  <strong>{money(v)}</strong>
                </div>
                <Progress pct={pct} color={slices[i].color} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="card">
        <h3>{t('food_by_weekday')}</h3>
        <BarChart groups={byWeekday} colorA="#f97316" height={150} />
      </div>

      {places.length > 0 && (
        <div className="card">
          <h3 className="h-ic">
            <Icon name="pin" size={18} /> {t('top_places')}
          </h3>
          {places.map(([name, v]) => (
            <div key={name} className="list-row">
              <div className="grow">
                <div>{name}</div>
                <div className="small muted">
                  {v.n}× · {money(v.total / v.n)} / {t('visit')}
                </div>
              </div>
              <strong>{money(v.total)}</strong>
            </div>
          ))}
        </div>
      )}

      {topItems.length > 0 && (
        <div className="card">
          <h3 className="h-ic">
            <Icon name="repeat" size={18} /> {t('frequent_items')}
          </h3>
          {topItems.map(([name, v]) => (
            <div key={name} className="list-row">
              <div className="grow">
                <div style={{ textTransform: 'capitalize' }}>{name}</div>
                <div className="small muted">{v.n}×</div>
              </div>
              <strong>{money(v.total)}</strong>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
