"use client";

import { useMemo } from "react";
import Crest from "./Crest";
import type { Club } from "./league";
import { R16_SLOT_RANKS, nextSlot, playoffPairs, rng, simulateMatch, type Row } from "./engine";

export type KoState = { legs: Record<string, (number | null)[]>; decider: Record<string, string> };

type Stage = "PO" | "R16" | "QF" | "SF" | "F";
type Tie = {
  key: string;
  stage: Stage;
  label: string;
  a?: Club; // seeded: hosts leg 2
  b?: Club; // unseeded: hosts leg 1
  aWait?: string;
  bWait?: string;
  aRank?: number;
  bRank?: number;
  legCount: 1 | 2;
  legs: (number | null)[]; // [a leg1, b leg1, a leg2, b leg2]
  aggA: number;
  aggB: number;
  complete: boolean;
  level: boolean;
  winner?: Club;
  note?: string;
};

const STAGE_NAME: Record<Stage, string> = { PO: "Play-off", R16: "Round of 16", QF: "Quarter-final", SF: "Semi-final", F: "Final" };

function evalTie(st: KoState, t: Omit<Tie, "legs" | "aggA" | "aggB" | "complete" | "level" | "winner">): Tie {
  const legs = st.legs[t.key] ?? new Array(t.legCount * 2).fill(null);
  const both = !!(t.a && t.b);
  const complete = both && legs.every((v) => v !== null);
  const aggA = (legs[0] ?? 0) + (legs[2] ?? 0);
  const aggB = (legs[1] ?? 0) + (legs[3] ?? 0);
  let winner: Club | undefined;
  let level = false;
  if (complete) {
    if (aggA !== aggB) winner = aggA > aggB ? t.a : t.b;
    else {
      level = true;
      const d = st.decider[t.key];
      winner = d === t.a!.code ? t.a : d === t.b!.code ? t.b : undefined;
    }
  }
  return { ...t, legs, aggA, aggB, complete, level, winner };
}

function build(table: Row[], st: KoState) {
  const rankOf = new Map(table.map((r, i) => [r.club.code, i + 1]));
  const po = playoffPairs(table).map((p, i) =>
    evalTie(st, {
      key: `PO:${p.seeded.code}:${p.unseeded.code}`,
      stage: "PO",
      label: `Play-off ${i + 1}`,
      a: p.seeded,
      b: p.unseeded,
      aRank: p.seedRank,
      bRank: rankOf.get(p.unseeded.code),
      legCount: 2,
      note: p.note,
    }),
  );
  const slots: Tie[] = [];
  const winnerLabel = (t: Tie) => (t.a && t.b ? `Winner of ${t.a.code}/${t.b.code}` : `Winner of ${t.label}`);
  for (let s = 1; s <= 8; s++) {
    const rk = R16_SLOT_RANKS[s - 1];
    const top = table[rk - 1].club;
    const feeder = po.find((t) => t.aRank === 17 - rk)!;
    const w = feeder.winner;
    slots.push(
      evalTie(st, {
        key: `R16:${top.code}:${w?.code ?? "?"}`,
        stage: "R16",
        label: `Round of 16 · ${s}`,
        a: top,
        b: w,
        aRank: rk,
        bRank: w ? rankOf.get(w.code) : undefined,
        bWait: winnerLabel(feeder),
        legCount: 2,
      }),
    );
  }
  for (let s = 9; s <= 15; s++) {
    const [f1, f2] = slots.filter((_, i) => nextSlot(i + 1) === s && i + 1 < s);
    const stage: Stage = s <= 12 ? "QF" : s <= 14 ? "SF" : "F";
    const a = f1.winner;
    const b = f2.winner;
    slots.push(
      evalTie(st, {
        key: `${stage}:${a?.code ?? "?"}:${b?.code ?? "?"}`,
        stage,
        label: stage === "F" ? "Final" : `${STAGE_NAME[stage]} · ${s <= 12 ? s - 8 : s - 12}`,
        a,
        b,
        aRank: a ? rankOf.get(a.code) : undefined,
        bRank: b ? rankOf.get(b.code) : undefined,
        aWait: winnerLabel(f1),
        bWait: winnerLabel(f2),
        legCount: stage === "F" ? 1 : 2,
      }),
    );
  }
  return { po, slots, champion: slots[14].winner };
}

