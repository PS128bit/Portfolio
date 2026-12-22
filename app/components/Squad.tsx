import { otherBuilds, projects, skills } from "../data";

// Every build with a known stack: featured projects, smaller projects and other repos.
const builds = [
  ...projects.filter((p) => p.stack.length).map((p) => ({ name: p.name, stack: p.stack })),
  ...otherBuilds,
];

const key = (t: string) => t.toLowerCase().replace(/\.js$/, "");

// "Caps" = how many builds used a tool, like a player's appearances.
function tally() {
  const counts = new Map<string, { name: string; caps: number }>();
  for (const b of builds) {
    for (const t of new Set(b.stack)) {
      const k = key(t);
      const cur = counts.get(k);
      counts.set(k, { name: cur?.name ?? t, caps: (cur?.caps ?? 0) + 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.caps - a.caps || a.name.localeCompare(b.name));
}

export default function Squad() {
  const ranked = tally();
  const xi = ranked.slice(0, 11);
  // Most-used up front: 3 forwards, 3 midfielders, 4 defenders, 1 keeper.
  const lines = [
    { line: "fwd", tools: xi.slice(0, 3) },
    { line: "mid", tools: xi.slice(3, 6) },
    { line: "def", tools: xi.slice(6, 10) },
    { line: "gk", tools: xi.slice(10, 11) },
  ];
  const starters = new Set(xi.map((t) => key(t.name)));
  const capsOf = new Map(ranked.map((t) => [key(t.name), t.caps]));
  const bench = Array.from(new Set([...ranked.map((t) => t.name), ...skills.flatMap((g) => g.items)])).filter(
    (s) => !starters.has(key(s))
  );

  return (
    <div className="squad">
      <div className="pitch" role="list" aria-label="Starting eleven: my most-used tools">
        <svg className="pitch-lines" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true">
          <rect x="12" y="12" width="376" height="536" rx="6" />
          <line x1="12" y1="280" x2="388" y2="280" />
          <circle cx="200" cy="280" r="54" />
          <rect x="100" y="12" width="200" height="86" />
          <rect x="150" y="12" width="100" height="34" />
          <rect x="100" y="462" width="200" height="86" />
          <rect x="150" y="514" width="100" height="34" />
        </svg>
        {lines.map((l) => (
          <div key={l.line} className={`pitch-line line-${l.line}`}>
            {l.tools.map((t) => (
              <div key={t.name} className="player" role="listitem">
                <span className="shirt" title={`Used in ${t.caps} builds`}>
                  {t.caps}
                </span>
                <span className="player-name">{t.name}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="bench">
        <h3>On the bench</h3>
        <p className="bench-note">The rest of the squad. The number is how many builds used it, where I have one.</p>
        <ul>
          {bench.map((b) => {
            const n = capsOf.get(key(b));
            return (
              <li key={b}>
                {b}
                {n ? <span className="bench-caps">{n}</span> : null}
              </li>
            );
          })}
        </ul>
        <p className="bench-key">
          <span className="shirt shirt-small">4</span>
          The eleven tools I&apos;ve used in the most builds start. Shirt numbers count builds.
        </p>
        <details className="bench-builds">
          <summary>The {builds.length} builds counted</summary>
          <p>{builds.map((b) => b.name).join(", ")}.</p>
        </details>
      </div>
    </div>
  );
}
