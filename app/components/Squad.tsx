import { formation, projects, skills } from "../data";

// Counts how many featured projects list a tool in their stack ("caps", like a player's appearances).
function caps(tool: string) {
  const t = tool.toLowerCase().replace(/\.js$/, "");
  return projects.filter((p) => p.featured && p.stack.some((s) => s.toLowerCase().replace(/\.js$/, "") === t)).length;
}

export default function Squad() {
  const starters = new Set(formation.flatMap((l) => l.tools.map((t) => t.toLowerCase())));
  const bench = Array.from(
    new Set(skills.flatMap((g) => g.items).filter((s) => !starters.has(s.toLowerCase().replace(/\.js$/, "")) && !starters.has(s.toLowerCase())))
  );

  return (
    <div className="squad">
      <div className="pitch" role="list" aria-label="Starting eleven tools">
        <svg className="pitch-lines" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true">
          <rect x="12" y="12" width="376" height="536" rx="6" />
          <line x1="12" y1="280" x2="388" y2="280" />
          <circle cx="200" cy="280" r="54" />
          <rect x="100" y="12" width="200" height="86" />
          <rect x="150" y="12" width="100" height="34" />
          <rect x="100" y="462" width="200" height="86" />
          <rect x="150" y="514" width="100" height="34" />
        </svg>
        {formation.map((line) => (
          <div key={line.line} className={`pitch-line line-${line.line}`}>
            {line.tools.map((t) => {
              const n = caps(t);
              return (
                <div key={t} className="player" role="listitem">
                  <span className="shirt" title={n ? `Used in ${n} project${n > 1 ? "s" : ""} on this page` : undefined}>
                    {n || ""}
                  </span>
                  <span className="player-name">{t}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="bench">
        <h3>On the bench</h3>
        <p className="bench-note">Also in the squad, from coursework and other builds.</p>
        <ul>
          {bench.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <p className="bench-key">
          <span className="shirt shirt-small">3</span>
          The number on a shirt is how many of the projects on this page used that tool.
        </p>
      </div>
    </div>
  );
}
