"use client";

import { useState } from "react";
import type { Club } from "./league";

/** Real crest from the desktop app's badges folder; the colour shield is the app's own fallback. */
export default function Crest({ club, size = 20, className = "" }: { club: Club; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img
        className={`lg-shield lg-crest ${className}`}
        src={`/crests/${club.code}.webp`}
        width={size}
        height={size}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <svg className={`lg-shield ${className}`} width={size} height={size * 1.15} viewBox="0 0 20 23" aria-hidden="true">
      <clipPath id={`s-${club.code}-${size}`}>
        <path d="M10 1 L19 4 V11 C19 16.5 15 20 10 22 C5 20 1 16.5 1 11 V4 Z" />
      </clipPath>
      <g clipPath={`url(#s-${club.code}-${size})`}>
        <rect width="20" height="23" fill={club.c1} />
        <rect x="10" width="10" height="23" fill={club.c2} />
      </g>
      <path d="M10 1 L19 4 V11 C19 16.5 15 20 10 22 C5 20 1 16.5 1 11 V4 Z" fill="none" stroke="currentColor" strokeOpacity="0.35" />
    </svg>
  );
}
