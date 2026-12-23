"use client";

import type { ReactNode } from "react";
import { Particles } from "@/components/Particles";
import { forest, hill, star } from "@/lib/art";
import { Backdrop, Ornament, Piece, Texture, useUid, WaxSeal } from "../shared";
import type { DesignKit, KitProps, SceneProps } from "../types";

const CREAM = "#efdfbd";
const RED = "#a92a22";
const GREEN = "#2c5444";

const farHill = hill(4, 600, 26);
const road = hill(9, 742, 14);
const woods = forest(21, { from: -20, to: 1460, step: 46, y: 634, roll: 16, h: 120 });

/** A quiet street at night: a lamp, a post box, and fresh snow. */
function Scene({ still }: SceneProps) {
  const id = useUid();
  const house = (x: number, y: number, w: number, h: number, roof: number, windows: [number, number][], fill: string) => (
    <g key={x} transform={`translate(${x} ${y})`}>
      <path d={`M0,0 V${-h} L${w / 2},${-h - roof} L${w},${-h} V0Z`} fill={fill} />
      <path d={`M-8,${-h + 4} L${w / 2},${-h - roof - 6} L${w + 8},${-h + 4} L${w + 2},${-h + 10} L${w / 2},${-h - roof + 10} L-2,${-h + 10}Z`} fill="#c8d8dc" />
      {windows.map(([wx, wy], i) => (
        <g key={i}>
          <rect x={wx} y={-wy} width="15" height="21" fill="#f3bd62" />
          <path d={`M${wx + 7.5},${-wy} v21 M${wx},${-wy + 10} h15`} stroke={fill} strokeWidth="1.800" />
        </g>
      ))}
    </g>
  );
  return (
    <>
      <Backdrop>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d1a22" />
            <stop offset=".45" stopColor="#1c3641" />
            <stop offset=".72" stopColor="#49666a" />
          </linearGradient>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9bfc4" />
            <stop offset="1" stopColor="#5c7a85" />
          </linearGradient>
          <radialGradient id={`${id}l`}>
            <stop offset="0" stopColor="#ffd98c" stopOpacity=".85" />
            <stop offset=".3" stopColor="#f9b856" stopOpacity=".3" />
            <stop offset="1" stopColor="#f9b856" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}p`} x1="0" x2="1">
            <stop offset="0" stopColor="#6f1512" />
            <stop offset=".35" stopColor="#c23a2c" />
            <stop offset="1" stopColor="#6a1411" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill={`url(#${id}s)`} />
        <path d={woods} fill="#234049" />
        <path d={farHill} fill="#7e9aa1" />
        {house(190, 668, 104, 78, 56, [[22, 60], [64, 60], [43, 96]], "#22343c")}
        {house(318, 676, 84, 104, 48, [[16, 84], [52, 84], [16, 46]], "#2b3138")}
        {house(560, 664, 96, 66, 52, [[20, 50], [60, 50]], "#25363d")}
        {house(676, 670, 78, 92, 46, [[14, 74], [48, 74], [14, 40]], "#1f3038")}
        {house(1010, 668, 118, 74, 60, [[24, 56], [78, 56]], "#2b3138")}
        {house(1160, 674, 88, 98, 50, [[18, 80], [54, 80], [54, 44]], "#22343c")}
        <path d={road} fill={`url(#${id}g)`} />
        <ellipse cx="866" cy="814" rx="290" ry="62" fill={`url(#${id}l)`} />
        {/* Lamp */}
        <circle cx="866" cy="560" r="250" fill={`url(#${id}l)`} className={still ? undefined : "breathe"} />
        <path d="M862,812 V592 h8 V812z M850,812 q16,-14 32,0z M856,700 h20 v6 h-20z" fill="#11191d" />
        <path d="M848,592 h36 l-5,-46 h-26z" fill="#ffe2a0" />
        <path d="M848,592 h36 l-5,-46 h-26z M866,546 v46" fill="none" stroke="#11191d" strokeWidth="3" />
        <path d="M844,546 h44 l-14,-16 h-16z M863,530 h6 v-10 h-6z" fill="#11191d" />
        <path d="M846,545 q20,-22 40,0 q-20,-7 -40,0z" fill="#e8f0f0" />
        {/* Post box */}
        <ellipse cx="572" cy="836" rx="58" ry="10" fill="#2c4652" opacity=".55" />
        <rect x="536" y="668" width="72" height="166" fill={`url(#${id}p)`} />
        <path d="M528,668 h88 q0,-26 -44,-28 q-44,2 -44,28z" fill="#8f211b" />
        <path d="M526,660 q6,-30 46,-32 q40,2 46,32 q-10,6 -20,0 q-12,8 -26,0 q-14,8 -26,0 q-10,6 -20,0z" fill="#e9f0ef" />
        <rect x="548" y="690" width="48" height="8" rx="3" fill="#2a0a09" />
        <rect x="555" y="712" width="34" height="42" fill="#f0e2c2" />
        <path d="M560,722 h24 M560,730 h24 M560,738 h16" stroke="#8f211b" strokeWidth="2" />
        <rect x="532" y="822" width="80" height="14" fill="#5a120f" />
        <path d="M514,838 q22,-16 40,-6 q20,-12 38,0 q20,-10 38,8z" fill="#c2d2d5" />
      </Backdrop>
      {!still && <Particles kind="snow" color="#f2f6f6" />}
    </>
  );
}

