"use client";

import type { ReactNode } from "react";
import { Particles } from "@/components/Particles";
import { hill, n, star } from "@/lib/art";
import { Backdrop, Ornament, Piece, Texture, useUid } from "../shared";
import type { DesignKit, KitProps, SceneProps } from "../types";
import { BLUE, Cut, LIT, OCHRE, PINK, PaperHouse, PaperTree, RED, TEAL, type House } from "./pieces";

const middleRow: House[] = [
  { x: 60, w: 82, h: 92, roof: 52, wall: TEAL, top: "#1f5f66" },
  { x: 178, w: 66, h: 66, roof: 46, wall: OCHRE, top: RED, chimney: true },
  { x: 300, w: 88, h: 84, roof: 58, wall: RED, top: "#8f2f28" },
  { x: 548, w: 72, h: 90, roof: 50, wall: PINK, top: "#a94438", chimney: true },
  { x: 652, w: 86, h: 68, roof: 60, wall: "#f3ead6", top: TEAL },
  { x: 774, w: 68, h: 98, roof: 54, wall: BLUE, top: "#27506f", chimney: true },
  { x: 876, w: 78, h: 72, roof: 48, wall: OCHRE, top: "#a94438" },
  { x: 1046, w: 86, h: 92, roof: 60, wall: PINK, top: "#7f2f3a" },
  { x: 1176, w: 70, h: 68, roof: 46, wall: TEAL, top: "#1f5f66", chimney: true },
  { x: 1290, w: 84, h: 86, roof: 54, wall: RED, top: "#8f2f28" },
];

function Scene({ still, finale }: SceneProps) {
  return (
    <>
      <Backdrop>
        <rect width="1440" height="900" fill="#1d3f56" />
        <Cut d="M-20,330 C200,240 380,380 640,300 S1120,230 1460,320 V920 H-20Z" fill="#25516c" lift={12} />
        <Cut d="M-20,470 C240,400 460,520 760,440 S1240,420 1460,470 V920 H-20Z" fill="#326782" lift={12} />
        {/* Moon and stars on threads */}
        <path d="M842,0 V96" stroke="#dfeaf0" strokeWidth="1.500" />
        <Cut d="M866,96 a52,52 0 1,0 26,82 a44,44 0 1,1 -26,-82z" fill="#ffe48a" lift={9} />
        {([[560, 84, 17], [628, 170, 11], [712, 62, 13], [766, 190, 10], [922, 74, 12], [420, 130, 16], [286, 70, 13], [130, 160, 17], [1030, 150, 16], [1160, 70, 13], [1300, 150, 17]] as const).map(([x, y, s], i) => (
          <g key={x} className={still ? undefined : "sway"} style={{ transformOrigin: `${x}px 0px`, animationDelay: `${-i * 0.8}s` }}>
            <path d={`M${x},0 V${y}`} stroke="#dfeaf0" strokeWidth="1.200" opacity=".7" />
            <Cut d={star(x, y, s, s * 0.46, 5)} fill={i % 3 ? "#ffffff" : "#ffd34d"} lift={5} />
          </g>
        ))}
        <Cut d={hill(4, 610, 34)} fill="#6fa3b8" lift={12} />
        {[[90, 640, 90], [262, 636, 74], [500, 630, 84], [736, 636, 92], [980, 634, 82], [1140, 640, 96], [1390, 640, 84]].map(([x, y, h]) => (
          <PaperTree key={x} x={x} y={y} h={h} fill="#2c6b68" />
        ))}
        <Cut d={hill(8, 716, 16)} fill="#b7d3dd" lift={11} />
        {middleRow.map((h, i) => (
          <PaperHouse key={h.x} {...h} y={742 + ((i * 7) % 14)} lit={finale} order={(i * 3) % 7} still={still} />
        ))}
        <Cut d={hill(14, 770, 14)} fill="#e9f2f3" lift={12} />
        {[[510, 830, 112], [596, 852, 84], [904, 838, 118], [960, 862, 86], [340, 846, 104], [220, 860, 86], [1120, 850, 108], [1240, 866, 88], [60, 850, 100]].map(([x, y, h], i) => (
          <PaperTree key={x} x={x} y={y} h={h} fill={i % 2 ? TEAL : "#3c7a5a"} />
        ))}
        {/* Snowman */}
        <g transform="translate(728 858)">
          <Cut d="M-28,0 a28,28 0 1,1 56,0 a28,28 0 1,1 -56,0z" fill="#ffffff" lift={4} edge="#9fb9c4" />
          <Cut d="M-19,-38 a19,19 0 1,1 38,0 a19,19 0 1,1 -38,0z" fill="#ffffff" lift={3} edge="#9fb9c4" />
          <path d="M-17,-26 q17,10 34,0 l2,8 q-19,10 -38,0z M8,-18 l12,22 -9,3 -9,-22z" fill={RED} />
          <path d="M0,-38 l20,5 -20,4z" fill="#ee8a2e" />
          <circle cx="-7" cy="-44" r="2.600" fill="#23405a" />
          <circle cx="7" cy="-44" r="2.600" fill="#23405a" />
          <path d="M-20,-54 h40 v-6 h-8 v-20 h-24 v20 h-8z" fill="#23405a" />
        </g>
        <Cut d={hill(20, 882, 8)} fill="#ffffff" lift={12} />
      </Backdrop>
      {!still && <Particles kind="paper" color="#ffffff" />}
    </>
  );
}

