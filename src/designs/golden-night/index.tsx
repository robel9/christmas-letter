"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Particles } from "@/components/Particles";
import { n, star } from "@/lib/art";
import { deviceStrength } from "@/lib/device";
import { Backdrop, Ornament, Piece, Texture, useUid } from "../shared";
import type { DesignKit, KitProps, SceneProps } from "../types";

function Gold({ id, vertical = false }: { id: string; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2="1">
      <stop offset="0" stopColor="#8f6a26" />
      <stop offset=".3" stopColor="#f6e2a4" />
      <stop offset=".55" stopColor="#c0923c" />
      <stop offset=".8" stopColor="#f0d58c" />
      <stop offset="1" stopColor="#93702b" />
    </linearGradient>
  );
}

/** Rays from a point, alternating long and short. */
const rays = (cx: number, cy: number, from: number, to: number, count: number, a0: number, a1: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / (count - 1)) * Math.PI) / 180;
    const end = i % 2 ? to * 0.8 : to;
    return `M${n(cx + Math.cos(a) * from)},${n(cy + Math.sin(a) * from)}L${n(cx + Math.cos(a) * end)},${n(cy + Math.sin(a) * end)}`;
  }).join("");

const hanging: [number, number, number][] = [
  [548, 128, 17], [612, 66, 11], [690, 104, 13], [768, 58, 10], [838, 142, 19], [902, 84, 13],
  [420, 90, 15], [330, 168, 20], [214, 96, 13], [96, 150, 18], [1010, 176, 20], [1110, 92, 14], [1226, 150, 19], [1350, 88, 14],
];

function Scene({ still }: SceneProps) {
  const id = useUid();
  return (
    <>
      <Backdrop align="xMidYMid">
        <defs>
          <Gold id={`${id}g`} />
          <radialGradient id={`${id}b`} cx=".5" cy=".62" r=".75">
            <stop offset="0" stopColor="#2b2210" />
            <stop offset=".55" stopColor="#110e08" />
            <stop offset="1" stopColor="#060504" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill={`url(#${id}b)`} />
        <g stroke={`url(#${id}g)`} fill="none">
          <path d={rays(720, 900, 150, 980, 49, 180, 360)} strokeWidth="1.200" opacity=".5" />
          {[150, 142, 128, 330, 336].map((q) => (
            <circle key={q} cx="720" cy="900" r={q} strokeWidth={q === 150 || q === 330 ? 2.4 : 1} opacity=".85" />
          ))}
          <path d={Array.from({ length: 13 }, (_, i) => {
            const a = ((180 + (i + 0.5) * (180 / 13)) * Math.PI) / 180;
            const x = n(720 + Math.cos(a) * 330);
            const y = n(900 + Math.sin(a) * 330);
            return `M${x - 34},${y}a34,34 0 1,0 68,0a34,34 0 1,0 -68,0M${x - 22},${y}a22,22 0 1,0 44,0a22,22 0 1,0 -44,0`;
          }).join("")} strokeWidth="1.200" opacity=".55" />
        </g>
        <path d={star(720, 868, 66, 15, 8)} fill={`url(#${id}g)`} />
        {hanging.map(([x, y, s], i) => (
          <g key={x} className={still ? undefined : "sway"} style={{ transformOrigin: `${x}px 0px`, animationDelay: `${-i * 0.9}s` }}>
            <path d={`M${x},0 V${y - s}`} stroke="#b88c38" strokeWidth="1" opacity=".8" />
            <path d={star(x, y, s * 1.5, s * 0.36, i % 3 === 0 ? 8 : 4)} fill={`url(#${id}g)`} />
            {i % 2 === 0 && <circle cx={x} cy={y} r={s * 0.9} fill="none" stroke="#d9b45e" strokeWidth="1" />}
          </g>
        ))}
      </Backdrop>
      {!still && <Particles kind="gold" color="#f4d584" />}
    </>
  );
}

const deco = (s: string) => (
  <g stroke={s} fill="none" strokeWidth="1.600">
    <path d="M14,92 V14 H92 M22,84 V22 H84 M30,60 V30 H60 M14,66 H30 M66,14 V30" />
    <path d="M30,30 L52,52" />
    <path d={star(58, 58, 9, 2.4)} fill={s} stroke="none" />
  </g>
);

