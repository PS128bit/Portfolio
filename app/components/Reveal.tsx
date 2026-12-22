"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Adds the class "in" once the element scrolls into view. CSS decides what that animates.
export default function Reveal({
  children,
  className = "",
  as: Tag = "div",
  id,
  style,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "li" | "ol" | "header";
  id?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} id={id} className={`reveal ${className}`} style={style}>
      {children}
    </Tag>
  );
}