export default function Knockouts({ table, state, setState }: { table: Row[]; state: KoState; setState: (s: KoState) => void }) {
  const { po, slots, champion } = useMemo(() => build(table, state), [table, state]);

  const setLeg = (key: string, count: number, i: number, raw: string) => {
    const legs = (state.legs[key] ?? new Array(count * 2).fill(null)).slice();
    legs[i] = raw === "" ? null : Math.max(0, Math.min(12, Math.floor(Number(raw)) || 0));
    setState({ legs: { ...state.legs, [key]: legs }, decider: state.decider });
  };
  const decide = (key: string, code: string) => setState({ legs: state.legs, decider: { ...state.decider, [key]: code } });

  const simulateAll = () => {
    const rand = rng(Date.now() & 0xffffffff);
    const st: KoState = { legs: { ...state.legs }, decider: { ...state.decider } };
    for (let pass = 0; pass < 6; pass++) {
      const b = build(table, st);
      let changed = false;
      for (const t of [...b.po, ...b.slots]) {
        if (!t.a || !t.b || t.winner) continue;
        const legs = t.legs.slice();
        if (t.legCount === 1) {
          if (legs[0] === null || legs[1] === null) [legs[0], legs[1]] = simulateMatch(t.a.code, t.b.code, rand, true);
        } else {
          if (legs[0] === null || legs[1] === null) {
            const [bg, ag] = simulateMatch(t.b.code, t.a.code, rand);
            legs[0] = ag;
            legs[1] = bg;
          }
          if (legs[2] === null || legs[3] === null) [legs[2], legs[3]] = simulateMatch(t.a.code, t.b.code, rand);
        }
        st.legs[t.key] = legs;
        const aggA = (legs[0] ?? 0) + (legs[2] ?? 0);
        const aggB = (legs[1] ?? 0) + (legs[3] ?? 0);
        if (aggA === aggB) {
          const pa = (t.a.coef + 25) / (t.a.coef + t.b.coef + 50);
          st.decider[t.key] = rand() < pa ? t.a.code : t.b.code;
        }
        changed = true;
      }
      if (!changed) break;
    }
    setState(st);
  };

  const left = [...po, ...slots].filter((t) => !t.winner).length;

  return (
    <div className="ko">
      <section className="lg-panel ko-intro">
        <div className="lg-panel-head">
          <h2>Knockout phase</h2>
          <p>Built from your final league table. Change league results and these ties change with them.</p>
        </div>
        <div className="ko-tools">
          <p>
            Places 9–24 play two-legged play-offs, 9 v 24 down to 16 v 17, swapping a neighbour if two clubs share a
            country. The winners join the top 8 in a fixed-path bracket where 1st and 2nd sit in opposite halves. Type
            scores in, or let the model play them.
          </p>
          <div className="draw-btns">
            <button type="button" className="btn btn-emerald lg-btn" onClick={simulateAll} disabled={left === 0}>
              {left === 0 ? "All ties decided" : `Simulate the ${left} tie${left === 1 ? "" : "s"} left`}
            </button>
            <button
              type="button"
              className="btn btn-line lg-btn"
              onClick={() => setState({ legs: {}, decider: {} })}
              disabled={Object.keys(state.legs).length === 0}
            >
              Clear all scores
            </button>
          </div>
        </div>
      </section>

      {champion && (
        <section className="ko-champ" aria-live="polite">
          <Crest club={champion} size={72} />
          <div>
            <p>2025/26 champions in your version</p>
            <h2>{champion.name}</h2>
          </div>
        </section>
      )}

      <h2 className="ko-h">Knockout play-offs</h2>
      <div className="ko-po">
        {po.map((t) => (
          <TieCard key={t.key} t={t} onLeg={setLeg} onDecide={decide} />
        ))}
      </div>

      <h2 className="ko-h">The bracket</h2>
      <div className="ko-bracket-scroll">
        <div className="ko-bracket">
          {(
            [
              ["Round of 16", slots.slice(0, 8)],
              ["Quarter-finals", slots.slice(8, 12)],
              ["Semi-finals", slots.slice(12, 14)],
              ["Final", slots.slice(14)],
            ] as [string, Tie[]][]
          ).map(([name, ties]) => (
            <div key={name} className="ko-col">
              <h3>{name}</h3>
              <div className="ko-col-ties">
                {ties.map((t) => (
                  <TieCard key={t.key + t.label} t={t} onLeg={setLeg} onDecide={decide} compact />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TieCard({
  t,
  onLeg,
  onDecide,
  compact = false,
}: {
  t: Tie;
  onLeg: (key: string, count: number, i: number, raw: string) => void;
  onDecide: (key: string, code: string) => void;
  compact?: boolean;
}) {
  const ready = !!(t.a && t.b);
  const sides = [
    { club: t.a, wait: t.aWait, rank: t.aRank, idx: [0, 2], agg: t.aggA },
    { club: t.b, wait: t.bWait, rank: t.bRank, idx: [1, 3], agg: t.aggB },
  ];
  return (
    <article className={`ko-tie ${compact ? "compact" : ""} ${t.winner ? "done" : ""} ${t.stage === "F" ? "final" : ""}`}>
      <header>
        <span>{t.label}</span>
        {t.legCount === 2 && ready && <span className="ko-where">Leg 1 at {t.b!.code}</span>}
        {t.stage === "F" && <span className="ko-where">One match</span>}
      </header>
      <div className={`ko-grid legs-${t.legCount}`}>
        <span />
        {t.legCount === 2 ? (
          <>
            <span className="ko-colh">L1</span>
            <span className="ko-colh">L2</span>
            <span className="ko-colh">Agg</span>
          </>
        ) : (
          <span className="ko-colh">Score</span>
        )}
        {sides.map((s, k) => (
          <div key={k} className={`ko-side ${t.winner && s.club && t.winner.code === s.club.code ? "win" : ""} ${t.winner && s.club && t.winner.code !== s.club.code ? "lose" : ""}`}>
            <span className="ko-club">
              {s.club ? (
                <>
                  <Crest club={s.club} size={18} />
                  <span className="ko-name">{s.club.name}</span>
                  {s.rank && <span className="ko-rank">{s.rank}</span>}
                </>
              ) : (
                <span className="ko-wait">{s.wait}</span>
              )}
            </span>
            {s.idx.slice(0, t.legCount).map((li) => (
              <input
                key={li}
                type="number"
                inputMode="numeric"
                min={0}
                max={12}
                className="ko-in"
                value={t.legs[li] ?? ""}
                disabled={!ready}
                aria-label={`${s.club?.name ?? "TBC"} goals, ${t.legCount === 2 ? `leg ${li < 2 ? 1 : 2}` : "final"}`}
                onChange={(e) => onLeg(t.key, t.legCount, li, e.target.value)}
              />
            ))}
            {t.legCount === 2 && <span className="ko-agg">{t.legs[s.idx[0]] !== null || t.legs[s.idx[1]] !== null ? s.agg : "–"}</span>}
          </div>
        ))}
      </div>
      {t.level && ready && (
        <div className="ko-decide">
          {t.winner ? (
            <span>
              {t.winner.name} won on extra time or penalties.{" "}
              <button type="button" onClick={() => onDecide(t.key, t.winner!.code === t.a!.code ? t.b!.code : t.a!.code)}>
                Switch
              </button>
            </span>
          ) : (
            <>
              <span>Level. Who won on extra time or penalties?</span>
              <button type="button" onClick={() => onDecide(t.key, t.a!.code)}>
                {t.a!.code}
              </button>
              <button type="button" onClick={() => onDecide(t.key, t.b!.code)}>
                {t.b!.code}
              </button>
            </>
          )}
        </div>
      )}
      {t.note && !compact && <p className="ko-note">{t.note}</p>}
    </article>
  );
}
