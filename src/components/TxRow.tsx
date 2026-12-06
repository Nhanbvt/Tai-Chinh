import { catLabel, catMap, walletOf } from '../lib/calc';
import { Icon } from '../icons';
import { useData } from '../lib/store';
import { useLang, useMoney, useT } from '../lib/i18n';
import type { Tx } from '../types';
import { IconBadge } from '../ui';

export function TxRow({ tx, onClick }: { tx: Tx; onClick?: () => void }) {
  const d = useData();
  const lang = useLang();
  const t = useT();
  const money = useMoney();
  const cm = catMap(d);
  const cat = tx.categoryId ? cm.get(tx.categoryId) : undefined;
  const w = walletOf(d, tx.walletId);
  const tw = tx.toWalletId ? walletOf(d, tx.toWalletId) : undefined;
  const isT = tx.type === 'transfer';
  const title = isT ? t('transfer') : tx.note || catLabel(cat, lang, t('uncategorized'));
  const subParts: string[] = [];
  if (isT) subParts.push(`${w?.name ?? '?'} › ${tw?.name ?? '?'}`);
  else {
    if (tx.note) subParts.push(catLabel(cat, lang, t('uncategorized')));
    if (w) subParts.push(w.name);
    if (tx.place) subParts.push(tx.place);
  }
  const color = tx.type === 'income' ? 'var(--income)' : tx.type === 'expense' ? 'var(--text)' : 'var(--c-transfer)';
  const sign = tx.type === 'income' ? '+' : tx.type === 'expense' ? '−' : '';
  return (
    <button className="tx-row" onClick={onClick}>
      <IconBadge icon={isT ? 'swap' : cat?.icon ?? 'box'} color={isT ? '#5E6874' : cat?.color ?? '#7C7770'} />
      <div className="tx-main">
        <div className="tx-title">
          {title}
          {tx.recurringId && <Icon name="repeat" size={13} className="inline-ic" title={t('recurring')} />}
        </div>
        <div className="tx-sub">{subParts.join(' · ')}</div>
        {tx.tags.length > 0 && <div className="tx-tags">{tx.tags.map((g) => '#' + g).join(' ')}</div>}
      </div>
      <div className="tx-amt" style={{ color }}>
        {sign}
        {money(tx.amount, w?.currency)}
      </div>
    </button>
  );
}
