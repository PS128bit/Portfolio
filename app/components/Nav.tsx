"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#how", label: "How I work" },
  { href: "#squad", label: "Squad" },
  { href: "#services", label: "Services" },
  { href: "#work", label: "Work" },
  { href: "#record", label: "Record" },
  { href: "#contact", label: "Contact" },
];

export default function Nav({ email }: { email: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = LINKS.map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <nav className={`nav ${scrolled ? "is-scrolled" : ""}`} aria-label="Main">
      <a className="mark" href="#top" aria-label="Muhammad Anas, back to top">
        MA
      </a>
      <ul>
        {LINKS.map((l) => (
          <li key={l.href}>
            <a href={l.href} className={active === l.href ? "is-active" : ""}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <a className="nav-cta" href={`mailto:${email}`}>
        Email me
      </a>
    </nav>
  );
}