function Front({ children }: { children: ReactNode }) {
  const id = useUid();
  return (
    <>
      <Piece w={600} h={430}>
        <defs>
          <Texture id={`${id}t`} name="paper" />
        </defs>
        <rect width="600" height="430" rx="12" fill={RED} />
        {[[52, 60, 20], [548, 66, 22], [120, 34, 11], [470, 34, 12], [562, 150, 11], [38, 150, 12]].map(([x, y, s]) => (
          <Cut key={`${x}${y}`} d={star(x, y, s, s * 0.46, 5)} fill="#ffe48a" lift={4} />
        ))}
        <Cut d="M0,372 C90,330 170,366 260,350 S450,330 600,364 V418 Q600,430 588,430 H12 Q0,430 0,418Z" fill="#b7d3dd" lift={6} />
        <PaperTree x={70} y={392} h={92} fill={TEAL} />
        <PaperTree x={530} y={390} h={104} fill={TEAL} />
        <PaperTree x={486} y={400} h={70} fill="#3c7a5a" />
        <Cut d="M0,404 C120,376 230,406 340,392 S520,384 600,398 V418 Q600,430 588,430 H12 Q0,430 0,418Z" fill="#ffffff" lift={6} />
        <Cut d="M96,72 q20,0 22,-20 H482 q2,20 22,20 V292 q-20,0 -22,20 H118 q-2,-20 -22,-20Z" fill="#fff9ea" lift={8} />
        <path d="M110,84 q18,-3 21,-20 H469 q3,17 21,20 V280 q-18,3 -21,20 H131 q-3,-17 -21,-20Z" fill="none" stroke={OCHRE} strokeWidth="2.500" strokeDasharray="7 7" />
        <rect width="600" height="430" rx="12" fill={`url(#${id}t)`} />
      </Piece>
      <div className="absolute inset-x-[23%] top-[16%] bottom-[30%] flex flex-col justify-center text-center">{children}</div>
    </>
  );
}

function Dots({ id }: { id: string }) {
  return (
    <pattern id={`${id}d`} width="44" height="44" patternUnits="userSpaceOnUse">
      <rect width="44" height="44" fill="#f7c948" />
      <path d={`${star(11, 11, 8, 3.6, 5)} ${star(33, 33, 8, 3.6, 5)}`} fill="#fff9ea" />
      <circle cx="33" cy="11" r="3.500" fill={RED} />
      <circle cx="11" cy="33" r="3.500" fill={TEAL} />
    </pattern>
  );
}

function Inside() {
  const id = useUid();
  return (
    <Piece w={600} h={430}>
      <defs>
        <Dots id={id} />
      </defs>
      <rect width="600" height="430" rx="12" fill="#1f5f66" />
      <rect x="8" y="2" width="584" height="418" rx="8" fill={`url(#${id}d)`} />
      <rect width="600" height="430" rx="12" fill="#0b2233" opacity=".3" />
    </Piece>
  );
}

/** Closed, the envelope is a house: the pocket is its wall, the flap its snowy roof. */
function Pocket() {
  const id = useUid();
  const body = "M0,0 L300,176 L600,0 V418 Q600,430 588,430 H12 Q0,430 0,418Z";
  return (
    <Piece w={600} h={430}>
      <defs>
        <Texture id={`${id}t`} name="paper" />
      </defs>
      <path d={body} fill={TEAL} />
      <path d="M0,0 L300,176 L600,0" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
      {[74, 446].map((x) => (
        <g key={x} transform={`translate(${x} 246)`}>
          <rect x="-7" y="-7" width="94" height="104" fill="#fff9ea" />
          <rect width="80" height="90" fill={LIT} />
          <path d="M40,0 V90 M0,45 H80" stroke="#fff9ea" strokeWidth="7" />
          <Cut d="M-14,102 q8,-16 24,-9 q14,-12 30,-1 q16,-10 30,1 q16,-6 24,9z" fill="#ffffff" lift={3} />
        </g>
      ))}
      <path d="M250,430 V334 q50,-46 100,0 V430Z" fill="#8f2f28" />
      <path d="M260,430 V338 q40,-36 80,0 V430Z" fill={RED} />
      <circle cx="326" cy="386" r="5" fill="#ffe48a" />
      <circle cx="300" cy="356" r="13" fill="none" stroke="#3c7a5a" strokeWidth="7" />
      <Cut d="M0,414 q70,-22 150,-6 t150,2 t150,-6 t150,8 V418 Q600,430 588,430 H12 Q0,430 0,418Z" fill="#ffffff" lift={4} />
      <path d={body} fill={`url(#${id}t)`} />
    </Piece>
  );
}

