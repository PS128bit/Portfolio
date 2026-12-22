// The ApexUCL league, draw and knockout rules, ported from the Java desktop app:
//   UEFATieBreakerStrategy  -> rank()
//   SwissFixtureGenerator   -> runDraw()
//   Compliance rules        -> auditDraw()
//   KnockoutController      -> playoffPairs(), R16_SLOT_RANKS, nextSlot()
// Plus a small match model for "simulate" and the Monte Carlo odds.

import { clubs, fixtures as realFixtures, type Club, type Fixture } from "./league";

export type Score = [number, number];
/** A match on the schedule: matchday, home code, away code, date, kick-off. */
export type Match = { md: number; home: string; away: string; date: string; time: string };

export type Row = {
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

export const N = clubs.length; // 36
export const clubBy = new Map(clubs.map((c) => [c.code, c]));
export const indexOf = new Map(clubs.map((c, i) => [c.code, i]));

export const realSchedule: Match[] = realFixtures.map((f: Fixture) => ({ md: f[0], date: f[1], time: f[2], home: f[3], away: f[4] }));
export const realScores: Score[] = realFixtures.map((f: Fixture) => [f[5], f[6]]);
export const MATCHDAY_DATES: string[] = [1, 2, 3, 4, 5, 6, 7, 8].map((d) => realFixtures.find((f) => f[0] === d)![1]);

// ---------------------------------------------------------------- ranking

export const RULES: { label: string; key: (r: Row) => number }[] = [
  { label: "Points", key: (r) => r.pts },
  { label: "Goal difference", key: (r) => r.gf - r.ga },
  { label: "Goals scored", key: (r) => r.gf },
  { label: "Away goals scored", key: (r) => r.awayGoals },
  { label: "Wins", key: (r) => r.w },
  { label: "Away wins", key: (r) => r.awayWins },
  { label: "5-year UEFA club coefficient", key: (r) => r.club.coef },
];

function compareRows(a: Row, b: Row) {
  for (const rule of RULES) {
    const c = rule.key(b) - rule.key(a);
    if (c !== 0) return c;
  }
  return a.club.name.localeCompare(b.club.name);
}

export function rank(schedule: Match[], scores: Score[], throughMd: number): Row[] {
  const rows: Row[] = clubs.map((c) => ({ club: c, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, awayGoals: 0, awayWins: 0, pts: 0, form: [] }));
  const order = schedule.map((m, i) => i).sort((a, b) => schedule[a].md - schedule[b].md);
  for (const i of order) {
    const m = schedule[i];
    if (m.md > throughMd) continue;
    const [hg, ag] = scores[i];
    const home = rows[indexOf.get(m.home)!];
    const away = rows[indexOf.get(m.away)!];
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
  }
  return rows.sort(compareRows);
}

/** Rank of every club after each matchday: positions[md-1].get(code) */
export function positionsByMatchday(schedule: Match[], scores: Score[]): Map<string, number>[] {
  return [1, 2, 3, 4, 5, 6, 7, 8].map((md) => new Map(rank(schedule, scores, md).map((r, i) => [r.club.code, i + 1])));
}

export function pct(x: number) {
  if (x > 0 && x < 0.005) return "<1%";
  if (x < 1 && x > 0.995) return ">99%";
  return `${Math.round(x * 100)}%`;
}

export function zone(pos: number) {
  return pos <= 8 ? "r16" : pos <= 24 ? "po" : "out";
}

// ---------------------------------------------------------------- match model

/** Small seeded random generator so a simulation can be replayed. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function poisson(lambda: number, rand: () => number) {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rand();
  } while (p > L && k < 12);
  return k - 1;
}

/**
 * Goals for each side from a Poisson model. Strength comes from the 5-year UEFA
 * coefficient (softened, so underdogs still win sometimes) plus home advantage.
 */
export function simulateMatch(home: string, away: string, rand: () => number, neutral = false): Score {
  const sh = clubBy.get(home)!.coef + 25;
  const sa = clubBy.get(away)!.coef + 25;
  const ratio = Math.log(sh / sa);
  const lh = Math.exp((neutral ? 0.18 : 0.3) + 0.55 * ratio);
  const la = Math.exp((neutral ? 0.18 : 0.06) - 0.55 * ratio);
  return [poisson(lh, rand), poisson(la, rand)];
}

// ---------------------------------------------------------------- Monte Carlo odds

export type Odds = {
  runs: number;
  /** per club code: share of runs finishing 1-8, 9-24, 25-36 */
  zones: Map<string, [number, number, number]>;
  /** per club code: points still to play for -> [runs, top-8 runs, top-24 runs] */
  byHaul: Map<string, Map<number, [number, number, number]>>;
};

/** Plays every match after `fromMd` many times and counts where each club finishes. */
export function monteCarlo(schedule: Match[], scores: Score[], fromMd: number, runs = 2000, seed = 7): Odds {
  const rand = rng(seed);
  const hi = schedule.map((m) => indexOf.get(m.home)!);
  const ai = schedule.map((m) => indexOf.get(m.away)!);
  const coef = clubs.map((c) => c.coef);
  const names = clubs.map((c) => c.name);
  const played = schedule.map((m) => m.md <= fromMd);

  // fixed part of the table
  const base = new Float64Array(N * 6); // pts, gf, ga, awayGoals, w, awayWins
  schedule.forEach((m, i) => {
    if (!played[i]) return;
    add(base, hi[i], ai[i], scores[i][0], scores[i][1]);
  });

  const zoneCount = clubs.map(() => [0, 0, 0] as [number, number, number]);
  const haul = clubs.map(() => new Map<number, [number, number, number]>());
  const t = new Float64Array(N * 6);
  const extra = new Int32Array(N);
  const idx = Array.from({ length: N }, (_, i) => i);
  const remaining = schedule.map((_, i) => i).filter((i) => !played[i]);

  for (let r = 0; r < runs; r++) {
    t.set(base);
    extra.fill(0);
    for (const i of remaining) {
      const [hg, ag] = simulateMatch(schedule[i].home, schedule[i].away, rand);
      add(t, hi[i], ai[i], hg, ag);
      if (hg > ag) extra[hi[i]] += 3;
      else if (hg < ag) extra[ai[i]] += 3;
      else {
        extra[hi[i]] += 1;
        extra[ai[i]] += 1;
      }
    }
    idx.sort((a, b) => {
      const pa = a * 6;
      const pb = b * 6;
      return (
        t[pb] - t[pa] ||
        t[pb + 1] - t[pb + 2] - (t[pa + 1] - t[pa + 2]) ||
        t[pb + 1] - t[pa + 1] ||
        t[pb + 3] - t[pa + 3] ||
        t[pb + 4] - t[pa + 4] ||
        t[pb + 5] - t[pa + 5] ||
        coef[b] - coef[a] ||
        names[a].localeCompare(names[b])
      );
    });
    for (let p = 0; p < N; p++) {
      const c = idx[p];
      const z = p < 8 ? 0 : p < 24 ? 1 : 2;
      zoneCount[c][z]++;
      const h = haul[c].get(extra[c]) ?? [0, 0, 0];
      h[0]++;
      if (z === 0) h[1]++;
      if (z <= 1) h[2]++;
      haul[c].set(extra[c], h);
    }
  }

  return {
    runs,
    zones: new Map(clubs.map((c, i) => [c.code, zoneCount[i].map((x) => x / runs) as [number, number, number]])),
    byHaul: new Map(clubs.map((c, i) => [c.code, haul[i]])),
  };
}

function add(t: Float64Array, h: number, a: number, hg: number, ag: number) {
  const H = h * 6;
  const A = a * 6;
  t[H + 1] += hg;
  t[H + 2] += ag;
  t[A + 1] += ag;
  t[A + 2] += hg;
  t[A + 3] += ag;
  if (hg > ag) {
    t[H] += 3;
    t[H + 4]++;
  } else if (hg < ag) {
    t[A] += 3;
    t[A + 4]++;
    t[A + 5]++;
  } else {
    t[H]++;
    t[A]++;
  }
}

// ---------------------------------------------------------------- seeding pots and the Swiss draw

/** UC-03: clubs by coefficient into four pots of nine; the title holder goes into Pot 1. */
export function seedingPots(): Club[][] {
  const holder = clubs.find((c) => c.holder);
  const rest = clubs.filter((c) => c !== holder).sort((a, b) => b.coef - a.coef);
  const ordered = holder ? [holder, ...rest] : rest;
  const pots: Club[][] = [[], [], [], []];
  ordered.forEach((c, i) => pots[Math.floor(i / 9)].push(c));
  pots.forEach((p) => p.sort((a, b) => b.coef - a.coef));
  return pots;
}

export type DrawResult = {
  pots: Club[][];
  /** home, away club codes and 1-based matchday, in the order the solver placed them */
  matches: { home: string; away: string; md: number }[];
  attempts: number;
  steps: number;
  ms: number;
};

const MAX_ATTEMPTS = 300;
const PAIRING_NODE_LIMIT = 20000;
const CALENDAR_NODE_LIMIT = 60000;
const MAX_PER_ASSOCIATION = 2;

/** Port of SwissFixtureGenerator: phase 1 pairs every pot with every pot, phase 2 colours matchdays. */
export function runDraw(seed: number): DrawResult {
  const t0 = performance.now();
  const rand = rng(seed);
  const shuffle = <T,>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  const pots = seedingPots();
  const list = pots.flat();
  const n = list.length;
  const assocIdx = new Map<string, number>();
  const assocOf = list.map((c) => {
    if (!assocIdx.has(c.assoc)) assocIdx.set(c.assoc, assocIdx.size);
    return assocIdx.get(c.assoc)!;
  });
  const met = Array.from({ length: n }, () => new Uint8Array(n));
  const assocCount = Array.from({ length: n }, () => new Uint8Array(assocIdx.size));
  let nodes = 0;
  let steps = 0;

  const canMeet = (a: number, b: number) =>
    a !== b &&
    !met[a][b] &&
    assocOf[a] !== assocOf[b] &&
    assocCount[a][assocOf[b]] < MAX_PER_ASSOCIATION &&
    assocCount[b][assocOf[a]] < MAX_PER_ASSOCIATION;
  const meet = (a: number, b: number, d: number) => {
    met[a][b] = met[b][a] = d > 0 ? 1 : 0;
    assocCount[a][assocOf[b]] += d;
    assocCount[b][assocOf[a]] += d;
  };

  function matchPots(p: number, q: number, hostOf: number[], used: boolean[], assigned: number): boolean {
    if (assigned === 9) return true;
    if (++nodes > PAIRING_NODE_LIMIT) return false;
    steps++;
    let best = -1;
    let bestOpts: number[] | null = null;
    for (let s = 0; s < 9; s++) {
      if (hostOf[s] !== -1) continue;
      const opts: number[] = [];
      for (let t = 0; t < 9; t++) if (!used[t] && canMeet(p * 9 + s, q * 9 + t)) opts.push(t);
      if (opts.length === 0) return false;
      if (!bestOpts || opts.length < bestOpts.length) {
        best = s;
        bestOpts = opts;
      }
    }
    for (const t of shuffle(bestOpts!)) {
      const home = p * 9 + best;
      const away = q * 9 + t;
      meet(home, away, 1);
      hostOf[best] = t;
      used[t] = true;
      if (matchPots(p, q, hostOf, used, assigned + 1)) return true;
      meet(home, away, -1);
      hostOf[best] = -1;
      used[t] = false;
    }
    return false;
  }

  function buildPairings(): number[][] | null {
    met.forEach((r) => r.fill(0));
    assocCount.forEach((r) => r.fill(0));
    const potPairs: number[][] = [];
    for (let p = 0; p < 4; p++) for (let q = 0; q < 4; q++) potPairs.push([p, q]);
    shuffle(potPairs);
    const out: number[][] = [];
    for (const [p, q] of potPairs) {
      const hostOf = new Array(9).fill(-1);
      nodes = 0;
      if (!matchPots(p, q, hostOf, new Array(9).fill(false), 0)) return null;
      for (let s = 0; s < 9; s++) out.push([p * 9 + s, q * 9 + hostOf[s]]);
    }
    return out;
  }

  function colourEdges(pairs: number[][], colour: number[], usedMd: number[], done: number): boolean {
    if (done === pairs.length) return true;
    if (++nodes > CALENDAR_NODE_LIMIT) return false;
    steps++;
    const full = (1 << 8) - 1;
    let best = -1;
    let bestFree = 0;
    let bestCount = 99;
    for (let e = 0; e < pairs.length; e++) {
      if (colour[e] !== -1) continue;
      const free = full & ~usedMd[pairs[e][0]] & ~usedMd[pairs[e][1]];
      let count = 0;
      for (let x = free; x; x &= x - 1) count++;
      if (count === 0) return false;
      if (count < bestCount) {
        best = e;
        bestFree = free;
        bestCount = count;
        if (count === 1) break;
      }
    }
    const options: number[] = [];
    for (let c = 0; c < 8; c++) if (bestFree & (1 << c)) options.push(c);
    const [a, b] = pairs[best];
    for (const c of shuffle(options)) {
      colour[best] = c;
      usedMd[a] |= 1 << c;
      usedMd[b] |= 1 << c;
      if (colourEdges(pairs, colour, usedMd, done + 1)) return true;
      colour[best] = -1;
      usedMd[a] &= ~(1 << c);
      usedMd[b] &= ~(1 << c);
    }
    return false;
  }

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const pairs = buildPairings();
    if (!pairs) continue;
    const colour = new Array(pairs.length).fill(-1);
    nodes = 0;
    if (!colourEdges(pairs, colour, new Array(n).fill(0), 0)) continue;
    return {
      pots,
      matches: pairs.map(([h, a], e) => ({ home: list[h].code, away: list[a].code, md: colour[e] + 1 })),
      attempts: attempt,
      steps,
      ms: performance.now() - t0,
    };
  }
  throw new Error("No valid schedule was found after " + MAX_ATTEMPTS + " attempts.");
}

