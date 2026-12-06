import { useState } from 'react';
import { Icon } from '../icons';
import { invTotals } from '../lib/calc';
import { actions, useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { fmtDate, parseAmount, todayISO, uid } from '../lib/utils';
import type { InvKind, Investment } from '../types';
import { Empty, Field, IconBadge, Segmented, Sheet } from '../ui';

const KINDS: { v: InvKind; icon: string; color: string }[] = [
  { v: 'finance', icon: 'chart', color: '#5E6874' },
  { v: 'crypto', icon: 'coins', color: '#A07C2E' },
  { v: 'gold', icon: 'gem', color: '#B28F45' },
  { v: 'estate', icon: 'home', color: '#8A6335' },
  { v: 'business', icon: 'briefcase', color: '#6F5A3F' },
  { v: 'other', icon: 'box', color: '#7C7770' },
];
const kindOf = (k: InvKind) => KINDS.find((x) => x.v === k) ?? KINDS[5];

export default function Invest() {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const [edit, setEdit] = useState<Investment | null>(null);
  const [flow, setFlow] = useState<{ inv: Investment; type: 'in' | 'out' } | null>(null);
  const [val, setVal] = useState<Investment | null>(null);
  const all = d.investments.map((i) => ({ i, tt: invTotals(i) }));
  const sum = all.reduce(
    (a, x) => ({ inn: a.inn + x.tt.inn, out: a.out + x.tt.out, value: a.value + x.tt.value, pl: a.pl + x.tt.pl }),
    { inn: 0, out: 0, value: 0, pl: 0 }
  );
  const plCls = (n: number) => (n >= 0 ? 'pos' : 'danger');
  const sgn = (n: number) => (n > 0 ? '+' : '');

  return (
    <>
      <div className="grid2">
        <div className="card stat">
          <div className="small muted">{t('inv_total_value')}</div>
          <strong>{money(sum.value)}</strong>
          <div className="small muted">
            {t('inv_put_in')}: {money(sum.inn)}
          </div>
        </div>
        <div className="card stat">
          <div className="small muted">{t('inv_pl')}</div>
          <strong className={plCls(sum.pl)}>
            {sgn(sum.pl)}
            {money(sum.pl)}
          </strong>
          <div className="small muted">
            {t('inv_taken_out')}: {money(sum.out)}
          </div>
        </div>
      </div>
      {all.length === 0 && <Empty icon="growth" text={t('no_inv_hint')} />}
      {all.map(({ i, tt }) => {
        const k = kindOf(i.kind);
        return (
          <div key={i.id} className="card">
            <button className="plain-row" onClick={() => setEdit(i)}>
              <IconBadge icon={k.icon} color={k.color} />
              <div className="grow left">
                <strong>{i.name}</strong>
                <div className="small muted">
                  {t('ik_' + i.kind)}
                  {i.valueDate ? ` · ${fmtDate(i.valueDate, lang, false)}` : ''}
                </div>
              </div>
              <div className="right">
                <strong>{money(tt.value)}</strong>
                <div className={'small ' + plCls(tt.pl)}>
                  {sgn(tt.pl)}
                  {money(tt.pl)} ({sgn(tt.roi)}
                  {tt.roi.toFixed(1)}%)
                </div>
              </div>
            </button>
            <div className="debt-meta small muted">
              <span>
                {t('inv_in')}: {money(tt.inn)}
              </span>
              <span>
                {t('inv_out')}: {money(tt.out)}
              </span>
            </div>
            <div className="row gap" style={{ marginTop: 8, flexWrap: 'wrap' }}>
              <button className="btn mini primary" onClick={() => setFlow({ inv: i, type: 'in' })}>
                {t('inv_add_in')}
              </button>
              <button className="btn mini" onClick={() => setFlow({ inv: i, type: 'out' })}>
                {t('inv_add_out')}
              </button>
              <button className="btn mini" onClick={() => setVal(i)}>
                {t('inv_update_value')}
              </button>
            </div>
          </div>
        );
      })}
      <button className="btn primary block" onClick={() => setEdit({ id: uid(), name: '', kind: 'finance', color: kindOf('finance').color, note: '', flows: [] })}>
        + {t('add_inv')}
      </button>
      {edit && <InvForm initial={edit} onClose={() => setEdit(null)} />}
      {flow && <FlowForm inv={flow.inv} type={flow.type} onClose={() => setFlow(null)} />}
      {val && <ValueForm inv={val} onClose={() => setVal(null)} />}
    </>
  );
}

function WalletSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const d = useData();
  const t = useT();
  return (
    <Field label={t('link_wallet')} hint={t('link_wallet_hint')}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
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
  );
}

