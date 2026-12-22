"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Crest from "./Crest";
import { associations } from "./league";
import { auditDraw, clubBy, realSchedule, runDraw, seedingPots, type DrawResult } from "./engine";

const POTS = seedingPots();
const ORDER = POTS.flat();
const IDX = new Map(ORDER.map((c, i) => [c.code, i]));
const REAL = realSchedule.map((m) => ({ home: m.home, away: m.away, md: m.md }));
const CELL = 14;
const PAD = 24;
const SIZE = PAD + 36 * CELL;

export default function Draw({ onPlay }: { onPlay: (d: DrawResult) => void }) {
  const [result, setResult] = useState<DrawResult | null>(null);
  const [shown, setShown] = useState(144);
  const [focus, setFocus] = useState<string | null>(null);
  const raf = useRef(0);

  const matches = result ? result.matches : REAL;
  const visible = matches.slice(0, shown);
  const done = shown >= matches.length;
  const audit = useMemo(() => (done ? auditDraw(matches, POTS) : null), [done, matches]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const run = () => {
    cancelAnimationFrame(raf.current);
    const d = runDraw((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    setResult(d);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(144);
      return;
    }
    setShown(0);
    const start = performance.now();
    const tick = (now: number) => {
      const n = Math.min(144, Math.floor(((now - start) / 2400) * 144));
      setShown(n);
      if (n < 144) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const focusGames = focus
    ? matches.filter((m) => m.home === focus || m.away === focus).sort((a, b) => a.md - b.md)
    : [];
  const fi = focus ? IDX.get(focus)! : -1;

  return (
    <div className="draw">
      <section className="lg-panel">
        <div className="lg-panel-head">
          <h2>The four pots</h2>
          <p>Seeded by 5-year UEFA coefficient. The title holder, PSG, goes into Pot 1.</p>
        </div>
        <div className="draw-pots">
          {POTS.map((pot, p) => (
            <div key={p} className="draw-pot">
              <h3>Pot {p + 1}</h3>
              <ul>
                {pot.map((c) => (
                  <li key={c.code}>
                    <button type="button" className={focus === c.code ? "on" : ""} onClick={() => setFocus(focus === c.code ? null : c.code)}>
                      <Crest club={c} size={18} />
                      <span className="draw-name">{c.name}</span>
                      <span className="draw-coef">{c.coef.toFixed(1)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="draw-grid">
        <section className="lg-panel">
          <div className="lg-panel-head">
            <h2>{result ? "Your draw" : "The real 2025/26 draw"}</h2>
            <p>
              Each row is a club. <i className="key home" /> it hosts that club, <i className="key away" /> it plays there.
            </p>
          </div>
          <div className="draw-matrix-wrap">
            <svg className="draw-matrix" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Fixture matrix: rows host columns">
              {fi >= 0 && (
                <>
                  <rect x={PAD} y={PAD + fi * CELL} width={36 * CELL} height={CELL} className="draw-focus" />
                  <rect x={PAD + fi * CELL} y={PAD} width={CELL} height={36 * CELL} className="draw-focus" />
                </>
              )}
              {visible.map((m, k) => {
                const r = IDX.get(m.home)!;
                const c = IDX.get(m.away)!;
                const title = `MD${m.md}: ${clubBy.get(m.home)!.name} v ${clubBy.get(m.away)!.name}`;
                return (
                  <g key={k}>
                    <rect x={PAD + c * CELL + 1} y={PAD + r * CELL + 1} width={CELL - 2} height={CELL - 2} rx={2} className="cell home">
                      <title>{title}</title>
                    </rect>
                    <rect x={PAD + r * CELL + 1} y={PAD + c * CELL + 1} width={CELL - 2} height={CELL - 2} rx={2} className="cell away">
                      <title>{title}</title>
                    </rect>
                  </g>
                );
              })}
              {[1, 2, 3].map((p) => (
                <g key={p} className="draw-potline">
                  <line x1={PAD} x2={SIZE} y1={PAD + p * 9 * CELL} y2={PAD + p * 9 * CELL} />
                  <line y1={PAD} y2={SIZE} x1={PAD + p * 9 * CELL} x2={PAD + p * 9 * CELL} />
                </g>
              ))}
              <rect x={PAD} y={PAD} width={36 * CELL} height={36 * CELL} className="draw-frame" />
              {ORDER.map((c, i) => (
                <g key={c.code} className="draw-axis" onClick={() => setFocus(focus === c.code ? null : c.code)}>
                  <image href={`/crests/${c.code}.webp`} x={4} y={PAD + i * CELL + 1} width={CELL - 2} height={CELL - 2}>
                    <title>{c.name}</title>
                  </image>
                  <image href={`/crests/${c.code}.webp`} x={PAD + i * CELL + 1} y={4} width={CELL - 2} height={CELL - 2}>
                    <title>{c.name}</title>
                  </image>
                </g>
              ))}
            </svg>
          </div>
        </section>

        <section className="lg-panel draw-side">
          <div className="lg-panel-head">
            <h2>Run the solver</h2>
          </div>
          <div className="draw-body">
            <p>
              The same backtracking solver as the desktop app. Phase 1 pairs every pot with every pot, so each club meets two
              clubs from each pot, one at home and one away. Phase 2 spreads the 144 matches over 8 matchdays. A dead end
              restarts it with a new random seed.
            </p>
            <div className="draw-btns">
              <button type="button" className="btn btn-emerald lg-btn" onClick={run}>
                {result ? "Run it again" : "Run a new draw"}
              </button>
              {result && (
                <button type="button" className="btn btn-line lg-btn" disabled={!done} onClick={() => onPlay(result)}>
                  Play this draw
                </button>
              )}
            </div>
            {result && (
              <dl className="draw-stats">
                <div>
                  <dt>Fixtures</dt>
                  <dd>{shown}/144</dd>
                </div>
                <div>
                  <dt>Attempts</dt>
                  <dd>{result.attempts}</dd>
                </div>
                <div>
                  <dt>Search steps</dt>
                  <dd>{result.steps.toLocaleString()}</dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>{result.ms < 1 ? "<1" : Math.round(result.ms)} ms</dd>
                </div>
              </dl>
            )}
            <h3 className="cp-h">Compliance audit</h3>
            {audit ? (
              <ul className="draw-audit">
                {audit.map((a) => (
                  <li key={a.rule} className={a.ok ? "ok" : "bad"}>
                    <b>{a.ok ? "✓" : "✗"}</b>
                    <span>
                      <strong>{a.rule}</strong>
                      {a.detail}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cp-note">Checking once all 144 fixtures are placed…</p>
            )}

            <h3 className="cp-h">{focus ? `${clubBy.get(focus)!.name}'s eight opponents` : "Pick a club"}</h3>
            {focus ? (
              <ul className="cp-games">
                {focusGames.map((m) => {
                  const home = m.home === focus;
                  const opp = clubBy.get(home ? m.away : m.home)!;
                  return (
                    <li key={m.md + opp.code}>
                      <span className="cp-md">MD{m.md}</span>
                      <span className="cp-ha">{home ? "H" : "A"}</span>
                      <Crest club={opp} size={18} />
                      <span className="cp-opp">{opp.name}</span>
                      <span className="cp-sc draw-assoc">{associations[opp.assoc] ?? opp.assoc}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="cp-note">Tap a club in the pots or along the matrix edge to see who it drew.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
