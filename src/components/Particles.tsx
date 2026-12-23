"use client";

import { useEffect, useRef } from "react";
import { deviceStrength, useReducedMotion } from "@/lib/device";

type Kind = "snow" | "paper" | "gold" | "motes" | "embers";

type P = { x: number; y: number; z: number; vx: number; vy: number; a: number; s: number };

const settings: Record<Kind, { density: number; min: number; max: number; fall: number; sway: number; glow?: boolean }> = {
  snow: { density: 95, min: 1.2, max: 4.2, fall: 26, sway: 14 },
  paper: { density: 42, min: 2.5, max: 6.5, fall: 30, sway: 18 },
  gold: { density: 55, min: 0.6, max: 2, fall: 11, sway: 9, glow: true },
  motes: { density: 34, min: 0.8, max: 2.6, fall: 9, sway: 12, glow: true },
  embers: { density: 90, min: 0.8, max: 2.8, fall: -62, sway: 26, glow: true },
};

/** One soft or hard-edged dot, drawn once and then stamped many times. */
function sprite(kind: Kind, color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d");
  if (!g) return c;
  if (kind === "paper") {
    g.fillStyle = "rgba(20,40,70,.28)";
    g.beginPath();
    g.arc(17, 18, 13, 0, 7);
    g.fill();
    g.fillStyle = color;
    g.beginPath();
    g.arc(16, 15, 13, 0, 7);
    g.fill();
  } else {
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, color);
    r.addColorStop(settings[kind].glow ? 0.22 : 0.4, color);
    // Fade to the same colour: "transparent" is black and leaves a grey rim.
    r.addColorStop(1, `${color}00`);
    g.fillStyle = r;
    g.fillRect(0, 0, 32, 32);
  }
  return c;
}

/** Falling (or rising) particles on one canvas. Slows itself down on weak phones. */
export function Particles({ kind, color = "#ffffff", amount = 1, className = "" }: { kind: Kind; /** Six-digit hex. */ color?: string; amount?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reduced) return;
    const set = settings[kind];
    const dot = sprite(kind, color);
    const strength = deviceStrength();
    const dpr = Math.min(window.devicePixelRatio || 1, strength < 0.7 ? 1 : 1.5);
    let w = 0;
    let h = 0;
    let items: P[] = [];
    let frame = 0;
    let last = 0;
    let slow = 0;
    let share = 1;

    const make = (anywhere: boolean): P => {
      const z = Math.random();
      const up = set.fall < 0;
      return {
        x: Math.random() * w,
        y: anywhere && !up ? Math.random() * h : up ? h + Math.random() * h * 0.7 : -10,
        z,
        vx: (Math.random() - 0.4) * 8,
        vy: set.fall * (0.45 + z * 0.9),
        a: Math.random() * 6.28,
        s: set.min + z * z * (set.max - set.min),
      };
    };
    const resize = () => {
      const b = canvas.getBoundingClientRect();
      const grew = !w;
      w = b.width;
      h = b.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const count = Math.round(Math.min(2.2, (w * h) / 380_000 + 0.25) * set.density * strength * amount);
      if (grew || Math.abs(count - items.length) > count * 0.3) items = Array.from({ length: count }, () => make(true));
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const gap = now - last;
      last = now;
      const dt = Math.min(0.05, gap / 1000);
      // If frames keep arriving late, draw fewer particles.
      slow = gap > 28 && gap < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && share > 0.35) {
        share *= 0.7;
        slow = 0;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (set.glow) ctx.globalCompositeOperation = "lighter";
      const count = items.length * share;
      for (let i = 0; i < count; i++) {
        const p = items[i];
        p.a += dt * (0.5 + p.z);
        p.x += (p.vx + Math.sin(p.a) * set.sway * (0.4 + p.z)) * dt;
        p.y += p.vy * dt;
        if (p.y > h + 12 || (set.fall < 0 && p.y < -12)) Object.assign(p, make(false), set.fall < 0 ? { y: h + 10 } : null);
        if (p.x > w + 12) p.x = -10;
        else if (p.x < -12) p.x = w + 10;
        let alpha = 0.35 + p.z * 0.6;
        if (set.glow) alpha *= 0.55 + 0.45 * Math.sin(p.a * 2.3 + i);
        if (set.fall < 0) alpha *= Math.min(1, Math.max(0, p.y / (h * 0.8)));
        ctx.globalAlpha = alpha;
        const d = p.s * (set.glow ? 4 : 2);
        ctx.drawImage(dot, p.x - d / 2, p.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    resize();
    start();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      document.removeEventListener("visibilitychange", start);
    };
  }, [kind, color, amount, reduced]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
