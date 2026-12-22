"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { clubs, fixtures, type Club } from "./league";

type Score = [number, number];
type Row = {
  club: Club;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  awayGoals: number;
  awayWins: number;
  pts: number;
  form: ("W" | "D" | "L")[];
};

const clubBy = new Map(clubs.map((c) => [c.code, c]));
const MATCHDAYS = [1, 2, 3, 4, 5, 6, 7, 8];
const MAX_GOALS = 12;

// Same order as UEFATieBreakerStrategy in the desktop app:
// Points, goal difference, goals scored, away goals, wins, away wins, club coefficient, then name.
const RULES: { label: string; key: (r: Row) => number }[] = [
  { label: "Points", key: (r) => r.pts },
  { label: "Goal difference", key: (r) => r.gf - r.ga },
  { label: "Goals scored", key: (r) => r.gf },
  { label: "Away goals scored", key: (r) => r.awayGoals },
  { label: "Wins", key: (r) => r.w },
  { label: "Away wins", key: (r) => r.awayWins },
  { label: "5-year UEFA club coefficient", key: (r) => r.club.coef },
];

function rank(scores: Score[], throughMatchday: number): Row[] {
  const rows = new Map<string, Row>(
    clubs.map((c) => [c.code, { club: c, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, awayGoals: 0, awayWins: 0, pts: 0, form: [] }]),
  );
  fixtures.forEach((f, i) => {
    if (f[0] > throughMatchday) return;
    const [hg, ag] = scores[i];
    const home = rows.get(f[3])!;
    const away = rows.get(f[4])!;
    home.p++;
    away.p++;
    home.gf += hg;
    home.ga += ag;
    away.gf += ag;
    away.ga += hg;
    away.awayGoals += ag;
    if (hg > ag) {
      home.w++;
      away.l++;
      home.pts += 3;
      home.form.push("W");
      away.form.push("L");
    } else if (hg < ag) {
      away.w++;
      away.awayWins++;
      home.l++;
      away.pts += 3;
      home.form.push("L");
      away.form.push("W");
    } else {
      home.d++;
      away.d++;
      home.pts++;
      away.pts++;
      home.form.push("D");
      away.form.push("D");
    }
  });
  return [...rows.values()].sort((a, b) => {
    for (const rule of RULES) {
      const c = rule.key(b) - rule.key(a);
      if (c !== 0) return c;
    }
    return a.club.name.localeCompare(b.club.name);
  });
}

function zone(pos: number) {
  return pos <= 8 ? "r16" : pos <= 24 ? "po" : "out";
}

function Shield({ club, size = 20 }: { club: Club; size?: number }) {
  // Real crest from the desktop app's badges folder; the colour shield is the app's own fallback.
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img
        className="lg-shield lg-crest"
        src={`/crests/${club.code}.webp`}
        width={size}
        height={size}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <svg className="lg-shield" width={size} height={size * 1.15} viewBox="0 0 20 23" aria-hidden="true">
      <clipPath id={`s-${club.code}`}>
        <path d="M10 1 L19 4 V11 C19 16.5 15 20 10 22 C5 20 1 16.5 1 11 V4 Z" />
      </clipPath>
      <g clipPath={`url(#s-${club.code})`}>
        <rect width="20" height="23" fill={club.c1} />
        <rect x="10" width="10" height="23" fill={club.c2} />
      </g>
      <path d="M10 1 L19 4 V11 C19 16.5 15 20 10 22 C5 20 1 16.5 1 11 V4 Z" fill="none" stroke="currentColor" strokeOpacity="0.35" />
    </svg>
  );
}

