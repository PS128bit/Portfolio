"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// The demo only downloads when someone opens it, so the portfolio stays light.
const LeagueDemo = dynamic(() => import("../apexucl/LeagueDemo"), {
  ssr: false,
  loading: () => <p className="demo-loading">Loading the demo…</p>,
});

/** Opens the ApexUCL demo in a popup over the portfolio. Without JavaScript the link still goes to /apexucl. */
export default function DemoLauncher({ href, label, className }: { href: string; label: string; className: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      // a club panel inside the demo closes first
      if (e.key === "Escape" && !document.querySelector(".lg-drawer")) setOpen(false);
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
            <div className="demo-modal" role="dialog" aria-modal="true" aria-label="ApexUCL live demo" onClick={(e) => e.stopPropagation()}>
              <LeagueDemo embedded onClose={() => setOpen(false)} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