export type AuditLine = { rule: string; ok: boolean; detail: string };

/** The compliance audit (CountryProtectionRule, ForeignAssociationLimitRule, HomeAwayBalanceRule, plus pot and calendar checks). */
export function auditDraw(matches: { home: string; away: string; md: number }[], pots: Club[][]): AuditLine[] {
  const potOf = new Map<string, number>();
  pots.forEach((p, i) => p.forEach((c) => potOf.set(c.code, i)));
  let sameCountry = 0;
  let overLimit = 0;
  let badBalance = 0;
  let badPots = 0;
  let clash = 0;
  let repeat = 0;
  const seen = new Set<string>();
  for (const m of matches) {
    if (clubBy.get(m.home)!.assoc === clubBy.get(m.away)!.assoc) sameCountry++;
    const key = [m.home, m.away].sort().join("-");
    if (seen.has(key)) repeat++;
    seen.add(key);
  }
  for (const c of clubs) {
    const mine = matches.filter((m) => m.home === c.code || m.away === c.code);
    const home = mine.filter((m) => m.home === c.code).length;
    if (home !== 4 || mine.length !== 8) badBalance++;
    const perAssoc = new Map<string, number>();
    const perPot = [
      [0, 0],
      [0, 0],
      [0, 0],
      [0, 0],
    ];
    const mds = new Set<number>();
    for (const m of mine) {
      const opp = m.home === c.code ? m.away : m.home;
      const a = clubBy.get(opp)!.assoc;
      perAssoc.set(a, (perAssoc.get(a) ?? 0) + 1);
      perPot[potOf.get(opp)!][m.home === c.code ? 0 : 1]++;
      mds.add(m.md);
    }
    if ([...perAssoc.values()].some((v) => v > MAX_PER_ASSOCIATION)) overLimit++;
    if (perPot.some(([h, a]) => h !== 1 || a !== 1)) badPots++;
    if (mds.size !== 8) clash++;
  }
  const line = (rule: string, bad: number, okText: string, badText: string): AuditLine => ({ rule, ok: bad === 0, detail: bad === 0 ? okText : `${bad} ${badText}` });
  return [
    line("144 fixtures, no repeats", repeat + (matches.length === 144 ? 0 : 1), `${matches.length} different pairings`, "repeated pairings"),
    line("Country protection", sameCountry, "No club meets a club from its own country", "same-country fixtures"),
    line("Foreign association limit", overLimit, "At most 2 opponents from any one country", "clubs over the limit"),
    line("Home/away balance", badBalance, "Every club plays 4 at home and 4 away", "clubs out of balance"),
    line("Two opponents from each pot", badPots, "One home and one away against every pot", "clubs with a wrong pot mix"),
    line("One match per matchday", clash, "Every club plays once on each of the 8 matchdays", "clubs with a calendar clash"),
  ];
}

