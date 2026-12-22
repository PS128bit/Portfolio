"use client";

import { useMemo, useState } from "react";
import { clubs } from "./league";
import { clubBy, positionsByMatchday, rank, type Match, type Score } from "./engine";

const W = 900;
const LEFT = 52;
const RIGHT = 230;
const TOP = 36;
const ROW = 22;
const H = TOP + 35 * ROW + 24;
const x = (i: number) => LEFT + (i * (W - LEFT - RIGHT)) / 7;
const y = (r: number) => TOP + (r - 1) * ROW;

// Distinct colours for followed clubs (club colours clash: Arsenal, Bayern and Liverpool are all red).
const PALETTE = ["#137a56", "#d4a72c", "#c0503a", "#2f6fb3", "#8a4fbf", "#2f8f9d", "#b0672e", "#d1609e", "#5b7a1e", "#4b5563"];

export default function Race({ schedule, scores, onOpen }: { schedule: Match[]; scores: Score[]; onOpen: (code: string) => void }) {
  const pos = useMemo(() => positionsByMatchday(schedule, scores), [schedule, scores]);
  const finalTable = useMemo(() => rank(schedule, scores, 8), [schedule, scores]);
  const [picked, setPicked] = useState<string[]>(() => finalTable.slice(0, 3).map((r) => r.club.code));
  const [hover, setHover] = useState<string | null>(null);

  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : [...p, code]));
  const lit = (code: string) => picked.includes(code) || hover === code;
  const lineColour = (code: string) => {
    const i = picked.indexOf(code);
    return i === -1 ? "var(--heading)" : PALETTE[i % PALETTE.length];
  };
  const ordered = [...clubs].sort((a, b) => Number(lit(a.code)) - Number(lit(b.code))); // highlighted lines drawn last

  return (
    <section className="lg-panel race">
      <div className="lg-panel-head">
        <h2>Points race</h2>
        <p>Every club&apos;s place after each matchday. Pick clubs to follow.</p>
      </div>
      <div className="race-tools">
        <button type="button" className="btn btn-line lg-btn" onClick={() => setPicked(finalTable.slice(0, 8).map((r) => r.club.code))}>
          Follow the top 8
        </button>
        <button type="button" className="btn btn-line lg-btn" onClick={() => setPicked(finalTable.slice(20, 28).map((r) => r.club.code))}>
          Follow the 24th-place fight
        </button>
        <button type="button" className="btn btn-line lg-btn" onClick={() => setPicked([])} disabled={picked.length === 0}>
          Clear
        </button>
        {picked.length > 0 && (
          <ul className="race-chips">
            {picked.map((c) => (
              <li key={c} style={{ ["--c" as string]: lineColour(c) }}>
                <button type="button" onClick={() => onOpen(c)}>
                  {clubBy.get(c)!.name}
                </button>
                <button type="button" aria-label={`Stop following ${clubBy.get(c)!.name}`} onClick={() => toggle(c)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="race-scroll">
        <svg className="race-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bump chart of league places by matchday">
          <rect x={LEFT - 30} y={y(1) - ROW / 2} width={W - LEFT - RIGHT + 60} height={ROW * 8} className="band r16" />
          <rect x={LEFT - 30} y={y(8.5)} width={W - LEFT - RIGHT + 60} height={ROW * 16} className="band po" />
          <rect x={LEFT - 30} y={y(24.5)} width={W - LEFT - RIGHT + 60} height={ROW * 12} className="band out" />
          {[1, 2, 3, 4, 5, 6, 7, 8].map((d, i) => (
            <g key={d}>
              <line x1={x(i)} x2={x(i)} y1={TOP - 14} y2={H - 14} className="race-grid" />
              <text x={x(i)} y={16} textAnchor="middle" className="race-md">
                MD{d}
              </text>
            </g>
          ))}
          {Array.from({ length: 36 }, (_, i) => (
            <text key={i} x={14} y={y(i + 1) + 4} className="race-rank">
              {i + 1}
            </text>
          ))}
          {ordered.map((c) => {
            const pts = pos.map((m, i) => `${x(i)},${y(m.get(c.code)!)}`).join(" ");
            const on = lit(c.code);
            return (
              <g
                key={c.code}
                className={`race-line ${on ? "on" : ""}`}
                style={{ ["--c" as string]: lineColour(c.code) }}
                onMouseEnter={() => setHover(c.code)}
                onMouseLeave={() => setHover(null)}
                onClick={() => toggle(c.code)}
              >
                <polyline points={pts} className="hit" />
                <polyline points={pts} className="vis" />
                {on && pos.map((m, i) => <circle key={i} cx={x(i)} cy={y(m.get(c.code)!)} r={4} />)}
              </g>
            );
          })}
          {finalTable.map((r, i) => {
            const on = lit(r.club.code);
            return (
              <g
                key={r.club.code}
                className={`race-label ${on ? "on" : ""}`}
                transform={`translate(${x(7) + 14}, ${y(i + 1)})`}
                onMouseEnter={() => setHover(r.club.code)}
                onMouseLeave={() => setHover(null)}
                onClick={() => toggle(r.club.code)}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`${on ? "Stop following" : "Follow"} ${r.club.name}`}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle(r.club.code))}
              >
                <rect x={-4} y={-ROW / 2} width={RIGHT - 16} height={ROW} rx={4} className="race-label-bg" />
                <image href={`/crests/${r.club.code}.webp`} x={0} y={-8} width={16} height={16} />
                <text x={22} y={4}>
                  {r.club.name}
                </text>
                <text x={RIGHT - 26} y={4} textAnchor="end" className="race-pts">
                  {r.pts}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