function fmtDate(iso: string) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default function LeagueDemo() {
  const official = useMemo<Score[]>(() => fixtures.map((f) => [f[5], f[6]]), []);
  const [scores, setScores] = useState<Score[]>(official);
  const [md, setMd] = useState(8);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("ma-theme", next);
    } catch {}
    setTheme(next);
  };

  const daysEl = useRef<HTMLElement>(null);
  useEffect(() => {
    const strip = daysEl.current;
    const on = strip?.querySelector<HTMLElement>(".lg-day.on");
    if (strip && on && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: on.offsetLeft - strip.offsetLeft - 8, behavior: "smooth" });
    }
  }, [md]);

  const table = useMemo(() => rank(scores, md), [scores, md]);
  const before = useMemo(() => {
    const prev = md > 1 ? rank(scores, md - 1) : null;
    return prev ? new Map(prev.map((r, i) => [r.club.code, i + 1])) : null;
  }, [scores, md]);
  const officialPos = useMemo(() => new Map(rank(official, md).map((r, i) => [r.club.code, i + 1])), [official, md]);

  const edited = scores.reduce((n, s, i) => n + (s[0] !== official[i][0] || s[1] !== official[i][1] ? 1 : 0), 0);
  const matches = fixtures.map((f, i) => ({ f, i })).filter(({ f }) => f[0] === md);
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
      next[i] = official[i];
      return next;
    });

  // Slide rows to their new places when the order changes (FLIP).
  const rowEls = useRef(new Map<string, HTMLTableRowElement>());
  const lastTop = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rowEls.current.forEach((el, code) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const old = lastTop.current.get(code);
      lastTop.current.set(code, top);
      if (reduce || old === undefined || old === top) return;
      el.animate([{ transform: `translateY(${old - top}px)` }, { transform: "translateY(0)" }], {
        duration: 520,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
    });
  }, [table]);

  return (
    <div className="lg">
      <header className="lg-top">
        <div className="wrap lg-top-in">
          <a className="lg-back" href="/#work">
            ← Back to the portfolio
          </a>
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
        </div>
      </header>

      <main className="wrap">
        <section className="lg-intro">
          <p className="lg-kicker">ApexUCL · live demo</p>
          <h1 className="lg-title">Play the league phase</h1>
          <p className="lg-lede">
            This is the league engine from my JavaFX desktop app, rebuilt to run in your browser. It holds the real
            2025/26 Champions League league phase: 36 clubs, 144 results. Change any score and the table re-ranks with
            the same UEFA tie-breakers the app uses.
          </p>
          <p className="lg-small">
            The desktop app also generates the fixtures, tracks discipline and runs the knockout bracket, on MySQL.{" "}
            <a href="https://github.com/PS128bit/ApexUCL" target="_blank" rel="noreferrer">
              See the code on GitHub
            </a>
            .
          </p>
        </section>

        <nav className="lg-days" ref={daysEl} aria-label="Choose a matchday">
          {MATCHDAYS.map((d) => {
            const first = fixtures.find((f) => f[0] === d)!;
            return (
              <button
                key={d}
                type="button"
                className={`lg-day ${d === md ? "on" : ""} ${d < md ? "past" : ""}`}
                aria-pressed={d === md}
                onClick={() => setMd(d)}
              >
                <span className="lg-day-n">MD{d}</span>
                <span className="lg-day-date">{fmtDate(first[1])}</span>
              </button>
            );
          })}
        </nav>

        <div className="lg-grid">
          <section className="lg-panel lg-fixtures" aria-labelledby="lg-fx-h">
            <div className="lg-panel-head">
              <h2 id="lg-fx-h">Matchday {md}</h2>
              <p>Use + and − to change a score.</p>
            </div>
            <ul className="lg-matches">
              {matches.map(({ f, i }) => {
                const home = clubBy.get(f[3])!;
                const away = clubBy.get(f[4])!;
                const s = scores[i];
                const changed = s[0] !== official[i][0] || s[1] !== official[i][1];
                const lit = hover === home.code || hover === away.code;
                return (
                  <li key={i} className={`lg-match ${changed ? "changed" : ""} ${lit ? "lit" : ""}`}>
                    <span className="lg-team home">
                      <span className="lg-name">{home.name}</span>
                      <span className="lg-code">{home.code}</span>
                      <Shield club={home} />
                    </span>
                    <span className="lg-score">
                      <Stepper value={s[0]} label={home.name} onChange={(d) => bump(i, 0, d)} />
                      <span className="lg-dash">–</span>
                      <Stepper value={s[1]} label={away.name} onChange={(d) => bump(i, 1, d)} />
                    </span>
                    <span className="lg-team away">
                      <Shield club={away} />
                      <span className="lg-name">{away.name}</span>
                      <span className="lg-code">{away.code}</span>
                    </span>
                    {changed && (
                      <button type="button" className="lg-undo" onClick={() => undo(i)}>
                        Real result {official[i][0]}–{official[i][1]} · undo
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="lg-foot">
              <span>
                {edited === 0 ? "All results are the real ones." : `${edited} result${edited === 1 ? "" : "s"} changed`}
              </span>
              {edited > 0 && (
                <button type="button" className="btn btn-line lg-reset" onClick={() => setScores(official)}>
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
                  <th scope="col" className="c-form">
                    Form
                  </th>
                </tr>
              </thead>
              <tbody>
                {table.map((r, idx) => {
                  const pos = idx + 1;
                  const prev = before?.get(r.club.code);
                  const move = prev ? prev - pos : 0;
                  const vsReal = (officialPos.get(r.club.code) ?? pos) - pos;
                  const gd = r.gf - r.ga;
                  return (
                    <tr
                      key={r.club.code}
                      ref={(el) => {
                        if (el) rowEls.current.set(r.club.code, el);
                        else rowEls.current.delete(r.club.code);
                      }}
                      className={`z-${zone(pos)} ${pos === 8 || pos === 24 ? "cut" : ""} ${edited && vsReal !== 0 ? "moved" : ""}`}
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
                        <span className="lg-club">
                          <Shield club={r.club} />
                          <span className="lg-club-name">{r.club.name}</span>
                          <span className="lg-club-code">{r.club.code}</span>
                        </span>
                      </td>
                      <td className="c-num">{r.p}</td>
                      <td className="c-num c-wdl">{r.w}</td>
                      <td className="c-num c-wdl">{r.d}</td>
                      <td className="c-num c-wdl">{r.l}</td>
                      <td className="c-num">{gd > 0 ? `+${gd}` : gd}</td>
                      <td className="c-num c-pts">{r.pts}</td>
                      <td className="c-form">
                        <span className="lg-form" aria-label={`Last results: ${r.form.slice(-5).join(" ")}`}>
                          {r.form.slice(-5).map((x, k) => (
                            <i key={k} className={`f-${x}`} />
                          ))}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
      </main>

      <footer className="lg-end wrap">
        <p>
          Built by Muhammad Anas. Results from UEFA.com. Club crests belong to their clubs and are used only to identify them.
        </p>
        <a className="lg-back" href="/#work">
          ← Back to the portfolio
        </a>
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
