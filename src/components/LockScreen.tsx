import { useEffect, useState } from 'react';
import { Icon, Logo } from '../icons';
import { useData } from '../lib/store';
import { useT } from '../lib/i18n';
import { sha256 } from '../lib/utils';

export default function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const d = useData();
  const t = useT();
  const [pin, setPin] = useState('');
  const [bad, setBad] = useState(false);

  useEffect(() => {
    if (pin.length < 4) return;
    let alive = true;
    sha256(pin).then((h) => {
      if (!alive) return;
      if (h === d.settings.pinHash) onUnlock();
      else if (pin.length >= 8) {
        setBad(true);
        setPin('');
      }
    });
    return () => {
      alive = false;
    };
  }, [pin]);

  const press = (k: string) => {
    setBad(false);
    if (k === '⌫') setPin((p) => p.slice(0, -1));
    else setPin((p) => (p.length < 8 ? p + k : p));
  };

  return (
    <div className="lock">
      <div className="lock-box">
        <div className="lock-icon"><Logo size={56} /></div>
        <h2>{t('app_name')}</h2>
        <p className="muted">{bad ? t('pin_wrong') : t('enter_pin')}</p>
        <div className={'dots' + (bad ? ' shake' : '')}>
          {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
            <i key={i} className={i < pin.length ? 'on' : ''} />
          ))}
        </div>
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, i) =>
            k === '' ? (
              <span key={i} />
            ) : (
              <button key={i} onClick={() => press(k)} aria-label={k === '⌫' ? t('delete') : k}>
                {k === '⌫' ? <Icon name="back" size={24} /> : k}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
