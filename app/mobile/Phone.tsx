"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

/** Renders an icon or artwork converted from the app's own Android vector drawables. */
export function Vec({
  set,
  name,
  size = 22,
  className = "",
  style,
  title,
  cover = false,
}: {
  set: Record<string, { vb: string; body: string }>;
  name: string;
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  title?: string;
  /** fill the box like a photo (crop) instead of fitting inside it */
  cover?: boolean;
}) {
  const v = set[name];
  if (!v) return null;
  return (
    <svg
      className={`vec ${className}`}
      viewBox={v.vb}
      preserveAspectRatio={cover ? "xMidYMid slice" : undefined}
      width={size}
      height={size}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: v.body }}
    />
  );
}

function useClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return t;
}

/** A phone: bezel, status bar and a screen. On narrow screens it becomes the whole popup. */
export function Phone({
  children,
  dark = false,
  label,
  className = "",
  toast,
}: {
  children: ReactNode;
  dark?: boolean;
  label: string;
  className?: string;
  toast?: { app: string; title: string; body: string; key: number; onTap?: () => void } | null;
}) {
  const time = useClock();
  return (
    <section className={`ph ${className}`} aria-label={label}>
      <div className="ph-screen">
        <div className={`ph-status ${dark ? "dark" : ""}`}>
          <span>{time}</span>
          <span className="ph-icons" aria-hidden="true">
            <svg viewBox="0 0 18 12" width="17" height="11">
              <path d="M1 11h2V8H1zM5 11h2V6H5zM9 11h2V3.5H9zM13 11h2V1h-2z" fill="currentColor" />
            </svg>
            <svg viewBox="0 0 16 12" width="15" height="11">
              <path d="M8 11.5 1 4.3a10 10 0 0 1 14 0z" fill="currentColor" />
            </svg>
            <svg viewBox="0 0 26 12" width="24" height="11">
              <rect x="0.5" y="0.5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity="0.5" />
              <rect x="2" y="2" width="17" height="8" rx="1.6" fill="currentColor" />
              <rect x="23.5" y="4" width="2" height="4" rx="1" fill="currentColor" opacity="0.5" />
            </svg>
          </span>
        </div>
        {toast && (
          <button key={toast.key} type="button" className="ph-toast" onClick={toast.onTap}>
            <b>{toast.app}</b>
            <strong>{toast.title}</strong>
            <span>{toast.body}</span>
          </button>
        )}
        {children}
      </div>
    </section>
  );
}

/** Simple stack navigation for an app: push, pop and reset, with a slide direction for the animation. */
export type Nav<S> = { stack: S[]; dir: "fwd" | "back" | "none" };
export function navPush<S>(n: Nav<S>, s: S): Nav<S> {
  return { stack: [...n.stack, s], dir: "fwd" };
}
export function navPop<S>(n: Nav<S>): Nav<S> {
  return n.stack.length > 1 ? { stack: n.stack.slice(0, -1), dir: "back" } : n;
}
export function navRoot<S>(s: S): Nav<S> {
  return { stack: [s], dir: "none" };
}