const airmail = (id: string) => (
  <pattern id={id} width="72" height="20" patternUnits="userSpaceOnUse" patternTransform="skewX(-32)">
    <rect width="24" height="20" fill={RED} />
    <rect x="36" width="24" height="20" fill={GREEN} />
  </pattern>
);

function Stamp({ x, y, turn, tone, children }: { x: number; y: number; turn: number; tone: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x="2" y="3" width="78" height="96" fill="#000" opacity=".18" />
      <rect width="78" height="96" fill="#fbf3df" />
      <rect width="78" height="96" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" strokeDasharray="0 9.660" />
      <rect x="9" y="9" width="60" height="78" fill={tone} />
      {children}
    </g>
  );
}

export function Postmark({ color }: { color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="2.600">
      <circle cx="70" cy="70" r="58" />
      <circle cx="70" cy="70" r="38" />
      <path d="M134,40 q14,-9 28,0 t28,0 t28,0 t28,0 M134,58 q14,-9 28,0 t28,0 t28,0 t28,0 M134,76 q14,-9 28,0 t28,0 t28,0 t28,0 M134,94 q14,-9 28,0 t28,0 t28,0 t28,0" />
      <path d="M70,50 L74,64 L88,60 L78,70 L88,80 L74,76 L70,90 L66,76 L52,80 L62,70 L52,60 L66,64Z" fill={color} stroke="none" />
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d="M70,16 v10" transform={`rotate(${i * 15} 70 70)`} strokeWidth={i % 6 ? 1.6 : 4} />
      ))}
    </g>
  );
}

