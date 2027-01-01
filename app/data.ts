// All portfolio content lives here. Edit this file to update the site.

export type Area = "data" | "web" | "mobile" | "software";

export const areas: Record<Area, { label: string; color: string }> = {
  data: { label: "Data and visualization", color: "var(--c-data)" },
  web: { label: "Web", color: "var(--c-web)" },
  mobile: { label: "Mobile", color: "var(--c-mobile)" },
  software: { label: "Software engineering", color: "var(--c-software)" },
};

export type Link = { label: string; href: string };

export type Art = "pitch" | "tooth" | "chat" | "court" | "bracket" | "skyline";

export type Project = {
  id: string;
  name: string;
  area: Area;
  kind: string;
  // Timeline: month numbers in 2026 (1 = January). Approximate, from repo dates.
  start: number;
  end: number;
  when: string;
  summary: string;
  did: string[];
  stack: string[];
  links: Link[];
  featured: boolean;
  role?: string;
  art?: Art;
  /** Figma prototype link; when set, the card gets a "See the Figma design" button */
  figma?: string;
  /** Page with the full write-up; when set, the card gets a "Read how I built it" button */
  writeup?: string;
};

export const projects: Project[] = [
  {
    id: "meydan",
    art: "court",
    name: "Meydan",
    area: "mobile",
    kind: "Android app",
    start: 10.6,
    end: 11.95,
    when: "Nov 2026",
    role: "Team project",
    summary:
      "A booking marketplace that connects people with venue owners: futsal and cricket grounds, padel and squash courts, pools and event spaces.",
    did: [
      "Built all 23 screens: 16 for sign-up, login and players, and 7 for ground owners.",
      "Built the backend: 31 PHP endpoints and a 10-table MySQL database, with SQLite storage on the phone so listings work offline and sync once it is back online.",
    ],
    stack: ["Kotlin", "XML layouts", "MySQL", "SQLite", "XAMPP"],
    links: [
      { label: "Try the live demo", href: "/meydan" },
      { label: "View the code", href: "https://github.com/PS128bit/Meydan" },
    ],
    // Paste the Figma prototype link here (Share → Copy link in prototype mode) to add a "See the Figma design" button.
    figma: "",
    featured: true,
  },
  {
    id: "airlens-pk",
    art: "skyline",
    name: "AirLens PK",
    area: "data",
    kind: "Data pipeline and dashboard",
    start: 12.75,
    end: 13,
    when: "Dec 2026",
    role: "Personal project",
    summary:
      "How much can we trust the smog numbers for Lahore and Islamabad? A daily pipeline checks the air quality readings since 2019, and the site lets you stand on a rooftop and see what each month looked like.",
    did: [
      "Loads hourly readings from 62 monitors and the weather every day, and labels each reading as usable or not.",
      "Finds the gaps: in 2022, Lahore's US monitor gave a usable reading on only 27% of days.",
      "Turns the numbers into a 3D view of the city in smog, with a dial for the month and a spiral of every day.",
    ],
    stack: ["Python", "SQL", "dbt", "DuckDB", "pandas", "GitHub Actions", "Next.js", "Three.js", "D3", "Vercel"],
    links: [
      { label: "Open the live site", href: "https://airlens-pk.vercel.app" },
      { label: "View the code", href: "https://github.com/PS128bit/airlens-pk" },
    ],
    featured: true,
  },
  {
    id: "beyond-the-scoreline",
    art: "pitch",
    name: "Beyond the Scoreline",
    area: "data",
    kind: "Data story",
    start: 11.9,
    end: 12.8,
    when: "Dec 2026",
    role: "Design and build",
    summary:
      "A scroll-driven data story of Cristiano Ronaldo's biggest nights, from Champions League finals and Clásicos to Euro and Nations League knockouts. Every match has its own page.",
    did: [
      "Combined StatsBomb open event data with FBref, WhoScored (Opta), UEFA and Wikipedia data for each match.",
      "Trained my own expected-goals (xG) model on 60,335 shots from 2,451 matches. On 12,128 shots it had never seen, it scored a ROC AUC of 0.816, level with StatsBomb's own xG at 0.811.",
      "Designed and built the shot maps, xG timelines, animated goal replays and match ratings.",
    ],
    stack: ["Python", "pandas", "scikit-learn", "XGBoost", "Next.js", "D3", "Vercel"],
    links: [{ label: "Open the live site", href: "https://beyond-the-scoreline.vercel.app" }],
    featured: true,
    writeup: "/beyond-the-scoreline",
  },
  {
    id: "tabish-dental-clinic",
    art: "tooth",
    name: "Tabish Dental Clinic",
    area: "web",
    kind: "Client website",
    start: 11.95,
    end: 12.8,
    when: "Dec 2026",
    role: "Freelance, design and build",
    summary:
      "A website for Tabish Dental Clinic, commissioned directly by the clinic's owner.",
    // TODO: add 2–3 lines on what the site does once it is live.
    did: [],
    stack: [],
    // TODO: add { label: "Open the live site", href: "https://..." } once it is on Vercel.
    links: [],
    featured: true,
  },
  {
    id: "kinnect",
    art: "chat",
    name: "Kinnect",
    area: "mobile",
    kind: "Android app",
    start: 10,
    end: 11.85,
    when: "Oct – Nov 2026",
    role: "Team of two, built most features",
    summary:
      "A social networking app for Android, built over three course assignments.",
    did: [
      "Built posts with multiple photos, reactions and threaded comments, 24-hour stories, friends and search.",
      "Added real-time chat, voice and video calls through Agora, and a marketplace.",
      "Moved the backend from Firebase to 50 PHP endpoints and a 22-table MySQL database, with an SQLite cache and offline sync on the phone.",
    ],
    stack: ["Kotlin", "Volley", "PHP", "MySQL", "SQLite", "Firebase", "FCM", "Agora RTC", "XAMPP"],
    links: [
      { label: "Try the live demo", href: "/kinnect" },
      { label: "View the code", href: "https://github.com/PS128bit/Kinnect_MobileApplication" },
    ],
    featured: true,
  },
  {
    id: "apexucl",
    art: "bracket",
    name: "ApexUCL",
    area: "software",
    kind: "Desktop app",
    start: 9.8,
    end: 11.75,
    when: "Oct – Nov 2026",
    role: "Team of two",
    summary:
      "A tournament manager for the 36-team Swiss-model UEFA Champions League: league fixtures, standings and knockout brackets.",
    did: [
      "Wrote all 12 system sequence diagrams and the sequence diagrams for every use case.",
      "Integrated the Java code, seeded with the real 2025/26 league phase: 36 clubs and 144 fixtures.",
      "In 1,000 test runs of the web demo's Swiss draw, every one gave a full 144-match schedule that passed all 6 rule checks.",
    ],
    stack: ["Java", "JavaFX", "MySQL", "Maven", "XAMPP"],
    links: [
      { label: "Play the live demo", href: "/apexucl" },
      { label: "View the code", href: "https://github.com/PS128bit/ApexUCL" },
    ],
    featured: true,
  },
  {
    id: "online-library",
    name: "Online Library",
    area: "web",
    kind: "Web app",
    start: 5,
    end: 5.35,
    when: "May 2026",
    summary: "",
    did: [],
    stack: ["JavaScript", "HTML", "CSS", "Vercel"],
    links: [{ label: "Open the live site", href: "https://lms-nu-sandy.vercel.app" }],
    featured: false,
  },
  {
    id: "2d-cricket",
    name: "2D Cricket",
    area: "web",
    kind: "Browser game",
    start: 3.75,
    end: 3.95,
    when: "Mar 2026",
    summary: "",
    did: [],
    stack: ["JavaScript", "HTML", "CSS", "Canvas"],
    links: [{ label: "View the code", href: "https://github.com/PS128bit/2D-Cricket-Web-Application" }],
    featured: false,
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Data", items: ["Python", "pandas", "NumPy", "scikit-learn", "D3.js", "Jupyter"] },
  { group: "Design", items: ["Figma", "UI/UX for web and mobile", "Wireframing", "Prototyping", "User research", "Usability testing"] },
  { group: "Frontend", items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js"] },
  { group: "Mobile and backend", items: ["Kotlin", "Android Studio", "Firebase", "PHP", "MySQL", "MongoDB", "SQLite"] },
  { group: "Networking", items: ["VLSM", "OSPF, EIGRP, RIP", "Route redistribution", "ACLs", "NAT"] },
  { group: "Tools", items: ["Git", "GitHub", "Vercel", "Android Studio", "Postman", "XAMPP"] },
];

export const contact = {
  email: "anasktk727@gmail.com",
  github: "https://github.com/PS128bit",
  linkedin: "https://www.linkedin.com/in/muhammad-anas-377653353/",
};

// ---------- About, ways of working, services, record ----------

export const about = {
  // Edit freely: this is your voice.
  intro:
    "I'm Muhammad Anas, a computer science student at FAST National University in Islamabad. I design and build websites and Android apps, and I'm moving into data visualization and data engineering.",
  more:
    "I like work you can open and use, not just read about, so whatever I can put online goes online. When I'm not building, I'm playing football or cricket.",
};

// TODO: these are drafts. Rewrite them in your own words, or delete any that don't fit.
export const principles: { title: string; text: string }[] = [
  {
    title: "Design before code",
    text: "I sketch the screens first, so we agree on what we're building before a line of code is written.",
  },
  {
    title: "Honest numbers",
    text: "A chart should show what the data says, with its source, not what looks impressive.",
  },
  {
    title: "Ship it live",
    text: "A link you can open beats a screenshot. I deploy early and keep projects online.",
  },
  {
    title: "Works on every screen",
    text: "Phones first, then laptops. Every page is checked at both sizes before it goes out.",
  },
];

export const services: { title: string; text: string; includes: string[] }[] = [
  {
    title: "Websites",
    text: "Fast, responsive sites for businesses and people, designed and built end to end.",
    includes: ["Design in Figma", "Next.js build", "Deployed on Vercel"],
  },
  {
    title: "Data dashboards and stories",
    text: "Turn a spreadsheet or dataset into charts people can explore and understand.",
    includes: ["Cleaning in Python", "Interactive D3 charts", "Scroll stories"],
  },
  {
    title: "Android apps",
    text: "Native Kotlin apps with a backend, offline storage and sync.",
    includes: ["Kotlin and XML layouts", "PHP and MySQL APIs", "Firebase"],
  },
  {
    title: "UI/UX design",
    text: "Screens, flows and clickable prototypes, tested with real users.",
    includes: ["Wireframes", "Prototypes", "Usability testing"],
  },
];

export const record: { group: string; items: { title: string; where: string; when: string; note?: string }[] }[] = [
  {
    group: "Education",
    items: [
      {
        title: "BS Computer Science",
        where: "FAST National University (NUCES), Islamabad",
        when: "2023 – Dec 2027",
      },
    ],
  },
  {
    group: "Experience",
    items: [
      {
        title: "Freelance UI/UX designer and web developer",
        where: "Tabish Dental Clinic website, for the clinic's owner",
        when: "Dec 2026",
      },
      {
        title: "User Research Lead",
        where: "Aurus Chain, Applied HCI team project",
        when: "2026",
        note: "Ran the card sort and accessibility testing, and merged four evaluators' findings into 24 issues.",
      },
    ],
  },
];

// Other builds on GitHub and from coursework. They don't get case studies, but they count
// toward the starting XI: the eleven tools used in the most builds start on the pitch.
export const otherBuilds: { name: string; stack: string[] }[] = [
  { name: "TradeCastFX", stack: ["Java", "JavaFX"] },
  { name: "Next.js sign-up and login", stack: ["Next.js", "MongoDB", "JavaScript"] },
  { name: "Property dealer CRM", stack: ["TypeScript"] },
  { name: "Owner and employee dashboard", stack: ["JavaScript"] },
  { name: "MyWebApiEx", stack: ["Kotlin", "Volley", "PHP", "MySQL", "XAMPP"] },
  { name: "MySqliteEx", stack: ["Kotlin", "SQLite"] },
  { name: "Art Gallery", stack: ["HTML"] },
];

export const githubUser = "PS128bit";