// ---------------------------------------------------------------- knockouts

/** UC-11: 9 v 24, 10 v 23 ... 16 v 17; a same-country pairing swaps opponents with the neighbouring tie. */
export function playoffPairs(table: Row[]): { seeded: Club; unseeded: Club; seedRank: number; note?: string }[] {
  const seeded = table.slice(8, 16).map((r) => r.club);
  const opponents = table.slice(16, 24).map((r) => r.club).reverse();
  const notes: (string | undefined)[] = new Array(8).fill(undefined);
  for (let i = 0; i < 8; i++) {
    if (seeded[i].assoc === opponents[i].assoc) {
      const j = i % 2 === 0 ? i + 1 : i - 1;
      if (seeded[i].assoc !== opponents[j].assoc && seeded[j].assoc !== opponents[i].assoc) {
        notes[i] = `Swapped opponents with ${seeded[j].name} to avoid a same-country tie.`;
        [opponents[i], opponents[j]] = [opponents[j], opponents[i]];
      }
    }
  }
  return seeded.map((s, i) => ({ seeded: s, unseeded: opponents[i], seedRank: 9 + i, note: notes[i] }));
}

/** R16 slot order from KnockoutController: league rank of the direct qualifier in slots 1..8. */
export const R16_SLOT_RANKS = [1, 8, 4, 5, 2, 7, 3, 6];

/** Bracket.nextSlot: 1-8 R16, 9-12 QF, 13-14 SF, 15 Final. */
export function nextSlot(slot: number) {
  if (slot <= 8) return 8 + Math.floor((slot + 1) / 2);
  if (slot <= 12) return 12 + Math.floor((slot - 7) / 2);
  return 15;
}