function Front({ children }: { children: ReactNode }) {
  const id = useUid();
  return (
    <>
      <Piece w={600} h={390}>
        <defs>
          {airmail(`${id}a`)}
          <Texture id={`${id}t`} name="paper" />
        </defs>
        <rect width="600" height="390" fill={CREAM} />
        <path d="M0,0H600V390H0Z M14,14V376H586V14Z" fill={`url(#${id}a)`} fillRule="evenodd" opacity=".9" />
        <rect width="600" height="390" fill={`url(#${id}t)`} />
        <Stamp x={488} y={34} turn={3} tone="#2f5a4b">
          <path d="M39,18 L52,40 H46 L57,58 H43 V72 H35 V58 H21 L32,40 H26Z" fill="#f0e2c2" />
          <circle cx="39" cy="17" r="3.500" fill="#e2b04a" />
          <path d="M14,79 q25,-10 50,0" stroke="#f0e2c2" strokeWidth="3" fill="none" />
        </Stamp>
        <Stamp x={400} y={40} turn={-4} tone="#a43a2d">
          {/* A robin on a branch */}
          <path d="M20,52 q0,-20 20,-20 q18,0 18,16 l6,3 -7,3 q-3,14 -20,14 q-13,0 -17,-16z" fill="#5d4331" />
          <path d="M36,44 q14,-6 20,6 q-2,16 -18,17 q-12,-8 -2,-23z" fill="#e88a4a" />
          <path d="M10,46 l14,6 -2,8z" fill="#4a3426" />
          <circle cx="50" cy="42" r="2" fill="#1c120b" />
          <path d="M12,74 q26,-8 54,-2 M36,68 v6 M42,68 v5" stroke="#2f1d12" strokeWidth="2.600" fill="none" />
        </Stamp>
        <g transform="translate(286 30) rotate(-7)" opacity=".62">
          <Postmark color="#2d3350" />
        </g>
        <rect width="600" height="390" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="3" />
      </Piece>
      <div className="absolute inset-x-[9%] top-[43%] bottom-[10%] flex flex-col justify-center text-left">{children}</div>
    </>
  );
}

const POCKET = "M0,0 L286,214 Q300,226 314,214 L600,0 V390 H0Z";

function Inside() {
  const id = useUid();
  return (
    <Piece w={600} h={390}>
      <defs>
        <Lining id={id} />
      </defs>
      <rect width="600" height="390" fill="#d6c39b" />
      <rect x="10" y="4" width="580" height="376" fill={`url(#${id}l)`} />
      <rect width="600" height="390" fill="#2a0d08" opacity=".3" />
    </Piece>
  );
}

function Lining({ id }: { id: string }) {
  return (
    <pattern id={`${id}l`} width="56" height="56" patternUnits="userSpaceOnUse">
      <rect width="56" height="56" fill="#8f231d" />
      <g stroke="#e9c98a" strokeWidth="1.800" fill="none" strokeLinecap="round">
        <path d="M14,26 V6 M14,12 l-6,-5 M14,12 l6,-5 M14,18 l-7,-5 M14,18 l7,-5 M14,24 l-7,-5 M14,24 l7,-5" />
        <path d="M42,54 V34 M42,40 l-6,-5 M42,40 l6,-5 M42,46 l-7,-5 M42,46 l7,-5 M42,52 l-7,-5 M42,52 l7,-5" />
      </g>
      <circle cx="42" cy="14" r="2.400" fill="#e9c98a" />
      <circle cx="14" cy="42" r="2.400" fill="#e9c98a" />
    </pattern>
  );
}

function Pocket() {
  const id = useUid();
  return (
    <Piece w={600} h={390}>
      <defs>
        <Texture id={`${id}t`} name="paper" />
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a5a2c" stopOpacity="0" />
          <stop offset="1" stopColor="#7a5a2c" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset="1" stopColor={CREAM} />
        </linearGradient>
      </defs>
      <path d={POCKET} fill={CREAM} />
      <path d="M0,0 L300,224 L0,390Z" fill={`url(#${id}s)`} />
      <path d="M600,0 L300,224 L600,390Z" fill="#7a5a2c" opacity=".1" />
      <path d="M0,392 L282,178 Q300,166 318,178 L600,392Z" transform="translate(0 -4)" fill="#5b3d17" opacity=".2" />
      <path d="M0,390 L284,184 Q300,174 316,184 L600,390Z" fill={`url(#${id}b)`} />
      <path d={POCKET} fill={`url(#${id}t)`} />
    </Piece>
  );
}

const FLAP = "M0,0 H600 L318,220 Q300,234 282,220Z";

