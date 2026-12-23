"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DemoShell from "./DemoShell";
import { Phone, Vec, navPop, navPush, navRoot, type Nav } from "./Phone";
import { vectors as V } from "./meydanVectors";
import {
  FACILITY,
  INITIAL_ALERTS,
  INITIAL_BOOKINGS,
  OWNER_ID,
  PLAYER_ID,
  REVIEWS,
  SPORTS,
  USERS,
  VENUES,
  busy,
  dayLabel,
  dayDate,
  hourLabel,
  rateAt,
  rs,
  sportOf,
  venueBy,
  type Alert,
  type Booking,
  type Sport,
  type Venue,
} from "./meydanData";

type PScreen =
  | { t: "home" }
  | { t: "search"; sport?: Sport; q?: string }
  | { t: "venue"; id: number }
  | { t: "slots"; id: number }
  | { t: "request"; id: number; court: number; day: number; start: number; hours: number }
  | { t: "sent"; bookingId: number }
  | { t: "booking"; id: number }
  | { t: "bookings"; tab?: "upcoming" | "pending" | "past" }
  | { t: "rate"; id: number }
  | { t: "saved" }
  | { t: "alerts" }
  | { t: "profile" };

type OScreen = { t: "ohome" } | { t: "requests"; tab?: "pending" | "accepted" | "declined" } | { t: "orequest"; id: number } | { t: "schedule" } | { t: "grounds" };

type Toast = { app: string; title: string; body: string; key: number; onTap?: () => void };