function Front({ children }: { children: ReactNode }) {
  const id = useUid();
  const g = `url(#${id}g)`;
  return (
    <>
      <Piece w={600} h={380}>
        <defs>
          <Gold id={`${id}g`} />
          <Texture id={`${id}t`} name="paper" />
          <linearGradient id={`${id}k`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a241a" />
            <stop offset="1" stopColor="#100d08" />
          </linearGradient>
        </defs>
        <rect width="600" height="380" fill={`url(#${id}k)`} />
        <rect width="600" height="380" fill={`url(#${id}t)`} opacity=".7" />
        {deco(g)}
        <g transform="translate(600 0) scale(-1 1)">{deco(g)}</g>
        <g transform="translate(0 380) scale(1 -1)">{deco(g)}</g>
        <g transform="translate(600 380) scale(-1 -1)">{deco(g)}</g>
        <path d="M96,14 H504 M96,366 H504 M14,96 V284 M586,96 V284 M190,322 H282 M318,322 H410" stroke={g} strokeWidth="1.600" fill="none" />
        <path d={star(300, 322, 13, 3)} fill="#e9c878" />
      </Piece>
      <div className="absolute inset-x-[13%] top-[13%] bottom-[21%] flex flex-col justify-center text-center">{children}</div>
    </>
  );
}

function Fans({ id }: { id: string }) {
  return (
    <pattern id={`${id}f`} width="60" height="30" patternUnits="userSpaceOnUse">
      <rect width="60" height="30" fill="#c39a45" />
      <g fill="none" stroke="#3a2a0d" strokeWidth="1.500">
        {[28, 21, 14, 7].map((q) => (
          <path key={q} d={`M${30 - q},30a${q},${q} 0 0,1 ${q * 2},0M${-q},15a${q},${q} 0 0,1 ${q * 2},0M${60 - q},15a${q},${q} 0 0,1 ${q * 2},0`} />
        ))}
      </g>
    </pattern>
  );
}

function Inside() {
  const id = useUid();
  return (
    <Piece w={600} h={380}>
      <defs>
        <Fans id={id} />
      </defs>
      <rect width="600" height="380" fill="#1a150c" />
      <rect x="8" y="3" width="584" height="370" fill={`url(#${id}f)`} />
      <rect width="600" height="380" fill="#000" opacity=".32" />
    </Piece>
  );
}

function Pocket() {
  const id = useUid();
  const body = "M0,0 L300,186 L600,0 V380 H0Z";
  return (
    <Piece w={600} h={380}>
      <defs>
        <Gold id={`${id}g`} />
        <Texture id={`${id}t`} name="paper" />
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b2419" />
          <stop offset="1" stopColor="#0f0c07" />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#${id}k)`} />
      <path d={body} fill={`url(#${id}t)`} opacity=".7" />
      <path d="M0,380 L300,186 L600,380" fill="none" stroke="#000" strokeWidth="5" opacity=".5" />
      <path d="M0,376 L300,182 L600,376" fill="none" stroke={`url(#${id}g)`} strokeWidth="1.600" />
      <path d={rays(300, 380, 60, 176, 17, 190, 350)} stroke={`url(#${id}g)`} strokeWidth="1.200" opacity=".7" />
      <path d="M0,0 L300,186 L600,0" fill="none" stroke={`url(#${id}g)`} strokeWidth="2" />
      <rect x="1" y="1" width="598" height="378" fill="none" stroke="#c9a24a" strokeOpacity=".4" />
    </Piece>
  );
}

const FLAP = "M0,0 H600 L300,290Z";

function Flap() {
  const id = useUid();
  const g = `url(#${id}g)`;
  return (
    <Piece w={600} h={292}>
      <defs>
        <Gold id={`${id}g`} />
        <Texture id={`${id}t`} name="paper" />
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#17130c" />
          <stop offset="1" stopColor="#332b1e" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d="M44,14 H556 L300,262Z" />
        </clipPath>
      </defs>
      <path d={FLAP} transform="translate(0 8)" fill="#000" opacity=".5" />
      <path d={FLAP} fill={`url(#${id}k)`} />
      <path d={FLAP} fill={`url(#${id}t)`} opacity=".7" />
      <path d="M0,0 L300,290 L600,0" fill="none" stroke={g} strokeWidth="2.600" />
      <path d="M44,14 H556 L300,262Z M30,8 L300,270 L570,8" fill="none" stroke={g} strokeWidth="1.300" />
      <g clipPath={`url(#${id}c)`}>
        <path d={rays(300, 14, 42, 330, 25, 0, 180)} stroke={g} strokeWidth="1.200" opacity=".85" />
        <circle cx="300" cy="14" r="42" fill="none" stroke={g} strokeWidth="2" />
        <circle cx="300" cy="14" r="33" fill="none" stroke={g} strokeWidth="1" />
      </g>
    </Piece>
  );
}

function FlapInside() {
  const id = useUid();
  return (
    <Piece w={600} h={292}>
      <defs>
        <Fans id={id} />
      </defs>
      <g transform="translate(0 292) scale(1 -1)">
        <path d={FLAP} fill="#1a150c" />
        <path d="M24,0 H576 L300,268Z" fill={`url(#${id}f)`} />
        <path d="M0,0 H600 L566,32 H34Z" fill="#000" opacity=".32" />
      </g>
    </Piece>
  );
}

/** Not wax but a foil medallion, embossed with an eight-pointed star. */
function Seal() {
  const id = useUid();
  const edge = star(60, 62, 57, 52, 28);
  return (
    <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <Gold id={`${id}g`} />
        <Gold id={`${id}v`} vertical />
      </defs>
      <path d={edge} transform="translate(1.500 5)" fill="#000" opacity=".5" />
      <path d={edge} fill={`url(#${id}g)`} />
      <circle cx="60" cy="62" r="46" fill={`url(#${id}v)`} stroke="#6b4c17" strokeWidth="1.200" />
      <circle cx="60" cy="62" r="42" fill="none" stroke="#fff3c9" strokeWidth="1" opacity=".8" />
      <path d={rays(60, 62, 24, 41, 48, 0, 352.5)} stroke="#6b4c17" strokeWidth="1" opacity=".65" />
      <path d={star(61, 63.4, 35, 11, 8)} fill="#5c4012" opacity=".6" />
      <path d={star(60, 62, 34, 10, 8)} fill="#fbe9b4" />
      <path d={Array.from({ length: 8 }, (_, i) => {
        const a = ((i * 45 - 90) * Math.PI) / 180;
        const b = a + Math.PI / 8;
        return `M60,62L${n(60 + Math.cos(a) * 34)},${n(62 + Math.sin(a) * 34)}L${n(60 + Math.cos(b) * 10)},${n(62 + Math.sin(b) * 10)}Z`;
      }).join("")} fill="#a87a2a" opacity=".75" />
    </svg>
  );
}

function PaperArt() {
  const id = useUid();
  // Lines on a stretched sheet need solid colour: a gradient has no box to follow.
  const line = "#c9a24a";
  const corner = <g transform="translate(-4 -4)">{deco(line)}</g>;
  return (
    <>
      <Ornament className="inset-0 h-full w-full">
        <defs>
          <radialGradient id={`${id}r`} cx=".5" cy="0" r="1">
            <stop offset="0" stopColor="#6b4f1c" stopOpacity=".42" />
            <stop offset=".5" stopColor="#6b4f1c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}r)`} />
      </Ornament>
      <Ornament className="top-[10px] left-[92px] h-[calc(100%-20px)] w-[calc(100%-184px)]">
        <path d="M0,.8 H4000" stroke={line} strokeWidth="1.500" />
        <rect y="100%" width="100%" height="1.500" transform="translate(0 -1.500)" fill={line} />
      </Ornament>
      <Ornament className="top-[92px] left-[10px] h-[calc(100%-184px)] w-[calc(100%-20px)]">
        <rect width="1.500" height="100%" fill={line} />
        <rect x="100%" width="1.500" height="100%" transform="translate(-1.500 0)" fill={line} />
      </Ornament>
      {(["", "translate(100 0) scale(-1 1)", "translate(0 100) scale(1 -1)", "translate(100 100) scale(-1 -1)"] as const).map((flip, i) => (
        <Ornament key={flip} className={`h-[100px] w-[100px] ${["top-0 left-0", "top-0 right-0", "bottom-0 left-0", "right-0 bottom-0"][i]}`} viewBox="0 0 100 100">
          <g transform={flip || undefined}>{corner}</g>
        </Ornament>
      ))}
      <Ornament className="top-[min(24px,6cqw)] left-1/2 h-[min(18.500cqw,96px)] w-[min(37cqw,192px)] -translate-x-1/2" viewBox="0 0 200 100">
        <defs>
          <Gold id={`${id}g`} />
        </defs>
        <path d={rays(100, 96, 34, 92, 21, 180, 360)} stroke={`url(#${id}g)`} strokeWidth="1.400" />
        <path d="M66,96 a34,34 0 0,1 68,0 M72,96 a28,28 0 0,1 56,0 M0,96.500 H200" stroke={`url(#${id}g)`} strokeWidth="1.600" fill="none" />
        <path d={star(100, 90, 20, 5, 8)} fill="#f2d78f" />
      </Ornament>
    </>
  );
}

/** Points spread along the outline and spokes of an eight-pointed star. */
function starPoints(count: number, cx: number, cy: number, R: number) {
  const corners = Array.from({ length: 16 }, (_, i) => {
    const a = ((i * 22.5 - 90) * Math.PI) / 180;
    const q = i % 2 ? R * 0.36 : i % 4 ? R * 0.68 : R;
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  });
  return Array.from({ length: count }, (_, i) => {
    if (i % 4 === 0) {
      const c = corners[(Math.floor(i / 4) * 2) % 16];
      const k = Math.random();
      return [cx + (c[0] - cx) * k, cy + (c[1] - cy) * k];
    }
    const edge = Math.floor(Math.random() * 16);
    const a = corners[edge];
    const b = corners[(edge + 1) % 16];
    const k = Math.random();
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  });
}

/** Gold dust drifts in from the whole page and settles into a star. */
function DustStar() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { width: w, height: h } = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const R = 62;
    const cy = h - 118;
    const count = Math.round(420 * deviceStrength());
    const dust = starPoints(count, w / 2, cy, R).map(([tx, ty], i) => ({
      tx, ty,
      sx: Math.random() * w,
      sy: Math.random() * h,
      bend: (Math.random() - 0.5) * 160,
      wait: Math.random() * 0.9,
      size: 0.6 + Math.random() * 1.3,
      phase: i,
    }));
    const born = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const t = (now - born) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const d of dust) {
        const k = Math.min(1, Math.max(0, (t - d.wait) / 2));
        const e = k * k * (3 - 2 * k);
        const x = d.sx + (d.tx - d.sx) * e + Math.sin(e * Math.PI) * d.bend;
        const y = d.sy + (d.ty - d.sy) * e;
        ctx.globalAlpha = Math.min(1, t * 1.5) * (0.55 + 0.45 * Math.sin(now / 260 + d.phase));
        ctx.fillStyle = d.phase % 3 ? "#e8c266" : "#fff0c0";
        ctx.beginPath();
        ctx.arc(x, y, d.size, 0, 7);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] w-full" />;
}

function PaperFoot({ finale, still }: SceneProps) {
  const id = useUid();
  return (
    <>
      <div className="h-[204px]">
        {finale && (
          <svg data-ornament aria-hidden viewBox="0 0 140 140" className={`absolute bottom-[48px] left-1/2 block h-[140px] w-[140px] -translate-x-1/2 ${still ? "" : "star-settle"}`}>
            <defs>
              <Gold id={`${id}g`} />
              <radialGradient id={`${id}h`}>
                <stop offset="0" stopColor="#f6d37a" stopOpacity=".42" />
                <stop offset="1" stopColor="#f6d37a" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="70" cy="70" r="70" fill={`url(#${id}h)`} />
            <path d={`${star(70, 70, 62, 14, 4)} ${star(70, 70, 42, 14, 4, -45)}`} fill={`url(#${id}g)`} />
          </svg>
        )}
      </div>
      {finale && !still && <DustStar />}
    </>
  );
}

const kit: DesignKit = { Scene, Front, Inside, Pocket, Flap, FlapInside, Seal, PaperArt, PaperFoot };
export default function GoldenNight({ children }: KitProps) {
  return children(kit);
}
