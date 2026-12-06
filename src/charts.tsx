import { fmtCompact } from './lib/utils';
import { useLang } from './lib/i18n';

export interface Slice {
  label: string;
  value: number;
  color: string;
}

export function Donut({ data, size = 170, center, sub }: { data: Slice[]; size?: number; center?: string; sub?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = size / 2 - 14;
  const C = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut" role="img">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={22} />
      {total > 0 &&
        data.map((d, i) => {
          const len = (d.value / total) * C;
          const el = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={22}
              strokeDasharray={`${Math.max(len - 1.5, 0.5)} ${C - Math.max(len - 1.5, 0.5)}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          );
          offset += len;
          return el;
        })}
      {center && (
        <text x="50%" y={sub ? '47%' : '52%'} textAnchor="middle" className="donut-center">
          {center}
        </text>
      )}
      {sub && (
        <text x="50%" y="62%" textAnchor="middle" className="donut-sub">
          {sub}
        </text>
      )}
    </svg>
  );
}

export interface BarGroup {
  label: string;
  a: number;
  b?: number;
  highlight?: boolean;
}

export function BarChart({
  groups,
  colorA = 'var(--red)',
  colorB = 'var(--green)',
  height = 170,
  labelEvery = 1,
  onBar,
}: {
  groups: BarGroup[];
  colorA?: string;
  colorB?: string;
  height?: number;
  labelEvery?: number;
  onBar?: (i: number) => void;
}) {
  const lang = useLang();
  const W = 340;
  const padL = 36;
  const padB = 20;
  const padT = 8;
  const H = height;
  const max = Math.max(1, ...groups.flatMap((g) => [g.a, g.b ?? 0]));
  const innerW = W - padL - 4;
  const innerH = H - padB - padT;
  const gw = innerW / Math.max(groups.length, 1);
  const two = groups.some((g) => g.b !== undefined);
  const bw = Math.max(2, Math.min(two ? 14 : 22, (gw - 3) / (two ? 2 : 1)));
  const y = (v: number) => padT + innerH - (v / max) * innerH;
  const ticks = [0, 0.5, 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bars" role="img">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - 4} y1={y(max * t)} y2={y(max * t)} stroke="var(--line)" strokeDasharray="3 3" />
          <text x={padL - 4} y={y(max * t) + 3} textAnchor="end" className="axis">
            {fmtCompact(max * t, lang)}
          </text>
        </g>
      ))}
      {groups.map((g, i) => {
        const cx = padL + gw * i + gw / 2;
        const x1 = two ? cx - bw - 0.5 : cx - bw / 2;
        return (
          <g key={i} onClick={() => onBar?.(i)} style={{ cursor: onBar ? 'pointer' : 'default' }}>
            <rect x={x1} y={y(g.a)} width={bw} height={Math.max(0, padT + innerH - y(g.a))} rx={2} fill={colorA} opacity={g.highlight === false ? 0.5 : 1} />
            {two && <rect x={cx + 0.5} y={y(g.b ?? 0)} width={bw} height={Math.max(0, padT + innerH - y(g.b ?? 0))} rx={2} fill={colorB} />}
            <rect x={padL + gw * i} y={padT} width={gw} height={innerH + padB} fill="transparent" />
            {i % labelEvery === 0 && (
              <text x={cx} y={H - 5} textAnchor="middle" className="axis">
                {g.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
