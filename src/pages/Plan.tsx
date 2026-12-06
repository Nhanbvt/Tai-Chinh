import { Icon } from '../icons';
import Debts from './Debts';
import Invest from './Invest';
import { useState } from 'react';
import { CategoryPicker } from '../components/TxForm';
import { useApp } from '../ctx';
import { budgetRange, budgetSpent, catLabel, catMap, debtRemaining, goalSaved } from '../lib/calc';
import { COLORS } from '../lib/defaults';
import { actions, nextDueDate, useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { addMonths, daysIn, diffDays, fmtDate, parseAmount, todayISO, uid } from '../lib/utils';
import type { Budget, Debt, Frequency, Goal, Recurring } from '../types';
import { ColorPicker, Empty, Field, IconBadge, IconPicker, Progress, Segmented, Sheet } from '../ui';

type Sub = 'budgets' | 'goals' | 'recurring' | 'debts' | 'invest';

export default function Plan() {
  const t = useT();
  const [sub, setSub] = useState<Sub>('budgets');
  return (
    <div className="page">
      <div className="page-head">
        <h1>{t('plan')}</h1>
      </div>
      <Segmented<Sub>
        small
        value={sub}
        onChange={setSub}
        options={[
          { v: 'budgets', label: t('budgets') },
          { v: 'goals', label: t('goals') },
          { v: 'recurring', label: t('recurring') },
          { v: 'debts', label: t('debts') },
          { v: 'invest', label: t('invest') },
        ]}
      />
      {sub === 'budgets' && <Budgets />}
      {sub === 'goals' && <Goals />}
      {sub === 'recurring' && <Recurrings />}
      {sub === 'debts' && <Debts />}
      {sub === 'invest' && <Invest />}
    </div>
  );
}

/* ───────────────────────── Ngân sách ───────────────────────── */

function Budgets() {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const app = useApp();
  const cm = catMap(d);
  const today = todayISO();
  const [edit, setEdit] = useState<Budget | null>(null);

  return (
    <>
      {d.budgets.length === 0 && <Empty icon="target" text={t('no_budget_hint')} />}
      {d.budgets.map((b) => {
        const spent = budgetSpent(d, b, today);
        const pct = b.amount > 0 ? (spent / b.amount) * 100 : 0;
        const r = budgetRange(b, d, today);
        const left = Math.max(1, diffDays(r.end, today) + 1);
        const remain = b.amount - spent;
        const first = b.categoryIds.length ? cm.get(b.categoryIds[0]) : undefined;
        return (
          <div key={b.id} className="card">
            <button className="plain-row" onClick={() => setEdit(b)}>
              <IconBadge icon={first?.icon ?? 'card'} color={first?.color ?? '#7C7770'} />
              <div className="grow left">
                <div className="row between">
                  <strong>{b.name}</strong>
                  <span className="small muted">{b.period === 'month' ? t('period_month') : t('period_week')}</span>
                </div>
                <div className="small muted">
                  {b.categoryIds.length ? b.categoryIds.map((id) => catLabel(cm.get(id), lang)).join(', ') : t('all_expenses')}
                </div>
              </div>
            </button>
            <div className="row between budget-nums">
              <span className={pct >= 100 ? 'danger' : ''}>{money(spent)}</span>
              <span className="muted">{money(b.amount)}</span>
            </div>
            <Progress pct={pct} warn={pct >= 100} color={pct >= 80 ? 'var(--warn)' : undefined} />
            <div className="small row between" style={{ marginTop: 6 }}>
              <span className={remain < 0 ? 'danger' : 'muted'}>
                {remain >= 0 ? t('remaining') : t('over')}: {money(Math.abs(remain))}
              </span>
              {remain > 0 && (
                <span className="muted">
                  {t('can_spend_per_day', { v: money(remain / left) })}
                </span>
              )}
            </div>
            {pct >= 100 ? (
              <div className="alert bad"><Icon name="alert" size={16} /> {t('budget_exceeded')}</div>
            ) : pct >= 80 ? (
              <div className="alert warn"><Icon name="bolt" size={16} /> {t('budget_near')}</div>
            ) : null}
            <button
              className="link-btn"
              onClick={() => app.goTx({ categoryId: b.categoryIds.length === 1 ? b.categoryIds[0] : undefined, kind: b.period, ref: today, type: 'expense' })}
            >
              {t('view_transactions')} <Icon name="next" size={14} />
            </button>
          </div>
        );
      })}
      <button
        className="btn primary block"
        onClick={() => setEdit({ id: uid(), name: '', categoryIds: [], amount: 0, period: 'month' })}
      >
        + {t('add_budget')}
      </button>
      {edit && <BudgetForm initial={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function BudgetForm({ initial, onClose }: { initial: Budget; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const isNew = !d.budgets.some((b) => b.id === initial.id);
  const [name, setName] = useState(initial.name);
  const [amountStr, setAmountStr] = useState(initial.amount ? String(initial.amount) : '');
  const [period, setPeriod] = useState(initial.period);
  const [ids, setIds] = useState<string[]>(initial.categoryIds);
  const roots = d.categories.filter((c) => c.type === 'expense' && !c.parentId && !c.excluded);
  const amount = parseAmount(amountStr);
  const toggle = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const save = () => {
    if (!amount || amount <= 0) return;
    const auto = ids.length === 1 ? catLabel(d.categories.find((c) => c.id === ids[0]), lang) : t('total_spending');
    actions.saveBudget({ ...initial, name: name.trim() || auto, amount, period, categoryIds: ids });
    onClose();
  };
  return (
    <Sheet
      title={isNew ? t('add_budget') : t('edit_budget')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {!isNew && (
            <button
              className="btn danger"
              onClick={() => {
                if (confirm(t('confirm_delete'))) {
                  actions.deleteBudget(initial.id);
                  onClose();
                }
              }}
            >
              {t('delete')}
            </button>
          )}
          <button className="btn primary grow" onClick={save}>
            {t('save')}
          </button>
        </div>
      }
    >
      <Field label={t('name')}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('budget_name_ph')} />
      </Field>
      <Field label={t('amount')} hint={amount ? undefined : t('amount_hint')}>
        <input inputMode="decimal" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} placeholder="4tr" />
      </Field>
      <Field label={t('period')}>
        <Segmented value={period} onChange={setPeriod} options={[{ v: 'month', label: t('period_month') }, { v: 'week', label: t('period_week') }]} />
      </Field>
      <div className="field-label">{t('budget_categories')}</div>
      <div className="hint">{t('budget_categories_hint')}</div>
      <div className="chips">
        {roots.map((c) => (
          <button key={c.id} className={'chip' + (ids.includes(c.id) ? ' on' : '')} onClick={() => toggle(c.id)}>
            {catLabel(c, lang)}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

/* ───────────────────────── Mục tiêu tiết kiệm ───────────────────────── */

function Goals() {
  const d = useData();
  const t = useT();
  const money = useMoney();
  const lang = useLang();
  const [edit, setEdit] = useState<Goal | null>(null);
  const [dep, setDep] = useState<{ g: Goal; sign: 1 | -1 } | null>(null);
  const today = todayISO();
  return (
    <>
      {d.goals.length === 0 && <Empty icon="piggy" text={t('no_goal_hint')} />}
      {d.goals.map((g) => {
        const saved = goalSaved(g);
        const pct = g.target > 0 ? (saved / g.target) * 100 : 0;
        const left = Math.max(0, g.target - saved);
        const monthsLeft = g.deadline ? Math.max(1, diffDays(g.deadline, today) / 30) : 0;
        return (
          <div key={g.id} className="card">
            <button className="plain-row" onClick={() => setEdit(g)}>
              <IconBadge icon={g.icon} color={g.color} />
              <div className="grow left">
                <strong>{g.name}</strong>
                <div className="small muted">
                  {g.deadline ? t('deadline') + ': ' + fmtDate(g.deadline, lang) : t('no_deadline')}
                </div>
              </div>
              <strong>{Math.round(pct)}%</strong>
            </button>
            <div className="row between budget-nums">
              <span>{money(saved)}</span>
              <span className="muted">{money(g.target)}</span>
            </div>
            <Progress pct={pct} color={g.color} />
            {left > 0 && g.deadline && g.deadline >= today && (
              <div className="small muted" style={{ marginTop: 6 }}>
                {t('goal_need_per_month', { v: money(left / monthsLeft) })}
              </div>
            )}
            {saved >= g.target && g.target > 0 && <div className="alert good"><Icon name="check" size={16} /> {t('goal_done')}</div>}
            <div className="row gap" style={{ marginTop: 8 }}>
              <button className="btn grow" onClick={() => setDep({ g, sign: 1 })}>
                + {t('deposit')}
              </button>
              <button className="btn" onClick={() => setDep({ g, sign: -1 })}>
                − {t('withdraw')}
              </button>
            </div>
          </div>
        );
      })}
      <button
        className="btn primary block"
        onClick={() => setEdit({ id: uid(), name: '', icon: 'target', color: COLORS[8], target: 0, deposits: [] })}
      >
        + {t('add_goal')}
      </button>
      {edit && <GoalForm initial={edit} onClose={() => setEdit(null)} />}
      {dep && <DepositForm goal={dep.g} sign={dep.sign} onClose={() => setDep(null)} />}
    </>
  );
}

function GoalForm({ initial, onClose }: { initial: Goal; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const isNew = !d.goals.some((g) => g.id === initial.id);
  const [name, setName] = useState(initial.name);
  const [icon, setIcon] = useState(initial.icon);
  const [color, setColor] = useState(initial.color);
  const [targetStr, setTargetStr] = useState(initial.target ? String(initial.target) : '');
  const [deadline, setDeadline] = useState(initial.deadline ?? '');
  const target = parseAmount(targetStr);
  return (
    <Sheet
      title={isNew ? t('add_goal') : t('edit_goal')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {!isNew && (
            <button
              className="btn danger"
              onClick={() => {
                if (confirm(t('confirm_delete'))) {
                  actions.deleteGoal(initial.id);
                  onClose();
                }
              }}
            >
              {t('delete')}
            </button>
          )}
          <button
            className="btn primary grow"
            onClick={() => {
              if (!name.trim() || !target || target <= 0) return;
              actions.saveGoal({ ...initial, name: name.trim(), icon, color, target, deadline: deadline || undefined });
              onClose();
            }}
          >
            {t('save')}
          </button>
        </div>
      }
    >
      <Field label={t('name')}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('goal_name_ph')} />
      </Field>
      <Field label={t('target_amount')}>
        <input inputMode="decimal" value={targetStr} onChange={(e) => setTargetStr(e.target.value)} placeholder="25tr" />
      </Field>
      <Field label={t('deadline')}>
        <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </Field>
      <div className="field-label">{t('icon')}</div>
      <IconPicker value={icon} onChange={setIcon} />
      <div className="field-label">{t('color')}</div>
      <ColorPicker value={color} onChange={setColor} />
      {!isNew && initial.deposits.length > 0 && (
        <>
          <div className="section-title">{t('history')}</div>
          {[...initial.deposits]
            .sort((a, b) => (a.date < b.date ? 1 : -1))
            .map((p) => (
              <div key={p.id} className="list-row">
                <div className="grow">
                  <div>{p.note || (p.amount > 0 ? t('deposit') : t('withdraw'))}</div>
                  <div className="small muted">{p.date}</div>
                </div>
                <strong className={p.amount >= 0 ? 'pos' : 'exp'}>{p.amount >= 0 ? '+' : ''}{p.amount.toLocaleString()}</strong>
              </div>
            ))}
        </>
      )}
    </Sheet>
  );
}

function DepositForm({ goal, sign, onClose }: { goal: Goal; sign: 1 | -1; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayISO());
  const [walletId, setWalletId] = useState('');
  const amount = parseAmount(amountStr);
  return (
    <Sheet
      title={(sign > 0 ? t('deposit') : t('withdraw')) + ' · ' + goal.name}
      onClose={onClose}
      footer={
        <button
          className="btn primary block"
          onClick={() => {
            if (!amount || amount <= 0) return;
            actions.depositGoal(goal.id, sign * amount, note.trim(), date, walletId || undefined);
            onClose();
          }}
        >
          {t('save')}
        </button>
      }
    >
      <Field label={t('amount')}>
        <input inputMode="decimal" autoFocus value={amountStr} onChange={(e) => setAmountStr(e.target.value)} placeholder="500k" />
      </Field>
      <Field label={t('date')}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label={t('note')}>
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <Field label={t('link_wallet')} hint={t('link_wallet_hint')}>
        <select value={walletId} onChange={(e) => setWalletId(e.target.value)}>
          <option value="">{t('dont_record')}</option>
          {d.wallets
            .filter((w) => !w.archived)
            .map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
        </select>
      </Field>
    </Sheet>
  );
}

/* ───────────────────────── Định kỳ & Hóa đơn ───────────────────────── */

function Recurrings() {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const cm = catMap(d);
  const today = todayISO();
  const [edit, setEdit] = useState<Recurring | null>(null);
  const sorted = [...d.recurrings].sort((a, b) => ((nextDueDate(a) ?? '9') < (nextDueDate(b) ?? '9') ? -1 : 1));
  return (
    <>
      {d.recurrings.length === 0 && <Empty icon="repeat" text={t('no_recurring_hint')} />}
      {sorted.map((r) => {
        const due = nextDueDate(r);
        const cat = r.categoryId ? cm.get(r.categoryId) : undefined;
        const left = due ? diffDays(due, today) : null;
        return (
          <div key={r.id} className={'card' + (r.active ? '' : ' dim')}>
            <button className="plain-row" onClick={() => setEdit(r)}>
              <IconBadge icon={cat?.icon ?? 'receipt'} color={cat?.color ?? '#A07C2E'} />
              <div className="grow left">
                <strong>{r.note || catLabel(cat, lang, t('bill'))}</strong>
                <div className="small muted">
                  {t('freq_' + r.frequency)}
                  {r.interval > 1 ? ` ×${r.interval}` : ''} · {r.autoRecord ? t('auto_record') : t('reminder_only')}
                </div>
                {due && (
                  <div className={'small ' + (left !== null && left < 0 && !r.autoRecord ? 'danger' : 'muted')}>
                    {t('next')}: {fmtDate(due, lang)}
                  </div>
                )}
              </div>
              <strong className={r.type === 'income' ? 'pos' : 'exp'}>{money(r.amount)}</strong>
            </button>
            {!r.autoRecord && due && r.active && (
              <div className="row gap" style={{ marginTop: 8 }}>
                <button className="btn mini primary" onClick={() => actions.payRecurring(r.id)}>
                  <Icon name="check" size={14} /> {t('mark_paid')}
                </button>
                <button className="btn mini" onClick={() => actions.skipRecurring(r.id)}>
                  {t('skip')}
                </button>
              </div>
            )}
          </div>
        );
      })}
      <button
        className="btn primary block"
        onClick={() =>
          setEdit({
            id: uid(),
            type: 'expense',
            amount: 0,
            walletId: d.wallets.find((w) => !w.archived)?.id ?? '',
            note: '',
            frequency: 'monthly',
            interval: 1,
            startDate: today,
            nextK: 0,
            active: true,
            autoRecord: false,
            remindDays: 3,
          })
        }
      >
        + {t('add_recurring')}
      </button>
      {edit && <RecurringForm initial={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function RecurringForm({ initial, onClose }: { initial: Recurring; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const cm = catMap(d);
  const isNew = !d.recurrings.some((r) => r.id === initial.id);
  const [type, setType] = useState(initial.type);
  const [amountStr, setAmountStr] = useState(initial.amount ? String(initial.amount) : '');
  const [catId, setCatId] = useState(initial.categoryId);
  const [walletId, setWalletId] = useState(initial.walletId);
  const [note, setNote] = useState(initial.note);
  const [freq, setFreq] = useState<Frequency>(initial.frequency);
  const [interval, setIntervalN] = useState(String(initial.interval));
  const [start, setStart] = useState(initial.startDate);
  const [end, setEnd] = useState(initial.endDate ?? '');
  const [auto, setAuto] = useState(initial.autoRecord);
  const [remind, setRemind] = useState(String(initial.remindDays));
  const [active, setActive] = useState(initial.active);
  const [pick, setPick] = useState(false);
  const amount = parseAmount(amountStr);
  const cat = catId ? cm.get(catId) : undefined;
  return (
    <Sheet
      title={isNew ? t('add_recurring') : t('edit_recurring')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {!isNew && (
            <button
              className="btn danger"
              onClick={() => {
                if (confirm(t('confirm_delete'))) {
                  actions.deleteRecurring(initial.id);
                  onClose();
                }
              }}
            >
              {t('delete')}
            </button>
          )}
          <button
            className="btn primary grow"
            onClick={() => {
              if (!amount || amount <= 0 || !walletId) return;
              const startChanged = start !== initial.startDate || freq !== initial.frequency;
              actions.saveRecurring({
                ...initial,
                type,
                amount,
                categoryId: catId,
                walletId,
                note: note.trim(),
                frequency: freq,
                interval: Math.max(1, parseInt(interval) || 1),
                startDate: start,
                endDate: end || undefined,
                autoRecord: auto,
                remindDays: Math.max(0, parseInt(remind) || 0),
                active,
                nextK: startChanged && !isNew ? 0 : initial.nextK,
              });
              if (auto) actions.runRecurring();
              onClose();
            }}
          >
            {t('save')}
          </button>
        </div>
      }
    >
      <Segmented
        value={type}
        onChange={(v) => {
          setType(v);
          setCatId(undefined);
        }}
        options={[
          { v: 'expense', label: t('expense'), color: 'var(--c-expense)' },
          { v: 'income', label: t('income'), color: 'var(--income)' },
        ]}
      />
      <Field label={t('note')}>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('recurring_name_ph')} />
      </Field>
      <Field label={t('amount')}>
        <input inputMode="decimal" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} placeholder="3tr5" />
      </Field>
      <Field label={t('category')}>
        <button type="button" className="select-btn" onClick={() => setPick(true)}>
          {cat ? (
            <>
              <IconBadge icon={cat.icon} color={cat.color} size={30} />
              <span>{catLabel(cat, lang)}</span>
            </>
          ) : (
            <span className="muted">{t('pick_category')}</span>
          )}
          <span className="chev"><Icon name="next" size={16} /></span>
        </button>
      </Field>
      <Field label={t('wallet')}>
        <select value={walletId} onChange={(e) => setWalletId(e.target.value)}>
          {d.wallets
            .filter((w) => !w.archived)
            .map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
        </select>
      </Field>
      <div className="row gap">
        <Field label={t('frequency')}>
          <select value={freq} onChange={(e) => setFreq(e.target.value as Frequency)}>
            <option value="daily">{t('freq_daily')}</option>
            <option value="weekly">{t('freq_weekly')}</option>
            <option value="monthly">{t('freq_monthly')}</option>
            <option value="yearly">{t('freq_yearly')}</option>
          </select>
        </Field>
        <Field label={t('every_n')}>
          <input inputMode="numeric" value={interval} onChange={(e) => setIntervalN(e.target.value)} />
        </Field>
      </div>
      <div className="row gap">
        <Field label={t('start_date')}>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </Field>
        <Field label={t('end_date')}>
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </Field>
      </div>
      <Field label={t('mode')}>
        <select value={auto ? 'auto' : 'remind'} onChange={(e) => setAuto(e.target.value === 'auto')}>
          <option value="remind">{t('reminder_only')}</option>
          <option value="auto">{t('auto_record')}</option>
        </select>
      </Field>
      {!auto && (
        <Field label={t('remind_days')}>
          <input inputMode="numeric" value={remind} onChange={(e) => setRemind(e.target.value)} />
        </Field>
      )}
      <label className="switch-row">
        <span>{t('active')}</span>
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
      </label>
      {pick && (
        <CategoryPicker
          type={type}
          value={catId}
          onClose={() => setPick(false)}
          onPick={(id) => {
            setCatId(id);
            setPick(false);
          }}
        />
      )}
    </Sheet>
  );
}
