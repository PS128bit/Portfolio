"use client";

import { useEffect, useMemo, useRef } from "react";
import Crest from "./Crest";
import { associations } from "./league";
import { clubBy, pct, positionsByMatchday, rank, seedingPots, type Match, type Odds, type Score } from "./engine";

const potOf = new Map<string, number>();
seedingPots().forEach((p, i) => p.forEach((c) => potOf.set(c.code, i + 1)));

export default function ClubPanel({
  code,
  schedule,
  scores,
  md,
  odds,
  onClose,
}: {
  code: string;
  schedule: Match[];
  scores: Score[];
  md: number;
  odds: Odds | null;
  onClose: () => void;
}) {
  const club = clubBy.get(code)!;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ranks = useMemo(() => positionsByMatchday(schedule, scores).map((m) => m.get(code)!), [schedule, scores, code]);
  const row = useMemo(() => rank(schedule, scores, md).find((r) => r.club.code === code)!, [schedule, scores, md, code]);
  const games = schedule
    .map((m, i) => ({ m, s: scores[i] }))
    .filter(({ m }) => m.home === code || m.away === code)
    .sort((a, b) => a.m.md - b.m.md);

  const pos = ranks[md - 1];
  const zones = odds?.zones.get(code);
  const haul = odds?.byHaul.get(code);
  const left = games.filter(({ m }) => m.md > md).length;
  const haulRows = haul
    ? [...haul.entries()].sort((a, b) => b[0] - a[0]).map(([pts, [n, t8, t24]]) => ({ pts, share: n / odds!.runs, t8: t8 / n, t24: t24 / n }))
    : [];

  // rank line: 8 matchdays, ranks 1..36
  const W = 300;
  const H = 120;
  const x = (i: number) => 14 + (i * (W - 28)) / 7;
  const y = (r: number) => 8 + ((r - 1) * (H - 16)) / 35;

  return (
    <div className="lg-drawer-wrap" onClick={onClose}>
      <aside className="lg-drawer" role="dialog" aria-modal="true" aria-labelledby="cp-title" onClick={(e) => e.stopPropagation()}>
        <div className="cp-head">
          <Crest club={club} size={48} />
          <div>
            <h2 id="cp-title">{club.name}</h2>
            <p>
              {associations[club.assoc] ?? club.assoc} · Pot {potOf.get(code)} · coefficient {club.coef.toFixed(3)}
            </p>
          </div>
          <button ref={closeRef} type="button" className="cp-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="cp-stats">
          <div>
            <b>{pos}</b>
            <span>place after MD{md}</span>
          </div>
          <div>
            <b>{row.pts}</b>
            <span>points</span>
          </div>
          <div>
            <b>
              {row.w}-{row.d}-{row.l}
            </b>
            <span>won-drawn-lost</span>
          </div>
        </div>

        <h3 className="cp-h">Place after each matchday</h3>
        <svg className="cp-line" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Places by matchday: ${ranks.join(", ")}`}>
          <rect x="0" y={y(1) - 4} width={W} height={y(8.5) - y(1) + 4} className="band r16" />
          <rect x="0" y={y(8.5)} width={W} height={y(24.5) - y(8.5)} className="band po" />
          <rect x="0" y={y(24.5)} width={W} height={H - y(24.5)} className="band out" />
          <polyline points={ranks.map((r, i) => `${x(i)},${y(r)}`).join(" ")} className="cp-path" />
          {ranks.map((r, i) => (
            <g key={i} className={i === md - 1 ? "cp-dot on" : "cp-dot"}>
              <circle cx={x(i)} cy={y(r)} r={i === md - 1 ? 5 : 3.2} />
              {i === md - 1 && (
                <text x={x(i)} y={y(r) - 9} textAnchor="middle">
                  {r}
                </text>
              )}
            </g>
          ))}
        </svg>
        <div className="cp-axis">
          {ranks.map((_, i) => (
            <span key={i}>MD{i + 1}</span>
          ))}
        </div>

        {md < 8 && zones && (
          <>
            <h3 className="cp-h">What {club.name} needs from here</h3>
            <p className="cp-note">
              {left} match{left === 1 ? "" : "es"} left after MD{md}. From {odds!.runs.toLocaleString()} simulations of the rest of the league phase:
            </p>
            <div className="cp-zones">
              <span className="r16">
                <b>{pct(zones[0])}</b> top 8
              </span>
              <span className="po">
                <b>{pct(zones[1])}</b> play-offs
              </span>
              <span className="out">
                <b>{pct(zones[2])}</b> out
              </span>
            </div>
            <table className="cp-need">
              <thead>
                <tr>
                  <th scope="col">If they take</th>
                  <th scope="col">Top 8</th>
                  <th scope="col">Top 24</th>
                </tr>
              </thead>
              <tbody>
                {haulRows.map((h) => (
                  <tr key={h.pts}>
                    <td>
                      {h.pts} more pt{h.pts === 1 ? "" : "s"}
                      <small>{pct(h.share)} of runs</small>
                    </td>
                    <td>
                      <Meter v={h.t8} cls="r16" />
                    </td>
                    <td>
                      <Meter v={h.t24} cls="po" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <h3 className="cp-h">League phase</h3>
        <ul className="cp-games">
          {games.map(({ m, s }) => {
            const home = m.home === code;
            const opp = clubBy.get(home ? m.away : m.home)!;
            const gf = home ? s[0] : s[1];
            const ga = home ? s[1] : s[0];
            const res = gf > ga ? "W" : gf < ga ? "L" : "D";
            return (
              <li key={m.md} className={m.md > md ? "later" : ""}>
                <span className="cp-md">MD{m.md}</span>
                <span className="cp-ha">{home ? "H" : "A"}</span>
                <Crest club={opp} size={18} />
                <span className="cp-opp">{opp.name}</span>
                <span className="cp-sc">
                  {gf}–{ga}
                </span>
                <span className={`cp-res r-${res}`}>{res}</span>
              </li>
            );
          })}
        </ul>
        {md < 8 && <p className="cp-note">Faded matches come after matchday {md}.</p>}
      </aside>
    </div>
  );
}

function Meter({ v, cls }: { v: number; cls: string }) {
  return (
    <span className={`cp-meter ${cls}`}>
      <i style={{ width: `${v * 100}%` }} />
      <b>{pct(v)}</b>
    </span>
  );
}
