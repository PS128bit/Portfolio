"use client";

import { useEffect, useRef } from "react";

// A pixel-art night match that never ends: floodlights, a crowd doing the wave,
// an LED board and a team passing the ball forward forever.
const W = 320;
const H = 100;

const C = {
  sky1: "#04150f",
  sky2: "#07241a",
  stand: "#0a2e22",
  standLine: "#0f3d2d",
  led: "#030c09",
  ledText: "#ecc85c",
  grassA: "#0f5a3f",
  grassB: "#126647",
  line: "#d9e6df",
  gold: "#d4a72c",
  goldLight: "#ecc85c",
  white: "#f1f7f3",
  skin: "#b77a4f",
  shorts: "#06261c",
  away: "#e9efe9",
  awayShorts: "#2f8f9d",
};

const CROWD = ["#d4a72c", "#ecc85c", "#e9efe9", "#137a56", "#2f8f9d", "#b0672e"];

function hash(a: number, b: number) {
  const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

export default function MatchFooter({ message }: { message: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = false;
    let last = 0;
    let s = 0; // how far the camera has travelled
    let fontReady = false;

    document.fonts?.load("8px Silkscreen").then(() => (fontReady = true)).catch(() => (fontReady = true));

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };

    const player = (x: number, y: number, shirt: string, shorts: string, t: number, phase: number) => {
      const step = Math.floor(t / 110 + phase) % 2;
      px(x, y, 2, 2, C.skin); // head
      px(x - 1, y + 2, 4, 3, shirt); // shirt
      px(x - 1, y + 5, 4, 1, shorts); // shorts
      if (step) {
        px(x - 1, y + 6, 1, 2, C.skin);
        px(x + 2, y + 6, 1, 1, C.skin);
      } else {
        px(x, y + 6, 1, 1, C.skin);
        px(x + 1, y + 6, 1, 2, C.skin);
      }
    };

    const draw = (t: number) => {
      // sky
      for (let y = 0; y < 34; y++) {
        for (let x = 0; x < W; x++) {
          const dither = (x + y) % 2 === 0 ? 0 : 1;
          ctx.fillStyle = y < 18 + dither * 3 ? C.sky1 : C.sky2;
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // stars that twinkle
      for (let i = 0; i < 26; i++) {
        const x = Math.floor(hash(i, 1) * W);
        const y = Math.floor(hash(i, 2) * 16);
        if (Math.sin(t * 0.003 + i * 1.7) > -0.2) px(x, y, 1, 1, i % 5 ? "#6d8f80" : "#e9efe9");
      }

      // floodlights (slow parallax)
      for (let k = 0; k < 3; k++) {
        const fx = ((k * 140 - s * 0.15) % 420 + 420) % 420 - 50;
        px(fx, 6, 1, 30, "#2a4a3e");
        px(fx - 4, 4, 9, 3, "#2a4a3e");
        for (let j = 0; j < 9; j += 2) px(fx - 4 + j, 4, 1, 1, "#fff6d6");
        // light cone, drawn as a checkerboard so it reads as a glow
        for (let y = 7; y < 60; y++) {
          const spread = (y - 7) * 0.55;
          for (let x = Math.floor(fx - spread); x < fx + spread; x++) {
            if ((x + y) % 4 === 0) px(x, y, 1, 1, "rgba(236,200,92,0.18)");
          }
        }
      }

      // stands and crowd doing the wave
      px(0, 34, W, 28, C.stand);
      for (let r = 0; r < 5; r++) {
        px(0, 37 + r * 5, W, 1, C.standLine);
        const off = s * 0.5 + r * 2;
        for (let col = -1; col < W / 4 + 2; col++) {
          const worldCol = col + Math.floor(off / 4);
          const x = col * 4 - (off % 4);
          const wave = Math.sin(worldCol * 0.18 - t * 0.004) > 0.82 ? -2 : 0;
          const colour = CROWD[Math.floor(hash(worldCol, r) * CROWD.length)];
          const y = 35 + r * 5 + wave;
          px(x, y, 2, 2, C.skin);
          px(x, y + 2, 2, 2, colour);
          if (wave) px(x - 1, y - 1, 1, 1, C.skin), px(x + 2, y - 1, 1, 1, C.skin);
          // camera flashes
          if (hash(worldCol, r + Math.floor(t / 90)) > 0.992) px(x, y, 2, 2, "#ffffff");
        }
      }

      // LED board with a scrolling message
      px(0, 62, W, 9, C.led);
      if (fontReady) {
        ctx.font = "8px Silkscreen";
        ctx.textBaseline = "top";
        ctx.fillStyle = C.ledText;
        const text = `${message}   •   `;
        const tw = Math.ceil(ctx.measureText(text).width);
        let x = -((s * 0.9) % tw);
        while (x < W) {
          ctx.fillText(text, x, 62);
          x += tw;
        }
      }
      // LED dot grid
      for (let y = 62; y < 71; y += 1) for (let x = (y % 2); x < W; x += 2) px(x, y, 1, 1, "rgba(3,12,9,0.45)");

      // pitch stripes, scrolling
      for (let x = -16; x < W + 16; x += 16) {
        const world = Math.floor((x + s) / 16);
        const sx = x - ((s % 16) + 16) % 16;
        px(sx, 71, 16, 29, world % 2 ? C.grassA : C.grassB);
      }
      px(0, 72, W, 1, C.line);
      // halfway line and circle every 320 px of travel
      const hx = ((160 - s) % 320 + 320) % 320;
      px(hx, 72, 1, 28, C.line);
      for (let a = 0; a < 40; a++) {
        const ang = (a / 40) * Math.PI * 2;
        const cx = hx + Math.cos(ang) * 12;
        const cy = 87 + Math.sin(ang) * 6;
        if (cy > 72) px(cx, cy, 1, 1, C.line);
      }

      // the team passing forward forever
      const attackers = [
        { x: 70, y: 84, ph: 0 },
        { x: 130, y: 78, ph: 0.5 },
        { x: 190, y: 88, ph: 1 },
        { x: 250, y: 80, ph: 1.5 },
      ];
      const defenders = [
        { x: 100, y: 89, ph: 0.3 },
        { x: 165, y: 82, ph: 0.8 },
        { x: 222, y: 76, ph: 1.2 },
      ];
      const bob = (i: number) => Math.sin(t * 0.004 + i) * 3;
      defenders.forEach((d, i) => player(d.x + bob(i + 4), d.y + Math.cos(t * 0.003 + i) * 2, C.away, C.awayShorts, t, d.ph));
      attackers.forEach((a, i) => player(a.x + bob(i), a.y, C.gold, C.shorts, t, a.ph));

      // ball: passes from one attacker to the next, then loops
      const passMs = 900;
      const k = Math.floor(t / passMs) % (attackers.length - 1);
      const p = (t % passMs) / passMs;
      const from = attackers[k];
      const to = attackers[k + 1];
      const bx = from.x + bob(k) + 2 + (to.x + bob(k + 1) - from.x - bob(k)) * p;
      const by = from.y + 7 + (to.y - from.y) * p - Math.sin(p * Math.PI) * 10;
      px(bx + 1, from.y + 8 + (to.y - from.y) * p, 2, 1, "rgba(0,0,0,0.35)"); // shadow
      px(bx, by, 2, 2, C.white);
    };

    const loop = (t: number) => {
      const dt = last ? Math.min(50, t - last) : 16;
      last = t;
      if (visible) {
        s += dt * 0.028;
        draw(t);
      }
      raf = requestAnimationFrame(loop);
    };

    if (reduce) {
      document.fonts?.load("8px Silkscreen").finally(() => {
        fontReady = true;
        draw(2000);
      });
    } else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [message]);

  return <canvas ref={ref} width={W} height={H} className="match-canvas" aria-hidden="true" />;
}