const SCALLOPS = (() => {
  // Snow hanging from the eaves: six scallops down to the point, six back up.
  const down = Array.from({ length: 6 }, () => "q0,36 -50,32").join(" ");
  const up = Array.from({ length: 6 }, () => "q-50,4 -50,-32").join(" ");
  return `M0,0 H600 V34 ${down} ${up} Z`;
})();

function Flap() {
  const id = useUid();
  return (
    <Piece w={600} h={252}>
      <defs>
        <Texture id={`${id}t`} name="paper" />
      </defs>
      <path d={SCALLOPS} transform="translate(4 9)" fill="#0b2233" opacity=".26" />
      <path d={SCALLOPS} fill="#ffffff" />
      <path d="M34,0 H566 L300,172Z" fill={RED} />
      <path d={[0, 1, 2, 3].map((r) => Array.from({ length: 13 - r * 3 }, (_, i) => `M${84 + r * 57 + i * 36 - 18},${22 + r * 34} q18,22 36,0`).join("")).join("")} stroke="#8f2f28" strokeWidth="4" fill="none" opacity=".7" />
      <path d={SCALLOPS} fill={`url(#${id}t)`} />
    </Piece>
  );
}

function FlapInside() {
  const id = useUid();
  return (
    <Piece w={600} h={252}>
      <defs>
        <Dots id={id} />
      </defs>
      <g transform="translate(0 252) scale(1 -1)">
        <path d={SCALLOPS} fill="#eef4f4" />
        <path d="M22,0 H578 L300,186Z" fill={`url(#${id}d)`} />
        <path d="M0,0 H600 V26 H0Z" fill="#0b2233" opacity=".2" />
      </g>
    </Piece>
  );
}

/** A layered paper rosette held with a star. */
function Seal() {
  return (
    <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <Cut d={star(60, 60, 57, 47, 14)} fill={OCHRE} lift={6} />
      <Cut d="M60,16 a44,44 0 1,1 -.1,0z" fill="#fff9ea" lift={4} />
      <circle cx="60" cy="60" r="37" fill="none" stroke={RED} strokeWidth="2.500" strokeDasharray="5 5" />
      <Cut d={star(60, 62, 30, 13.5, 5)} fill={RED} lift={4} />
      <circle cx="60" cy="61" r="4.500" fill="#fff9ea" />
    </svg>
  );
}

function PaperArt() {
  const flags = [RED, OCHRE, TEAL, PINK, BLUE];
  return (
    <>
      <Ornament className="top-0 left-0 h-[min(74px,22cqw)] w-full" viewBox="0 0 640 74" ratio="xMidYMin slice">
        <path d="M-10,8 Q160,62 330,20 T650,14" fill="none" stroke="#7b8f9c" strokeWidth="1.600" />
        {Array.from({ length: 17 }, (_, i) => {
          const x = 8 + i * 38;
          const t = x / 640;
          const y = n(t < 0.52 ? 8 + Math.sin((t / 0.52) * Math.PI) * 28 + t * 22 : 20 - Math.sin(((t - 0.52) / 0.48) * Math.PI) * 6);
          return <Cut key={i} d={i % 2 ? `M${x},${y} h24 v20 l-12,-7 l-12,7z` : `M${x},${y} h24 l-12,25z`} fill={flags[i % 5]} lift={3} />;
        })}
      </Ornament>
      <Ornament className="bottom-0 left-0 h-[70px] w-full" viewBox="0 0 640 70" ratio="xMidYMax slice">
        <path d="M0,40 C110,8 220,44 330,26 S540,14 640,34 V70 H0Z" fill="#cfe2e6" />
      </Ornament>
    </>
  );
}

const row: House[] = [
  { x: 10, w: 52, h: 58, roof: 34, wall: TEAL, top: "#1f5f66" },
  { x: 76, w: 60, h: 46, roof: 40, wall: OCHRE, top: RED, chimney: true },
  { x: 152, w: 50, h: 64, roof: 34, wall: RED, top: "#8f2f28" },
  { x: 218, w: 62, h: 50, roof: 40, wall: BLUE, top: "#27506f", chimney: true },
  { x: 296, w: 50, h: 60, roof: 34, wall: PINK, top: "#a94438" },
];

/** The last houses on the page. Their windows light up one after another. */
function PaperFoot({ finale, still }: SceneProps) {
  return (
    <div className="mt-5 h-[150px]">
      <svg data-ornament aria-hidden viewBox="0 0 360 150" className="absolute bottom-0 left-1/2 block h-[150px] w-[360px] max-w-full -translate-x-1/2">
        {row.map((h, i) => (
          <PaperHouse key={h.x} {...h} y={132} lit={finale} order={i} still={still} />
        ))}
        <PaperTree x={70} y={138} h={44} fill="#3c7a5a" />
        <PaperTree x={211} y={138} h={48} fill="#3c7a5a" />
        <path d="M0,150 Q10,130 70,131 T180,134 T290,130 Q350,130 360,150Z" fill="#ffffff" />
      </svg>
    </div>
  );
}

const kit: DesignKit = { Scene, Front, Inside, Pocket, Flap, FlapInside, Seal, PaperArt, PaperFoot };
export default function PaperVillage({ children }: KitProps) {
  return children(kit);
}
