import { Icon } from '../icons';
import { useRef, useState } from 'react';
import { useApp } from '../ctx';
import { catLabel, catMap, walletBalance } from '../lib/calc';
import { COLORS, CURRENCIES } from '../lib/defaults';
import { actions, getData, useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import { csvEscape, exportFile, parseAmount, sha256, todayISO, uid } from '../lib/utils';
import type { Category, Wallet } from '../types';
import { ColorPicker, Field, IconBadge, IconPicker, Segmented, Sheet } from '../ui';

export default function Settings() {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const money = useMoney();
  const app = useApp();
  const s = d.settings;
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [catTab, setCatTab] = useState<'expense' | 'income'>('expense');
  const [pinMode, setPinMode] = useState<null | 'set' | 'remove'>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cm = catMap(d);
  const foreign = [...new Set(d.wallets.map((w) => w.currency))].filter((c) => c !== s.currency);

  const exportJson = () => exportFile(`chitieu-backup-${todayISO()}.json`, JSON.stringify(getData(), null, 2), 'application/json');

  const exportCsv = () => {
    const rows = [['date', 'type', 'amount', 'currency', 'category', 'wallet', 'to_wallet', 'note', 'place', 'tags']];
    for (const x of [...d.txs].sort((a, b) => (a.date < b.date ? -1 : 1))) {
      const c = x.categoryId ? cm.get(x.categoryId) : undefined;
      const w = d.wallets.find((v) => v.id === x.walletId);
      const tw = d.wallets.find((v) => v.id === x.toWalletId);
      const parent = c?.parentId ? cm.get(c.parentId) : undefined;
      rows.push([
        x.date,
        x.type,
        String(x.amount),
        w?.currency ?? '',
        c ? (parent ? parent.name + ' > ' : '') + c.name : '',
        w?.name ?? '',
        tw?.name ?? '',
        x.note,
        x.place ?? '',
        x.tags.join(' '),
      ]);
    }
    const csv = '﻿' + rows.map((r) => r.map(csvEscape).join(',')).join('\n');
    exportFile(`chitieu-${todayISO()}.csv`, csv, 'text/csv');
  };

  const importJson = async (file: File) => {
    try {
      const obj = JSON.parse(await file.text());
      if (!obj || typeof obj !== 'object' || !Array.isArray(obj.txs)) throw new Error('bad');
      if (confirm(t('confirm_import'))) {
        actions.replaceAll(obj);
        app.toast(t('import_done'));
      }
    } catch {
      alert(t('import_error'));
    }
  };

  const toggleNotify = async () => {
    if (!s.notify) {
      if (typeof Notification === 'undefined') {
        alert(t('notify_unsupported'));
        return;
      }
      const p = await Notification.requestPermission();
      if (p !== 'granted') {
        alert(t('notify_denied'));
        return;
      }
    }
    actions.setSettings({ notify: !s.notify });
  };

  const expCats = d.categories.filter((c) => c.type === catTab && !c.parentId);

  return (
    <div className="page">
      <div className="page-head">
        <button className="icon-btn" onClick={() => app.goTab('home')} aria-label="back">
          <Icon name="back" size={20} />
        </button>
        <h1 className="grow">{t('settings')}</h1>
      </div>

      <div className="card">
        <div className="card-head">
          <h3 className="h-ic"><Icon name="wallet" size={18} /> {t('wallets')}</h3>
          <button
            className="link-btn"
            onClick={() => setWallet({ id: uid(), name: '', icon: 'card', color: COLORS[7], currency: s.currency, initial: 0 })}
          >
            + {t('add')}
          </button>
        </div>
        {d.wallets.map((w) => (
          <button key={w.id} className={'list-row btn-row' + (w.archived ? ' dim' : '')} onClick={() => setWallet(w)}>
            <IconBadge icon={w.icon} color={w.color} size={36} />
            <div className="grow left">
              <div>
                {w.name} {w.archived && <span className="small muted">({t('archived')})</span>}
              </div>
              <div className="small muted">{w.currency}</div>
            </div>
            <strong>{money(walletBalance(d, w), w.currency)}</strong>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <h3 className="h-ic"><Icon name="tag" size={18} /> {t('categories')}</h3>
          <button
            className="link-btn"
            onClick={() => setCat({ id: uid(), name: '', icon: 'box', color: COLORS[8], type: catTab })}
          >
            + {t('add')}
          </button>
        </div>
        <Segmented
          small
          value={catTab}
          onChange={setCatTab}
          options={[
            { v: 'expense', label: t('expense') },
            { v: 'income', label: t('income') },
          ]}
        />
        {expCats.map((c) => (
          <div key={c.id}>
            <button className="list-row btn-row" onClick={() => setCat(c)}>
              <IconBadge icon={c.icon} color={c.color} size={34} />
              <div className="grow left">
                {catLabel(c, lang)} {c.isFood && <Icon name="food" size={13} className="inline-ic" />}
                {c.excluded && <span className="small muted"> · {t('excluded')}</span>}
              </div>
              <span className="chev"><Icon name="next" size={16} /></span>
            </button>
            {d.categories
              .filter((k) => k.parentId === c.id)
              .map((k) => (
                <button key={k.id} className="list-row btn-row sub" onClick={() => setCat(k)}>
                  <span className="sub-icon"><Icon name={k.icon} size={16} /></span>
                  <div className="grow left small">{catLabel(k, lang)}</div>
                  <span className="chev"><Icon name="next" size={16} /></span>
                </button>
              ))}
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="h-ic"><Icon name="sliders" size={18} /> {t('general')}</h3>
        <Field label={t('language')}>
          <Segmented
            small
            value={s.lang}
            onChange={(v) => actions.setSettings({ lang: v })}
            options={[
              { v: 'vi', label: 'Tiếng Việt' },
              { v: 'en', label: 'English' },
            ]}
          />
        </Field>
        <Field label={t('theme')}>
          <Segmented
            small
            value={s.theme}
            onChange={(v) => actions.setSettings({ theme: v })}
            options={[
              { v: 'auto', label: t('theme_auto') },
              { v: 'light', label: t('theme_light') },
              { v: 'dark', label: t('theme_dark') },
            ]}
          />
        </Field>
        <Field label={t('base_currency')}>
          <select value={s.currency} onChange={(e) => actions.setSettings({ currency: e.target.value })}>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        {foreign.map((c) => (
          <Field key={c} label={`1 ${c} = ? ${s.currency}`}>
            <input
              inputMode="decimal"
              defaultValue={s.rates[c] ?? ''}
              placeholder="25000"
              onBlur={(e) => {
                const v = parseAmount(e.target.value);
                if (v && v > 0) actions.setSettings({ rates: { ...s.rates, [c]: v } });
              }}
            />
          </Field>
        ))}
        <div className="row gap">
          <Field label={t('month_start')}>
            <select value={s.monthStartDay} onChange={(e) => actions.setSettings({ monthStartDay: parseInt(e.target.value) })}>
              {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('week_start')}>
            <select value={s.weekStart} onChange={(e) => actions.setSettings({ weekStart: parseInt(e.target.value) as 0 | 1 })}>
              <option value={1}>{t('monday')}</option>
              <option value={0}>{t('sunday')}</option>
            </select>
          </Field>
        </div>
        <label className="switch-row">
          <span className="h-ic"><Icon name="bell" size={16} /> {t('notify_bills')}</span>
          <input type="checkbox" checked={s.notify} onChange={toggleNotify} />
        </label>
        <label className="switch-row">
          <span className="h-ic"><Icon name="eyeoff" size={16} /> {t('hide_balance')}</span>
          <input type="checkbox" checked={s.hideBalance} onChange={(e) => actions.setSettings({ hideBalance: e.target.checked })} />
        </label>
      </div>

      <div className="card">
        <h3 className="h-ic"><Icon name="shield" size={18} /> {t('security')}</h3>
        {s.pinHash ? (
          <div className="row gap">
            <button className="btn" onClick={() => setPinMode('set')}>
              {t('change_pin')}
            </button>
            <button className="btn danger" onClick={() => setPinMode('remove')}>
              {t('remove_pin')}
            </button>
          </div>
        ) : (
          <button className="btn" onClick={() => setPinMode('set')}>
            {t('set_pin')}
          </button>
        )}
        <div className="hint">{t('pin_hint')}</div>
      </div>

      <div className="card">
        <h3 className="h-ic"><Icon name="archive" size={18} /> {t('data')}</h3>
        <div className="row gap wrap">
          <button className="btn" onClick={exportJson}>
            <Icon name="download" size={16} /> {t('export_json')}
          </button>
          <button className="btn" onClick={exportCsv}>
            <Icon name="download" size={16} /> {t('export_csv')}
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={16} /> {t('import_json')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJson(f);
              e.target.value = '';
            }}
          />
        </div>
        <div className="hint">{t('data_hint')}</div>
        <div className="row gap wrap" style={{ marginTop: 10 }}>
          <button
            className="btn"
            onClick={() => {
              actions.loadDemo();
              app.toast(t('demo_loaded'));
            }}
          >
            <Icon name="flask" size={16} /> {t('load_demo')}
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (confirm(t('confirm_reset')) && confirm(t('confirm_reset2'))) {
                actions.reset();
                app.toast(t('reset_done'));
              }
            }}
          >
            <Icon name="trash" size={16} /> {t('reset_all')}
          </button>
        </div>
      </div>

      <div className="muted small center">Chi Tiêu v1.0 · {t('offline_note')}</div>

      {wallet && <WalletForm initial={wallet} onClose={() => setWallet(null)} />}
      {cat && <CategoryForm initial={cat} onClose={() => setCat(null)} />}
      {pinMode && <PinSheet mode={pinMode} onClose={() => setPinMode(null)} />}
    </div>
  );
}

function WalletForm({ initial, onClose }: { initial: Wallet; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const isNew = !d.wallets.some((w) => w.id === initial.id);
  const [name, setName] = useState(initial.name);
  const [icon, setIcon] = useState(initial.icon);
  const [color, setColor] = useState(initial.color);
  const [currency, setCurrency] = useState(initial.currency);
  const [initialStr, setInitialStr] = useState(initial.initial ? String(initial.initial) : '');
  const [excl, setExcl] = useState(!!initial.excludeFromTotal);
  const [archived, setArchived] = useState(!!initial.archived);
  const activeCount = d.wallets.filter((w) => !w.archived).length;
  return (
    <Sheet
      title={isNew ? t('add_wallet') : t('edit_wallet')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {!isNew && (
            <button
              className="btn danger"
              onClick={() => {
                if (activeCount <= 1 && !initial.archived) {
                  alert(t('need_one_wallet'));
                  return;
                }
                if (confirm(t('confirm_delete_wallet'))) {
                  const r = actions.removeWallet(initial.id);
                  if (r === 'archived') alert(t('wallet_archived'));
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
              const init = initialStr.trim() === '' ? 0 : parseAmount(initialStr) ?? 0;
              actions.saveWallet({ ...initial, name: name.trim(), icon, color, currency, initial: init, excludeFromTotal: excl, archived });
              onClose();
            }}
          >
            {t('save')}
          </button>
        </div>
      }
    >
      <Field label={t('name')}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('wallet_name_ph')} />
      </Field>
      <div className="row gap">
        <Field label={t('currency')}>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} disabled={!isNew && d.txs.some((x) => x.walletId === initial.id)}>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label={t('initial_balance')}>
          <input inputMode="decimal" value={initialStr} onChange={(e) => setInitialStr(e.target.value)} placeholder="0" />
        </Field>
      </div>
      <div className="field-label">{t('icon')}</div>
      <IconPicker value={icon} onChange={setIcon} />
      <div className="field-label">{t('color')}</div>
      <ColorPicker value={color} onChange={setColor} />
      <label className="switch-row">
        <span>{t('exclude_total')}</span>
        <input type="checkbox" checked={excl} onChange={(e) => setExcl(e.target.checked)} />
      </label>
      {!isNew && (
        <label className="switch-row">
          <span>{t('archive')}</span>
          <input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} />
        </label>
      )}
    </Sheet>
  );
}

function CategoryForm({ initial, onClose }: { initial: Category; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const lang = useLang();
  const isNew = !d.categories.some((c) => c.id === initial.id);
  const hasKids = d.categories.some((c) => c.parentId === initial.id);
  const [name, setName] = useState(lang === 'en' && initial.nameEn ? initial.nameEn : initial.name);
  const [icon, setIcon] = useState(initial.icon);
  const [color, setColor] = useState(initial.color);
  const [type, setType] = useState(initial.type);
  const [parentId, setParentId] = useState(initial.parentId ?? '');
  const [isFood, setIsFood] = useState(!!initial.isFood);
  const [excluded, setExcluded] = useState(!!initial.excluded);
  const parents = d.categories.filter((c) => c.type === type && !c.parentId && c.id !== initial.id);
  return (
    <Sheet
      title={isNew ? t('add_category') : t('edit_category')}
      onClose={onClose}
      tall
      footer={
        <div className="row gap">
          {!isNew && (
            <button
              className="btn danger"
              onClick={() => {
                if (confirm(hasKids ? t('confirm_delete_cat_kids') : t('confirm_delete'))) {
                  actions.removeCategory(initial.id);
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
              const base: Category = { ...initial, icon, color, type, parentId: parentId || undefined, isFood: parentId ? undefined : isFood || undefined, excluded: excluded || undefined };
              if (lang === 'en' && initial.nameEn) base.nameEn = name.trim();
              else base.name = name.trim();
              actions.saveCategory(base);
              onClose();
            }}
          >
            {t('save')}
          </button>
        </div>
      }
    >
      <Field label={t('name')}>
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      {isNew && (
        <Segmented
          small
          value={type}
          onChange={(v) => {
            setType(v);
            setParentId('');
          }}
          options={[
            { v: 'expense', label: t('expense') },
            { v: 'income', label: t('income') },
          ]}
        />
      )}
      {!hasKids && (
        <Field label={t('parent_category')}>
          <select value={parentId} onChange={(e) => setParentId(e.target.value)}>
            <option value="">{t('none_root')}</option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {catLabel(p, lang)}
              </option>
            ))}
          </select>
        </Field>
      )}
      {!parentId && type === 'expense' && (
        <label className="switch-row">
          <span className="h-ic"><Icon name="food" size={16} /> {t('is_food')}</span>
          <input type="checkbox" checked={isFood} onChange={(e) => setIsFood(e.target.checked)} />
        </label>
      )}
      <label className="switch-row">
        <span>{t('exclude_reports')}</span>
        <input type="checkbox" checked={excluded} onChange={(e) => setExcluded(e.target.checked)} />
      </label>
      <div className="field-label">{t('icon')}</div>
      <IconPicker value={icon} onChange={setIcon} />
      <div className="field-label">{t('color')}</div>
      <ColorPicker value={color} onChange={setColor} />
    </Sheet>
  );
}

function PinSheet({ mode, onClose }: { mode: 'set' | 'remove'; onClose: () => void }) {
  const d = useData();
  const t = useT();
  const hasPin = !!d.settings.pinHash;
  const [cur, setCur] = useState('');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [err, setErr] = useState('');
  const need = hasPin; // cần nhập PIN hiện tại
  const submit = async () => {
    if (need && (await sha256(cur)) !== d.settings.pinHash) return setErr(t('pin_wrong'));
    if (mode === 'remove') {
      actions.setSettings({ pinHash: undefined });
      return onClose();
    }
    if (!/^\d{4,8}$/.test(a)) return setErr(t('pin_format'));
    if (a !== b) return setErr(t('pin_mismatch'));
    actions.setSettings({ pinHash: await sha256(a) });
    onClose();
  };
  return (
    <Sheet
      title={mode === 'remove' ? t('remove_pin') : t('set_pin')}
      onClose={onClose}
      footer={
        <button className="btn primary block" onClick={submit}>
          {t('save')}
        </button>
      }
    >
      {need && (
        <Field label={t('current_pin')}>
          <input type="password" inputMode="numeric" value={cur} onChange={(e) => setCur(e.target.value)} />
        </Field>
      )}
      {mode === 'set' && (
        <>
          <Field label={t('new_pin')}>
            <input type="password" inputMode="numeric" maxLength={8} value={a} onChange={(e) => setA(e.target.value)} />
          </Field>
          <Field label={t('confirm_pin')}>
            <input type="password" inputMode="numeric" maxLength={8} value={b} onChange={(e) => setB(e.target.value)} />
          </Field>
        </>
      )}
      {err && <div className="error">{err}</div>}
    </Sheet>
  );
}
