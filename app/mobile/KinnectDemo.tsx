"use client";

import { useEffect, useRef, useState } from "react";
import DemoShell from "./DemoShell";
import { Phone, Vec, navPop, navPush, navRoot, type Nav } from "./Phone";
import { vectors as V } from "./kinnectVectors";

// People, posts, chats and listings come from the Kinnect app's strings.xml (its Assignment 1 demo content).
const PEOPLE: Record<string, { name: string; c: string }> = {
  me: { name: "Jacob West", c: "#0B5F63" },
  lina: { name: "Lina Marsh", c: "#7A4E7F" },
  aisha: { name: "Aisha Khan", c: "#9B3D4F" },
  omar: { name: "Omar Farooq", c: "#4B4F8E" },
  sara: { name: "Sara Iqbal", c: "#2F6B4F" },
  hamza: { name: "Hamza Ali", c: "#8A5A2C" },
  zain: { name: "Zain Raza", c: "#3F6E8C" },
  maya: { name: "Maya Chen", c: "#6C5B2F" },
  bilal: { name: "Bilal Ahmed", c: "#4B4F8E" },
  ammi: { name: "Ammi", c: "#9B3D4F" },
  daniyal: { name: "Daniyal Shah", c: "#2F6B4F" },
};
const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const REACTIONS = [
  { id: "like", label: "Like", icon: "react_like", color: "#0B5F63" },
  { id: "love", label: "Love", icon: "react_love", color: "#C9374A" },
  { id: "haha", label: "Haha", icon: "react_haha", color: "#C98612" },
  { id: "wow", label: "Wow", icon: "react_wow", color: "#C98612" },
  { id: "sad", label: "Sad", icon: "react_sad", color: "#C98612" },
  { id: "angry", label: "Angry", icon: "react_angry", color: "#B84A2A" },
] as const;
type React_ = (typeof REACTIONS)[number]["id"];

type Comment = { id: number; by: string; text: string; ago: string; likes: number; liked?: boolean; photo?: string; replies?: Comment[] };
type Post = { id: number; by: string; ago: string; text: string; photos: string[]; bg?: string; base: number; baseTop: React_[]; comments: Comment[]; commentCount: number; shares: number; mine?: React_ | null };
type Msg = { id: number; me: boolean; text: string; at: number; edited?: boolean; deleted?: boolean; system?: boolean };
type Listing = { id: number; title: string; price: string; area: string; art: string; fresh?: boolean; seller: string };

const INITIAL_POSTS: Post[] = [
  {
    id: 1,
    by: "lina",
    ago: "2h",
    text: "Sunset walk with the crew. Worth every grain of sand in my shoes.",
    photos: ["art_photo_sand", "art_photo_sea", "art_photo_dusk", "art_photo_rose", "art_photo_sky", "art_photo_meadow", "art_photo_night"],
    base: 1200,
    baseTop: ["like", "love", "haha"],
    commentCount: 86,
    shares: 12,
    comments: [
      {
        id: 11,
        by: "aisha",
        text: "That sky is unreal. Which part of the beach was this?",
        ago: "1h",
        likes: 24,
        replies: [{ id: 12, by: "lina", text: "Near the old pier, right before the rain started!", ago: "1h", likes: 3 }],
      },
      { id: 13, by: "hamza", text: "Same spot, one year ago:", ago: "1h", likes: 3, photo: "art_photo_sea" },
      { id: 14, by: "maya", text: "Framing this one.", ago: "45m", likes: 0 },
    ],
  },
  {
    id: 2,
    by: "omar",
    ago: "5h",
    text: "Karachi nights",
    photos: ["art_photo_night"],
    base: 342,
    baseTop: ["love", "wow"],
    commentCount: 18,
    shares: 3,
    comments: [{ id: 21, by: "zain", text: "The city never sleeps.", ago: "4h", likes: 5 }],
  },
  {
    id: 3,
    by: "sara",
    ago: "Yesterday",
    text: "Weekend plan: coffee, sketching, and absolutely no email.",
    photos: [],
    bg: "#0B5F63",
    base: 96,
    baseTop: ["like", "haha"],
    commentCount: 7,
    shares: 0,
    comments: [{ id: 31, by: "aisha", text: "Count me in for the coffee part.", ago: "20h", likes: 2 }],
  },
];

const CHATS = [
  { id: "aisha", last: "Sending the photos tonight", ago: "2m", unread: true, online: true },
  { id: "maya", label: "Design crew", last: "Maya: the new mockups look clean", ago: "15m", unread: true, online: false },
  { id: "lina", last: "You: See you at the pier", ago: "1h", online: true },
  { id: "omar", last: "Haha that story was wild", ago: "3h", online: false },
  { id: "bilal", last: "Thanks, bro!", ago: "Mon", online: false },
  { id: "ammi", last: "You: Happy birthday!", ago: "Sun", online: true },
];

const START = Date.now();
const INITIAL_THREADS: Record<string, Msg[]> = {
  aisha: [
    { id: 1, me: false, text: "Hey! Are you still coming Saturday?", at: START - 600000 },
    { id: 2, me: false, text: "Lina booked the table for 8", at: START - 590000 },
    { id: 3, me: false, text: "Bring the camera", at: START - 580000 },
    { id: 4, me: true, text: "Yes, obviously", at: START - 500000 },
    { id: 5, me: true, text: "Already charged both batteries", at: START - 490000 },
    { id: 6, me: false, text: "Perfect, I’ll be there by 7:45", at: START - 400000 },
  ],
};
const REPLIES = ["Haha yes!", "On my way 🙌", "Sending the photos tonight", "Lina says hi", "Wait, really?", "Perfect, see you there", "Love that"];

const LISTINGS: Listing[] = [
  { id: 1, title: "Road bike, 21-speed", price: "Rs 45,000", area: "Clifton", art: "art_photo_sky", fresh: true, seller: "zain" },
  { id: 2, title: "Wooden Chair", price: "Rs 8,500", area: "DHA Phase 6", art: "art_photo_sand", seller: "maya" },
  { id: 3, title: "Iphone 15 Pro Max", price: "Rs 105,000", area: "Gulshan", art: "art_photo_night", fresh: true, seller: "omar" },
  { id: 4, title: "Ceramic plant pots, set of 2", price: "Rs 3,200", area: "Saddar", art: "art_photo_meadow", seller: "sara" },
];

