import { areas, contact, projects, skills, type Area, type Project } from "./data";

const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOMAIN_START = 3; // March 2026
const DOMAIN_SPAN = 10; // March to end of December

function pos(month: number) {
  return ((month - DOMAIN_START) / DOMAIN_SPAN) * 100;
}

function Timeline() {
  const used = Array.from(new Set(projects.map((p) => p.area))) as Area[];
  return (
    <section className="chart" aria-labelledby="chart-title">
      <div className="chart-head">
        <h2 id="chart-title">What I built in 2026</h2>
        <ul className="legend">
          {used.map((a) => (
            <li key={a}>
              <span className="swatch" style={{ background: areas[a].color }} aria-hidden="true" />
              {areas[a].label}
            </li>
          ))}
        </ul>
      </div>

      <div className="plot">
        <div className="axis" aria-hidden="true">
          <span className="axis-label-spacer" />
          <div className="axis-track">
            {MONTHS.map((m, i) => (
              <span key={m} className="tick" style={{ left: `${i * 10}%` }}>
                {m}
              </span>
            ))}
          </div>
        </div>

        <ol className="rows">
          {[...projects]
            .sort((a, b) => b.start - a.start)
            .map((p) => (
              <TimelineRow key={p.id} p={p} />
            ))}
        </ol>
      </div>
    </section>
  );
}

function TimelineRow({ p }: { p: Project }) {
  const href = p.featured ? `#${p.id}` : p.links[0]?.href;
  const external = !p.featured;
  return (
    <li className={`row ${p.featured ? "is-featured" : "is-minor"}`}>
      <a
        className="row-link"
        href={href}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        <span className="row-label">
          <span className="row-name">{p.name}</span>
          <span className="row-kind">
            {p.kind}, {p.when}
          </span>
        </span>
        <span className="row-track">
          {MONTHS.map((m, i) => (
            <span key={m} className="grid" style={{ left: `${i * 10}%` }} aria-hidden="true" />
          ))}
          <span
            className="bar"
            style={{
              left: `${pos(p.start)}%`,
              width: `max(10px, ${pos(p.end) - pos(p.start)}%)`,
              background: areas[p.area].color,
            }}
            aria-hidden="true"
          />
        </span>
      </a>
    </li>
  );
}

function CaseStudy({ p }: { p: Project }) {
  return (
    <article id={p.id} className="case" style={{ ["--area" as string]: areas[p.area].color }}>
      <aside className="case-meta">
        <p className="case-area">
          <span className="swatch" aria-hidden="true" />
          {areas[p.area].label}
        </p>
        <dl>
          <div>
            <dt>What</dt>
            <dd>{p.kind}</dd>
          </div>
          <div>
            <dt>When</dt>
            <dd>{p.when}</dd>
          </div>
          {p.role && (
            <div>
              <dt>Role</dt>
              <dd>{p.role}</dd>
            </div>
          )}
        </dl>
        {p.stack.length > 0 && (
          <ul className="stack" aria-label="Built with">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
      </aside>

      <div className="case-body">
        <h3>{p.name}</h3>
        <p className="case-summary">{p.summary}</p>
        {p.did.length > 0 && (
          <ul className="case-did">
            {p.did.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
        {p.links.length > 0 ? (
          <p className="case-links">
            {p.links.map((l) => (
              <a key={l.href} className="button" href={l.href} target="_blank" rel="noreferrer">
                {l.label}
              </a>
            ))}
          </p>
        ) : (
          <p className="case-note">The live site and full case study are on the way.</p>
        )}
      </div>
    </article>
  );
}

export default function Home() {
  const featured = projects.filter((p) => p.featured);
  return (
    <>
      <a className="skip" href="#work">
        Skip to projects
      </a>
      <header className="intro">
        <h1>Muhammad Anas</h1>
        <p className="lede">
          I design and build websites and Android apps, and I turn data into stories people can
          follow. Computer science at FAST National University, graduating December 2027.
        </p>
        <p className="where">Islamabad, Pakistan. Open to remote work.</p>
        <nav className="contact-links" aria-label="Contact">
          <a href={`mailto:${contact.email}`}>Email me</a>
          <a href={contact.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </nav>
      </header>

      <main>
        <Timeline />

        <section id="work" className="work" aria-label="Projects">
          {featured.map((p) => (
            <CaseStudy key={p.id} p={p} />
          ))}
        </section>

        <section className="skills" aria-labelledby="skills-title">
          <h2 id="skills-title">What I work with</h2>
          <dl className="skill-groups">
            {skills.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="outro">
        <h2>Have a project, or a role to fill?</h2>
        <p>
          <a className="mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </p>
        <p className="outro-links">
          <a href={contact.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
      </footer>
    </>
  );
}
