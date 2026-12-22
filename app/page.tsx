import { areas, contact, projects, skills, type Area, type Project } from "./data";
import Reveal from "./components/Reveal";
import Nav from "./components/Nav";
import Art from "./components/Art";

const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOMAIN_START = 3; // March 2026
const DOMAIN_SPAN = 10; // March to the end of December

const pos = (month: number) => ((month - DOMAIN_START) / DOMAIN_SPAN) * 100;

function Hero() {
  return (
    <header id="top" className="hero">
      <svg className="hero-pitch" viewBox="0 0 600 400" fill="none" aria-hidden="true">
        <rect className="line" x="10" y="10" width="580" height="380" rx="6" pathLength={1} />
        <line className="line" x1="300" y1="10" x2="300" y2="390" pathLength={1} />
        <circle className="line" cx="300" cy="200" r="58" pathLength={1} />
        <rect className="line" x="10" y="100" width="96" height="200" pathLength={1} />
        <rect className="line" x="494" y="100" width="96" height="200" pathLength={1} />
        <rect className="line" x="10" y="152" width="34" height="96" pathLength={1} />
        <rect className="line" x="556" y="152" width="34" height="96" pathLength={1} />
        <path className="line" d="M494 156 A48 48 0 0 0 494 244" pathLength={1} />
        {[
          [528, 186, 10], [512, 222, 7], [470, 170, 6], [540, 214, 5],
          [452, 236, 4], [430, 196, 4], [548, 196, 8], [404, 160, 3],
        ].map(([cx, cy, r], i) => (
          <circle key={i} className={`shot ${i === 0 || i === 6 ? "goal" : ""}`} cx={cx} cy={cy} r={r} style={{ animationDelay: `${1.4 + i * 0.09}s` }} />
        ))}
      </svg>

      <div className="hero-inner">
        <p className="hero-kicker">Designer and frontend engineer in Islamabad</p>
        <h1>
          <span className="mask"><span>Muhammad</span></span>
          <span className="mask"><span>Anas</span></span>
        </h1>
        <p className="hero-lede">
          I design and build websites and Android apps, and I turn data into stories people can
          follow. Computer science at FAST National University, graduating December 2027. Open to
          remote work.
        </p>
        <div className="hero-actions">
          <a className="btn btn-gold" href="#work">See my work</a>
          <a className="btn btn-ghost" href={`mailto:${contact.email}`}>Email me</a>
        </div>
      </div>
    </header>
  );
}

function Ticker() {
  const items = skills.flatMap((g) => g.items);
  const row = (
    <ul>
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
  return (
    <div className="ticker" aria-label="Tools I use">
      <div className="ticker-track">
        {row}
        <div aria-hidden="true">{row}</div>
      </div>
    </div>
  );
}

function Timeline() {
  const used = Array.from(new Set(projects.map((p) => p.area))) as Area[];
  const rows = [...projects].sort((a, b) => b.start - a.start);
  return (
    <section id="timeline" className="band band-white">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>What I built in 2026</h2>
          <ul className="legend">
            {used.map((a) => (
              <li key={a}>
                <span className="swatch" style={{ background: areas[a].color }} aria-hidden="true" />
                {areas[a].label}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="plot">
          <div className="axis" aria-hidden="true">
            <span />
            <div className="axis-track">
              {MONTHS.map((m, i) => (
                <span key={m} className="tick" style={{ left: `${i * 10}%` }}>
                  {m}
                </span>
              ))}
            </div>
          </div>
          <ol className="rows">
            {rows.map((p, i) => (
              <TimelineRow key={p.id} p={p} i={i} />
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

function TimelineRow({ p, i }: { p: Project; i: number }) {
  const href = p.featured ? `#${p.id}` : p.links[0]?.href;
  const external = !p.featured;
  return (
    <li className={`row ${p.featured ? "is-featured" : "is-minor"}`}>
      <a className="row-link" href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        <span className="row-label">
          <span className="row-name">{p.name}</span>
          <span className="row-kind">
            {p.kind}, {p.when}
          </span>
        </span>
        <span className="row-track">
          {MONTHS.map((m, k) => (
            <span key={m} className="grid" style={{ left: `${k * 10}%` }} aria-hidden="true" />
          ))}
          <span
            className="bar"
            style={{
              left: `${pos(p.start)}%`,
              width: `max(10px, ${pos(p.end) - pos(p.start)}%)`,
              background: areas[p.area].color,
              transitionDelay: `${0.15 + i * 0.09}s`,
            }}
            aria-hidden="true"
          />
        </span>
      </a>
    </li>
  );
}

function CaseStudy({ p, flip, lead }: { p: Project; flip: boolean; lead: boolean }) {
  return (
    <Reveal
      as="article"
      id={p.id}
      className={`case ${flip ? "is-flip" : ""} ${lead ? "is-lead" : ""}`}
      style={{ ["--area" as string]: areas[p.area].color }}
    >
      <div className="case-art">{p.art && <Art kind={p.art} />}</div>

      <div className="case-body">
        <p className="case-tag">
          <span className="swatch" aria-hidden="true" />
          {areas[p.area].label}
        </p>
        <h3>{p.name}</h3>
        <p className="case-meta">
          {p.kind}, {p.when}
          {p.role ? `. ${p.role}` : ""}
        </p>
        <p className="case-summary">{p.summary}</p>
        {p.did.length > 0 && (
          <ul className="case-did">
            {p.did.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
        {p.stack.length > 0 && (
          <ul className="chips" aria-label="Built with">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
        {p.links.length > 0 ? (
          <p className="case-links">
            {p.links.map((l, i) => (
              <a key={l.href} className={`btn ${i === 0 ? "btn-emerald" : "btn-line"}`} href={l.href} target="_blank" rel="noreferrer">
                {l.label}
              </a>
            ))}
          </p>
        ) : (
          <p className="case-note">The live site and full case study are on the way.</p>
        )}
      </div>
    </Reveal>
  );
}

function Skills() {
  return (
    <section id="skills" className="band band-emerald">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>What I work with</h2>
        </Reveal>
        <div className="skill-grid">
          {skills.map((g, i) => (
            <Reveal key={g.group} className="skill" style={{ transitionDelay: `${i * 0.08}s` }}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="band band-white">
      <div className="wrap">
        <Reveal className="contact">
          <h2>Have a project, or a role to fill?</h2>
          <p>Email is the fastest way to reach me.</p>
          <a className="mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <p className="contact-links">
            <a className="btn btn-gold" href={contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="btn btn-line" href={contact.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const featured = projects.filter((p) => p.featured);
  return (
    <>
      <a className="skip" href="#work">
        Skip to projects
      </a>
      <Nav email={contact.email} />
      <Hero />
      <Ticker />
      <main>
        <section id="work" className="band band-mint" aria-label="Selected work">
          <div className="wrap">
            <Reveal className="section-head">
              <h2>Selected work</h2>
              <p className="section-sub">Five projects from this year, from a data story to a client website.</p>
            </Reveal>
            <div className="cases">
              {featured.map((p, i) => (
                <CaseStudy key={p.id} p={p} flip={i % 2 === 1} lead={i === 0} />
              ))}
            </div>
          </div>
        </section>
        <Timeline />
        <Skills />
        <Contact />
      </main>
      <footer className="foot">
        <div className="wrap">
          <span>Designed and built by Muhammad Anas, 2026.</span>
          <a href="#top">Back to top</a>
        </div>
      </footer>
    </>
  );
}