const STORIES = [
  { by: "omar", art: "art_photo_night", caption: "Karachi nights", ago: "5h" },
  { by: "sara", art: "art_photo_meadow", caption: "Saturday plans", ago: "8h" },
  { by: "hamza", art: "art_photo_sea", caption: "", ago: "11h" },
  { by: "lina", art: "art_photo_dusk", caption: "Golden hour", ago: "14h" },
];

type Screen =
  | { t: "home" }
  | { t: "friends" }
  | { t: "market" }
  | { t: "notifs" }
  | { t: "menu" }
  | { t: "comments"; postId: number }
  | { t: "create" }
  | { t: "story"; index: number }
  | { t: "chats" }
  | { t: "chat"; with: string }
  | { t: "call"; with: string; video: boolean }
  | { t: "profile" }
  | { t: "photos"; postId: number; index: number }
  | { t: "login" };

const fmtCount = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : `${n}`);

export default function KinnectDemo({ embedded = false, onClose }: { embedded?: boolean; onClose?: () => void } = {}) {
  const [nav, setNav] = useState<Nav<Screen>>(navRoot({ t: "home" }));
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [threads, setThreads] = useState<Record<string, Msg[]>>(INITIAL_THREADS);
  const [listings, setListings] = useState<Listing[]>(LISTINGS);
  const [requests, setRequests] = useState(["bilal", "ammi", "daniyal"]);
  const [friendState, setFriendState] = useState<Record<string, "requested" | "friends" | "removed">>({});
  const [readChats, setReadChats] = useState<Set<string>>(new Set());
  const [notifsRead, setNotifsRead] = useState(false);
  const [toast, setToast] = useState<{ app: string; title: string; body: string; key: number; onTap?: () => void } | null>(null);
  const [snack, setSnack] = useState<string | null>(null);
  const [typing, setTyping] = useState<string | null>(null);
  const nextId = useRef(1000);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!snack) return;
    const t = setTimeout(() => setSnack(null), 2600);
    return () => clearTimeout(t);
  }, [snack]);

  const go = {
    push: (s: Screen) => setNav((n) => navPush(n, s)),
    pop: () => setNav((n) => navPop(n)),
    root: (s: Screen) => setNav(navRoot(s)),
  };

  const react = (postId: number, r: React_ | null) => setPosts((ps) => ps.map((p) => (p.id === postId ? { ...p, mine: p.mine === r ? null : r } : p)));

  const addComment = (postId: number, text: string, replyTo?: number) =>
    setPosts((ps) =>
      ps.map((p) => {
        if (p.id !== postId) return p;
        const c: Comment = { id: nextId.current++, by: "me", text, ago: "now", likes: 0 };
        if (replyTo) return { ...p, commentCount: p.commentCount + 1, comments: p.comments.map((x) => (x.id === replyTo ? { ...x, replies: [...(x.replies ?? []), c] } : x)) };
        return { ...p, commentCount: p.commentCount + 1, comments: [...p.comments, c] };
      }),
    );

  const send = (to: string, text: string, system = false) => {
    const m: Msg = { id: nextId.current++, me: !system, text, at: Date.now(), system };
    setThreads((t) => ({ ...t, [to]: [...(t[to] ?? []), m] }));
    if (system) return;
    // the other person answers after a moment
    setTimeout(() => setTyping(to), 900);
    setTimeout(() => {
      setTyping(null);
      const reply: Msg = { id: nextId.current++, me: false, text: REPLIES[Math.floor(Math.random() * REPLIES.length)], at: Date.now() };
      setThreads((t) => ({ ...t, [to]: [...(t[to] ?? []), reply] }));
    }, 2600);
  };

  const ctx = { posts, setPosts, threads, setThreads, listings, setListings, requests, setRequests, friendState, setFriendState, readChats, setReadChats, notifsRead, setNotifsRead, typing, go, react, addComment, send, setSnack, setToast };
  const s = nav.stack[nav.stack.length - 1];
  const dark = s.t === "story" || s.t === "call" || s.t === "photos";
  const tabbed = s.t === "home" || s.t === "friends" || s.t === "market" || s.t === "notifs" || s.t === "menu";

  return (
    <DemoShell
      name="Kinnect"
      embedded={embedded}
      onClose={onClose}
      title="A social app you can scroll, react and chat in"
      lede={
        <>
          <p>
            Kinnect is the Android social network I built with Abdul Hadi over three assignments: posts with photos, six
            reactions, comments, 24-hour stories, friends, chat with voice and video calls, and a marketplace.
          </p>
        </>
      }
      steps={[
        <>Hold Like on a post to pick one of the six reactions.</>,
        <>Open Lina&apos;s comments and reply to Aisha.</>,
        <>Watch a story, then message Aisha and wait for her reply.</>,
        <>Start a voice call from the chat, or sell something on Marketplace.</>,
      ]}
      note={
        <>
          A web recreation of the app&apos;s screens with its own icons, colours, photo artwork and demo content. The real app
          is Kotlin with a PHP + MySQL web API, SQLite with an offline sync queue, Firebase push and Agora calls.{" "}
          <a href="https://github.com/PS128bit/Kinnect_MobileApplication" target="_blank" rel="noreferrer">
            See the code on GitHub
          </a>
          .
        </>
      }
    >
      <div className="kn kn-wrap">
        <Phone label="Kinnect app" dark={dark} toast={toast} className="kn-phone">
          {tabbed && <TopNav ctx={ctx} tab={s.t} />}
          <KScreen nav={nav} className={tabbed ? "tabbed" : ""}>
            {s.t === "home" && <Home ctx={ctx} />}
            {s.t === "friends" && <Friends ctx={ctx} />}
            {s.t === "market" && <Market ctx={ctx} />}
            {s.t === "notifs" && <Notifs ctx={ctx} />}
            {s.t === "menu" && <Menu ctx={ctx} />}
            {s.t === "comments" && <Comments ctx={ctx} postId={s.postId} />}
            {s.t === "create" && <Create ctx={ctx} />}
            {s.t === "story" && <Story ctx={ctx} index={s.index} />}
            {s.t === "chats" && <Chats ctx={ctx} />}
            {s.t === "chat" && <Chat ctx={ctx} who={s.with} />}
            {s.t === "call" && <Call ctx={ctx} who={s.with} video={s.video} />}
            {s.t === "profile" && <Profile ctx={ctx} />}
            {s.t === "photos" && <Photos ctx={ctx} postId={s.postId} index={s.index} />}
            {s.t === "login" && <Login ctx={ctx} />}
          </KScreen>
          {snack && (
            <div className="kn-snack" role="status">
              {snack}
            </div>
          )}
        </Phone>
      </div>
    </DemoShell>
  );
}

