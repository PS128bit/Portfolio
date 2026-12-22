"use client";

import { useRef } from "react";

// A collectible-sticker style card that tilts toward the pointer, with a foil shine.
export default function PlayerCard() {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="card-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="player-card">
        <div className="pc-top">
          <span className="pc-number">3</span>
          <span className="pc-pos">Designer and frontend</span>
        </div>
        <div className="pc-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pc-photo" src="/anas.jpg" alt="Muhammad Anas" width={480} height={480} />
        </div>
        <div className="pc-name">
          <span className="pc-first">Muhammad</span>
          <span className="pc-last">Anas</span>
        </div>
        <dl className="pc-stats">
          <div>
            <dt>Club</dt>
            <dd>FAST NUCES</dd>
          </div>
          <div>
            <dt>Home</dt>
            <dd>Islamabad</dd>
          </div>
          <div>
            <dt>Class of</dt>
            <dd>2027</dd>
          </div>
        </dl>
        <span className="pc-foil" aria-hidden="true" />
      </div>
    </div>
  );
}
