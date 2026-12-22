"use client";

import { useEffect, useRef } from "react";

// A spinning football drawn pixel by pixel, then ordered-dithered into four colours.
// Rendered small and scaled up with crisp pixels for a retro look.
const SIZE = 132;
const PALETTE = [
  [6, 38, 28], // deep emerald (shadow)
  [19, 122, 86], // emerald
  [212, 167, 44], // gold
  [246, 233, 190], // pale gold highlight
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);

// Face centres of a dodecahedron: the 12 dark pentagon patches on a classic ball.
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW: [number, number, number][] = [
  [0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI],
  [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0],
  [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1],
];
const FACES = RAW.map(([x, y, z]) => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
});

export default function PixelBall({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(SIZE, SIZE);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let mx = 0;
    let my = 0;

    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.6;
      my = (e.clientY / window.innerHeight - 0.5) * 0.6;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const draw = (t: number) => {
      const a = t * 0.0006 + mx;
      const b = 0.35 + my;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const r = SIZE / 2 - 4;
      const d = img.data;
      for (let py = 0; py < SIZE; py++) {
        for (let px = 0; px < SIZE; px++) {
          const i = (py * SIZE + px) * 4;
          const x = (px - SIZE / 2 + 0.5) / r;
          const y = (py - SIZE / 2 + 0.5) / r;
          const rr = x * x + y * y;
          if (rr > 1) {
            d[i + 3] = 0;
            continue;
          }
          const z = Math.sqrt(1 - rr);
          // light from the upper left
          let light = 0.42 + 0.68 * Math.max(0, x * -0.45 + y * -0.55 + z * 0.7);
          // rotate the surface point into the ball's own frame
          const y1 = y * cb - z * sb;
          const z1 = y * sb + z * cb;
          const x2 = x * ca + z1 * sa;
          const z2 = -x * sa + z1 * ca;
          let best = -1;
          let second = -1;
          for (const f of FACES) {
            const dot = x2 * f[0] + y1 * f[1] + z2 * f[2];
            if (dot > best) {
              second = best;
              best = dot;
            } else if (dot > second) second = dot;
          }
          const patch = best > 0.93; // inside a dark pentagon
          const ring = best > 0.9 && best <= 0.93; // stitching around it
          const seam = best - second < 0.025; // stitching between white panels
          if (patch) light = 0.05 + light * 0.25;
          else if (ring || seam) light *= 0.55;
          const rim = Math.pow(1 - z, 4) * 0.45;
          light = Math.min(1, Math.max(0, light - rim));
          const v = light * 3 + BAYER[(py % 4) * 4 + (px % 4)] * 0.9;
          const idx = Math.max(0, Math.min(3, Math.round(v)));
          const c = PALETTE[idx];
          d[i] = c[0];
          d[i + 1] = c[1];
          d[i + 2] = c[2];
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    if (reduce) draw(1200);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} width={SIZE} height={SIZE} className={`pixel-ball ${className}`} aria-hidden="true" />;
}
