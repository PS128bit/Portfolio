"use client";

import { useEffect, useState } from "react";

// Kick-off screen: shows once per visit, then slides away. Skipped for reduced motion
// and on later page loads in the same tab (see the script in layout.tsx).
export default function Loader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("seen") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    const start = performance.now();
    const total = 1300;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / total);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setDone(true);
        try {
          sessionStorage.setItem("ma-seen", "1");
        } catch {}
        setTimeout(() => setGone(true), 900);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;

  return (
    <div className={`loader ${done ? "is-done" : ""}`} aria-hidden="true">
      <div className="loader-inner">
        <div className="loader-ball">MA</div>
        <p className="loader-title">Kick-off</p>
        <div className="loader-bar">
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="loader-pct">
          <span>Warming up</span>
          <span>{String(pct).padStart(3, "0")}%</span>
        </p>
      </div>
    </div>
  );
}
