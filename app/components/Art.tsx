import type { Art as ArtKind } from "../data";

// Line illustrations, one per project. Lines with class "draw" animate in when the case study is revealed.
export default function Art({ kind }: { kind: ArtKind }) {
  const common = {
    viewBox: "0 0 400 260",
    fill: "none",
    "aria-hidden": true,
    className: "art",
  } as const;

  switch (kind) {
    case "pitch":
      return (
        <svg {...common}>
          <rect className="draw" x="20" y="20" width="360" height="220" rx="4" pathLength={1} />
          <line className="draw" x1="200" y1="20" x2="200" y2="240" pathLength={1} />
          <circle className="draw" cx="200" cy="130" r="36" pathLength={1} />
          <rect className="draw" x="20" y="72" width="62" height="116" pathLength={1} />
          <rect className="draw" x="318" y="72" width="62" height="116" pathLength={1} />
          <rect className="draw" x="20" y="104" width="22" height="52" pathLength={1} />
          <rect className="draw" x="358" y="104" width="22" height="52" pathLength={1} />
          <path className="draw" d="M318 106 A30 30 0 0 0 318 154" pathLength={1} />
          {[
            [338, 122, 9], [326, 146, 6], [300, 112, 5], [344, 140, 4],
            [290, 150, 3.5], [276, 126, 3], [352, 130, 7],
          ].map(([cx, cy, r], i) => (
            <circle key={i} className={`dot ${i === 0 || i === 6 ? "goal" : ""}`} cx={cx} cy={cy} r={r} style={{ animationDelay: `${0.9 + i * 0.08}s` }} />
          ))}
        </svg>
      );
    case "tooth":
      return (
        <svg {...common}>
          <path
            className="draw"
            pathLength={1}
            d="M200 52c-22-14-58-16-74 6-16 22-8 56 4 80 10 20 12 52 22 72 6 12 18 10 22-4 6-22 10-44 26-44s20 22 26 44c4 14 16 16 22 4 10-20 12-52 22-72 12-24 20-58 4-80-16-22-52-20-74-6z"
          />
          <path className="draw" pathLength={1} d="M164 74c10-6 24-6 36 2" />
          <rect className="draw" x="276" y="150" width="96" height="78" rx="6" pathLength={1} />
          <line className="draw" x1="276" y1="172" x2="372" y2="172" pathLength={1} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect key={`${r}${c}`} className={`dot ${r === 1 && c === 2 ? "goal" : ""}`} x={286 + c * 22} y={180 + r * 15} width="12" height="8" rx="1.5" style={{ animationDelay: `${0.9 + (r * 4 + c) * 0.04}s` }} />
            ))
          )}
        </svg>
      );
    case "chat":
      return (
        <svg {...common}>
          <rect className="draw" x="130" y="16" width="140" height="228" rx="18" pathLength={1} />
          <line className="draw" x1="182" y1="30" x2="218" y2="30" pathLength={1} />
          <rect className="draw" x="146" y="56" width="84" height="26" rx="13" pathLength={1} />
          <rect className="draw" x="170" y="92" width="84" height="26" rx="13" pathLength={1} />
          <rect className="draw" x="146" y="128" width="64" height="26" rx="13" pathLength={1} />
          <rect className="draw" x="146" y="164" width="108" height="46" rx="8" pathLength={1} />
          <circle className="dot goal" cx="62" cy="80" r="22" style={{ animationDelay: "1s" }} />
          <circle className="dot" cx="340" cy="150" r="16" style={{ animationDelay: "1.1s" }} />
          <path className="draw" pathLength={1} d="M84 80 C110 80 110 69 130 69" />
          <path className="draw" pathLength={1} d="M270 105 C300 105 300 150 324 150" />
        </svg>
      );
    case "court":
      return (
        <svg {...common}>
          <rect className="draw" x="40" y="40" width="200" height="180" rx="4" pathLength={1} />
          <line className="draw" x1="40" y1="130" x2="240" y2="130" pathLength={1} />
          <circle className="draw" cx="140" cy="130" r="26" pathLength={1} />
          <path className="draw" pathLength={1} d="M100 40v24a40 40 0 0 0 80 0V40" />
          <path className="draw" pathLength={1} d="M100 220v-24a40 40 0 0 1 80 0v24" />
          <path className="draw" pathLength={1} d="M318 70c-22 0-38 16-38 38 0 30 38 66 38 66s38-36 38-66c0-22-16-38-38-38z" />
          <circle className="dot goal" cx="318" cy="108" r="11" style={{ animationDelay: "1s" }} />
          {[0, 1, 2].map((i) => (
            <rect key={i} className="dot" x={282 + i * 26} y="196" width="20" height="16" rx="3" style={{ animationDelay: `${1.1 + i * 0.08}s` }} />
          ))}
        </svg>
      );
    case "skyline":
      // A mosque and rooftops fading into bands of smog, seen from a roof.
      return (
        <svg {...common}>
          <circle className="dot goal" cx="312" cy="58" r="15" style={{ animationDelay: "1s" }} />
          {[92, 252].map((x) => (
            <path key={x} className="draw" pathLength={1} d={`M${x - 7} 172V74h-4v-6h22v6h-4v98M${x - 6} 68V54c0-10 6-12 6-20 0 8 6 10 6 20v14`} />
          ))}
          <path className="draw" pathLength={1} d="M112 172v-46h120v46" />
          <path className="draw" pathLength={1} d="M146 126c-12-24 14-34 26-56 12 22 38 32 26 56" />
          <path className="draw" pathLength={1} d="M114 126c-6-14 6-20 14-32 6 9 12 14 15 20M230 126c6-14-6-20-14-32-6 9-12 14-15 20" />
          <path className="draw" pathLength={1} d="M160 172v-18c0-10 8-12 12-18 4 6 12 8 12 18v18" />
          <path className="draw" pathLength={1} d="M20 196h34v-18h30v18h52v-12h40v12h60v-22h38v22h30v-14h32v14h44" />
          <path className="draw" pathLength={1} d="M20 226h360M20 240h360M80 226v14M150 226v14M220 226v14M290 226v14M350 226v14" />
          {[[286, 116, 9], [310, 104, 6], [334, 122, 11], [360, 108, 5], [300, 140, 7], [352, 146, 8], [48, 110, 7], [30, 138, 10], [64, 146, 5], [326, 156, 5], [46, 82, 4]].map(([cx, cy, r], i) => (
            <circle key={i} className="dot" cx={cx} cy={cy} r={r} style={{ animationDelay: `${1.1 + i * 0.07}s` }} />
          ))}
        </svg>
      );
    case "bracket": {
      // An 8-team knockout bracket narrowing to a trophy.
      return (
        <svg {...common}>
          {[0, 1, 2, 3].map((i) => {
            const y1 = 24 + i * 62;
            const y2 = y1 + 28;
            return (
              <path key={`q${i}`} className="draw" pathLength={1} d={`M24 ${y1} H92 V${y2} H24 M92 ${(y1 + y2) / 2} H130`} />
            );
          })}
          {[0, 1].map((i) => {
            const y1 = 38 + i * 124;
            const y2 = y1 + 62;
            return <path key={`s${i}`} className="draw" pathLength={1} d={`M130 ${y1} V${y2} M130 ${(y1 + y2) / 2} H196`} />;
          })}
          <path className="draw" pathLength={1} d="M196 69 V193 M196 131 H262" />
          <path className="draw" pathLength={1} d="M300 92h60v18c0 24-14 40-30 40s-30-16-30-40z" />
          <path className="draw" pathLength={1} d="M330 150v24m-20 0h40" />
          <path className="draw" pathLength={1} d="M300 100h-14c0 16 8 24 16 26M360 100h14c0 16-8 24-16 26" />
          <circle className="dot goal" cx="330" cy="116" r="7" style={{ animationDelay: "1.2s" }} />
        </svg>
      );
    }
  }
}
