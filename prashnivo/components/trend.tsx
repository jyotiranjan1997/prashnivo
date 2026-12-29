"use client";
import { useState } from "react";

type Point = { title: string; date: string; percent: number };
const W = 640, H = 230, L = 40, R = 14, T = 14, B = 28;

export function Trend({ points }: { points: Point[] }) {
  const [at, setAt] = useState<number | null>(null);
  const x = (i: number) => (points.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (points.length - 1));
  const y = (v: number) => T + ((100 - v) * (H - T - B)) / 100;
  const last = points.length - 1;
  const p = at === null ? null : points[at];
  const step = (W - L - R) / Math.max(1, last);
  return (
    <div className="chart" onMouseLeave={() => setAt(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Score of your last ${points.length} mocks in per cent`}>
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" />
            <text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize="14" fill="var(--soft)">{v}%</text>
          </g>
        ))}
        {at !== null && <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} stroke="var(--soft)" />}
        <polyline points={points.map((d, i) => `${x(i)},${y(d.percent)}`).join(" ")} fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinejoin="round" />
        {points.map((d, i) => <circle key={i} cx={x(i)} cy={y(d.percent)} r={i === last || i === at ? 6 : 4.5} fill="var(--blue)" stroke="#fff" strokeWidth="2" />)}
        <text x={x(0)} y={H - 6} fontSize="14" fill="var(--soft)" textAnchor={last ? "start" : "middle"}>{points[0].date}</text>
        {last > 0 && <text x={x(last)} y={H - 6} fontSize="14" fill="var(--soft)" textAnchor="end">{points[last].date}</text>}
        {points.map((d, i) => (
          <rect key={i} x={x(i) - step / 2} y={0} width={step} height={H} fill="transparent" tabIndex={0} role="img" aria-label={`${d.title}, ${d.date}: ${d.percent}%`} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} onClick={() => setAt(i)} />
        ))}
      </svg>
      {p && at !== null && (
        <div className="tip" style={{ left: `${Math.min(84, Math.max(16, (x(at) / W) * 100))}%`, top: `calc(${(y(p.percent) / H) * 100}% - 12px)` }}><b>{p.percent}%</b> {p.title}<br />{p.date}</div>
      )}
    </div>
  );
}
