"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Crest from "./Crest";
import ClubPanel from "./ClubPanel";
import Race from "./Race";
import Draw from "./Draw";
import Knockouts, { type KoState } from "./Knockouts";
import {
  MATCHDAY_DATES,
  RULES,
  clubBy,
  monteCarlo,
  pct,
  rank,
  realSchedule,
  realScores,
  rng,
  simulateMatch,
  zone,
  type DrawResult,
  type Match,
  type Score,
} from "./engine";

const MATCHDAYS = [1, 2, 3, 4, 5, 6, 7, 8];
const MAX_GOALS = 12;
const TABS = [
  { id: "league", label: "League phase" },
  { id: "race", label: "Points race" },
  { id: "draw", label: "Swiss draw" },
  { id: "knockouts", label: "Knockouts" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export type Season = { source: "real" | "draw"; schedule: Match[]; base: Score[] };

function fmtDate(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default function LeagueDemo({ embedded = false, onClose }: { embedded?: boolean; onClose?: () => void } = {}) {
  const [season, setSeason] = useState<Season>({ source: "real", schedule: realSchedule, base: realScores });
  const [scores, setScores] = useState<Score[]>(realScores);
  const [md, setMd] = useState(8);
  const [tab, setTab] = useState<Tab>("league");
  const [panel, setPanel] = useState<string | null>(null);
  const [showOdds, setShowOdds] = useState(false);
  const [ko, setKo] = useState<KoState>({ legs: {}, decider: {} });
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const { schedule, base, source } = season;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    if (embedded) {
      closeRef.current?.focus();
      return;
    }
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h as Tab);
  }, [embedded]);

  const go = (t: Tab) => {
    setTab(t);
    if (embedded) return;
    try {
      history.replaceState(null, "", `#${t}`);
    } catch {}
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("ma-theme", next);
    } catch {}
    setTheme(next);
  };

  const table = useMemo(() => rank(schedule, scores, md), [schedule, scores, md]);
  const before = useMemo(() => {
    if (md === 1) return null;
    return new Map(rank(schedule, scores, md - 1).map((r, i) => [r.club.code, i + 1]));
  }, [schedule, scores, md]);
  const basePos = useMemo(() => new Map(rank(schedule, base, md).map((r, i) => [r.club.code, i + 1])), [schedule, base, md]);

  // Monte Carlo of everything after the chosen matchday, only when someone is looking at it.
  const wantOdds = md < 8 && (showOdds || panel !== null);
  const odds = useMemo(() => (wantOdds ? monteCarlo(schedule, scores, md, 2000) : null), [wantOdds, schedule, scores, md]);

  const edited = scores.reduce((n, s, i) => n + (s[0] !== base[i][0] || s[1] !== base[i][1] ? 1 : 0), 0);
  const matches = schedule.map((m, i) => ({ m, i })).filter(({ m }) => m.md === md);
  const [hover, setHover] = useState<string | null>(null);

  const bump = (i: number, side: 0 | 1, delta: number) =>
    setScores((prev) => {
      const next = prev.slice();
      const s: Score = [...next[i]] as Score;
      s[side] = Math.max(0, Math.min(MAX_GOALS, s[side] + delta));
      next[i] = s;
      return next;
    });

  const undo = (i: number) =>
    setScores((prev) => {
      const next = prev.slice();
      next[i] = base[i];
      return next;
    });

  const simulate = (which: "matchday" | "all") => {
    const rand = rng(Date.now() & 0xffffffff);
    setScores((prev) => prev.map((s, i) => (which === "all" || schedule[i].md === md ? simulateMatch(schedule[i].home, schedule[i].away, rand) : s)));
  };

  const playDraw = (d: DrawResult) => {
    const rand = rng(Date.now() & 0xffffffff);
    const sched: Match[] = d.matches
      .slice()
      .sort((a, b) => a.md - b.md)
      .map((m) => ({ md: m.md, home: m.home, away: m.away, date: MATCHDAY_DATES[m.md - 1], time: "21:00" }));
    const sim = sched.map((m) => simulateMatch(m.home, m.away, rand));
    setSeason({ source: "draw", schedule: sched, base: sim });
    setScores(sim);
    setKo({ legs: {}, decider: {} });
    setMd(8);
    go("league");
    requestAnimationFrame(() => document.querySelector<HTMLElement>(".lg-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const backToReal = () => {
    setSeason({ source: "real", schedule: realSchedule, base: realScores });
    setScores(realScores);
    setKo({ legs: {}, decider: {} });
  };

  // keep the chosen matchday visible in the strip on phones
  const daysEl = useRef<HTMLElement>(null);
  useEffect(() => {
    const strip = daysEl.current;
    const on = strip?.querySelector<HTMLElement>(".lg-day.on");
    if (strip && on && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: on.offsetLeft - strip.offsetLeft - 8, behavior: "smooth" });
    }
  }, [md, tab]);

  // Slide rows to their new places when the order changes (FLIP).
  const rowEls = useRef(new Map<string, HTMLTableRowElement>());
  const lastTop = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rowEls.current.forEach((el, code) => {
      const top = el.offsetTop;
      const old = lastTop.current.get(code);
      lastTop.current.set(code, top);
      if (reduce || old === undefined || old === top || Math.abs(old - top) > 1200) return;
      el.animate([{ transform: `translateY(${old - top}px)` }, { transform: "translateY(0)" }], {
        duration: 520,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
    });
  }, [table, tab]);

  const baseWord = source === "real" ? "Real result" : "Simulated";

  return (
    <div className={`lg ${embedded ? "lg-embedded" : ""}`}>
      <header className="lg-top">
        <div className="wrap lg-top-in">
          {embedded ? (
            <span className="lg-top-title">ApexUCL · live demo</span>
          ) : (
            <a className="lg-back" href="/#work">
              ← Back to the portfolio
            </a>
          )}
          <span className="lg-top-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z" />
              </svg>
            )}
          </button>
          {embedded && (
            <button ref={closeRef} type="button" className="lg-close" onClick={onClose} aria-label="Close the demo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
          </span>
        </div>
      </header>

      <main className="wrap">
        <section className="lg-intro">
          <p className="lg-kicker">ApexUCL · live demo</p>
          <h1 className="lg-title">Run your own Champions League</h1>
          <p className="lg-lede">
            This is my JavaFX tournament manager, rebuilt to run in your browser. It starts from the real 2025/26 season:
            36 clubs and 144 results. Change scores, simulate the rest, run a fresh Swiss-model draw and play the knockouts
            through to a champion, all with the same rules as the desktop app.
          </p>
          <p className="lg-small">
            The desktop app also handles club registration, discipline and rescheduling, on MySQL.{" "}
            <a href="https://github.com/PS128bit/ApexUCL" target="_blank" rel="noreferrer">
              See the code on GitHub
            </a>
            .
          </p>
        </section>

        <div className="lg-tabs" role="tablist" aria-label="Demo sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              className={`lg-tab ${tab === t.id ? "on" : ""}`}
              onClick={() => go(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {source === "draw" && (
          <p className="lg-banner">
            You&apos;re playing your own draw, with simulated results.
            <button type="button" onClick={backToReal}>
              Back to the real 2025/26 season
            </button>
          </p>
        )}

        {tab === "league" && (
          <div role="tabpanel" id="panel-league" aria-labelledby="tab-league">
            <nav className="lg-days" ref={daysEl} aria-label="Choose a matchday">
              {MATCHDAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`lg-day ${d === md ? "on" : ""} ${d < md ? "past" : ""}`}
                  aria-pressed={d === md}
                  onClick={() => setMd(d)}
                >
                  <span className="lg-day-n">MD{d}</span>
                  <span className="lg-day-date">{fmtDate(MATCHDAY_DATES[d - 1])}</span>
                </button>
              ))}
            </nav>

            <div className="lg-grid">
              <section className="lg-panel lg-fixtures" aria-labelledby="lg-fx-h">
                <div className="lg-panel-head">
                  <h2 id="lg-fx-h">Matchday {md}</h2>
                  <p>Use + and − to change a score.</p>
                </div>
                <ul className="lg-matches">
                  {matches.map(({ m, i }) => {
                    const home = clubBy.get(m.home)!;
                    const away = clubBy.get(m.away)!;
                    const s = scores[i];
                    const changed = s[0] !== base[i][0] || s[1] !== base[i][1];
                    const lit = hover === home.code || hover === away.code;
                    return (
                      <li key={i} className={`lg-match ${changed ? "changed" : ""} ${lit ? "lit" : ""}`}>
                        <span className="lg-team home">
                          <span className="lg-name">{home.name}</span>
                          <span className="lg-code">{home.code}</span>
                          <Crest club={home} />
                        </span>
                        <span className="lg-score">
                          <Stepper value={s[0]} label={home.name} onChange={(d) => bump(i, 0, d)} />
                          <span className="lg-dash">–</span>
                          <Stepper value={s[1]} label={away.name} onChange={(d) => bump(i, 1, d)} />
                        </span>
                        <span className="lg-team away">
                          <Crest club={away} />
                          <span className="lg-name">{away.name}</span>
                          <span className="lg-code">{away.code}</span>
                        </span>
                        {changed && (
                          <button type="button" className="lg-undo" onClick={() => undo(i)}>
                            {baseWord} {base[i][0]}–{base[i][1]} · undo
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <div className="lg-sim">
                  <p>
                    <strong>Simulate</strong> with a Poisson model weighted by each club&apos;s UEFA coefficient.
                  </p>
                  <div className="lg-sim-btns">
                    <button type="button" className="btn btn-emerald lg-btn" onClick={() => simulate("matchday")}>
                      Simulate matchday {md}
                    </button>
                    <button type="button" className="btn btn-line lg-btn" onClick={() => simulate("all")}>
                      Simulate all 144
                    </button>
                  </div>
                </div>
                <div className="lg-foot">
                  <span>
                    {edited === 0
                      ? source === "real"
                        ? "All results are the real ones."
                        : "All results are from the simulation."
                      : `${edited} result${edited === 1 ? "" : "s"} changed`}
                  </span>
                  {edited > 0 && (
                    <button type="button" className="btn btn-line lg-btn" onClick={() => setScores(base)}>
                      Reset every score
                    </button>
                  )}
                </div>
              </section>

              <section className="lg-panel lg-table-wrap" aria-labelledby="lg-tb-h">
                <div className="lg-panel-head">
                  <h2 id="lg-tb-h">Table after matchday {md}</h2>
                  <ul className="lg-legend">
                    <li className="r16">1–8 Round of 16</li>
                    <li className="po">9–24 Play-offs</li>
                    <li className="out">25–36 Out</li>
                  </ul>
                </div>
                {md < 8 ? (
                  <div className="lg-oddsbar">
                    <label className="lg-switch">
                      <input type="checkbox" checked={showOdds} onChange={(e) => setShowOdds(e.target.checked)} />
                      <span>Show each club&apos;s chances</span>
                    </label>
                    <span className="lg-oddsnote">
                      {showOdds ? `From ${odds?.runs.toLocaleString() ?? "2,000"} simulations of matchdays ${md + 1}–8.` : "Simulates the rest of the league phase 2,000 times."}
                    </span>
                  </div>
                ) : (
                  <p className="lg-oddsbar lg-oddsnote">Pick an earlier matchday to see each club&apos;s chances from that point.</p>
                )}
                <table className="lg-table">
                  <thead>
                    <tr>
                      <th scope="col" className="c-pos">
                        #
                      </th>
                      <th scope="col" className="c-club">
                        Club
                      </th>
                      <th scope="col" className="c-num">
                        P
                      </th>
                      <th scope="col" className="c-num c-wdl">
                        W
                      </th>
                      <th scope="col" className="c-num c-wdl">
                        D
                      </th>
                      <th scope="col" className="c-num c-wdl">
                        L
                      </th>
                      <th scope="col" className="c-num">
                        GD
                      </th>
                      <th scope="col" className="c-num c-pts">
                        Pts
                      </th>
                      {odds && showOdds ? (
                        <th scope="col" className="c-odds">
                          Top 8 · Top 24
                        </th>
                      ) : (
                        <th scope="col" className="c-form">
                          Form
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((r, idx) => {
                      const pos = idx + 1;
                      const prev = before?.get(r.club.code);
                      const move = prev ? prev - pos : 0;
                      const vsBase = (basePos.get(r.club.code) ?? pos) - pos;
                      const gd = r.gf - r.ga;
                      const z = odds?.zones.get(r.club.code);
                      return (
                        <tr
                          key={r.club.code}
                          ref={(el) => {
                            if (el) rowEls.current.set(r.club.code, el);
                            else rowEls.current.delete(r.club.code);
                          }}
                          className={`z-${zone(pos)} ${pos === 8 || pos === 24 ? "cut" : ""} ${edited && vsBase !== 0 ? "moved" : ""} ${panel === r.club.code ? "sel" : ""}`}
                          onMouseEnter={() => setHover(r.club.code)}
                          onMouseLeave={() => setHover(null)}
                        >
                          <td className="c-pos">
                            <span className="lg-pos">{pos}</span>
                            {move !== 0 && (
                              <span className={`lg-move ${move > 0 ? "up" : "down"}`} aria-label={`${move > 0 ? "up" : "down"} ${Math.abs(move)} since matchday ${md - 1}`}>
                                {move > 0 ? "▲" : "▼"}
                                {Math.abs(move)}
                              </span>
                            )}
                          </td>
                          <td className="c-club">
                            <button type="button" className="lg-club" onClick={() => setPanel(r.club.code)} aria-label={`Open ${r.club.name}'s season`}>
                              <Crest club={r.club} />
                              <span className="lg-club-name">{r.club.name}</span>
                              <span className="lg-club-code">{r.club.code}</span>
                            </button>
                          </td>
                          <td className="c-num">{r.p}</td>
                          <td className="c-num c-wdl">{r.w}</td>
                          <td className="c-num c-wdl">{r.d}</td>
                          <td className="c-num c-wdl">{r.l}</td>
                          <td className="c-num">{gd > 0 ? `+${gd}` : gd}</td>
                          <td className="c-num c-pts">{r.pts}</td>
                          {odds && showOdds && z ? (
                            <td className="c-odds">
                              <span className="lg-chance" title={`Top 8 ${pct(z[0])} · 9–24 ${pct(z[1])} · Out ${pct(z[2])}`}>
                                <i className="r16" style={{ width: `${z[0] * 100}%` }} />
                                <i className="po" style={{ width: `${z[1] * 100}%` }} />
                                <i className="out" style={{ width: `${z[2] * 100}%` }} />
                              </span>
                              <span className="lg-chance-n">
                                {pct(z[0])} · {pct(z[0] + z[1])}
                              </span>
                            </td>
                          ) : (
                            <td className="c-form">
                              <span className="lg-form" aria-label={`Last results: ${r.form.slice(-5).join(" ")}`}>
                                {r.form.slice(-5).map((x, k) => (
                                  <i key={k} className={`f-${x}`} />
                                ))}
                              </span>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="lg-tip">Tap a club to open its season and what it needs.</p>
                <details className="lg-rules">
                  <summary>How ties are broken</summary>
                  <ol>
                    {RULES.map((r) => (
                      <li key={r.label}>{r.label}</li>
                    ))}
                  </ol>
                  <p>
                    Same order as <code>UEFATieBreakerStrategy</code> in the desktop app, which applies it as a Strategy
                    pattern so the order can change without touching the table logic.
                  </p>
                </details>
              </section>
            </div>
          </div>
        )}

        {tab === "race" && (
          <div role="tabpanel" id="panel-race" aria-labelledby="tab-race">
            <Race schedule={schedule} scores={scores} onOpen={setPanel} />
          </div>
        )}

        {tab === "draw" && (
          <div role="tabpanel" id="panel-draw" aria-labelledby="tab-draw">
            <Draw onPlay={playDraw} />
          </div>
        )}

        {tab === "knockouts" && (
          <div role="tabpanel" id="panel-knockouts" aria-labelledby="tab-knockouts">
            <Knockouts table={rank(schedule, scores, 8)} state={ko} setState={setKo} />
          </div>
        )}
      </main>

      {panel && (
        <ClubPanel
          code={panel}
          schedule={schedule}
          scores={scores}
          md={md}
          odds={odds}
          onClose={() => setPanel(null)}
        />
      )}

      <footer className="lg-end wrap">
        <p>Built by Muhammad Anas. Results from UEFA.com. Club crests belong to their clubs and are used only to identify them.</p>
        {embedded ? (
          <button type="button" className="lg-back lg-back-btn" onClick={onClose}>
            Close the demo
          </button>
        ) : (
          <a className="lg-back" href="/#work">
            ← Back to the portfolio
          </a>
        )}
      </footer>
    </div>
  );
}

function Stepper({ value, label, onChange }: { value: number; label: string; onChange: (delta: number) => void }) {
  return (
    <span className="lg-step">
      <button type="button" aria-label={`One more goal for ${label}`} onClick={() => onChange(1)} disabled={value >= MAX_GOALS}>
        +
      </button>
      <output aria-live="polite" aria-label={`${label} goals`}>
        {value}
      </output>
      <button type="button" aria-label={`One less goal for ${label}`} onClick={() => onChange(-1)} disabled={value <= 0}>
        −
      </button>
    </span>
  );
}
