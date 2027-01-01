import Link from "next/link";
import { about, areas, contact, githubUser, principles, projects, record, services, skills, type Area, type Project } from "./data";
import Reveal from "./components/Reveal";
import Nav from "./components/Nav";
import Art from "./components/Art";
import Loader from "./components/Loader";
import DemoLauncher from "./components/DemoLauncher";
import Squad from "./components/Squad";
import PixelBall from "./components/PixelBall";
import PlayerCard from "./components/PlayerCard";
import LedBoard from "./components/LedBoard";
import MatchFooter from "./components/MatchFooter";
import PixelEdge from "./components/PixelEdge";
import HScroll from "./components/HScroll";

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
        <div className="hero-copy">
          <p className="hero-kicker">Designer and frontend engineer, Islamabad</p>
          <h1>
            <span className="mask"><span>Muhammad</span></span>
            <span className="mask"><span>Anas</span></span>
          </h1>
          <p className="hero-tag">I design it, build it, and make the numbers tell a story.</p>
          <p className="hero-lede">
            Websites, Android apps and data stories. Computer science at FAST National University,
            graduating December 2027. Open to remote work.
          </p>
          <div className="hero-actions">
            <a className="btn btn-gold" href="#work">See my work</a>
            <a className="btn btn-ghost" href={`mailto:${contact.email}`}>Email me</a>
          </div>
        </div>
        <div className="hero-ball">
          <div className="orbit" aria-hidden="true" />
          <PixelBall />
          <p className="hero-ball-cap">Spinning since 2023</p>
        </div>
      </div>
    </header>
  );
}

function Ticker() {
  const items = ["Now showing: Beyond the Scoreline", "Open to remote work", ...skills.flatMap((g) => g.items).slice(0, 18)];
  return <LedBoard items={items} />;
}

function Season() {
  const used = Array.from(new Set(projects.map((p) => p.area))) as Area[];
  const rows = [...projects].sort((a, b) => b.start - a.start);
  return (
    <div className="season">
      <Reveal className="sub-head">
        <h3>This season</h3>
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
            {p.links.map((l, i) =>
              l.href.startsWith("/") ? (
                <DemoLauncher key={l.href} href={l.href} label={l.label} className={`btn ${i === 0 ? "btn-emerald" : "btn-line"}`} />
              ) : (
                <a key={l.href} className={`btn ${i === 0 ? "btn-emerald" : "btn-line"}`} href={l.href} target="_blank" rel="noreferrer">
                  {l.label}
                </a>
              ),
            )}
            {p.figma && <DemoLauncher href={p.figma} figma={p.figma} label="See the Figma design" className="btn btn-line" />}
            {p.writeup && (
              <Link className="btn btn-line" href={p.writeup}>
                Read how I built it
              </Link>
            )}
          </p>
        ) : (
          <p className="case-note">The live site and full case study are on the way.</p>
        )}
      </div>
    </Reveal>
  );
}

function About() {
  return (
    <section id="about" className="band band-white">
      <div className="wrap about">
        <Reveal className="about-text">
          <h2 className="about-title">About</h2>
          <p className="about-lead">{about.intro}</p>
          <p className="about-more">{about.more}</p>
        </Reveal>
        <Reveal className="about-card-wrap">
          <PlayerCard />
        </Reveal>
      </div>
    </section>
  );
}

function HowIWork() {
  return (
    <section id="how" className="band band-emerald">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>How I work</h2>
          <p className="section-sub section-sub-light">The rules I play by on every project.</p>
        </Reveal>
        <ol className="principles">
          {principles.map((p, i) => (
            <Reveal as="li" key={p.title} className="principle" style={{ transitionDelay: `${i * 0.08}s` }}>
              <span className="principle-no" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SquadSection() {
  return (
    <section id="squad" className="band band-mint">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>The squad</h2>
          <p className="section-sub">The tools I reach for, lined up as a starting eleven.</p>
        </Reveal>
        <Reveal>
          <Squad />
        </Reveal>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="band band-white">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>What I can do for you</h2>
          <p className="section-sub">Send me what you need, your deadline and anything you already have. I&apos;ll reply with a plan and a quote.</p>
        </Reveal>
        <div className="services">
          {services.map((s, i) => (
            <Reveal key={s.title} className="service" style={{ transitionDelay: `${i * 0.08}s` }}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul>
                {s.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <Reveal className="services-cta">
          <a className="btn btn-gold" href={`mailto:${contact.email}?subject=Project%20enquiry`}>
            Email me for a quote
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function Record() {
  return (
    <section id="record" className="band band-white">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>Record</h2>
        </Reveal>
        <div className="record">
          {record.map((g) => (
            <Reveal key={g.group} className="record-group">
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((it) => (
                  <li key={it.title}>
                    <p className="record-when">{it.when}</p>
                    <p className="record-title">{it.title}</p>
                    <p className="record-where">{it.where}</p>
                    {it.note && <p className="record-note">{it.note}</p>}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <Season />
        <Reveal className="training">
          <div className="sub-head">
            <h3>Training log</h3>
            <a className="training-link" href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer">
              See it on GitHub
            </a>
          </div>
          <div className="training-chart">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://ghchart.rshah.org/137a56/${githubUser}`}
              alt={`GitHub contributions for ${githubUser} over the last year`}
              loading="lazy"
            />
          </div>
          <p className="training-note">Every square is a day of commits on GitHub. Darker green means more.</p>
        </Reveal>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="band band-mint">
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
      <Loader />
      <a className="skip" href="#work">
        Skip to projects
      </a>
      <Nav email={contact.email} />
      <Hero />
      <Ticker />
      <main>
        <About />
        <PixelEdge from="var(--surface)" to="var(--emerald-900)" seed={2} />
        <HowIWork />
        <PixelEdge from="var(--emerald-900)" to="var(--surface-alt)" seed={3} />
        <SquadSection />
        <Services />
        <section id="work" className="band band-mint band-work" aria-label="Selected work">
          <HScroll
            head={
              <div className="section-head">
                <h2>Selected work</h2>
                <p className="section-sub">Six projects from this year: two Android apps you can try, a smog dashboard, a data story, a client website and a Champions League manager.</p>
              </div>
            }
          >
            {[
              ...featured.map((p, i) => <CaseStudy key={p.id} p={p} flip={false} lead={i === 0} />),
              <article key="more" className="case case-more">
                <p className="case-more-big">More on GitHub</p>
                <p className="case-more-text">Coursework, experiments and the code behind everything here.</p>
                <a className="btn btn-gold" href={contact.github} target="_blank" rel="noreferrer">
                  Open my GitHub
                </a>
              </article>,
            ]}
          </HScroll>
        </section>
        <Record />
        <Contact />
      </main>
      <PixelEdge from="var(--surface-alt)" to="#04150f" seed={5} />
      <footer className="foot">
        <MatchFooter message={`Muhammad Anas   •   ${contact.email}   •   Open to remote work`} />
        <div className="foot-bar">
          <div className="wrap">
            <span>Designed and built by Muhammad Anas, 2026. Full time is not yet.</span>
            <a href="#top">Back to kick-off</a>
          </div>
        </div>
      </footer>
    </>
  );
}