type Ctx = {
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
  threads: Record<string, Msg[]>;
  setThreads: React.Dispatch<React.SetStateAction<Record<string, Msg[]>>>;
  listings: Listing[];
  setListings: React.Dispatch<React.SetStateAction<Listing[]>>;
  requests: string[];
  setRequests: React.Dispatch<React.SetStateAction<string[]>>;
  friendState: Record<string, "requested" | "friends" | "removed">;
  setFriendState: React.Dispatch<React.SetStateAction<Record<string, "requested" | "friends" | "removed">>>;
  readChats: Set<string>;
  setReadChats: React.Dispatch<React.SetStateAction<Set<string>>>;
  notifsRead: boolean;
  setNotifsRead: (v: boolean) => void;
  typing: string | null;
  go: { push: (s: Screen) => void; pop: () => void; root: (s: Screen) => void };
  react: (postId: number, r: React_ | null) => void;
  addComment: (postId: number, text: string, replyTo?: number) => void;
  send: (to: string, text: string, system?: boolean) => void;
  setSnack: (s: string | null) => void;
  setToast: (t: { app: string; title: string; body: string; key: number; onTap?: () => void } | null) => void;
};

/* ───────────── shared bits ───────────── */

function Ic({ n, size = 22, className = "" }: { n: string; size?: number | string; className?: string }) {
  return <Vec set={V} name={n} size={size} className={className} cover={n.startsWith("art_")} />;
}

function Av({ who, size = 40, ring = false, online = false }: { who: string; size?: number; ring?: boolean; online?: boolean }) {
  const p = PEOPLE[who];
  return (
    <span className={`kn-av ${ring ? "ring" : ""}`} style={{ width: size, height: size, background: p.c, fontSize: size * 0.38 }}>
      {initials(p.name)}
      {online && <i />}
    </span>
  );
}

function KScreen({ nav, children, className = "" }: { nav: Nav<Screen>; children: React.ReactNode; className?: string }) {
  const top = nav.stack[nav.stack.length - 1];
  return (
    <div key={nav.stack.length + JSON.stringify(top)} className={`kn-screen anim-${nav.dir} ${className}`}>
      {children}
    </div>
  );
}

function Bar({ title, onBack, right }: { title: string; onBack: () => void; right?: React.ReactNode }) {
  return (
    <div className="kn-bar">
      <button type="button" className="kn-ib" onClick={onBack} aria-label="Back">
        <Ic n="ic_back" />
      </button>
      <h3>{title}</h3>
      <span className="kn-bar-r">{right}</span>
    </div>
  );
}