const nowHour = () => new Date().getHours();
const ini = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
const defaultPlayers: Record<Sport, number> = { futsal: 10, cricket: 22, padel: 4, squash: 2, table_tennis: 2, swimming: 1, event_hall: 100, workshop: 20 };
const timeRange = (start: number, hours: number) => {
  const a = hourLabel(start);
  const b = hourLabel(start + hours);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a} – ${b}`;
};

export default function MeydanDemo({ embedded = false, onClose }: { embedded?: boolean; onClose?: () => void } = {}) {
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [saved, setSaved] = useState<Set<number>>(new Set([1, 3, 6]));
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  const [reviews, setReviews] = useState(REVIEWS);
  const [pNav, setPNav] = useState<Nav<PScreen>>(navRoot({ t: "home" }));
  const [oNav, setONav] = useState<Nav<OScreen>>(navRoot({ t: "ohome" }));
  const [pToast, setPToast] = useState<Toast | null>(null);
  const [oToast, setOToast] = useState<Toast | null>(null);
  const [view, setView] = useState<"player" | "owner">("player");
  const [nudge, setNudge] = useState<string | null>(null);
  const nextId = useRef(100);

  useEffect(() => {
    if (!pToast) return;
    const t = setTimeout(() => setPToast(null), 4800);
    return () => clearTimeout(t);
  }, [pToast]);
  useEffect(() => {
    if (!oToast) return;
    const t = setTimeout(() => setOToast(null), 4800);
    return () => clearTimeout(t);
  }, [oToast]);

  const P = {
    push: (s: PScreen) => setPNav((n) => navPush(n, s)),
    pop: () => setPNav((n) => navPop(n)),
    root: (s: PScreen) => setPNav(navRoot(s)),
    replace: (s: PScreen) => setPNav((n) => ({ stack: [...n.stack.slice(0, -1), s], dir: "fwd" })),
  };
  const O = {
    push: (s: OScreen) => setONav((n) => navPush(n, s)),
    pop: () => setONav((n) => navPop(n)),
    root: (s: OScreen) => setONav(navRoot(s)),
  };

  const isTaken = (venueId: number, day: number, court: number, hour: number, ignore?: number) =>
    blocked.has(`${venueId}:${day}:${court}:${hour}`) ||
    bookings.some(
      (b) => b.id !== ignore && b.venueId === venueId && b.court === court && b.day === day && (b.status === "pending" || b.status === "accepted") && hour >= b.start && hour < b.start + b.hours,
    ) ||
    busy(venueId, day, court, hour);

  const sendRequest = (r: { id: number; court: number; day: number; start: number; hours: number }, players: number, note: string) => {
    const v = venueBy(r.id);
    let total = 0;
    for (let h = r.start; h < r.start + r.hours; h++) total += rateAt(v, h);
    const id = nextId.current++;
    const b: Booking = { id, venueId: v.id, playerId: PLAYER_ID, court: r.court, day: r.day, start: r.start, hours: r.hours, players, note, total, status: "pending", createdAgo: "now" };
    setBookings((bs) => [...bs, b]);
    const ownerIsBilal = v.ownerId === OWNER_ID;
    const body = `Hamza Khan wants Court ${r.court} ${dayLabel(r.day).toLowerCase()}, ${timeRange(r.start, r.hours)}.`;
    if (ownerIsBilal) {
      setAlerts((a) => [{ id: id + 5000, to: OWNER_ID, title: "New booking request", body, ago: "now", read: false, bookingId: id }, ...a]);
      setOToast({ app: "Meydan", title: "New booking request", body, key: Date.now(), onTap: () => O.push({ t: "orequest", id }) });
      setNudge("Bilal just got your request. Open the owner app to answer it.");
    } else {
      // Sana's grounds: no second phone for her, so she answers on her own after a moment
      setTimeout(() => respond(id, Math.random() < 0.8 ? "accepted" : "declined", undefined, true), 6000);
      setNudge(`${USERS[v.ownerId].name} owns this ground and will answer in a few seconds.`);
    }
    return id;
  };

  const bRef = useRef(bookings);
  bRef.current = bookings;
  const respond = (id: number, status: "accepted" | "declined", reason?: string, auto = false) => {
    const b = bRef.current.find((x) => x.id === id);
    if (!b || b.status !== "pending") return;
    const v = venueBy(b.venueId);
    setBookings((bs) => bs.map((x) => (x.id === id ? { ...x, status } : x)));
    if (b.playerId === PLAYER_ID) {
      const title = status === "accepted" ? "Booking accepted" : "Booking declined";
      const body =
        status === "accepted"
          ? `${v.name} accepted your request for ${dayLabel(b.day).toLowerCase()}, ${timeRange(b.start, b.hours)}.`
          : `${v.name} can't take your request${reason ? `: ${reason}` : "."}`;
      setAlerts((a) => [{ id: Date.now(), to: PLAYER_ID, title, body, ago: "now", read: false, bookingId: id }, ...a]);
      setPToast({ app: "Meydan", title, body, key: Date.now(), onTap: () => P.push({ t: "booking", id }) });
      if (!auto) setNudge(status === "accepted" ? "Accepted. Hamza got a notification, and the slot is now taken for everyone." : "Declined. Hamza got a notification.");
      else setNudge(null);
    }
  };

  const cancel = (id: number) => {
    setBookings((bs) => bs.map((x) => (x.id === id ? { ...x, status: "cancelled" } : x)));
    const b = bookings.find((x) => x.id === id);
    if (b && venueBy(b.venueId).ownerId === OWNER_ID) {
      const body = `Hamza Khan cancelled ${dayLabel(b.day).toLowerCase()}, ${timeRange(b.start, b.hours)}.`;
      setAlerts((a) => [{ id: Date.now(), to: OWNER_ID, title: "Booking cancelled", body, ago: "now", read: false, bookingId: id }, ...a]);
      setOToast({ app: "Meydan", title: "Booking cancelled", body, key: Date.now() });
    }
  };

  const toggleSave = (id: number) =>
    setSaved((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const ctx = { bookings, saved, alerts, reviews, isTaken, sendRequest, respond, cancel, toggleSave, P, O, setAlerts, setBlocked, blocked, setBookings, setReviews, setView };
  const pScreen = pNav.stack[pNav.stack.length - 1];
  const oScreen = oNav.stack[oNav.stack.length - 1];

  return (
    <DemoShell
      name="Meydan"
      embedded={embedded}
      onClose={onClose}
      title="Book a ground, then answer it as the owner"
      lede={
        <>
          <p>
            Meydan is my Android app for booking futsal, cricket and padel grounds in Islamabad. Players send a request for a
            slot, and the ground owner accepts or declines it.
          </p>
          <p>
            Here are both sides at once: Hamza&apos;s player app and Bilal&apos;s owner app, linked live. The grounds and bookings
            are the app&apos;s real demo data.
          </p>
        </>
      }
      steps={[
        <>Search &ldquo;futsal&rdquo; and open Kickoff Futsal Arena.</>,
        <>Tap See slots, pick back-to-back hours and send the request.</>,
        <>
          In Bilal&apos;s app, open the new request and <b>Accept</b> it.
        </>,
        <>Watch Hamza get the notification, and the slot turn taken.</>,
      ]}
      note={
        <>
          A web recreation of the app&apos;s screens, using its own icons, fonts, colours and demo data. The real app is Kotlin
          with XML layouts, SQLite for offline use, a PHP + MySQL web API and Firebase push.{" "}
          <a href="https://github.com/PS128bit/Meydan" target="_blank" rel="noreferrer">
            See the code on GitHub
          </a>
          .
        </>
      }
    >
      <div className="md-switch" role="tablist" aria-label="Which app">
        <button type="button" role="tab" aria-selected={view === "player"} className={view === "player" ? "on" : ""} onClick={() => setView("player")}>
          Player app {pToast && view !== "player" && <i className="md-dot" />}
        </button>
        <button type="button" role="tab" aria-selected={view === "owner"} className={view === "owner" ? "on" : ""} onClick={() => setView("owner")}>
          Owner app {(oToast || alerts.some((a) => a.to === OWNER_ID && !a.read)) && view !== "owner" && <i className="md-dot" />}
        </button>
      </div>
      {nudge && (
        <p className="md-nudge" role="status">
          {nudge}
          <button type="button" onClick={() => setNudge(null)} aria-label="Dismiss">
            ×
          </button>
        </p>
      )}
      <div className={`md md-phones show-${view}`}>
        <div className="md-col md-col-player">
          <p className="md-who">
            <b>Hamza</b> · player
          </p>
          <Phone label="Meydan player app" dark={pScreen.t === "home" || pScreen.t === "venue"} toast={pToast} className="md-phone">
            <PlayerApp nav={pNav} s={pScreen} ctx={ctx} />
          </Phone>
        </div>
        <div className="md-col md-col-owner">
          <p className="md-who">
            <b>Bilal</b> · ground owner
          </p>
          <Phone label="Meydan owner app" dark={oScreen.t === "ohome"} toast={oToast} className="md-phone">
            <OwnerApp nav={oNav} s={oScreen} ctx={ctx} />
          </Phone>
        </div>
      </div>
    </DemoShell>
  );
}

type Ctx = {
  bookings: Booking[];
  saved: Set<number>;
  alerts: Alert[];
  reviews: typeof REVIEWS;
  isTaken: (venueId: number, day: number, court: number, hour: number, ignore?: number) => boolean;
  sendRequest: (r: { id: number; court: number; day: number; start: number; hours: number }, players: number, note: string) => number;
  respond: (id: number, status: "accepted" | "declined", reason?: string) => void;
  cancel: (id: number) => void;
  toggleSave: (id: number) => void;
  P: { push: (s: PScreen) => void; pop: () => void; root: (s: PScreen) => void; replace: (s: PScreen) => void };
  O: { push: (s: OScreen) => void; pop: () => void; root: (s: OScreen) => void };
  setAlerts: React.Dispatch<React.SetStateAction<Alert[]>>;
  setBlocked: React.Dispatch<React.SetStateAction<Set<string>>>;
  blocked: Set<string>;
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  setReviews: React.Dispatch<React.SetStateAction<typeof REVIEWS>>;
  setView: (v: "player" | "owner") => void;
};

/* ───────────────────────── shared bits ───────────────────────── */

function Ic({ n, size = 20, className = "" }: { n: string; size?: number; className?: string }) {
  return <Vec set={V} name={n} size={size} className={className} />;
}

function TopBar({ title, onBack, right, sub }: { title: string; onBack?: () => void; right?: React.ReactNode; sub?: string }) {
  return (
    <div className="md-bar">
      {onBack ? (
        <button type="button" className="md-iconbtn" onClick={onBack} aria-label="Back">
          <Ic n="ic_back" />
        </button>
      ) : (
        <span className="md-bar-gap" />
      )}
      <div className="md-bar-t">
        <h3>{title}</h3>
        {sub && <span>{sub}</span>}
      </div>
      <span className="md-bar-r">{right}</span>
    </div>
  );
}

function Screen({ nav, children, className = "" }: { nav: Nav<unknown>; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [nav.stack.length, nav.stack[nav.stack.length - 1]]);
  return (
    <div ref={ref} key={nav.stack.length + JSON.stringify(nav.stack[nav.stack.length - 1])} className={`md-screen anim-${nav.dir} ${className}`}>
      {children}
    </div>
  );
}

function Stars({ n, size = 12 }: { n: number; size?: number }) {
  return (
    <span className="md-stars" aria-label={`${n} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ic key={i} n="ic_star" size={size} className={i <= Math.round(n) ? "on" : ""} />
      ))}
    </span>
  );
}

function StatusPill({ s }: { s: Booking["status"] | "waiting" }) {
  const label = { pending: "Pending", accepted: "Confirmed", declined: "Declined", cancelled: "Cancelled", waiting: "Waiting to sync" }[s];
  return <span className={`md-pill st-${s}`}>{label}</span>;
}

function Ticket({ b, onClick }: { b: Booking; onClick?: () => void }) {
  const v = venueBy(b.venueId);
  const d = dayDate(b.day);
  return (
    <button type="button" className="md-ticket" onClick={onClick}>
      <span className="md-ticket-date">
        <small>{d.toLocaleDateString("en-GB", { weekday: "short" })}</small>
        <b>{d.getDate()}</b>
        <small>{d.toLocaleDateString("en-GB", { month: "short" })}</small>
      </span>
      <span className="md-ticket-body">
        <span className="md-ticket-top">
          <span className="md-tag">{sportOf(v.sport).label}</span>
          <StatusPill s={b.status} />
        </span>
        <b>{v.name}</b>
        <span className="md-ticket-meta">
          <Ic n="ic_clock" size={13} /> {timeRange(b.start, b.hours)} · Court {b.court} · {b.players} players
        </span>
      </span>
    </button>
  );
}

function VenueCard({ v, ctx, compact = false }: { v: Venue; ctx: Ctx; compact?: boolean }) {
  const isSaved = ctx.saved.has(v.id);
  const left = useMemo(() => {
    let n = 0;
    const from = Math.max(v.open, nowHour() + 1);
    for (let h = from; h < v.close; h++) for (let c = 1; c <= v.courts; c++) if (!ctx.isTaken(v.id, 0, c, h)) n++;
    return n;
  }, [v, ctx]);
  return (
    <div className={`md-vcard ${compact ? "compact" : ""}`}>
      <button type="button" className="md-vcard-hit" onClick={() => ctx.P.push({ t: "venue", id: v.id })} aria-label={`Open ${v.name}`} />
      <div className="md-vcard-art">
        <Vec set={V} name={sportOf(v.sport).art} size="100%" />
        <span className="md-tag yellow">{sportOf(v.sport).label}</span>
      </div>
      <div className="md-vcard-body">
        <div className="md-vcard-row">
          <b>{v.name}</b>
          <button type="button" className={`md-heart ${isSaved ? "on" : ""}`} onClick={() => ctx.toggleSave(v.id)} aria-label={isSaved ? "Remove from saved" : "Save ground"} aria-pressed={isSaved}>
            <Ic n={isSaved ? "ic_heart_filled" : "ic_heart"} size={20} />
          </button>
        </div>
        <span className="md-vcard-area">
          <Ic n="ic_pin" size={13} /> {v.area}, {v.city}
          {v.ratingCount > 0 ? (
            <>
              {" "}
              · <Ic n="ic_star" size={12} className="on" /> {v.rating.toFixed(1)} ({v.ratingCount})
            </>
          ) : (
            <> · New</>
          )}
        </span>
        <div className="md-vcard-row">
          <span className="md-price">
            <b>{rs(v.price)}</b>/hr
          </span>
          <span className={`md-left ${left < 6 ? "low" : ""}`}>{left > 0 ? `${left} slots left today` : "Full today"}</span>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── player app ───────────────────────── */

function PlayerApp({ nav, s, ctx }: { nav: Nav<PScreen>; s: PScreen; ctx: Ctx }) {
  const tab = s.t === "home" || s.t === "saved" || s.t === "bookings" || s.t === "alerts" || s.t === "profile" ? s.t : null;
  const unread = ctx.alerts.filter((a) => a.to === PLAYER_ID && !a.read).length;
  return (
    <>
      <Screen nav={nav as Nav<unknown>} className={tab ? "has-nav" : ""}>
        {s.t === "home" && <PHome ctx={ctx} unread={unread} />}
        {s.t === "search" && <PSearch ctx={ctx} sport={s.sport} q={s.q} />}
        {s.t === "venue" && <PVenue ctx={ctx} id={s.id} />}
        {s.t === "slots" && <PSlots ctx={ctx} id={s.id} />}
        {s.t === "request" && <PRequest ctx={ctx} r={s} />}
        {s.t === "sent" && <PSent ctx={ctx} id={s.bookingId} />}
        {s.t === "booking" && <PBooking ctx={ctx} id={s.id} />}
        {s.t === "bookings" && <PBookings ctx={ctx} tab={s.tab} />}
        {s.t === "rate" && <PRate ctx={ctx} id={s.id} />}
        {s.t === "saved" && <PSaved ctx={ctx} />}
        {s.t === "alerts" && <PAlerts ctx={ctx} />}
        {s.t === "profile" && <PProfile ctx={ctx} />}
      </Screen>
      {tab && (
        <nav className="md-nav" aria-label="Player app">
          {(
            [
              ["home", "Home", "ic_home"],
              ["saved", "Saved", "ic_heart"],
              ["bookings", "Bookings", "ic_ticket"],
              ["alerts", "Alerts", "ic_bell"],
              ["profile", "Profile", "ic_user"],
            ] as const
          ).map(([id, label, icon]) => (
            <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => ctx.P.root({ t: id } as PScreen)} aria-current={tab === id}>
              <span className="md-nav-ic">
                <Ic n={icon} size={21} />
                {id === "alerts" && unread > 0 && <i>{unread}</i>}
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </>
  );
}

function PHome({ ctx, unread }: { ctx: Ctx; unread: number }) {
  const next = ctx.bookings
    .filter((b) => b.playerId === PLAYER_ID && b.status === "accepted" && b.day >= 0)
    .sort((a, b) => a.day - b.day || a.start - b.start)[0];
  return (
    <>
      <div className="md-hero">
        <Vec set={V} name="art_header_rings" size="100%" className="md-hero-art" />
        <div className="md-hero-top">
          <span className="md-loc">
            <Ic n="ic_pin" size={15} /> F-11, Islamabad <Ic n="ic_chevron_down" size={14} />
          </span>
          <button type="button" className="md-bell" onClick={() => ctx.P.root({ t: "alerts" })} aria-label="Alerts">
            <Ic n="ic_bell" size={20} />
            {unread > 0 && <i />}
          </button>
        </div>
        <p className="md-greet">{greeting()}, Hamza</p>
        <h2 className="md-h1">
          Where are we <span>playing</span> tonight?
        </h2>
        <div className="md-searchrow">
          <button type="button" className="md-search" onClick={() => ctx.P.push({ t: "search" })}>
            <Ic n="ic_search" size={19} /> Search futsal, padel, halls…
          </button>
          <button type="button" className="md-filter" onClick={() => ctx.P.push({ t: "search" })} aria-label="Filters">
            <Ic n="ic_sliders" size={20} />
          </button>
        </div>
      </div>
      <div className="md-pad">
        <h4 className="md-sec">Pick your game</h4>
        <div className="md-sports">
          {SPORTS.slice(0, 7).map((sp) => (
            <button key={sp.id} type="button" className="md-sport" onClick={() => ctx.P.push({ t: "search", sport: sp.id })}>
              <span>
                <Vec set={V} name={sp.art} size="100%" />
              </span>
              {sp.label}
            </button>
          ))}
        </div>
        {next && (
          <>
            <div className="md-sec-row">
              <h4 className="md-sec">Your next match</h4>
              <button type="button" onClick={() => ctx.P.root({ t: "bookings" })}>
                See all
              </button>
            </div>
            <Ticket b={next} onClick={() => ctx.P.push({ t: "booking", id: next.id })} />
          </>
        )}
        <div className="md-sec-row">
          <h4 className="md-sec">Open near you</h4>
          <button type="button" onClick={() => ctx.P.push({ t: "search" })}>
            See all
          </button>
        </div>
        <div className="md-list">
          {VENUES.map((v) => (
            <VenueCard key={v.id} v={v} ctx={ctx} />
          ))}
        </div>
      </div>
    </>
  );
}

function PSearch({ ctx, sport, q: q0 = "" }: { ctx: Ctx; sport?: Sport; q?: string }) {
  const [q, setQ] = useState(q0);
  const [sp, setSp] = useState<Sport | undefined>(sport);
  const [cheap, setCheap] = useState(false);
  const [tonight, setTonight] = useState(false);
  const [sortLow, setSortLow] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!sport) input.current?.focus({ preventScroll: true });
  }, [sport]);
  const ql = q.trim().toLowerCase();
  let list = VENUES.filter(
    (v) =>
      (!sp || v.sport === sp) &&
      (!cheap || v.price < 4000) &&
      (!tonight || v.close > 21) &&
      (!ql || [v.name, v.area, v.city, sportOf(v.sport).label, v.address].join(" ").toLowerCase().includes(ql)),
  );
  if (sortLow) list = [...list].sort((a, b) => a.price - b.price);
  return (
    <>
      <div className="md-sbar">
        <button type="button" className="md-iconbtn" onClick={ctx.P.pop} aria-label="Back">
          <Ic n="ic_back" />
        </button>
        <label className="md-sinput">
          <Ic n="ic_search" size={18} />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search futsal, padel, halls…" aria-label="Search grounds" />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear">
              <Ic n="ic_close" size={16} />
            </button>
          )}
        </label>
      </div>
      <div className="md-chips">
        <button type="button" className={!sp ? "on" : ""} onClick={() => setSp(undefined)}>
          All
        </button>
        {SPORTS.map((x) => (
          <button key={x.id} type="button" className={sp === x.id ? "on" : ""} onClick={() => setSp(sp === x.id ? undefined : x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="md-chips sub">
        <button type="button" className={tonight ? "on" : ""} onClick={() => setTonight(!tonight)}>
          <Ic n="ic_clock" size={14} /> Tonight
        </button>
        <button type="button" className={cheap ? "on" : ""} onClick={() => setCheap(!cheap)}>
          Under Rs 4,000
        </button>
        <button type="button" className={sortLow ? "on" : ""} onClick={() => setSortLow(!sortLow)}>
          <Ic n="ic_sort" size={14} /> Price: low to high
        </button>
      </div>
      <div className="md-pad">
        <p className="md-count">
          {list.length} ground{list.length === 1 ? "" : "s"}
          {sp ? ` · ${sportOf(sp).label}` : ""}
        </p>
        {list.length === 0 ? (
          <div className="md-empty">
            <Ic n="ic_search" size={34} />
            <b>No grounds match</b>
            <span>Try another sport, a wider price range or a different time.</span>
          </div>
        ) : (
          <div className="md-list">
            {list.map((v) => (
              <VenueCard key={v.id} v={v} ctx={ctx} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function PVenue({ ctx, id }: { ctx: Ctx; id: number }) {
  const v = venueBy(id);
  const isSaved = ctx.saved.has(id);
  const revs = ctx.reviews.filter((r) => r.venueId === id);
  const avg = revs.length ? revs.reduce((s, r) => s + r.ground, 0) / revs.length : 0;
  const h = nowHour();
  const openNow = (h >= v.open && h < Math.min(v.close, 24)) || (v.close > 24 && h < v.close - 24);
  const owner = USERS[v.ownerId];
  return (
    <>
      <div className="md-vhero">
        <Vec set={V} name={sportOf(v.sport).art} size="100%" className="md-vhero-art" />
        <div className="md-vhero-top">
          <button type="button" className="md-round" onClick={ctx.P.pop} aria-label="Back">
            <Ic n="ic_back" size={20} />
          </button>
          <span>
            <button type="button" className="md-round" aria-label="Share">
              <Ic n="ic_share" size={18} />
            </button>
            <button type="button" className={`md-round ${isSaved ? "saved" : ""}`} onClick={() => ctx.toggleSave(id)} aria-pressed={isSaved} aria-label={isSaved ? "Remove from saved" : "Save ground"}>
              <Ic n={isSaved ? "ic_heart_filled" : "ic_heart"} size={18} />
            </button>
          </span>
        </div>
      </div>
      <div className="md-sheet">
        <span className="md-tag yellow">{sportOf(v.sport).label}</span>
        <h2 className="md-vname">{v.name}</h2>
        <p className="md-vmeta">
          <Ic n="ic_pin" size={14} /> {v.address}
        </p>
        <p className="md-vmeta">
          {revs.length ? (
            <>
              <Stars n={avg} /> <b>{avg.toFixed(1)}</b> · {revs.length} review{revs.length === 1 ? "" : "s"}
            </>
          ) : (
            "No reviews yet"
          )}
        </p>
        <div className="md-facts">
          <div>
            <small>Pitch size</small>
            <b>{v.size}</b>
          </div>
          <div>
            <small>Surface</small>
            <b>{v.surface}</b>
          </div>
          <div>
            <small>Courts</small>
            <b>{v.courts}</b>
          </div>
        </div>
        <h4 className="md-sec">About this ground</h4>
        <p className="md-p">{v.description}</p>
        <h4 className="md-sec">Facilities</h4>
        <div className="md-facil">
          {v.facilities.map((f) => (
            <span key={f}>
              <Ic n={FACILITY[f].icon} size={15} /> {FACILITY[f].label}
            </span>
          ))}
        </div>
        <div className="md-sec-row">
          <h4 className="md-sec">Opening hours</h4>
          <span className={`md-pill ${openNow ? "st-accepted" : "st-cancelled"}`}>{openNow ? "Open now" : "Closed now"}</span>
        </div>
        <p className="md-p">
          Every day{v.closedSunday ? " except Sunday" : ""}, {hourLabel(v.open)} – {hourLabel(v.close)}
        </p>
        <div className="md-hours" aria-hidden="true">
          <i
            style={{
              left: `${(v.open / 24) * 100}%`,
              width: `${((Math.min(v.close, 24) - v.open) / 24) * 100}%`,
            }}
          />
          {v.close > 24 && <i style={{ left: 0, width: `${((v.close - 24) / 24) * 100}%` }} />}
          <span>12 AM</span>
          <span>6 AM</span>
          <span>12 PM</span>
          <span>6 PM</span>
        </div>
        <h4 className="md-sec">Owner</h4>
        <div className="md-owner">
          <span className="md-av">{ini(owner.name)}</span>
          <span>
            <b>{owner.name}</b>
            <small>The owner&apos;s number is shared with you once your booking is confirmed.</small>
          </span>
        </div>
        <h4 className="md-sec">Reviews</h4>
        {revs.length === 0 && <p className="md-p muted">Only players who booked and played here can leave a review.</p>}
        {revs.map((r, i) => (
          <div key={i} className="md-review">
            <div className="md-review-top">
              <span className="md-av sm">{ini(USERS[r.playerId].name)}</span>
              <b>{USERS[r.playerId].name}</b>
              <small>{r.ago}</small>
            </div>
            <Stars n={r.ground} />
            <p>{r.text}</p>
            <div className="md-tags">
              {r.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="md-cta">
        <span>
          <b>{rs(v.price)}</b> per hour
          {v.peak && (
            <small>
              {rs(v.peak)} peak, {hourLabel(v.peakStart)} – {hourLabel(v.peakEnd)}
            </small>
          )}
        </span>
        <button type="button" className="md-btn" onClick={() => ctx.P.push({ t: "slots", id })}>
          See slots
        </button>
      </div>
    </>
  );
}

function PSlots({ ctx, id }: { ctx: Ctx; id: number }) {
  const v = venueBy(id);
  const days = [0, 1, 2, 3, 4, 5, 6].filter((d) => !(v.closedSunday && dayDate(d).getDay() === 0));
  const [day, setDay] = useState(days[0] === 0 && nowHour() >= v.close - 1 ? days[1] : days[0]);
  const [court, setCourt] = useState(1);
  const [sel, setSel] = useState<number[]>([]);
  useEffect(() => setSel([]), [day, court]);
  const hours: number[] = [];
  for (let h = v.open; h < v.close; h++) hours.push(h);
  const past = (h: number) => day === 0 && h <= nowHour();
  const tap = (h: number) => {
    if (sel.includes(h)) {
      if (h === sel[0]) setSel(sel.slice(1));
      else if (h === sel[sel.length - 1]) setSel(sel.slice(0, -1));
      else setSel([h]);
      return;
    }
    if (sel.length && (h === sel[0] - 1 || h === sel[sel.length - 1] + 1)) setSel([...sel, h].sort((a, b) => a - b));
    else setSel([h]);
  };
  const total = sel.reduce((s, h) => s + rateAt(v, h), 0);
  return (
    <>
      <TopBar title="Pick a slot" sub={v.name} onBack={ctx.P.pop} />
      <div className="md-pad">
        <h4 className="md-sec">Day</h4>
        <div className="md-days">
          {days.map((d) => {
            const dt = dayDate(d);
            return (
              <button key={d} type="button" className={day === d ? "on" : ""} onClick={() => setDay(d)}>
                <small>{d === 0 ? "Today" : d === 1 ? "Tmrw" : dt.toLocaleDateString("en-GB", { weekday: "short" })}</small>
                <b>{dt.getDate()}</b>
              </button>
            );
          })}
        </div>
        {v.courts > 1 && (
          <>
            <h4 className="md-sec">Court</h4>
            <div className="md-chips flat">
              {Array.from({ length: v.courts }, (_, i) => i + 1).map((c) => (
                <button key={c} type="button" className={court === c ? "on" : ""} onClick={() => setCourt(c)}>
                  {v.sport === "table_tennis" ? "Table" : "Court"} {c}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="md-sec-row">
          <h4 className="md-sec">Time</h4>
          <span className="md-legend">
            <i className="open" /> Open <i className="picked" /> Picked <i className="taken" /> Taken
          </span>
        </div>
        <div className="md-slots">
          {hours.map((h) => {
            const taken = past(h) || ctx.isTaken(id, day, court, h);
            const on = sel.includes(h);
            return (
              <button key={h} type="button" disabled={taken} className={on ? "on" : taken ? "taken" : ""} onClick={() => tap(h)} aria-pressed={on}>
                <b>{hourLabel(h)}</b>
                <small>{taken ? (past(h) ? "Past" : "Taken") : rs(rateAt(v, h))}</small>
              </button>
            );
          })}
        </div>
        <p className="md-note">Pick back-to-back hours to play longer. Each slot is one hour.</p>
      </div>
      <div className="md-cta">
        <span>
          {sel.length ? (
            <>
              <b>{rs(total)}</b>
              <small>
                {dayLabel(day)}, {timeRange(sel[0], sel.length)}
              </small>
            </>
          ) : (
            <small>Pick a slot to continue</small>
          )}
        </span>
        <button
          type="button"
          className="md-btn"
          disabled={!sel.length}
          onClick={() => ctx.P.push({ t: "request", id, court, day, start: sel[0], hours: sel.length })}
        >
          Next
        </button>
      </div>
    </>
  );
}

function PRequest({ ctx, r }: { ctx: Ctx; r: { id: number; court: number; day: number; start: number; hours: number } }) {
  const v = venueBy(r.id);
  const [players, setPlayers] = useState(defaultPlayers[v.sport]);
  const [note, setNote] = useState("");
  let total = 0;
  for (let h = r.start; h < r.start + r.hours; h++) total += rateAt(v, h);
  return (
    <>
      <TopBar title="Send request" onBack={ctx.P.pop} />
      <div className="md-pad">
        <div className="md-summary">
          <div className="md-summary-head">
            <span className="md-summary-art">
              <Vec set={V} name={sportOf(v.sport).art} size="100%" />
            </span>
            <span>
              <b>{v.name}</b>
              <small>
                {v.area}, {v.city}
              </small>
            </span>
          </div>
          <dl>
            <div>
              <dt>Date</dt>
              <dd>{dayLabel(r.day, true)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>
                {timeRange(r.start, r.hours)} · Court {r.court}
              </dd>
            </div>
            <div>
              <dt>Rate</dt>
              <dd>
                {r.hours} hour{r.hours > 1 ? "s" : ""}
              </dd>
            </div>
            <div className="total">
              <dt>Total</dt>
              <dd>{rs(total)}</dd>
            </div>
          </dl>
        </div>
        <h4 className="md-sec">Players</h4>
        <div className="md-stepper">
          <button type="button" onClick={() => setPlayers(Math.max(1, players - 1))} aria-label="Fewer players">
            <Ic n="ic_minus" size={18} />
          </button>
          <output aria-live="polite">{players}</output>
          <button type="button" onClick={() => setPlayers(Math.min(400, players + 1))} aria-label="More players">
            <Ic n="ic_plus" size={18} />
          </button>
          <small>Helps the owner prepare bibs</small>
        </div>
        <h4 className="md-sec">Message to the owner (optional)</h4>
        <textarea className="md-text" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. We'll bring our own ball. Can we get bibs?" />
        <p className="md-info">
          <Ic n="ic_cash" size={16} /> No payment now. You pay at the ground after the owner confirms.
        </p>
        <p className="md-info muted">
          <Ic n="ic_cloud_off" size={16} /> If you&apos;re offline, we&apos;ll send the request as soon as you&apos;re back online.
        </p>
      </div>
      <div className="md-cta">
        <button
          type="button"
          className="md-btn wide"
          onClick={() => {
            const id = ctx.sendRequest(r, players, note);
            ctx.P.replace({ t: "sent", bookingId: id });
          }}
        >
          Send request
        </button>
      </div>
    </>
  );
}

function Timeline({ b }: { b: Booking }) {
  const owner = USERS[venueBy(b.venueId).ownerId].name;
  const steps = [
    { t: "Request sent", s: "You asked for the slot", done: true },
    {
      t: b.status === "declined" ? "Declined" : b.status === "cancelled" ? "Cancelled" : "Owner reviews it",
      s: b.status === "pending" ? `${owner} usually replies within an hour` : b.status === "declined" ? `${owner} couldn't take it` : b.status === "cancelled" ? "You cancelled this booking" : `${owner} accepted`,
      done: b.status !== "pending",
      bad: b.status === "declined" || b.status === "cancelled",
      now: b.status === "pending",
    },
    { t: "Confirmed", s: "The owner's number unlocks", done: b.status === "accepted" },
    { t: "Play", s: `${dayLabel(b.day)}, ${timeRange(b.start, b.hours)}`, done: b.status === "accepted" && b.day < 0 },
  ];
  return (
    <ol className="md-timeline">
      {steps.map((st, i) => (
        <li key={i} className={`${st.done ? "done" : ""} ${st.bad ? "bad" : ""} ${st.now ? "now" : ""}`}>
          <i>{st.done && !st.bad ? <Ic n="ic_check" size={12} /> : null}</i>
          <span>
            <b>{st.t}</b>
            <small>{st.s}</small>
          </span>
        </li>
      ))}
    </ol>
  );
}

function PSent({ ctx, id }: { ctx: Ctx; id: number }) {
  const b = ctx.bookings.find((x) => x.id === id)!;
  const v = venueBy(b.venueId);
  return (
    <div className="md-sent">
      <div className="md-sent-art">
        <Ic n="ic_check" size={40} />
      </div>
      <h2 className="md-h1 dark">Request&apos;s in.</h2>
      <p className="md-p">
        {USERS[v.ownerId].name} will see it right away for {v.name}, {dayLabel(b.day).toLowerCase()} {timeRange(b.start, b.hours)}. You&apos;ll get a
        notification when they answer.
      </p>
      <h4 className="md-sec">What happens next</h4>
      <Timeline b={b} />
      <div className="md-stack">
        <button type="button" className="md-btn wide" onClick={() => ctx.P.root({ t: "booking", id } as PScreen)}>
          Track my booking
        </button>
        <button type="button" className="md-btn ghost wide" onClick={() => ctx.P.root({ t: "home" })}>
          Back to home
        </button>
      </div>
    </div>
  );
}

function PBooking({ ctx, id }: { ctx: Ctx; id: number }) {
  const b = ctx.bookings.find((x) => x.id === id)!;
  const v = venueBy(b.venueId);
  const owner = USERS[v.ownerId];
  const canCancel = (b.status === "pending" || b.status === "accepted") && b.day >= 0;
  return (
    <>
      <TopBar title="Booking" onBack={ctx.P.pop} right={<StatusPill s={b.status} />} />
      <div className="md-pad">
        <Ticket b={b} />
        <h4 className="md-sec">Progress</h4>
        <Timeline b={b} />
        <h4 className="md-sec">Owner</h4>
        <div className="md-owner">
          <span className="md-av">{ini(owner.name)}</span>
          <span>
            <b>{owner.name}</b>
            <small>{b.status === "accepted" ? `Call ${owner.name.split(" ")[0]}: ${owner.phone}` : "The owner's number is shared with you once your booking is confirmed."}</small>
          </span>
          {b.status === "accepted" && (
            <span className="md-owner-acts">
              <button type="button" className="md-round light" aria-label="Call the owner">
                <Ic n="ic_phone" size={17} />
              </button>
              <button type="button" className="md-round light" aria-label="Message the owner">
                <Ic n="ic_message" size={17} />
              </button>
            </span>
          )}
        </div>
        <div className="md-rowbtn">
          <Ic n="ic_navigate" size={18} />
          <span>
            <b>Directions</b>
            <small>{v.address}</small>
          </span>
        </div>
        <p className="md-info">
          <Ic n="ic_cash" size={16} /> {rs(b.total)} · Pay the owner at the ground.
        </p>
        {b.note && <p className="md-quote">&ldquo;{b.note}&rdquo;</p>}
        {b.status === "accepted" && b.day < 0 && !b.reviewed && (
          <button type="button" className="md-btn wide" onClick={() => ctx.P.push({ t: "rate", id })}>
            Rate your game
          </button>
        )}
        {canCancel && (
          <>
            <button type="button" className="md-btn danger wide" onClick={() => ctx.cancel(id)}>
              Cancel booking
            </button>
            <p className="md-note center">Free to cancel up to 6 hours before the match.</p>
          </>
        )}
      </div>
    </>
  );
}

function PBookings({ ctx, tab: t0 = "upcoming" }: { ctx: Ctx; tab?: "upcoming" | "pending" | "past" }) {
  const [tab, setTab] = useState(t0);
  const mine = ctx.bookings.filter((b) => b.playerId === PLAYER_ID);
  const lists = {
    upcoming: mine.filter((b) => b.status === "accepted" && b.day >= 0),
    pending: mine.filter((b) => b.status === "pending"),
    past: mine.filter((b) => b.day < 0 || b.status === "declined" || b.status === "cancelled"),
  };
  const list = [...lists[tab]].sort((a, b) => (tab === "past" ? b.day - a.day : a.day - b.day) || a.start - b.start);
  return (
    <>
      <div className="md-title">
        <h2>Your matches</h2>
        <span className="md-synced">
          <Ic n="ic_sync_small" size={14} /> All synced
        </span>
      </div>
      <div className="md-seg">
        {(["upcoming", "pending", "past"] as const).map((x) => (
          <button key={x} type="button" className={tab === x ? "on" : ""} onClick={() => setTab(x)}>
            {x[0].toUpperCase() + x.slice(1)} <small>{lists[x].length}</small>
          </button>
        ))}
      </div>
      <div className="md-pad md-list">
        {list.length === 0 && <p className="md-p muted center">Nothing here yet.</p>}
        {list.map((b) => (
          <div key={b.id}>
            <Ticket b={b} onClick={() => ctx.P.push({ t: "booking", id: b.id })} />
            {tab === "past" && b.status === "accepted" && !b.reviewed && (
              <button type="button" className="md-rate-cta" onClick={() => ctx.P.push({ t: "rate", id: b.id })}>
                <Ic n="ic_star" size={14} /> Rate your game
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function PRate({ ctx, id }: { ctx: Ctx; id: number }) {
  const b = ctx.bookings.find((x) => x.id === id)!;
  const v = venueBy(b.venueId);
  const [g, setG] = useState(0);
  const [o, setO] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState("");
  const ALL = ["Good turf", "Bright lights", "Clean", "Easy parking", "Overpriced", "Quick replies", "Friendly", "Ready on time"];
  const StarPick = ({ v: val, set, label }: { v: number; set: (n: number) => void; label: string }) => (
    <div className="md-starpick" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" role="radio" aria-checked={val === i} aria-label={`${i} star${i > 1 ? "s" : ""}`} onClick={() => set(i)} className={i <= val ? "on" : ""}>
          <Ic n="ic_star" size={28} />
        </button>
      ))}
    </div>
  );
  return (
    <>
      <TopBar title="" onBack={ctx.P.pop} />
      <div className="md-pad">
        <h2 className="md-h1 dark">
          How was <span>the game?</span>
        </h2>
        <p className="md-p muted">
          {v.name} · {dayLabel(b.day)}
        </p>
        <h4 className="md-sec">The ground</h4>
        <StarPick v={g} set={setG} label="The ground" />
        <h4 className="md-sec">The owner</h4>
        <StarPick v={o} set={setO} label="The owner" />
        <div className="md-chips flat wrap">
          {ALL.map((t) => (
            <button key={t} type="button" className={tags.includes(t) ? "on" : ""} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}>
              {t}
            </button>
          ))}
        </div>
        <h4 className="md-sec">Tell other players about it</h4>
        <textarea className="md-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="What was good? What could be better?" />
        <p className="md-note">Only players who booked and played here can leave a review.</p>
      </div>
      <div className="md-cta">
        <button
          type="button"
          className="md-btn wide"
          disabled={!g || !o}
          onClick={() => {
            ctx.setReviews((r) => [{ venueId: v.id, playerId: PLAYER_ID, ground: g, owner: o, tags, text: text || "Good game.", ago: "just now" }, ...r]);
            ctx.setBookings((bs) => bs.map((x) => (x.id === id ? { ...x, reviewed: true } : x)));
            ctx.P.replace({ t: "venue", id: v.id });
          }}
        >
          Post review
        </button>
      </div>
    </>
  );
}

function PSaved({ ctx }: { ctx: Ctx }) {
  const list = VENUES.filter((v) => ctx.saved.has(v.id));
  return (
    <>
      <div className="md-title">
        <h2>Saved grounds</h2>
      </div>
      <div className="md-pad">
        {list.length === 0 ? (
          <div className="md-empty">
            <Ic n="ic_heart" size={34} />
            <b>Nothing saved yet</b>
            <span>Tap the heart on any ground to keep it here. Saved grounds work offline too.</span>
          </div>
        ) : (
          <div className="md-list">
            {list.map((v) => (
              <VenueCard key={v.id} v={v} ctx={ctx} compact />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function AlertsList({ ctx, to, open }: { ctx: Ctx; to: number; open: (bookingId: number) => void }) {
  const mine = ctx.alerts.filter((a) => a.to === to);
  return (
    <>
      <div className="md-title">
        <h2>Alerts</h2>
        <button type="button" className="md-link" onClick={() => ctx.setAlerts((all) => all.map((a) => (a.to === to ? { ...a, read: true } : a)))}>
          Mark all read
        </button>
      </div>
      <ul className="md-alerts">
        {mine.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              className={a.read ? "" : "unread"}
              onClick={() => {
                ctx.setAlerts((all) => all.map((x) => (x.id === a.id ? { ...x, read: true } : x)));
                if (a.bookingId) open(a.bookingId);
              }}
            >
              <span className="md-alert-ic">
                <Ic n={a.title.includes("Rate") ? "ic_star" : a.title.includes("declined") || a.title.includes("cancelled") ? "ic_close" : a.title.includes("request") ? "ic_ticket" : "ic_check"} size={17} />
              </span>
              <span>
                <b>{a.title}</b>
                <small>{a.body}</small>
              </span>
              <em>{a.ago}</em>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function PAlerts({ ctx }: { ctx: Ctx }) {
  return <AlertsList ctx={ctx} to={PLAYER_ID} open={(id) => ctx.P.push({ t: "booking", id })} />;
}

function PProfile({ ctx }: { ctx: Ctx }) {
  const played = ctx.bookings.filter((b) => b.playerId === PLAYER_ID && b.status === "accepted" && b.day < 0);
  return (
    <>
      <div className="md-profile">
        <span className="md-av lg">HK</span>
        <h2>Hamza Khan</h2>
        <p>+92 300 3333333 · hamza@meydan.pk</p>
      </div>
      <div className="md-pad">
        <div className="md-facts">
          <div>
            <small>Games played</small>
            <b>{played.length + 12}</b>
          </div>
          <div>
            <small>Grounds</small>
            <b>{new Set(played.map((b) => b.venueId)).size + 4}</b>
          </div>
          <div>
            <small>Player rating</small>
            <b>4.8</b>
          </div>
        </div>
        <h4 className="md-sec">Account</h4>
        {["Personal details", "Phone and email", "Change password"].map((r) => (
          <div key={r} className="md-rowbtn">
            <span>
              <b>{r}</b>
            </span>
            <Ic n="ic_chevron_right" size={18} />
          </div>
        ))}
        <h4 className="md-sec">App</h4>
        <div className="md-rowbtn">
          <Ic n="ic_sync" size={18} />
          <span>
            <b>Offline data and sync</b>
            <small>All synced</small>
          </span>
        </div>
        <div className="md-owner-mode">
          <b>Own a ground?</b>
          <span>Switch to owner mode to list it and get requests.</span>
          <button type="button" className="md-btn ghost" onClick={() => ctx.setView("owner")}>
            See the owner app
          </button>
        </div>
      </div>
    </>
  );
}

/* ───────────────────────── owner app ───────────────────────── */

function OwnerApp({ nav, s, ctx }: { nav: Nav<OScreen>; s: OScreen; ctx: Ctx }) {
  const tab = s.t === "ohome" || s.t === "requests" || s.t === "schedule" || s.t === "grounds" ? s.t : null;
  const pending = ctx.bookings.filter((b) => venueBy(b.venueId).ownerId === OWNER_ID && b.status === "pending").length;
  return (
    <>
      <Screen nav={nav as Nav<unknown>} className={tab ? "has-nav" : ""}>
        {s.t === "ohome" && <OHome ctx={ctx} />}
        {s.t === "requests" && <ORequests ctx={ctx} tab={s.tab} />}
        {s.t === "orequest" && <ORequest ctx={ctx} id={s.id} />}
        {s.t === "schedule" && <OSchedule ctx={ctx} />}
        {s.t === "grounds" && <OGrounds ctx={ctx} />}
      </Screen>
      {tab && (
        <nav className="md-nav" aria-label="Owner app">
          {(
            [
              ["ohome", "Home", "ic_home"],
              ["requests", "Requests", "ic_ticket"],
              ["schedule", "Schedule", "ic_calendar"],
              ["grounds", "Grounds", "ic_building"],
            ] as const
          ).map(([id, label, icon]) => (
            <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => ctx.O.root({ t: id } as OScreen)} aria-current={tab === id}>
              <span className="md-nav-ic">
                <Ic n={icon} size={21} />
                {id === "requests" && pending > 0 && <i>{pending}</i>}
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </>
  );
}

const myGrounds = VENUES.filter((v) => v.ownerId === OWNER_ID);

function RequestCard({ b, ctx, compact = false }: { b: Booking; ctx: Ctx; compact?: boolean }) {
  const v = venueBy(b.venueId);
  const p = USERS[b.playerId];
  return (
    <div className={`md-req ${compact ? "compact" : ""} ${b.id >= 100 ? "fresh" : ""}`}>
      <button type="button" className="md-req-hit" onClick={() => ctx.O.push({ t: "orequest", id: b.id })} aria-label={`Open ${p.name}'s request`} />
      <div className="md-req-top">
        <span className="md-av">{ini(p.name)}</span>
        <span>
          <b>{p.name}</b>
          <small>
            {v.name} · {b.createdAgo}
          </small>
        </span>
        <span className="md-req-price">{rs(b.total)}</span>
      </div>
      <div className="md-req-when">
        <span>
          <Ic n="ic_calendar" size={14} /> {dayLabel(b.day)}
        </span>
        <span>
          <Ic n="ic_clock" size={14} /> {timeRange(b.start, b.hours)} · Court {b.court}
        </span>
      </div>
      {b.note && !compact && <p className="md-quote">&ldquo;{b.note}&rdquo;</p>}
      {b.status === "pending" ? (
        <div className="md-req-acts">
          <button type="button" className="md-btn ghost" onClick={() => ctx.respond(b.id, "declined")}>
            Decline
          </button>
          <button type="button" className="md-btn" onClick={() => ctx.respond(b.id, "accepted")}>
            Accept
          </button>
        </div>
      ) : (
        <StatusPill s={b.status} />
      )}
    </div>
  );
}

function OHome({ ctx }: { ctx: Ctx }) {
  const mine = ctx.bookings.filter((b) => venueBy(b.venueId).ownerId === OWNER_ID);
  const pending = mine.filter((b) => b.status === "pending");
  const accepted = mine.filter((b) => b.status === "accepted" && b.day >= 0 && b.day < 7);
  const today = mine.filter((b) => b.status === "accepted" && b.day === 0).length;
  const base = [9, 12, 8, 14, 18, 22, 19];
  const booked = base.reduce((a, b) => a + b, 0) + accepted.reduce((s, b) => s + b.hours, 0);
  const max = Math.max(...base) + 4;
  const unread = ctx.alerts.filter((a) => a.to === OWNER_ID && !a.read).length;
  return (
    <>
      <div className="md-hero owner">
        <div className="md-hero-top">
          <span className="md-loc">
            <Ic n="ic_building" size={15} /> 4 grounds
          </span>
          <button type="button" className="md-bell" onClick={() => ctx.O.root({ t: "requests" })} aria-label="Requests">
            <Ic n="ic_bell" size={20} />
            {unread > 0 && <i />}
          </button>
        </div>
        <p className="md-greet">{greeting()}</p>
        <h2 className="md-h1">Bilal</h2>
        <div className="md-week">
          <div>
            <small>This week</small>
            <b>
              {booked} <span>slots booked</span>
            </b>
            <em>{Math.round((booked / 168) * 100)}% full</em>
          </div>
          <div className="md-chart" aria-hidden="true">
            {base.map((x, i) => (
              <span key={i}>
                <i style={{ height: `${((x + (i === (new Date().getDay() + 6) % 7 ? accepted.length : 0)) / max) * 100}%` }} className={i === (new Date().getDay() + 6) % 7 ? "today" : ""} />
                <small>{"MTWTFSS"[i]}</small>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="md-pad">
        <div className="md-pills">
          <button type="button" onClick={() => ctx.O.root({ t: "requests" })}>
            <b>{pending.length}</b> new requests
          </button>
          <button type="button" onClick={() => ctx.O.root({ t: "schedule" })}>
            <b>{today}</b> today
          </button>
          <span>
            <b>4.5</b> rating
          </span>
        </div>
        <div className="md-sec-row">
          <h4 className="md-sec">Needs your answer</h4>
          {pending.length > 2 && (
            <button type="button" onClick={() => ctx.O.root({ t: "requests" })}>
              See all {pending.length}
            </button>
          )}
        </div>
        {pending.length === 0 && <p className="md-p muted">All caught up. New requests show here.</p>}
        <div className="md-list">
          {[...pending]
            .sort((a, b) => b.id - a.id)
            .slice(0, 3)
            .map((b) => (
              <RequestCard key={b.id} b={b} ctx={ctx} />
            ))}
        </div>
      </div>
    </>
  );
}

function ORequests({ ctx, tab: t0 = "pending" }: { ctx: Ctx; tab?: "pending" | "accepted" | "declined" }) {
  const [tab, setTab] = useState(t0);
  const mine = ctx.bookings.filter((b) => venueBy(b.venueId).ownerId === OWNER_ID);
  const lists = {
    pending: mine.filter((b) => b.status === "pending"),
    accepted: mine.filter((b) => b.status === "accepted"),
    declined: mine.filter((b) => b.status === "declined" || b.status === "cancelled"),
  };
  return (
    <>
      <div className="md-title">
        <h2>Requests</h2>
        {lists.pending.length > 0 && <span className="md-pill st-pending">{lists.pending.length} new</span>}
      </div>
      <div className="md-seg">
        {(["pending", "accepted", "declined"] as const).map((x) => (
          <button key={x} type="button" className={tab === x ? "on" : ""} onClick={() => setTab(x)}>
            {x[0].toUpperCase() + x.slice(1)} <small>{lists[x].length}</small>
          </button>
        ))}
      </div>
      <div className="md-pad md-list">
        {lists[tab].length === 0 && <p className="md-p muted center">Nothing here yet.</p>}
        {[...lists[tab]]
          .sort((a, b) => b.id - a.id)
          .map((b) => (
            <RequestCard key={b.id} b={b} ctx={ctx} compact={tab !== "pending"} />
          ))}
      </div>
    </>
  );
}

function ORequest({ ctx, id }: { ctx: Ctx; id: number }) {
  const b = ctx.bookings.find((x) => x.id === id)!;
  const v = venueBy(b.venueId);
  const p = USERS[b.playerId];
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const clash = ctx.bookings.some(
    (x) => x.id !== b.id && x.venueId === b.venueId && x.court === b.court && x.day === b.day && x.status === "accepted" && x.start < b.start + b.hours && b.start < x.start + x.hours,
  );
  const span = v.close - v.open;
  return (
    <>
      <TopBar title="Booking request" onBack={ctx.O.pop} right={b.status !== "pending" ? <StatusPill s={b.status} /> : undefined} />
      <div className="md-pad">
        <div className="md-owner">
          <span className="md-av">{ini(p.name)}</span>
          <span>
            <b>{p.name}</b>
            <small>{b.playerId === PLAYER_ID ? "16 games on Meydan · 4.8 player rating" : "Plays on Meydan · joined 2026"}</small>
          </span>
        </div>
        <p className="md-info muted">
          <Ic n="ic_lock" size={15} /> {b.status === "accepted" ? `Call ${p.name.split(" ")[0]}: ${p.phone}` : `You'll see ${p.name.split(" ")[0]}'s number after you accept.`}
        </p>
        <div className="md-slotcard">
          <div>
            <small>{dayLabel(b.day, true)}</small>
            <b>{timeRange(b.start, b.hours)}</b>
            <span>
              {v.name} · Court {b.court} · {b.players} players
            </span>
          </div>
          <div className="r">
            <b>{rs(b.total)}</b>
            <small>Paid to you at the venue</small>
          </div>
        </div>
        <div className="md-fit">
          <div className="md-fit-bar">
            <i style={{ left: `${((b.start - v.open) / span) * 100}%`, width: `${(b.hours / span) * 100}%` }} className={clash ? "clash" : ""} />
          </div>
          <div className="md-fit-ends">
            <span>{hourLabel(v.open)}</span>
            <span>{hourLabel(v.close)}</span>
          </div>
          <p className={clash ? "bad" : ""}>{clash ? "Clashes with a booking you already accepted." : "Fits your day. No clash with other bookings."}</p>
        </div>
        <h4 className="md-sec">Message</h4>
        <p className="md-quote">{b.note ? `“${b.note}”` : "No message."}</p>
        {b.status === "pending" && <p className="md-note">Once you accept, other players will see it as taken.</p>}
        {declining && (
          <div className="md-decline">
            <label>
              Reason (optional)
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Court under maintenance" />
            </label>
            <div className="md-req-acts">
              <button type="button" className="md-btn ghost" onClick={() => setDeclining(false)}>
                Keep it
              </button>
              <button
                type="button"
                className="md-btn danger"
                onClick={() => {
                  ctx.respond(id, "declined", reason.trim() || undefined);
                  setDeclining(false);
                }}
              >
                Decline request
              </button>
            </div>
          </div>
        )}
      </div>
      {b.status === "pending" && !declining && (
        <div className="md-cta two">
          <button type="button" className="md-btn ghost" onClick={() => setDeclining(true)}>
            Decline
          </button>
          <button type="button" className="md-btn" onClick={() => ctx.respond(id, "accepted")}>
            Accept request
          </button>
        </div>
      )}
    </>
  );
}

function OSchedule({ ctx }: { ctx: Ctx }) {
  const [vid, setVid] = useState(1);
  const [day, setDay] = useState(1);
  const [court, setCourt] = useState(1);
  const v = venueBy(vid);
  const hours: number[] = [];
  for (let h = v.open; h < v.close; h++) hours.push(h);
  const rows = hours.map((h) => {
    const b = ctx.bookings.find((x) => x.venueId === vid && x.court === court && x.day === day && (x.status === "accepted" || x.status === "pending") && h >= x.start && h < x.start + x.hours);
    const key = `${vid}:${day}:${court}:${h}`;
    const isBlocked = ctx.blocked.has(key);
    const filler = !b && !isBlocked && busy(vid, day, court, h);
    return { h, b, key, isBlocked, filler };
  });
  const counts = {
    booked: rows.filter((r) => (r.b && r.b.status === "accepted") || r.filler).length,
    pending: rows.filter((r) => r.b && r.b.status === "pending").length,
    open: rows.filter((r) => !r.b && !r.filler && !r.isBlocked).length,
  };
  return (
    <>
      <div className="md-title">
        <h2>Schedule</h2>
      </div>
      <div className="md-chips">
        {myGrounds.map((g) => (
          <button
            key={g.id}
            type="button"
            className={vid === g.id ? "on" : ""}
            onClick={() => {
              setVid(g.id);
              setCourt(1);
            }}
          >
            {g.name.split(" ").slice(0, 2).join(" ")}
          </button>
        ))}
      </div>
      <div className="md-pad">
        <div className="md-days">
          {[0, 1, 2, 3, 4, 5, 6].map((d) => {
            const dt = dayDate(d);
            return (
              <button key={d} type="button" className={day === d ? "on" : ""} onClick={() => setDay(d)}>
                <small>{d === 0 ? "Today" : d === 1 ? "Tmrw" : dt.toLocaleDateString("en-GB", { weekday: "short" })}</small>
                <b>{dt.getDate()}</b>
              </button>
            );
          })}
        </div>
        {v.courts > 1 && (
          <div className="md-chips flat">
            {Array.from({ length: v.courts }, (_, i) => i + 1).map((c) => (
              <button key={c} type="button" className={court === c ? "on" : ""} onClick={() => setCourt(c)}>
                {v.sport === "table_tennis" ? "Table" : "Court"} {c}
              </button>
            ))}
          </div>
        )}
        <div className="md-counts">
          <span>
            <b>{counts.booked}</b> booked
          </span>
          <span className="p">
            <b>{counts.pending}</b> pending
          </span>
          <span className="o">
            <b>{counts.open}</b> open
          </span>
        </div>
        <ul className="md-sched">
          {rows.map((r) => (
            <li key={r.h} className={r.b ? (r.b.status === "pending" ? "pending" : "booked") : r.filler ? "booked" : r.isBlocked ? "blocked" : "open"}>
              <span className="t">{hourLabel(r.h)}</span>
              {r.b ? (
                r.b.status === "pending" ? (
                  <>
                    <span>
                      <b>Waiting for you</b>
                      <small>{USERS[r.b.playerId].name}</small>
                    </span>
                    <button type="button" className="md-btn sm" onClick={() => ctx.O.push({ t: "orequest", id: r.b!.id })}>
                      Review
                    </button>
                  </>
                ) : (
                  <span>
                    <b>Booked</b>
                    <small>{USERS[r.b.playerId].name}</small>
                  </span>
                )
              ) : r.filler ? (
                <span>
                  <b>Booked</b>
                  <small>Walk-in · paid</small>
                </span>
              ) : (
                <>
                  <span>
                    <b>{r.isBlocked ? "Blocked" : "Open"}</b>
                    <small>{r.isBlocked ? "Players see it as taken" : rs(rateAt(v, r.h))}</small>
                  </span>
                  <button
                    type="button"
                    className="md-btn sm ghost"
                    onClick={() =>
                      ctx.setBlocked((s) => {
                        const n = new Set(s);
                        if (n.has(r.key)) n.delete(r.key);
                        else n.add(r.key);
                        return n;
                      })
                    }
                  >
                    {r.isBlocked ? "Open" : "Block"}
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function OGrounds({ ctx }: { ctx: Ctx }) {
  return (
    <>
      <div className="md-title">
        <h2>Grounds</h2>
      </div>
      <div className="md-pad md-list">
        {myGrounds.map((v) => {
          const pend = ctx.bookings.filter((b) => b.venueId === v.id && b.status === "pending").length;
          return (
            <div key={v.id} className="md-ground">
              <span className="md-summary-art">
                <Vec set={V} name={sportOf(v.sport).art} size="100%" />
              </span>
              <span>
                <b>{v.name}</b>
                <small>
                  {rs(v.price)}/hr{v.peak ? ` · ${rs(v.peak)} peak` : ""} · {v.courts} court{v.courts > 1 ? "s" : ""}
                </small>
                <small>{v.ratingCount ? `★ ${v.rating.toFixed(1)} · ${v.ratingCount} reviews` : "No ratings yet"}</small>
              </span>
              {pend > 0 && <span className="md-pill st-pending">{pend} new</span>}
            </div>
          );
        })}
        <div className="md-add">
          <Ic n="ic_plus" size={20} />
          <span>
            <b>Add ground</b>
            <small>In the app: details, photos and price, then availability.</small>
          </span>
        </div>
      </div>
    </>
  );
}
