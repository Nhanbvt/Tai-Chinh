import { useState } from 'react';
import { Icon } from '../icons';
import { debtRemaining, debtSchedule } from '../lib/calc';
import { actions, useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { diffDays, fmtDate, parseAmount, todayISO, uid } from '../lib/utils';
import type { Debt, DebtCat } from '../types';
import { Empty, Field, IconBadge, Progress, Segmented, Sheet } from '../ui';

const CATS: { v: DebtCat; icon: string; key: string }[] = [
  { v: 'person', icon: 'family', key: 'dc_person' },
  { v: 'vehicle', icon: 'car', key: 'dc_vehicle' },
  { v: 'bank', icon: 'bank', key: 'dc_bank' },
  { v: 'house', icon: 'home', key: 'dc_house' },
  { v: 'land', icon: 'pin', key: 'dc_land' },
  { v: 'other', icon: 'box', key: 'dc_other' },
];
const catIcon = (c?: DebtCat) => CATS.find((x) => x.v === c)?.icon ?? 'ledger';

type Tab = 'borrow' | 'lend';

export default function Debts() {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const today = todayISO();
  const [tab, setTab] = useState<Tab>('borrow');
  const [edit, setEdit] = useState<Debt | null>(null);
  const [pay, setPay] = useState<Debt | null>(null);
  const list = d.debts.filter((x) => x.kind === tab);
  const sum = (arr: Debt[]) => arr.reduce((a, x) => a + debtRemaining(x), 0);
  const owe = sum(d.debts.filter((x) => x.kind === 'borrow'));
  const owed = sum(d.debts.filter((x) => x.kind === 'lend'));
  const monthly = d.debts
    .filter((x) => x.kind === 'borrow')
    .reduce((a, x) => a + (debtSchedule(x)?.monthly ?? 0), 0);
  const active = list.filter((x) => debtRemaining(x) > 0);
  const done = list.filter((x) => debtRemaining(x) === 0);

  const card = (x: Debt) => {
    const rem = debtRemaining(x);
    const paid = x.amount - rem;
    const pct = x.amount > 0 ? (paid / x.amount) * 100 : 0;
    const sch = debtSchedule(x);
    const interest = x.payments.reduce((a, p) => a + (p.interest ?? 0), 0);
    const overdue = (x.due && rem > 0 && x.due < today) || (sch && sch.next < today);
    const color = x.kind === 'borrow' ? '#7A5A40' : '#A07C2E';
    return (
      <div key={x.id} className={'card' + (rem === 0 ? ' dim' : '')}>
        <button className="plain-row" onClick={() => setEdit(x)}>
          <IconBadge icon={catIcon(x.cat)} color={color} />
          <div className="grow left">
            <strong>{x.person}</strong>
            <div className="small muted">
              {x.cat ? t('dc_' + x.cat) + ' · ' : ''}
              {fmtDate(x.date, lang)}
              {x.due ? ` → ${fmtDate(x.due, lang)}` : ''}
            </div>
            {x.note && <div className="small muted">{x.note}</div>}
          </div>
          <div className="right">
            <strong>{money(rem)}</strong>
            <div className="small muted">/ {money(x.amount)}</div>
          </div>
        </button>
        <Progress pct={pct} color={x.kind === 'borrow' ? 'var(--danger)' : 'var(--gold)'} />
        <div className="debt-meta small muted">
          <span>
            {t('paid_so_far')}: {money(paid)}
          </span>
          {interest > 0 && (
            <span>
              {t('interest_paid')}: {money(interest)}
            </span>
          )}
        </div>
        {sch && (
          <div className={'debt-sched small' + (overdue ? ' danger' : '')}>
            <Icon name="calendar" size={14} /> {money(sch.monthly)}/{lang === 'en' ? 'mo' : 'tháng'} · {t('months_left', { n: sch.monthsLeft })} ·{' '}
            {t('next_pay')} {fmtDate(sch.next, lang)}
            {diffDays(sch.next, today) < 0 ? ' · ' + t('overdue') : ''}
            <div className="muted">
              {t('est_end')}: {sch.end.slice(5, 7)}/{sch.end.slice(0, 4)}
            </div>
          </div>
        )}
        {rem > 0 ? (
          <div className="row gap" style={{ marginTop: 8 }}>
            {sch && (
              <button
                className="btn mini primary"
                onClick={() => {
                  if (confirm(`${t('pay_installment')}: ${money(sch.monthly)}?`)) actions.payDebt(x.id, sch.monthly, today, '');
                }}
              >
                {t('pay_installment')}
              </button>
            )}
            <button className="btn mini" onClick={() => setPay(x)}>
              {x.kind === 'borrow' ? t('record_repay') : t('record_collect')}
            </button>
          </div>
        ) : (
          <div className="alert good">
            <Icon name="check" size={16} /> {t('settled')}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="grid2">
        <div className="card stat">
          <div className="small muted">{t('total_owe')}</div>
          <strong className="exp">{money(owe)}</strong>
          {monthly > 0 && (
            <div className="small muted">
              {t('monthly_due')}: {money(monthly)}
            </div>
          )}
        </div>
        <div className="card stat">
          <div className="small muted">{t('total_collect')}</div>
          <strong className="pos">{money(owed)}</strong>
        </div>
      </div>
      <Segmented<Tab>
        small
        value={tab}
        onChange={setTab}
        options={[
          { v: 'borrow', label: t('debt_repay_tab') },
          { v: 'lend', label: t('debt_collect_tab') },
        ]}
      />
      {list.length === 0 && <Empty icon="ledger" text={t('no_debt_hint')} />}
      {active.map(card)}
      {done.length > 0 && <div className="section-title">{t('settled')}</div>}
      {done.map(card)}
      <button
        className="btn primary block"
        onClick={() => setEdit({ id: uid(), kind: tab, cat: 'person', person: '', amount: 0, date: today, note: '', payments: [] })}
      >
        + {t('add_debt')}
      </button>
      {edit && <DebtForm initial={edit} onClose={() => setEdit(null)} />}
      {pay && <DebtPay debt={pay} onClose={() => setPay(null)} />}
    </>
  );
}

function DebtForm({ initial, onClose }: { initial: Debt; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const isNew = !d.debts.some((x) => x.id === initial.id);
  const [kind, setKind] = useState(initial.kind);
  const [cat, setCat] = useState<DebtCat>(initial.cat ?? 'person');
  const [person, setPerson] = useState(initial.person);
  const [amountStr, setAmountStr] = useState(initial.amount ? String(initial.amount) : '');
  const [monthlyStr, setMonthlyStr] = useState(initial.monthly ? String(initial.monthly) : '');
  const [payDay, setPayDay] = useState(initial.payDay ? String(initial.payDay) : '');
  const [date, setDate] = useState(initial.date);
  const [due, setDue] = useState(initial.due ?? '');
  const [note, setNote] = useState(initial.note);
  const [walletId, setWalletId] = useState('');
  const amount = parseAmount(amountStr);
  const monthly = monthlyStr.trim() ? parseAmount(monthlyStr) : null;
  return (
    <Sheet
      title={isNew ? t('add_debt') : t('edit_debt')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {!isNew && (
            <button
              className="btn danger"
              onClick={() => {
                if (confirm(t('confirm_delete'))) {
                  actions.deleteDebt(initial.id);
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
              if (!person.trim() || !amount || amount <= 0) return;
              const pd = Math.min(28, Math.max(1, Math.round(Number(payDay) || 0)));
              actions.saveDebt(
                {
                  ...initial,
                  kind,
                  cat,
                  person: person.trim(),
                  amount,
                  date,
                  due: due || undefined,
                  note: note.trim(),
                  monthly: monthly && monthly > 0 ? monthly : undefined,
                  payDay: monthly && monthly > 0 && payDay ? pd : undefined,
                },
                isNew ? walletId || undefined : undefined
              );
              onClose();
            }}
          >
            {t('save')}
          </button>
        </div>
      }
    >
      <Segmented
        value={kind}
        onChange={setKind}
        options={[
          { v: 'borrow', label: t('i_borrowed'), color: 'var(--c-expense)' },
          { v: 'lend', label: t('i_lent'), color: 'var(--income)' },
        ]}
      />
      <div className="field-label">{t('debt_type')}</div>
      <div className="chips">
        {CATS.map((c) => (
          <button key={c.v} className={'chip' + (cat === c.v ? ' on' : '')} onClick={() => setCat(c.v)}>
            <Icon name={c.icon} size={15} /> {t(c.key)}
          </button>
        ))}
      </div>
      <Field label={t('debt_name')}>
        <input value={person} onChange={(e) => setPerson(e.target.value)} />
      </Field>
      <Field label={t('amount')}>
        <input inputMode="decimal" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} placeholder="500tr" />
      </Field>
      <div className="row gap">
        <Field label={t('monthly_pay')} hint={t('monthly_hint')}>
          <input inputMode="decimal" value={monthlyStr} onChange={(e) => setMonthlyStr(e.target.value)} placeholder="10tr" />
        </Field>
        <Field label={t('pay_day')}>
          <input inputMode="numeric" value={payDay} onChange={(e) => setPayDay(e.target.value.replace(/\D/g, '').slice(0, 2))} placeholder="5" />
        </Field>
      </div>
      <div className="row gap">
        <Field label={t('date')}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label={t('due_date')}>
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </Field>
      </div>
      <Field label={t('note')}>
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      {isNew && (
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
      )}
      {!isNew && initial.payments.length > 0 && (
        <>
          <div className="section-title">{t('history')}</div>
          {initial.payments.map((p) => (
            <div key={p.id} className="list-row">
              <div className="grow">
                <div>{p.note || (initial.kind === 'borrow' ? t('record_repay') : t('record_collect'))}</div>
                <div className="small muted">
                  {p.date}
                  {p.interest ? ` · ${t('interest_part')}: ${p.interest.toLocaleString()}` : ''}
                </div>
              </div>
              <strong>{p.amount.toLocaleString()}</strong>
            </div>
          ))}
        </>
      )}
    </Sheet>
  );
}

function DebtPay({ debt, onClose }: { debt: Debt; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const money = useMoney();
  const rem = debtRemaining(debt);
  const sch = debtSchedule(debt);
  const [amountStr, setAmountStr] = useState(String(sch ? sch.monthly : rem));
  const [interestStr, setInterestStr] = useState('');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [walletId, setWalletId] = useState('');
  const amount = parseAmount(amountStr);
  const interest = interestStr.trim() ? parseAmount(interestStr) ?? 0 : 0;
  return (
    <Sheet
      title={(debt.kind === 'borrow' ? t('record_repay') : t('record_collect')) + ' · ' + debt.person}
      onClose={onClose}
      footer={
        <button
          className="btn primary block"
          onClick={() => {
            if (!amount || amount <= 0) return;
            // phần gốc tối đa bằng dư nợ; lãi tính thêm ngoài dư nợ
            const intr = Math.max(0, Math.min(interest, amount));
            const principal = Math.min(amount - intr, rem);
            actions.payDebt(debt.id, principal + intr, date, note.trim(), walletId || undefined, intr);
            onClose();
          }}
        >
          {t('save')}
        </button>
      }
    >
      <div className="hint">
        {t('principal_left')}: {money(rem)}
      </div>
      <Field label={t('amount')}>
        <input inputMode="decimal" autoFocus value={amountStr} onChange={(e) => setAmountStr(e.target.value)} />
      </Field>
      {debt.kind === 'borrow' && (
        <Field label={t('interest_part')} hint={t('interest_hint')}>
          <input inputMode="decimal" value={interestStr} onChange={(e) => setInterestStr(e.target.value)} placeholder="0" />
        </Field>
      )}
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
