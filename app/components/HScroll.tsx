"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

// Pins the section while you scroll down and slides the cards sideways.
// On phones and with reduced motion it becomes a normal swipeable row instead.
export default function HScroll({ children, head }: { children: ReactNode; head: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [progress, setProgress] = useState(0);
  const count = Children.count(children);

  useEffect(() => {
    const o = outer.current;
    const t = track.current;
    if (!o || !t) return;
    const mq = window.matchMedia("(min-width: 861px) and (prefers-reduced-motion: no-preference)");
    let distance = 0;
    let raf = 0;

    const measure = () => {
      if (!mq.matches) {
        setPinned(false);
        o.style.height = "";
        t.style.transform = "";
        return;
      }
      setPinned(true);
      distance = Math.max(0, t.scrollWidth - t.clientWidth);
      o.style.height = `${distance + window.innerHeight}px`;
      update();
    };

    const update = () => {
      if (!mq.matches) return;
      const top = o.getBoundingClientRect().top;
      const p = distance ? Math.min(1, Math.max(0, -top / distance)) : 0;
      t.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
      setProgress(p);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(t);
    mq.addEventListener("change", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    measure();

    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Swipe mode: keep the counter in step with native scrolling.
  const onTrackScroll = () => {
    if (pinned || !track.current) return;
    const t = track.current;
    const max = t.scrollWidth - t.clientWidth;
    setProgress(max ? t.scrollLeft / max : 0);
  };

  const current = Math.min(count, Math.round(progress * (count - 1)) + 1);

  return (
    <div ref={outer} className={`hscroll ${pinned ? "is-pinned" : "is-swipe"}`}>
      <div className="hscroll-sticky">
        <div className="wrap hscroll-head">
          {head}
          <div className="hscroll-meter" aria-hidden="true">
            <span className="hscroll-count">
              {String(current).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <span className="hscroll-bar">
              <span style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
            </span>
          </div>
        </div>
        <div ref={track} className="hscroll-track" onScroll={onTrackScroll}>
          {Children.map(children, (c) => (
            <div className="hscroll-item">{c}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
