"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Header bar, intro and layout around a phone demo, matching the ApexUCL popup. */
export default function DemoShell({
  name,
  embedded,
  onClose,
  title,
  lede,
  note,
  steps,
  className = "",
  children,
}: {
  name: string;
  embedded?: boolean;
  onClose?: () => void;
  title: string;
  lede: ReactNode;
  note: ReactNode;
  steps: ReactNode[];
  className?: string;
  children: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    if (embedded) closeRef.current?.focus();
  }, [embedded]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("ma-theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <div className={`lg mdemo ${embedded ? "lg-embedded" : ""} ${className}`}>
      <header className="lg-top">
        <div className="wrap lg-top-in">
          {embedded ? (
            <span className="lg-top-title">{name} · live demo</span>
          ) : (
            <a className="lg-back" href="/#work">
              ← Back to the portfolio
            </a>
          )}
          <span className="lg-top-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.5" />
                  <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z" />
                </svg>
              )}
            </button>
            {embedded && (
              <button ref={closeRef} type="button" className="lg-close" onClick={onClose} aria-label="Close the demo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </span>
        </div>
      </header>

      <div className="wrap mdemo-layout">
        <aside className="mdemo-side">
          <p className="lg-kicker">{name} · live demo</p>
          <h1 className="mdemo-title">{title}</h1>
          <div className="mdemo-lede">{lede}</div>
          <h2 className="mdemo-h">Try this</h2>
          <ol className="mdemo-steps">
            {steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p className="mdemo-note">{note}</p>
        </aside>
        <div className="mdemo-stage">{children}</div>
      </div>
    </div>
  );
}
