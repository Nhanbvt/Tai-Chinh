import { useMemo, useState } from 'react';
import { Icon } from '../icons';
import { catLabel, catMap, walletOf } from '../lib/calc';
import { actions, useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { parseAmount, todayISO, uid } from '../lib/utils';
import type { Frequency, Tx, TxType } from '../types';
import { Field, IconBadge, Segmented, Sheet } from '../ui';

const QUICK = [10000, 20000, 50000, 100000, 200000, 500000];

export function CategoryPicker({
  type,
  value,
  onPick,
  onClose,
}: {
  type: 'expense' | 'income';
  value?: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const roots = d.categories.filter((c) => c.type === type && !c.parentId);
  const recent = useMemo(() => {
    const seen: string[] = [];
    const sorted = [...d.txs].filter((x) => x.type === type && x.categoryId).sort((a, b) => (a.date < b.date ? 1 : -1));
    for (const x of sorted) {
      if (x.categoryId && !seen.includes(x.categoryId)) seen.push(x.categoryId);
      if (seen.length >= 6) break;
    }
    return seen;
  }, [d.txs, type]);
  const cm = catMap(d);
  return (
    <Sheet title={t('pick_category')} onClose={onClose} tall>
      {recent.length > 0 && (
        <>
          <div className="section-title">{t('recent')}</div>
          <div className="chips">
            {recent.map((id) => {
              const c = cm.get(id);
              if (!c) return null;
              return (
                <button key={id} className={'chip' + (value === id ? ' on' : '')} onClick={() => onPick(id)}>
                  <Icon name={c.icon} size={15} /> {catLabel(c, lang)}
                </button>
              );
            })}
          </div>
        </>
      )}
      {roots.map((root) => {
        const kids = d.categories.filter((c) => c.parentId === root.id);
        return (
          <div key={root.id} className="cat-group">
            <button className={'cat-root' + (value === root.id ? ' on' : '')} onClick={() => onPick(root.id)}>
              <IconBadge icon={root.icon} color={root.color} size={34} />
              <span>{catLabel(root, lang)}</span>
            </button>
            {kids.length > 0 && (
              <div className="chips">
                {kids.map((k) => (
                  <button key={k.id} className={'chip' + (value === k.id ? ' on' : '')} onClick={() => onPick(k.id)}>
                    <Icon name={k.icon} size={15} /> {catLabel(k, lang)}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </Sheet>
  );
}

export function TxForm({
  initial,
  prefill,
  onClose,
}: {
  initial?: Tx;
  prefill?: Partial<Tx>;
  onClose: () => void;
}) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const cm = catMap(d);
  const wallets = d.wallets.filter((w) => !w.archived || w.id === initial?.walletId || w.id === initial?.toWalletId);
  const lastWallet = (() => {
    try {
      return localStorage.getItem('chitieu.lastWallet') || '';
    } catch {
      return '';
    }
  })();
  const defaultWallet = wallets.find((w) => w.id === lastWallet)?.id ?? wallets[0]?.id ?? '';

  const src = initial ?? prefill ?? {};
  const [type, setType] = useState<TxType>(src.type ?? 'expense');
  const [amountStr, setAmountStr] = useState(src.amount ? String(src.amount) : '');
  const [catId, setCatId] = useState<string | undefined>(src.categoryId);
  const [walletId, setWalletId] = useState(src.walletId ?? defaultWallet);
  const [toWalletId, setToWalletId] = useState(src.toWalletId ?? wallets.find((w) => w.id !== (src.walletId ?? defaultWallet))?.id ?? '');
  const [toAmountStr, setToAmountStr] = useState(src.toAmount ? String(src.toAmount) : '');
  const [date, setDate] = useState(src.date ?? todayISO());
  const [note, setNote] = useState(src.note ?? '');
  const [place, setPlace] = useState(src.place ?? '');
  const [tagsStr, setTagsStr] = useState((src.tags ?? []).join(', '));
  const [freq, setFreq] = useState<'' | Frequency>('');
  const [pickCat, setPickCat] = useState(false);
  const [err, setErr] = useState('');

  const amount = parseAmount(amountStr);
  const isExpr = amountStr.trim() !== '' && amount !== null && String(amount) !== amountStr.trim();
  const fromW = walletOf(d, walletId);
  const toW = walletOf(d, toWalletId);
  const crossCur = type === 'transfer' && fromW && toW && fromW.currency !== toW.currency;
  const cat = catId ? cm.get(catId) : undefined;
  const places = useMemo(() => {
    const s = new Set<string>();
    for (const x of d.txs) if (x.place) s.add(x.place);
    return [...s].slice(0, 80);
  }, [d.txs]);

  const switchType = (v: TxType) => {
    setType(v);
    if (v === 'transfer') setCatId(undefined);
    else if (cat && cat.type !== v) setCatId(undefined);
  };

  const build = (): Tx | null => {
    if (!amount || amount <= 0) {
      setErr(t('err_amount'));
      return null;
    }
    if (!walletId) {
      setErr(t('err_wallet'));
      return null;
    }
    if (type === 'transfer') {
      if (!toWalletId || toWalletId === walletId) {
        setErr(t('err_transfer'));
        return null;
      }
    } else if (!catId) {
      setErr(t('err_category'));
      return null;
    }
    const toAmount = crossCur ? parseAmount(toAmountStr) ?? undefined : undefined;
    return {
      id: initial?.id ?? uid(),
      type,
      amount,
      walletId,
      toWalletId: type === 'transfer' ? toWalletId : undefined,
      toAmount,
      categoryId: type === 'transfer' ? undefined : catId,
      date,
      note: note.trim(),
      place: place.trim() || undefined,
      tags: tagsStr
        .split(/[,#]/)
        .map((x) => x.trim())
        .filter(Boolean),
      recurringId: initial?.recurringId,
    };
  };

  const persist = (tx: Tx) => {
    try {
      localStorage.setItem('chitieu.lastWallet', tx.walletId);
    } catch {
      /* ignore */
    }
    if (!initial && freq && type !== 'transfer') {
      const rid = uid();
      actions.saveRecurring({
        id: rid,
        type,
        amount: tx.amount,
        walletId: tx.walletId,
        categoryId: tx.categoryId,
        note: tx.note,
        frequency: freq,
        interval: 1,
        startDate: tx.date,
        nextK: 1,
        active: true,
        autoRecord: true,
        remindDays: 0,
      });
      tx = { ...tx, recurringId: rid };
    }
    actions.saveTx(tx);
  };

  const save = (again: boolean) => {
    const tx = build();
    if (!tx) return;
    persist(tx);
    if (again && !initial) {
      setAmountStr('');
      setNote('');
      setPlace('');
      setErr('');
    } else onClose();
  };

  const remove = () => {
    if (initial && confirm(t('confirm_delete'))) {
      actions.deleteTx(initial.id);
      onClose();
    }
  };

  const dup = () => {
    const tx = build();
    if (!tx) return;
    actions.saveTx({ ...tx, id: uid(), date: todayISO(), recurringId: undefined });
    onClose();
  };

  const typeColor = type === 'expense' ? 'var(--c-expense)' : type === 'income' ? 'var(--income)' : 'var(--c-transfer)';

  return (
    <Sheet
      title={initial ? t('edit_tx') : t('add_tx')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {initial ? (
            <>
              <button className="btn danger" onClick={remove}>
                {t('delete')}
              </button>
              <button className="btn" onClick={dup}>
                {t('duplicate')}
              </button>
            </>
          ) : (
            <button className="btn" onClick={() => save(true)}>
              {t('save_add_more')}
            </button>
          )}
          <button className="btn primary grow" onClick={() => save(false)}>
            {t('save')}
          </button>
        </div>
      }
    >
      <Segmented<TxType>
        value={type}
        onChange={switchType}
        options={[
          { v: 'expense', label: t('expense'), color: 'var(--c-expense)' },
          { v: 'income', label: t('income'), color: 'var(--income)' },
          { v: 'transfer', label: t('transfer'), color: 'var(--c-transfer)' },
        ]}
      />

      <div className="amount-box" style={{ borderColor: typeColor }}>
        <input
          className="amount-input"
          inputMode="decimal"
          autoFocus={!initial}
          placeholder="0"
          value={amountStr}
          onChange={(e) => {
            setAmountStr(e.target.value);
            setErr('');
          }}
          style={{ color: typeColor }}
        />
        <span className="amount-cur">{fromW?.currency ?? d.settings.currency}</span>
      </div>
      <div className="hint center">
        {amount !== null && amount > 0 ? (isExpr ? '= ' : '') + money(amount, fromW?.currency) : t('amount_hint')}
      </div>
      <div className="chips quick">
        {QUICK.map((v) => (
          <button key={v} className="chip" onClick={() => setAmountStr(String((amount ?? 0) + v))}>
            +{v >= 1000 ? v / 1000 + 'k' : v}
          </button>
        ))}
        <button className="chip" onClick={() => setAmountStr('')} aria-label={t('clear')}>
          <Icon name="close" size={14} />
        </button>
      </div>

      {type !== 'transfer' && (
        <Field label={t('category')}>
          <button type="button" className="select-btn" onClick={() => setPickCat(true)}>
            {cat ? (
              <>
                <IconBadge icon={cat.icon} color={cat.color} size={30} />
                <span>
                  {cat.parentId ? catLabel(cm.get(cat.parentId), lang) + ' / ' : ''}
                  {catLabel(cat, lang)}
                </span>
              </>
            ) : (
              <span className="muted">{t('pick_category')}</span>
            )}
            <Icon name="next" size={18} className="chev" />
          </button>
        </Field>
      )}

      <div className="row gap">
        <Field label={type === 'transfer' ? t('from_wallet') : t('wallet')}>
          <select value={walletId} onChange={(e) => setWalletId(e.target.value)}>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </Field>
        {type === 'transfer' && (
          <Field label={t('to_wallet')}>
            <select value={toWalletId} onChange={(e) => setToWalletId(e.target.value)}>
              {wallets
                .filter((w) => w.id !== walletId)
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
            </select>
          </Field>
        )}
      </div>

      {crossCur && (
        <Field label={t('received_amount') + ' (' + toW?.currency + ')'}>
          <input inputMode="decimal" value={toAmountStr} onChange={(e) => setToAmountStr(e.target.value)} placeholder="0" />
        </Field>
      )}

      <Field label={t('date')}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>

      <Field label={t('note')}>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('note_ph')} />
      </Field>

      {type === 'expense' && (
        <Field label={t('place')}>
          <input list="places" value={place} onChange={(e) => setPlace(e.target.value)} placeholder={t('place_ph')} />
          <datalist id="places">
            {places.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
      )}

      <Field label={t('tags')} hint={t('tags_hint')}>
        <input value={tagsStr} onChange={(e) => setTagsStr(e.target.value)} placeholder="du-lich, cong-viec" />
      </Field>

      {!initial && type !== 'transfer' && (
        <Field label={t('repeat')}>
          <select value={freq} onChange={(e) => setFreq(e.target.value as '' | Frequency)}>
            <option value="">{t('no_repeat')}</option>
            <option value="daily">{t('freq_daily')}</option>
            <option value="weekly">{t('freq_weekly')}</option>
            <option value="monthly">{t('freq_monthly')}</option>
            <option value="yearly">{t('freq_yearly')}</option>
          </select>
        </Field>
      )}

      {err && <div className="error">{err}</div>}

      {pickCat && type !== 'transfer' && (
        <CategoryPicker
          type={type}
          value={catId}
          onClose={() => setPickCat(false)}
          onPick={(id) => {
            setCatId(id);
            setErr('');
            setPickCat(false);
          }}
        />
      )}
    </Sheet>
  );
}
