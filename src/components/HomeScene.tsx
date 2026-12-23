"use client";

import type { ReactNode } from "react";
import { BLUE, type House, OCHRE, PaperHouse, PaperTree, PINK, RED, TEAL } from "@/designs/paper-village/pieces";
import { Backdrop, useUid } from "@/designs/shared";
import { forest, hill, scatter, star } from "@/lib/art";
import { Particles } from "./Particles";

const far = forest(19, { from: -20, to: 1460, step: 34, y: 660, roll: 18, h: 110 });
const flecks = scatter(9, 70, 1440, 520, 1, 2.6);

/** Stars on threads, kept short where the headline sits. */
const hanging = [
  { x: 40, y: 150, r: 13, gold: true },
  { x: 470, y: 66, r: 9 },
  { x: 750, y: 88, r: 12, gold: true },
  { x: 962, y: 74, r: 9 },
  { x: 1060, y: 104, r: 11 },
  { x: 1400, y: 170, r: 13, gold: true },
];
const houses: House[] = [
  { x: 20, w: 84, h: 92, roof: 52, wall: TEAL, top: "#1f5f66" },
  { x: 142, w: 70, h: 68, roof: 46, wall: OCHRE, top: RED, chimney: true },
  { x: 318, w: 86, h: 84, roof: 56, wall: PINK, top: "#a94438" },
  { x: 508, w: 74, h: 88, roof: 50, wall: RED, top: "#8f2f28", chimney: true },
  { x: 858, w: 76, h: 90, roof: 52, wall: BLUE, top: "#27506f", chimney: true },
  { x: 1004, w: 86, h: 72, roof: 56, wall: "#f3ead6", top: TEAL },
  { x: 1160, w: 72, h: 94, roof: 52, wall: PINK, top: "#7f2f3a", chimney: true },
  { x: 1318, w: 84, h: 80, roof: 54, wall: OCHRE, top: "#a94438" },
];
const trees = [260, 448, 624, 824, 966, 1122, 1272, 1424];

/**
 * The app's own scene: a paper village under a night-blue sky. The quiet
 * version keeps only dark hills, so that text stays readable all over it.
 */
export function HomeScene({ children, quiet = false }: { children?: ReactNode; quiet?: boolean }) {
  const id = useUid();
  return (
    <div className="absolute inset-0 overflow-hidden bg-night" aria-hidden>
      <Backdrop>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#193950" />
            <stop offset=".7" stopColor="#27556f" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill={`url(#${id}s)`} />
        {flecks.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#ffffff" opacity={f.o * 0.7} />
        ))}
        {!quiet && (
          <>
            {hanging.map((s) => (
              <g key={s.x}>
                <path d={`M${s.x},-400 V${s.y - s.r}`} stroke="#ffffff" strokeOpacity=".3" strokeWidth="1.200" />
                <path d={star(s.x, s.y, s.r, s.r * 0.46, 5)} fill={s.gold ? "#f7c948" : "#ffffff"} />
              </g>
            ))}
            <path d="M1262,82 a56,56 0 1 0 42,88 a46,46 0 1 1 -42,-88z" fill="#fbe08a" />
          </>
        )}
        <path d={far} fill="#1b415a" opacity=".85" />
        <path d={hill(5, 668, 20)} fill="#2b5f7c" />
        {quiet ? (
          <>
            <path d={hill(12, 764, 18)} fill="#28576f" />
            <path d={hill(8, 838, 14)} fill="#234d66" />
          </>
        ) : (
          <>
            <path d={hill(12, 742, 12)} fill="#8fbdd0" />
            {houses.map((h, i) => (
              <PaperHouse key={h.x} {...h} y={784} order={i} lit still />
            ))}
            {trees.map((x, i) => (
              <PaperTree key={x} x={x} y={800} h={i % 2 ? 84 : 106} fill={i % 2 ? "#3a7d5c" : "#2d6a52"} />
            ))}
            <path d="M-20,794 C260,768 520,812 820,784 S1260,772 1460,796 V920 H-20Z" fill="#dfecf2" />
            <path d="M-20,846 C300,810 520,878 820,838 S1260,820 1460,850 V920 H-20Z" fill="#ffffff" />
          </>
        )}
      </Backdrop>
      <Particles kind="snow" color="#ffffff" amount={quiet ? 0.5 : 0.9} />
      {children}
    </div>
  );
}
