"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const loading = () => <p className="demo-loading">Loading the demo…</p>;

// Each demo only downloads when someone opens it, so the portfolio stays light.
const DEMOS = {
  apexucl: dynamic(() => import("../apexucl/LeagueDemo"), { ssr: false, loading }),
  meydan: dynamic(() => import("../mobile/MeydanDemo"), { ssr: false, loading }),
  kinnect: dynamic(() => import("../mobile/KinnectDemo"), { ssr: false, loading }),
};
export type DemoId = keyof typeof DEMOS;

/** Opens a live demo (or a Figma prototype) in a popup over the portfolio. Without JavaScript the link still works. */
export default function DemoLauncher({ href, label, className, figma }: { href: string; label: string; className: string; figma?: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLAnchorElement>(null);
  const id = href.replace(/^\//, "") as DemoId;
  const Demo = DEMOS[id];

  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      // a panel or sheet inside the demo closes first
      if (e.key === "Escape" && !document.querySelector(".lg-drawer, .kn-sheet")) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      trigger.current?.focus();
    };
  }, [open]);

  return (
    <>
      <a
        ref={trigger}
        href={href}
        className={className}
        target={figma ? "_blank" : undefined}
        rel={figma ? "noreferrer" : undefined}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // new tab still works
          e.preventDefault();
          setOpen(true);
        }}
      >
        {label}
      </a>
      {open &&
        createPortal(
          <div className="demo-overlay" onClick={() => setOpen(false)}>
            <div className={`demo-modal ${figma ? "figma" : ""}`} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
              {figma ? (
                <div className="figma-frame">
                  <div className="lg-top">
                    <div className="wrap lg-top-in">
                      <span className="lg-top-title">Figma design</span>
                      <button type="button" className="lg-close" onClick={() => setOpen(false)} aria-label="Close" autoFocus>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <iframe
                    title="Figma prototype"
                    src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(figma)}`}
                    allowFullScreen
                  />
                </div>
              ) : (
                Demo && <Demo embedded onClose={() => setOpen(false)} />
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