function TopNav({ ctx, tab }: { ctx: Ctx; tab: Screen["t"] }) {
  const unreadChats = CHATS.filter((c) => c.unread && !ctx.readChats.has(c.id)).length;
  return (
    <div className="kn-top">
      <div className="kn-head">
        <span className="kn-word">kinnect</span>
        <span className="kn-head-r">
          <button type="button" className="kn-ib round" aria-label="Search" onClick={() => ctx.setSnack("Search works in the app: people, recent searches and filters.")}>
            <Ic n="ic_search" size={20} />
          </button>
          <button type="button" className="kn-ib round" aria-label="Chats" onClick={() => ctx.go.push({ t: "chats" })}>
            <Ic n="ic_chat" size={20} />
            {unreadChats > 0 && <i className="kn-badge">{unreadChats}</i>}
          </button>
        </span>
      </div>
      <nav className="kn-tabs" aria-label="Kinnect">
        {(
          [
            ["home", "ic_home", "Home", 0],
            ["friends", "ic_friends", "Friends", ctx.requests.length],
            ["market", "ic_marketplace", "Marketplace", 0],
            ["notifs", "ic_notifications", "Notifications", ctx.notifsRead ? 0 : 5],
            ["menu", "ic_menu", "Menu", 0],
          ] as const
        ).map(([id, icon, label, badge]) => (
          <button key={id} type="button" className={tab === id ? "on" : ""} aria-label={label} aria-current={tab === id} onClick={() => ctx.go.root({ t: id } as Screen)}>
            <Ic n={icon} size={24} />
            {badge > 0 && <i className="kn-badge">{badge}</i>}
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ───────────── home + posts ───────────── */

function Home({ ctx }: { ctx: Ctx }) {
  return (
    <>
      <div className="kn-composer">
        <Av who="me" size={40} />
        <button type="button" onClick={() => ctx.go.push({ t: "create" })}>
          What&apos;s on your mind, Jacob?
        </button>
        <button type="button" className="kn-ib" aria-label="Add photo" onClick={() => ctx.go.push({ t: "create" })}>
          <Ic n="ic_photo" size={24} className="green" />
        </button>
      </div>
      <div className="kn-stories">
        <button type="button" className="kn-story create" onClick={() => ctx.setSnack("Stories come from the camera or gallery in the app.")}>
          <span className="kn-story-me">
            <Av who="me" size={56} />
          </span>
          <span className="kn-story-plus">
            <Ic n="ic_add" size={18} />
          </span>
          <b>Create story</b>
        </button>
        {STORIES.map((st, i) => (
          <button key={st.by} type="button" className="kn-story" onClick={() => ctx.go.push({ t: "story", index: i })} aria-label={`${PEOPLE[st.by].name}'s story`}>
            <Ic n={st.art} size="100%" className="kn-story-art" />
            <span className="kn-story-av">
              <Av who={st.by} size={34} ring />
            </span>
            <b>{PEOPLE[st.by].name.split(" ")[0]}</b>
          </button>
        ))}
      </div>
      {ctx.posts.map((p) => (
        <PostCard key={p.id} p={p} ctx={ctx} />
      ))}
      <p className="kn-end">You&apos;re all caught up.</p>
    </>
  );
}

function PostCard({ p, ctx }: { p: Post; ctx: Ctx }) {
  const [picker, setPicker] = useState(false);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  const mine = REACTIONS.find((r) => r.id === p.mine);
  const total = p.base + (p.mine ? 1 : 0);
  const top = Array.from(new Set([...(p.mine ? [p.mine] : []), ...p.baseTop])).slice(0, 3);
  const firstName = PEOPLE[p.by === "lina" ? "aisha" : "zain"].name.split(" ")[0];

  const start = () => {
    held.current = false;
    hold.current = setTimeout(() => {
      held.current = true;
      setPicker(true);
    }, 380);
  };
  const end = () => {
    if (hold.current) clearTimeout(hold.current);
  };

  return (
    <article className="kn-post">
      <header>
        <Av who={p.by} size={40} />
        <span>
          <b>{PEOPLE[p.by].name}</b>
          <small>
            {p.ago} · <Ic n="ic_globe" size={12} />
          </small>
        </span>
        <button type="button" className="kn-ib" aria-label="More options" onClick={() => ctx.setSnack("In the app: hide others' posts, delete your own.")}>
          <Ic n="ic_more" size={20} />
        </button>
      </header>
      {p.bg ? (
        <div className="kn-textpost" style={{ background: p.bg }}>
          {p.text}
        </div>
      ) : (
        <p className="kn-post-text">{p.text}</p>
      )}
      {p.photos.length > 0 && (
        <div className={`kn-grid n${Math.min(p.photos.length, 4)}`}>
          {p.photos.slice(0, 4).map((ph, i) => (
            <button key={i} type="button" onClick={() => ctx.go.push({ t: "photos", postId: p.id, index: i })} aria-label={`Photo ${i + 1}`}>
              <Ic n={ph} size="100%" />
              {i === 3 && p.photos.length > 4 && <span className="kn-more">+{p.photos.length - 4}</span>}
            </button>
          ))}
        </div>
      )}
      <div className="kn-counts">
        <span className="kn-rx">
          {top.map((r) => (
            <Ic key={r} n={`react_${r}`} size={18} />
          ))}
          <span>{p.mine ? (total > 1 ? `You and ${fmtCount(total - 1)} others` : "You") : `${firstName} and ${fmtCount(total - 1)} others`}</span>
        </span>
        <button type="button" onClick={() => ctx.go.push({ t: "comments", postId: p.id })}>
          {p.commentCount} comments · {p.shares} shares
        </button>
      </div>
      <div className="kn-actions">
        {picker && (
          <div className="kn-picker" role="menu" aria-label="Reactions" onMouseLeave={() => setPicker(false)}>
            {REACTIONS.map((r, i) => (
              <button
                key={r.id}
                type="button"
                role="menuitem"
                style={{ animationDelay: `${i * 30}ms` }}
                onClick={() => {
                  ctx.react(p.id, r.id);
                  setPicker(false);
                }}
                aria-label={r.label}
                title={r.label}
              >
                <Ic n={r.icon} size={38} />
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className={mine ? "on" : ""}
          style={mine ? { color: mine.color } : undefined}
          onPointerDown={start}
          onPointerUp={end}
          onPointerLeave={end}
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => {
            if (held.current) return;
            ctx.react(p.id, p.mine ? p.mine : "like");
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setPicker(true);
            }
          }}
          aria-label={mine ? `${mine.label}. Hold or press up for more reactions` : "Like. Hold or press up for more reactions"}
        >
          {mine && mine.id !== "like" ? <Ic n={mine.icon} size={20} /> : <Ic n={mine ? "ic_thumb_filled" : "ic_like"} size={20} />}
          {mine ? mine.label : "Like"}
        </button>
        <button type="button" onClick={() => ctx.go.push({ t: "comments", postId: p.id })}>
          <Ic n="ic_chat" size={20} /> Comment
        </button>
        <button type="button" onClick={() => ctx.setSnack("Sharing posts in chats is coming soon.")}>
          <Ic n="ic_share" size={20} /> Share
        </button>
      </div>
    </article>
  );
}

function Comments({ ctx, postId }: { ctx: Ctx; postId: number }) {
  const p = ctx.posts.find((x) => x.id === postId)!;
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const like = (id: number) =>
    ctx.setPosts((ps) =>
      ps.map((x) =>
        x.id !== postId
          ? x
          : {
              ...x,
              comments: x.comments.map((c) => {
                const flip = (k: Comment) => (k.id === id ? { ...k, liked: !k.liked, likes: k.likes + (k.liked ? -1 : 1) } : k);
                return { ...flip(c), replies: c.replies?.map(flip) };
              }),
            },
      ),
    );
  const C = ({ c, reply = false }: { c: Comment; reply?: boolean }) => (
    <div className={`kn-c ${reply ? "reply" : ""}`}>
      <Av who={c.by} size={reply ? 28 : 34} />
      <div>
        <div className="kn-bubble">
          <b>{PEOPLE[c.by].name}</b>
          <span>{c.text}</span>
        </div>
        {c.photo && <Ic n={c.photo} size={140} className="kn-cphoto" />}
        <div className="kn-c-acts">
          <small>{c.ago}</small>
          <button type="button" className={c.liked ? "on" : ""} onClick={() => like(c.id)}>
            Like
          </button>
          {!reply && (
            <button
              type="button"
              onClick={() => {
                setReplyTo(c);
                input.current?.focus();
              }}
            >
              Reply
            </button>
          )}
          {c.likes > 0 && (
            <span className="kn-c-likes">
              {c.likes} <Ic n="react_like" size={14} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
  return (
    <div className="kn-col">
      <Bar title={`${PEOPLE[p.by].name.split(" ")[0]}’s post`} onBack={ctx.go.pop} />
      <div className="kn-scroll">
        <div className="kn-c-head">
          <span>
            <Ic n="react_like" size={18} />
            <Ic n="react_love" size={18} /> {fmtCount(p.base + (p.mine ? 1 : 0))}
          </span>
          <span>
            Most relevant <Ic n="ic_chevron_down" size={14} />
          </span>
        </div>
        {p.comments.map((c) => (
          <div key={c.id}>
            <C c={c} />
            {c.replies?.map((r) => (
              <C key={r.id} c={r} reply />
            ))}
            {c.id === 11 && <button className="kn-more-replies">View 6 more replies</button>}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form
        className="kn-input"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          ctx.addComment(postId, text.trim(), replyTo?.id);
          setText("");
          setReplyTo(null);
          setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
        }}
      >
        {replyTo && (
          <p className="kn-replying">
            Replying to <b>{PEOPLE[replyTo.by].name}</b>
            <button type="button" onClick={() => setReplyTo(null)}>
              Cancel
            </button>
          </p>
        )}
        <div>
          <Av who="me" size={32} />
          <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={replyTo ? "Write a reply…" : "Write a comment…"} aria-label="Write a comment" />
          <button type="submit" className="kn-ib send" aria-label="Send" disabled={!text.trim()}>
            <Ic n="ic_send" size={20} />
          </button>
        </div>
      </form>
    </div>
  );
}

function Create({ ctx }: { ctx: Ctx }) {
  const [text, setText] = useState("");
  const [bg, setBg] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const swatches = ["#0B5F63", "#B84A2A", "#7A4E7F", "#2F6B4F", "#C98612"];
  return (
    <div className="kn-col">
      <Bar
        title="Create post"
        onBack={ctx.go.pop}
        right={
          <button
            type="button"
            className="kn-post-btn"
            disabled={!text.trim() && !photo}
            onClick={() => {
              ctx.setPosts((ps) => [{ id: Date.now(), by: "me", ago: "Just now", text: text.trim(), photos: photo ? [photo] : [], bg: !photo && bg ? bg : undefined, base: 0, baseTop: [], comments: [], commentCount: 0, shares: 0 }, ...ps]);
              ctx.go.root({ t: "home" });
              ctx.setSnack("Posted!");
            }}
          >
            Post
          </button>
        }
      />
      <div className="kn-scroll">
        <div className="kn-create-who">
          <Av who="me" size={44} />
          <span>
            <b>Jacob West</b>
            <span className="kn-chip">
              <Ic n="ic_globe" size={12} /> Public
            </span>
          </span>
        </div>
        <textarea
          className="kn-create-text"
          style={bg && !photo ? { background: bg, color: "#fff" } : undefined}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What’s on your mind?"
          rows={5}
          autoFocus
        />
        {photo && (
          <div className="kn-create-photo">
            <Ic n={photo} size="100%" />
            <button type="button" onClick={() => setPhoto(null)} aria-label="Remove photo">
              <Ic n="ic_close" size={16} />
            </button>
          </div>
        )}
        <div className="kn-swatches">
          <button type="button" className={!bg ? "on" : ""} onClick={() => setBg(null)}>
            Aa
          </button>
          {swatches.map((c) => (
            <button key={c} type="button" className={bg === c ? "on" : ""} style={{ background: c }} onClick={() => setBg(c)} aria-label="Text colour" />
          ))}
        </div>
        <ul className="kn-create-opts">
          <li>
            <button type="button" onClick={() => setPhoto(["art_photo_sea", "art_photo_rose", "art_photo_meadow", "art_photo_sky"][Math.floor(Math.random() * 4)])}>
              <Ic n="ic_photo" className="green" /> Photo/video
            </button>
          </li>
          {[
            ["ic_person_add", "Tag people"],
            ["ic_emoji", "Feeling/activity"],
            ["ic_location", "Check in"],
          ].map(([i, l]) => (
            <li key={l}>
              <button type="button" onClick={() => ctx.setSnack("This option isn’t available yet.")}>
                <Ic n={i} /> {l}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Photos({ ctx, postId, index }: { ctx: Ctx; postId: number; index: number }) {
  const p = ctx.posts.find((x) => x.id === postId)!;
  const [i, setI] = useState(index);
  return (
    <div className="kn-photos">
      <div className="kn-photos-top">
        <button type="button" className="kn-ib" onClick={ctx.go.pop} aria-label="Close">
          <Ic n="ic_close" />
        </button>
        <span>
          {i + 1} / {p.photos.length}
        </span>
      </div>
      <div className="kn-photos-img">
        <Ic n={p.photos[i]} size="100%" />
        <button type="button" className="prev" onClick={() => setI((i - 1 + p.photos.length) % p.photos.length)} aria-label="Previous photo" />
        <button type="button" className="next" onClick={() => setI((i + 1) % p.photos.length)} aria-label="Next photo" />
      </div>
      <p>{p.text}</p>
    </div>
  );
}

/* ───────────── stories ───────────── */

function Story({ ctx, index }: { ctx: Ctx; index: number }) {
  const [i, setI] = useState(index);
  const [paused, setPaused] = useState(false);
  const [msg, setMsg] = useState("");
  const st = STORIES[i];
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => (i < STORIES.length - 1 ? setI(i + 1) : ctx.go.pop()), 5000);
    return () => clearTimeout(t);
  }, [i, paused, ctx.go]);
  return (
    <div className="kn-story-view">
      <div className="kn-bars">
        {STORIES.map((_, k) => (
          <span key={k}>
            <i className={k < i ? "done" : k === i ? (paused ? "run paused" : "run") : ""} key={`${k}-${i}`} />
          </span>
        ))}
      </div>
      <div className="kn-story-top">
        <Av who={st.by} size={36} />
        <b>{PEOPLE[st.by].name}</b>
        <small>{st.ago}</small>
        <button type="button" className="kn-ib" onClick={ctx.go.pop} aria-label="Close">
          <Ic n="ic_close" />
        </button>
      </div>
      <div className="kn-story-img" onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)}>
        <Ic n={st.art} size="100%" />
        {st.caption && <span className="kn-sticker">{st.caption}</span>}
        <button type="button" className="prev" onClick={() => setI(Math.max(0, i - 1))} aria-label="Previous story" />
        <button type="button" className="next" onClick={() => (i < STORIES.length - 1 ? setI(i + 1) : ctx.go.pop())} aria-label="Next story" />
      </div>
      <form
        className="kn-story-reply"
        onSubmit={(e) => {
          e.preventDefault();
          if (!msg.trim()) return;
          ctx.send(st.by, `Replied to your story: ${msg.trim()}`);
          setMsg("");
          ctx.setSnack("Reply sent to the chat");
        }}
      >
        <input value={msg} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onChange={(e) => setMsg(e.target.value)} placeholder="Send message…" aria-label="Reply to story" />
        {["react_love", "react_haha", "react_wow"].map((r) => (
          <button key={r} type="button" onClick={() => ctx.setSnack("Reaction sent")} aria-label={r.replace("react_", "")}>
            <Ic n={r} size={30} />
          </button>
        ))}
      </form>
    </div>
  );
}

/* ───────────── chats + calls ───────────── */

function Chats({ ctx }: { ctx: Ctx }) {
  return (
    <div className="kn-col">
      <Bar title="Chats" onBack={ctx.go.pop} right={<Ic n="ic_edit" size={20} />} />
      <div className="kn-scroll">
        <div className="kn-online">
          <span className="kn-note">
            <Av who="me" size={52} />
            <small>Your note</small>
          </span>
          {["aisha", "omar", "sara", "hamza"].map((w) => (
            <button key={w} type="button" onClick={() => ctx.go.push({ t: "chat", with: w })}>
              <Av who={w} size={52} online />
              <small>{PEOPLE[w].name.split(" ")[0]}</small>
            </button>
          ))}
        </div>
        <ul className="kn-chats">
          {CHATS.map((c) => {
            const th = ctx.threads[c.id];
            const last = th?.length ? th[th.length - 1] : null;
            const unread = c.unread && !ctx.readChats.has(c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  className={unread ? "unread" : ""}
                  onClick={() => {
                    ctx.setReadChats((s) => new Set(s).add(c.id));
                    ctx.go.push({ t: "chat", with: c.id });
                  }}
                >
                  <Av who={c.id} size={52} online={c.online} />
                  <span>
                    <b>{c.label ?? PEOPLE[c.id].name}</b>
                    <small>
                      {last && last.at > START ? `${last.me ? "You: " : ""}${last.deleted ? "Message deleted" : last.text}` : c.last} · {last && last.at > START ? "now" : c.ago}
                    </small>
                  </span>
                  {unread && <i className="kn-dot" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Chat({ ctx, who }: { ctx: Ctx; who: string }) {
  const p = PEOPLE[who];
  const msgs = ctx.threads[who] ?? [];
  const [text, setText] = useState("");
  const [menu, setMenu] = useState<number | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [, tick] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs.length, ctx.typing]);
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 15000);
    return () => clearInterval(t);
  }, []);
  const within5 = (m: Msg) => Date.now() - m.at < 5 * 60 * 1000;
  const update = (id: number, patch: Partial<Msg>) => ctx.setThreads((t) => ({ ...t, [who]: (t[who] ?? []).map((m) => (m.id === id ? { ...m, ...patch } : m)) }));

  return (
    <div className="kn-col">
      <div className="kn-bar chat">
        <button type="button" className="kn-ib" onClick={ctx.go.pop} aria-label="Back">
          <Ic n="ic_back" />
        </button>
        <Av who={who} size={36} online />
        <span className="kn-chat-who">
          <b>{p.name}</b>
          <small>Active now</small>
        </span>
        <button type="button" className="kn-ib teal" aria-label="Voice call" onClick={() => ctx.go.push({ t: "call", with: who, video: false })}>
          <Ic n="ic_call" size={21} />
        </button>
        <button type="button" className="kn-ib teal" aria-label="Video call" onClick={() => ctx.go.push({ t: "call", with: who, video: true })}>
          <Ic n="ic_videocam" size={22} />
        </button>
      </div>
      <div className="kn-scroll kn-thread" onClick={() => setMenu(null)}>
        <div className="kn-intro">
          <Av who={who} size={72} />
          <b>{p.name}</b>
          <small>You’re friends on Kinnect · Lives in Karachi</small>
        </div>
        <p className="kn-sys">TODAY</p>
        {msgs.map((m, k) => {
          if (m.system) return <p key={m.id} className="kn-sys call">{m.text}</p>;
          const prev = msgs[k - 1];
          const firstOfRun = !prev || prev.me !== m.me || prev.system;
          return (
            <div key={m.id} className={`kn-msg ${m.me ? "me" : ""} ${firstOfRun ? "first" : ""}`}>
              {!m.me && (firstOfRun ? <Av who={who} size={28} /> : <span className="kn-av-gap" />)}
              <div className="kn-msg-b">
                <button
                  type="button"
                  className={`kn-msg-bubble ${m.deleted ? "deleted" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (m.me && !m.deleted) setMenu(menu === m.id ? null : m.id);
                  }}
                >
                  {m.deleted ? "Message deleted" : m.text}
                </button>
                {m.edited && !m.deleted && <small className="kn-edited">Edited</small>}
                {menu === m.id && (
                  <div className="kn-msg-menu" onClick={(e) => e.stopPropagation()}>
                    {within5(m) ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(m.id);
                            setText(m.text);
                            setMenu(null);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            update(m.id, { deleted: true });
                            setMenu(null);
                          }}
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <span>Messages can only be changed for 5 minutes.</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {ctx.typing === who && (
          <div className="kn-msg first">
            <Av who={who} size={28} />
            <div className="kn-typing" aria-label={`${p.name} is typing`}>
              <i />
              <i />
              <i />
            </div>
          </div>
        )}
        <div ref={end} />
      </div>
      <form
        className="kn-input chat"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          if (editing) {
            update(editing, { text: text.trim(), edited: true });
            setEditing(null);
          } else ctx.send(who, text.trim());
          setText("");
        }}
      >
        {editing && (
          <p className="kn-replying">
            Editing message
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setText("");
              }}
            >
              Cancel
            </button>
          </p>
        )}
        <div>
          <button type="button" className="kn-ib teal" aria-label="Add photo" onClick={() => ctx.setSnack("Photos, videos and files up to 25 MB in the app.")}>
            <Ic n="ic_add_circle" size={24} />
          </button>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message…" aria-label="Message" />
          <button type="submit" className="kn-ib send" aria-label="Send" disabled={!text.trim()}>
            <Ic n="ic_send" size={20} />
          </button>
        </div>
      </form>
    </div>
  );
}

function Call({ ctx, who, video }: { ctx: Ctx; who: string; video: boolean }) {
  const p = PEOPLE[who];
  const [secs, setSecs] = useState(0);
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  useEffect(() => {
    const c = setTimeout(() => setConnected(true), 2200);
    return () => clearTimeout(c);
  }, []);
  useEffect(() => {
    if (!connected) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [connected]);
  const mmss = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  const end = () => {
    ctx.send(who, connected ? `${video ? "Video" : "Voice"} call · ${mmss}` : `Missed ${video ? "video" : "voice"} call`, true);
    ctx.go.pop();
  };
  return (
    <div className={`kn-call ${video ? "video" : ""}`}>
      {video && connected && <Ic n="art_camera_view" size="100%" className="kn-call-bg" />}
      <p className="kn-call-enc">
        <Ic n="ic_lock" size={13} /> End-to-end encrypted
      </p>
      <div className="kn-call-who">
        <span className={`kn-call-rings ${connected ? "" : "ringing"}`}>
          <Av who={who} size={112} />
        </span>
        <b>{p.name}</b>
        <small>{connected ? mmss : "Calling…"}</small>
      </div>
      <div className="kn-call-btns">
        <button type="button" className={speaker ? "on" : ""} onClick={() => setSpeaker(!speaker)} aria-pressed={speaker} aria-label="Speaker">
          <Ic n="ic_speaker" size={24} />
        </button>
        {video && (
          <button type="button" aria-label="Switch camera">
            <Ic n="ic_flip_camera" size={24} />
          </button>
        )}
        <button type="button" className={muted ? "on" : ""} onClick={() => setMuted(!muted)} aria-pressed={muted} aria-label="Mute">
          <Ic n="ic_mic" size={24} />
        </button>
        <button type="button" className="end" onClick={end} aria-label="End call">
          <Ic n="ic_call_end" size={28} />
        </button>
      </div>
    </div>
  );
}

/* ───────────── friends, market, notifications, menu ───────────── */

function Friends({ ctx }: { ctx: Ctx }) {
  const mutual: Record<string, string> = { bilal: "8 mutual friends", ammi: "14 mutual friends", daniyal: "3 mutual friends", zain: "21 mutual friends", maya: "5 mutual friends" };
  const ago: Record<string, string> = { bilal: "3d", ammi: "1w", daniyal: "2w" };
  return (
    <div className="kn-pad">
      <h2 className="kn-h">Friends</h2>
      <div className="kn-sec-row">
        <h4>
          Friend requests <span>{ctx.requests.length}</span>
        </h4>
      </div>
      {ctx.requests.length === 0 && <p className="kn-muted">No new friend requests.</p>}
      {ctx.requests.map((w) => (
        <div key={w} className="kn-freq">
          <Av who={w} size={72} />
          <div>
            <div className="kn-freq-top">
              <b>{PEOPLE[w].name}</b>
              <small>{ago[w]}</small>
            </div>
            <small>{mutual[w]}</small>
            <div className="kn-freq-btns">
              <button
                type="button"
                className="kn-btn"
                onClick={() => {
                  ctx.setRequests((r) => r.filter((x) => x !== w));
                  ctx.setFriendState((s) => ({ ...s, [w]: "friends" }));
                  ctx.setSnack(`You and ${PEOPLE[w].name.split(" ")[0]} are now friends`);
                }}
              >
                Confirm
              </button>
              <button type="button" className="kn-btn grey" onClick={() => ctx.setRequests((r) => r.filter((x) => x !== w))}>
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
      <div className="kn-sec-row">
        <h4>People you may know</h4>
      </div>
      {["zain", "maya"].map((w) => {
        const st = ctx.friendState[w];
        if (st === "removed") return null;
        return (
          <div key={w} className="kn-freq">
            <Av who={w} size={72} />
            <div>
              <b>{PEOPLE[w].name}</b>
              <small>{mutual[w]}</small>
              <div className="kn-freq-btns">
                <button
                  type="button"
                  className={`kn-btn ${st === "requested" ? "grey" : ""}`}
                  onClick={() => ctx.setFriendState((s) => ({ ...s, [w]: st === "requested" ? (undefined as never) : "requested" }))}
                >
                  {st === "requested" ? "Requested" : "Add friend"}
                </button>
                <button type="button" className="kn-btn grey" onClick={() => ctx.setFriendState((s) => ({ ...s, [w]: "removed" }))}>
                  Remove
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Market({ ctx }: { ctx: Ctx }) {
  const [sell, setSell] = useState(false);
  const [f, setF] = useState({ title: "", price: "", area: "" });
  return (
    <div className="kn-pad">
      <div className="kn-sec-row top">
        <h2 className="kn-h">Marketplace</h2>
        <button type="button" className="kn-btn sm" onClick={() => setSell(true)}>
          <Ic n="ic_tag" size={16} /> Sell
        </button>
      </div>
      <div className="kn-cats">
        {["Vehicles", "Electronics", "Home", "Garden", "Hobbies"].map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <div className="kn-sec-row">
        <h4>Today&apos;s picks</h4>
        <small className="kn-muted">
          <Ic n="ic_location" size={13} /> Karachi · 40 km
        </small>
      </div>
      <div className="kn-listings">
        {ctx.listings.map((l) => (
          <button
            key={l.id}
            type="button"
            className="kn-listing"
            onClick={() => {
              ctx.go.push({ t: "chat", with: l.seller });
              if (l.seller !== "me") setTimeout(() => ctx.send(l.seller, `Hi! Is “${l.title}” still available?`), 400);
            }}
          >
            <span className="kn-listing-img">
              <Ic n={l.art} size="100%" />
              {l.fresh && <em>Just listed</em>}
            </span>
            <b>{l.price}</b>
            <span>{l.title}</span>
            <small>{l.area}</small>
          </button>
        ))}
      </div>
      {sell && (
        <div className="kn-sheet-wrap" onClick={() => setSell(false)}>
          <form
            className="kn-sheet"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!f.title.trim() || !f.price.trim()) return;
              const n = Number(f.price.replace(/[^0-9]/g, ""));
              ctx.setListings((ls) => [
                { id: Date.now(), title: f.title.trim(), price: `Rs ${n.toLocaleString("en-PK")}`, area: f.area.trim() || "Karachi", art: ["art_photo_rose", "art_photo_sea", "art_preview_sand"][Math.floor(Math.random() * 3)], fresh: true, seller: "me" },
                ...ls,
              ]);
              setSell(false);
              setF({ title: "", price: "", area: "" });
              ctx.setSnack("Listed on Marketplace");
            }}
          >
            <h3>Sell something</h3>
            <label>
              Title
              <input autoFocus value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Study desk" />
            </label>
            <label>
              Price (Rs)
              <input inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} placeholder="e.g. 6000" />
            </label>
            <label>
              Area
              <input value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} placeholder="e.g. Clifton" />
            </label>
            <button type="submit" className="kn-btn wide" disabled={!f.title.trim() || !f.price.trim()}>
              Publish listing
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function Notifs({ ctx }: { ctx: Ctx }) {
  const N = [
    { who: "aisha", text: "reacted to your post.", ago: "5m", icon: "react_love", isNew: true },
    { who: "sara", text: "commented on your post: “Love this!”", ago: "20m", icon: "react_like", isNew: true },
    { who: "zain", text: "replied to your comment.", ago: "2h", icon: "react_haha", isNew: true },
    { who: "hamza", text: "accepted your friend request.", ago: "5h", icon: "react_like", isNew: true },
    { who: "lina", text: "liked your comment.", ago: "5h", icon: "react_like", isNew: true },
    { who: "omar", text: "posted in SMD Class of 2026.", ago: "Yesterday", icon: "react_wow", isNew: false },
    { who: "maya", text: "reacted to your photo.", ago: "2d", icon: "react_love", isNew: false },
  ];
  useEffect(() => {
    const t = setTimeout(() => ctx.setNotifsRead(true), 1500);
    return () => clearTimeout(t);
  }, [ctx]);
  return (
    <div className="kn-pad flush">
      <h2 className="kn-h pad">Notifications</h2>
      <h4 className="kn-sub">New</h4>
      {N.map((n, i) => (
        <div key={i}>
          {i === 5 && <h4 className="kn-sub">Earlier</h4>}
          <div className={`kn-notif ${n.isNew && !ctx.notifsRead ? "new" : ""}`}>
            <span className="kn-notif-av">
              <Av who={n.who} size={52} />
              <Ic n={n.icon} size={22} />
            </span>
            <span>
              <span>
                <b>{PEOPLE[n.who].name}</b> {n.text}
              </span>
              <small>{n.ago}</small>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Menu({ ctx }: { ctx: Ctx }) {
  return (
    <div className="kn-pad menu">
      <h2 className="kn-h">Menu</h2>
      <button type="button" className="kn-menu-me" onClick={() => ctx.go.push({ t: "profile" })}>
        <Av who="me" size={44} />
        <span>
          <b>Jacob West</b>
          <small>See your profile</small>
        </span>
      </button>
      <h4 className="kn-sub">All shortcuts</h4>
      <div className="kn-shortcuts">
        {[
          ["ic_clock", "Memories"],
          ["ic_bookmark", "Saved"],
          ["ic_friends", "Groups"],
          ["ic_calendar", "Events"],
        ].map(([i, l]) => (
          <button key={l} type="button" onClick={() => ctx.setSnack(`${l} is in the full app.`)}>
            <Ic n={i} className="teal" />
            {l}
          </button>
        ))}
      </div>
      {[
        ["ic_help", "Help & support"],
        ["ic_settings", "Settings & privacy"],
      ].map(([i, l]) => (
        <div key={l} className="kn-menu-row">
          <Ic n={i} /> {l} <Ic n="ic_chevron_down" size={18} />
        </div>
      ))}
      <button type="button" className="kn-btn grey wide" onClick={() => ctx.go.root({ t: "login" })}>
        Log out
      </button>
      <p className="kn-from">Kinnect · from SMD</p>
    </div>
  );
}

function Profile({ ctx }: { ctx: Ctx }) {
  const mine = ctx.posts.filter((p) => p.by === "me");
  return (
    <div className="kn-col">
      <Bar title="Jacob West" onBack={ctx.go.pop} />
      <div className="kn-scroll">
        <div className="kn-cover">
          <Ic n="art_cover_me" size="100%" />
          <span className="kn-profile-av">
            <Av who="me" size={110} />
          </span>
        </div>
        <div className="kn-pad">
          <h2 className="kn-h">Jacob West</h2>
          <p className="kn-muted">
            <b>834</b> friends
          </p>
          <p>Digital goodies designer. Everything is designed.</p>
          <div className="kn-freq-btns">
            <button type="button" className="kn-btn" onClick={() => ctx.setSnack("Stories come from the camera or gallery in the app.")}>
              <Ic n="ic_add" size={16} /> Add to story
            </button>
            <button type="button" className="kn-btn grey" onClick={() => ctx.setSnack("Edit profile picture, cover, username and bio in the app.")}>
              <Ic n="ic_edit" size={16} /> Edit profile
            </button>
          </div>
          <h4 className="kn-sub nopad">Details</h4>
          <p className="kn-detail">
            <Ic n="ic_work" size={18} /> Designer
          </p>
          <p className="kn-detail">
            <Ic n="ic_school" size={18} /> Studied at FAST-NUCES
          </p>
          <p className="kn-detail">
            <Ic n="ic_location" size={18} /> Lives in Karachi
          </p>
          <p className="kn-detail">
            <Ic n="ic_clock" size={18} /> Joined March 2019
          </p>
        </div>
        {mine.map((p) => (
          <PostCard key={p.id} p={p} ctx={ctx} />
        ))}
      </div>
    </div>
  );
}

function Login({ ctx }: { ctx: Ctx }) {
  return (
    <div className="kn-login">
      <span className="kn-login-lang">English (UK)</span>
      <span className="kn-login-logo">
        <Ic n="ic_logo" size={64} />
      </span>
      <div className="kn-recent">
        <small>Recent login</small>
        <button type="button" onClick={() => ctx.go.root({ t: "home" })}>
          <Av who="me" size={48} />
          <span>
            <b>Jacob West</b>
            <small>Tap to log in</small>
          </span>
          <i className="kn-badge">2</i>
        </button>
      </div>
      <label className="kn-field">
        Mobile number or email
        <input defaultValue="jacob.west@mail.com" />
      </label>
      <label className="kn-field">
        Password
        <input type="password" defaultValue="kinnect2026" />
      </label>
      <button type="button" className="kn-btn wide" onClick={() => ctx.go.root({ t: "home" })}>
        Log in
      </button>
      <button type="button" className="kn-link">
        Forgot password?
      </button>
      <button type="button" className="kn-btn outline wide">
        Create new account
      </button>
      <p className="kn-from">Kinnect · from SMD</p>
    </div>
  );
}