function InvForm({ initial, onClose }: { initial: Investment; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const isNew = !d.investments.some((x) => x.id === initial.id);
  const [name, setName] = useState(initial.name);
  const [kind, setKind] = useState<InvKind>(initial.kind);
  const [note, setNote] = useState(initial.note);
  return (
    <Sheet
      title={isNew ? t('add_inv') : t('edit_inv')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {!isNew && (
            <button
              className="btn danger"
              onClick={() => {
                if (confirm(t('confirm_delete'))) {
                  actions.deleteInvestment(initial.id);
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
              if (!name.trim()) return;
              actions.saveInvestment({ ...initial, name: name.trim(), kind, color: kindOf(kind).color, note: note.trim() });
              onClose();
            }}
          >
            {t('save')}
          </button>
        </div>
      }
    >
      <Field label={t('inv_name')}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="BTC, VN30, SJC…" />
      </Field>
      <div className="field-label">{t('inv_type')}</div>
      <div className="chips">
        {KINDS.map((k) => (
          <button key={k.v} className={'chip' + (kind === k.v ? ' on' : '')} onClick={() => setKind(k.v)}>
            <Icon name={k.icon} size={15} /> {t('ik_' + k.v)}
          </button>
        ))}
      </div>
      <Field label={t('note')}>
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      {!isNew && initial.flows.length > 0 && (
        <>
          <div className="section-title">{t('inv_history')}</div>
          {[...initial.flows]
            .sort((a, b) => (a.date < b.date ? 1 : -1))
            .map((f) => (
              <div key={f.id} className="list-row">
                <div className="grow">
                  <div>{f.type === 'in' ? t('inv_in') : t('inv_out')}{f.note ? ` · ${f.note}` : ''}</div>
                  <div className="small muted">{fmtDate(f.date, lang)}</div>
                </div>
                <strong className={f.type === 'in' ? 'exp' : 'pos'}>
                  {f.type === 'in' ? '−' : '+'}
                  {f.amount.toLocaleString()}
                </strong>
              </div>
            ))}
        </>
      )}
    </Sheet>
  );
}

function FlowForm({ inv, type: initType, onClose }: { inv: Investment; type: 'in' | 'out'; onClose: () => void }) {
  const t = useT();
  const [type, setType] = useState(initType);
  const [amountStr, setAmountStr] = useState('');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [walletId, setWalletId] = useState('');
  const amount = parseAmount(amountStr);
  return (
    <Sheet
      title={inv.name}
      onClose={onClose}
      footer={
        <button
          className="btn primary block"
          onClick={() => {
            if (!amount || amount <= 0) return;
            actions.addInvFlow(inv.id, type, amount, date, note.trim(), walletId || undefined);
            onClose();
          }}
        >
          {t('save')}
        </button>
      }
    >
      <Segmented
        value={type}
        onChange={setType}
        options={[
          { v: 'in', label: t('inv_add_in'), color: 'var(--c-expense)' },
          { v: 'out', label: t('inv_add_out'), color: 'var(--income)' },
        ]}
      />
      <Field label={t('amount')}>
        <input inputMode="decimal" autoFocus value={amountStr} onChange={(e) => setAmountStr(e.target.value)} placeholder="10tr" />
      </Field>
      <Field label={t('date')}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label={t('note')}>
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <WalletSelect value={walletId} onChange={setWalletId} />
    </Sheet>
  );
}

function ValueForm({ inv, onClose }: { inv: Investment; onClose: () => void }) {
  const t = useT();
  const [str, setStr] = useState(inv.value != null ? String(inv.value) : '');
  const v = parseAmount(str);
  return (
    <Sheet
      title={t('inv_update_value') + ' · ' + inv.name}
      onClose={onClose}
      footer={
        <button
          className="btn primary block"
          onClick={() => {
            if (v == null || v < 0) return;
            actions.saveInvestment({ ...inv, value: v, valueDate: todayISO() });
            onClose();
          }}
        >
          {t('save')}
        </button>
      }
    >
      <Field label={t('inv_value')}>
        <input inputMode="decimal" autoFocus value={str} onChange={(e) => setStr(e.target.value)} />
      </Field>
    </Sheet>
  );
}