function Flap() {
  const id = useUid();
  return (
    <Piece w={600} h={232}>
      <defs>
        <Texture id={`${id}t`} name="paper" />
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6d3ab" />
          <stop offset=".12" stopColor="#f3e5c5" />
          <stop offset="1" stopColor="#ecdab4" />
        </linearGradient>
      </defs>
      <path d={FLAP} transform="translate(0 7)" fill="#4a3010" opacity=".26" />
      <path d={FLAP} fill={`url(#${id}f)`} />
      <path d={FLAP} fill={`url(#${id}t)`} />
      <path d="M0,0 L282,220 Q300,234 318,220 L600,0" fill="none" stroke="#fff9e8" strokeWidth="2" opacity=".8" />
    </Piece>
  );
}

function FlapInside() {
  const id = useUid();
  return (
    <Piece w={600} h={232}>
      <defs>
        <Lining id={id} />
      </defs>
      <g transform="translate(0 232) scale(1 -1)">
        <path d={FLAP} fill="#e6d3ab" />
        <path d="M30,0 H570 L314,200 Q300,212 286,200Z" fill={`url(#${id}l)`} />
        <path d="M0,0 H600 L560,31 H40Z" fill="#000" opacity=".2" />
      </g>
    </Piece>
  );
}

function Seal({ initial }: { initial: string }) {
  return (
    <WaxSeal
      seed={5}
      base="#b3231d"
      dark="#6d0f0d"
      light="#e2604f"
      mark={(fill) =>
        initial ? (
          <text x="60" y="60" dy=".35em" textAnchor="middle" fill={fill} style={{ fontFamily: "var(--f-display), var(--f-ethiopic), serif", fontSize: 44 }}>
            {initial}
          </text>
        ) : (
          <path d={star(60, 60, 30, 9, 8)} fill={fill} />
        )
      }
    />
  );
}

function PaperArt() {
  const id = useUid();
  return (
    <>
      <Ornament className="inset-0 h-full w-full" viewBox="0 0 100 100" ratio="none">
        <defs>
          <linearGradient id={`${id}x`}>
            <stop offset="0" stopColor="#9a6a2c" stopOpacity=".3" />
            <stop offset=".07" stopColor="#9a6a2c" stopOpacity="0" />
            <stop offset=".93" stopColor="#9a6a2c" stopOpacity="0" />
            <stop offset="1" stopColor="#9a6a2c" stopOpacity=".3" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id}x)`} />
      </Ornament>
      <Ornament className="inset-x-0 top-0 h-[12px] w-full">
        <defs>{airmail(`${id}a`)}</defs>
        <rect width="100%" height="12" fill={`url(#${id}a)`} opacity=".88" />
      </Ornament>
      <Ornament className="inset-x-0 bottom-0 h-[12px] w-full">
        <defs>{airmail(`${id}b`)}</defs>
        <rect width="100%" height="12" fill={`url(#${id}b)`} opacity=".88" />
      </Ornament>
      <Ornament className="top-[min(24px,7cqw)] left-[5cqw] h-[min(70px,17.500cqw)] w-[min(57px,14.300cqw)]" viewBox="-4 -6 88 108">
        <Stamp x={0} y={0} turn={-3} tone="#2f5a4b">
          <path d="M39,18 L52,40 H46 L57,58 H43 V72 H35 V58 H21 L32,40 H26Z" fill="#f0e2c2" />
          <circle cx="39" cy="17" r="3.500" fill="#e2b04a" />
        </Stamp>
      </Ornament>
    </>
  );
}

/** The post office has the last word: a postmark lands beside the signature. */
function PaperFoot({ finale, still }: SceneProps) {
  return (
    <div className="relative h-[clamp(130px,30cqw,170px)]">
      {finale && (
        <div className={`absolute top-[2%] left-0 w-[min(74%,290px)] ${still ? "" : "stamp-in"}`}>
          <svg data-ornament aria-hidden viewBox="0 0 256 142" className="block w-full">
            <g transform="rotate(-5 128 70)" opacity=".82">
              <Postmark color="#8f231d" />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}

const kit: DesignKit = { Scene, Front, Inside, Pocket, Flap, FlapInside, Seal, PaperArt, PaperFoot };
export default function ClassicPost({ children }: KitProps) {
  return children(kit);
}
