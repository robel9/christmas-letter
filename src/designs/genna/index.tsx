"use client";

import type { ReactNode } from "react";
import { Particles } from "@/components/Particles";
import { hill, scatter } from "@/lib/art";
import { Backdrop, Ornament, Piece, Texture, useUid, WaxSeal } from "../shared";
import type { DesignKit, KitProps, SceneProps } from "../types";

/*
 * Genna is the Ethiopian Orthodox celebration of Christmas (Tahsas 29, around
 * 7 January). The design borrows from the white cotton shemma worn to church,
 * the woven tibeb along its hem, and the tapers lit through the night. A cross
 * appears only where it belongs, on the church. It is never put on the seal,
 * because the seal is broken when the letter is opened.
 */
const GREEN = "#1f6a3c";
const GOLD = "#dba326";
const RED = "#b0281d";
const DARK = "#3b1d12";

/** Stepped diamonds on a 4-unit grid, the way they come off a loom. */
const diamond = (cx: number, cy: number, steps: number, u = 4) =>
  Array.from({ length: steps * 2 - 1 }, (_, i) => {
    const w = (i < steps ? i : steps * 2 - 2 - i) * 2 + 1;
    return `M${cx - (w * u) / 2},${cy + (i - steps + 1) * u - u / 2}h${w * u}v${u}h${-w * u}z`;
  }).join("");

/** One repeat of the woven border: 64 wide, 60 tall. */
function Tibeb({ id, scale = 1 }: { id: string; scale?: number }) {
  return (
    <pattern id={id} width="64" height="60" patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>
      <rect width="64" height="60" fill="#f8f0dc" />
      <rect width="64" height="4" fill={GREEN} />
      <rect y="6" width="64" height="2" fill={GOLD} />
      <rect y="52" width="64" height="2" fill={GOLD} />
      <rect y="56" width="64" height="4" fill={GREEN} />
      <path d={diamond(32, 30, 5)} fill={RED} />
      <path d={diamond(32, 30, 3)} fill={GOLD} />
      <path d={diamond(32, 30, 1)} fill={DARK} />
      <path d={diamond(0, 30, 4) + diamond(64, 30, 4)} fill={GREEN} />
      <path d={diamond(0, 30, 2) + diamond(64, 30, 2)} fill={GOLD} />
      <path d={diamond(16, 14, 2) + diamond(48, 14, 2) + diamond(16, 46, 2) + diamond(48, 46, 2)} fill={GOLD} />
      <path d={diamond(16, 14, 1) + diamond(48, 14, 1) + diamond(16, 46, 1) + diamond(48, 46, 1)} fill={RED} />
      {/* Thread lines, so it reads as weaving and not as print */}
      <path d={Array.from({ length: 15 }, (_, i) => `M0,${i * 4 + 0.5}H64`).join("")} stroke="#000" strokeWidth=".5" opacity=".13" />
      <path d={Array.from({ length: 32 }, (_, i) => `M${i * 2 + 0.5},0V60`).join("")} stroke="#fff" strokeWidth=".35" opacity=".28" />
    </pattern>
  );
}

const stars = scatter(29, 120, 1440, 470, 0.6, 2.1);
const slope = hill(3, 700, 18);
const near = hill(11, 806, 16);
/** The flat-topped mountains of the northern highlands. */
const ambasFar = "M-20,600 L70,560 L96,488 L238,482 L262,540 L372,566 L398,452 L436,446 L452,410 L604,404 L622,470 L664,540 L800,566 L842,500 L858,438 L1010,430 L1030,512 L1150,560 L1184,498 L1322,492 L1352,560 L1460,590 V760 H-20Z";
const ambasNear = "M-20,660 L120,640 L156,572 L300,566 L330,628 L520,660 L700,664 L930,652 L980,590 L1010,540 L1170,534 L1196,600 L1300,640 L1460,650 V800 H-20Z";
const pathLights = Array.from({ length: 26 }, (_, i) => {
  const t = i / 25;
  return { x: 520 + t * 200 + Math.sin(t * 7) * 46 * (1 - t), y: 846 - t * 158, r: 4.6 - t * 3 };
}).map((p) => ({ x: Math.round(p.x), y: Math.round(p.y), r: Math.round(p.r * 10) / 10 }));

function Taper({ x, y, h, lit = true, still, delay = 0 }: { x: number; y: number; h: number; lit?: boolean; still?: boolean; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-4,0 L-3,${-h} H3 L4,0Z`} fill="#e8c98a" />
      <path d={`M1,0 V${-h} H3 L4,0Z`} fill="#b98a45" opacity=".7" />
      <path d={`M0,${-h} v-6`} stroke="#2a1408" strokeWidth="1.500" />
      {lit && (
        <g className={still ? undefined : "flicker"} style={{ transformOrigin: `0px ${-h - 4}px`, animationDelay: `${delay}s` }}>
          <path d={`M0,${-h - 32} C8,${-h - 17} 7,${-h - 5} 0,${-h - 3} C-7,${-h - 5} -7,${-h - 16} 0,${-h - 32}z`} fill="#f9a836" />
          <path d={`M0,${-h - 24} C4,${-h - 14} 4,${-h - 6} 0,${-h - 4} C-4,${-h - 6} -4,${-h - 14} 0,${-h - 24}z`} fill="#fff2bf" />
        </g>
      )}
    </g>
  );
}

function Scene({ still }: SceneProps) {
  const id = useUid();
  return (
    <>
      <Backdrop>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#120d16" />
            <stop offset=".42" stopColor="#2c1b28" />
            <stop offset=".68" stopColor="#7a4227" />
            <stop offset=".78" stopColor="#c47b35" />
          </linearGradient>
          <radialGradient id={`${id}g`}>
            <stop offset="0" stopColor="#ffcf78" stopOpacity=".8" />
            <stop offset=".4" stopColor="#f79f3c" stopOpacity=".25" />
            <stop offset="1" stopColor="#f79f3c" stopOpacity="0" />
          </radialGradient>
          <Tibeb id={`${id}t`} scale={0.42} />
        </defs>
        <rect width="1440" height="900" fill={`url(#${id}s)`} />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#ffeccb" opacity={s.o} className={!still && i % 8 === 0 ? "twinkle" : undefined} style={{ animationDelay: `${(i % 5) * 0.8}s` }} />
        ))}
        <path d={ambasFar} fill="#4d2a2a" />
        <path d={ambasNear} fill="#33191a" />
        <path d={slope} fill="#25120f" />
        {/* Round highland church */}
        <circle cx="722" cy="640" r="190" fill={`url(#${id}g)`} opacity=".8" />
        <g>
          <rect x="650" y="634" width="144" height="60" fill="#e9d9b8" />
          <rect x="650" y="634" width="144" height="12" fill={`url(#${id}t)`} />
          {[660, 684, 744, 768].map((x) => (
            <path key={x} d={`M${x},694 V664 q8,-11 16,0 V694Z`} fill="#ffc25c" />
          ))}
          <path d="M709,694 V660 q13,-16 26,0 V694Z" fill="#ffdf9a" />
          <path d="M722,647 V694 M660,680 h16 M684,680 h16 M744,680 h16 M768,680 h16" stroke="#5a2c14" strokeWidth="2" />
          <path d="M626,640 Q690,596 706,566 H738 Q754,596 818,640 Q722,656 626,640Z" fill="#5b3420" />
          <path d="M640,634 Q696,598 712,566 M668,640 Q704,604 717,566 M722,642 V566 M776,640 Q740,604 727,566 M804,634 Q748,598 732,566" stroke="#8a5632" strokeWidth="2" fill="none" />
          <path d="M700,568 h44 l-6,-14 h-32z" fill="#7a4a2a" />
          <path d="M722,554 V514 M708,530 H736 M714,521 h16 M714,539 h16" stroke="#f2cd72" strokeWidth="4" strokeLinecap="round" />
          <circle cx="722" cy="510" r="3.600" fill="#f2cd72" />
        </g>
        <path d={near} fill="#180c0a" />
        <path d="M470,908 C560,800 690,800 722,694" stroke="#4a2616" strokeWidth="22" fill="none" opacity=".6" />
        {pathLights.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={p.r * 5} fill={`url(#${id}g)`} />
            <circle cx={p.x} cy={p.y} r={p.r} fill="#ffe6a8" className={still ? undefined : "twinkle"} style={{ animationDelay: `${-(i % 6) * 0.7}s` }} />
          </g>
        ))}
        {[[816, 874, 78], [844, 884, 104], [872, 876, 66], [902, 886, 88], [1010, 884, 74], [1040, 890, 98], [420, 886, 90], [386, 892, 68], [250, 890, 84]].map(([x, y, h], i) => (
          <g key={x}>
            <circle cx={x} cy={y - h - 12} r="86" fill={`url(#${id}g)`} />
            <Taper x={x} y={y + 20} h={h} still={still} delay={-i * 0.53} />
          </g>
        ))}
      </Backdrop>
      {!still && <Particles kind="motes" color="#fff0cf" />}
    </>
  );
}

function Cotton({ id }: { id: string }) {
  return <Texture id={id} name="cotton" size={190} />;
}

function Front({ children }: { children: ReactNode }) {
  const id = useUid();
  return (
    <>
      <Piece w={600} h={390}>
        <defs>
          <Cotton id={`${id}c`} />
          <Tibeb id={`${id}t`} />
        </defs>
        <rect width="600" height="390" fill="#f6f0e2" />
        <rect width="600" height="390" fill={`url(#${id}c)`} />
        <rect y="300" width="600" height="60" fill={`url(#${id}t)`} transform="translate(0 0)" />
        <rect y="296" width="600" height="4" fill="#000" opacity=".07" />
        <path d="M0,40 H600" stroke={GOLD} strokeWidth="3" />
        <path d="M0,33 H600" stroke={GREEN} strokeWidth="5" />
        <path d="M0,46 H600" stroke={RED} strokeWidth="4" />
        <rect y="360" width="600" height="30" fill="#000" opacity=".04" />
      </Piece>
      <div className="absolute inset-x-[8%] top-[15%] bottom-[26%] flex flex-col justify-center text-center">{children}</div>
    </>
  );
}

function Inside() {
  const id = useUid();
  return (
    <Piece w={600} h={390}>
      <defs>
        <Cotton id={`${id}c`} />
      </defs>
      <rect width="600" height="390" fill="#a5281d" />
      <path d={Array.from({ length: 40 }, (_, i) => `M${i * 16},0V390`).join("")} stroke="#7c1a12" strokeWidth="7" opacity=".5" />
      <path d={Array.from({ length: 10 }, (_, i) => `M${i * 64 + 12},0V390`).join("")} stroke={GOLD} strokeWidth="2" />
      <rect width="600" height="390" fill={`url(#${id}c)`} />
      <rect width="600" height="120" fill="#000" opacity=".25" />
    </Piece>
  );
}

function Pocket() {
  const id = useUid();
  const body = "M0,0 H22 Q30,96 60,96 H540 Q570,96 578,0 H600 V390 H0Z";
  return (
    <Piece w={600} h={390}>
      <defs>
        <Cotton id={`${id}c`} />
        <Tibeb id={`${id}t`} />
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#ece3cf" />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#${id}s)`} />
      <path d={body} fill={`url(#${id}c)`} />
      {/* Soft folds in the cloth */}
      <path d="M70,98 Q90,240 58,390 M530,98 Q512,240 546,390" stroke="#a08c66" strokeWidth="3" fill="none" opacity=".3" />
      <path d="M76,98 Q96,240 64,390 M524,98 Q506,240 540,390" stroke="#fff" strokeWidth="4" fill="none" opacity=".8" />
      <g transform="translate(0 316)">
        <rect width="600" height="60" fill={`url(#${id}t)`} />
      </g>
    </Piece>
  );
}

const fringe = Array.from({ length: 75 }, (_, i) => `M${i * 8 + 4},176 q${(i % 3) - 1},7 ${(i % 2) * 2 - 1},13`).join("");

function Flap() {
  const id = useUid();
  return (
    <Piece w={600} h={190}>
      <defs>
        <Cotton id={`${id}c`} />
        <Tibeb id={`${id}t`} />
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4d9c1" />
          <stop offset=".14" stopColor="#fffdf5" />
          <stop offset="1" stopColor="#f3ebda" />
        </linearGradient>
      </defs>
      <rect y="8" width="600" height="178" fill="#241008" opacity=".2" />
      <rect width="600" height="178" fill={`url(#${id}s)`} />
      <rect width="600" height="178" fill={`url(#${id}c)`} />
      <g transform="translate(0 116)">
        <rect width="600" height="60" fill={`url(#${id}t)`} />
      </g>
      <path d={fringe} stroke="#e9dfc8" strokeWidth="3.400" strokeLinecap="round" fill="none" />
      <path d={fringe} stroke="#8d7a55" strokeWidth=".8" fill="none" opacity=".6" transform="translate(1.500 0)" />
    </Piece>
  );
}

function FlapInside() {
  const id = useUid();
  return (
    <Piece w={600} h={190}>
      <defs>
        <Cotton id={`${id}c`} />
      </defs>
      <rect y="14" width="600" height="176" fill="#efe6d2" />
      <rect y="14" width="600" height="60" fill={RED} opacity=".14" />
      <path d="M0,26 H600 M0,62 H600" stroke={GREEN} strokeWidth="3" opacity=".35" />
      <rect y="14" width="600" height="176" fill={`url(#${id}c)`} />
      <path d="M0,190 H600 V160 H0Z" fill="#000" opacity=".16" />
    </Piece>
  );
}

/** Woven star, as on a mesob basket. */
const weave = (fill: string) => (
  <g fill={fill}>
    <path d={diamond(60, 60, 4, 5)} />
    <path d={[[60, 32], [60, 88], [32, 60], [88, 60]].map(([x, y]) => diamond(x, y, 2, 4)).join("")} />
    <path d={[[42, 42], [78, 42], [42, 78], [78, 78]].map(([x, y]) => diamond(x, y, 1, 5)).join("")} />
  </g>
);
const Seal = () => <WaxSeal seed={23} base="#b5301f" dark="#6d150c" light="#ea8a5a" mark={weave} />;

function PaperArt() {
  const id = useUid();
  return (
    <>
      <Ornament className="inset-0 h-full w-full">
        <defs>
          <linearGradient id={`${id}e`}>
            <stop offset="0" stopColor="#8d7a55" stopOpacity=".22" />
            <stop offset=".04" stopColor="#8d7a55" stopOpacity="0" />
            <stop offset=".96" stopColor="#8d7a55" stopOpacity="0" />
            <stop offset="1" stopColor="#8d7a55" stopOpacity=".22" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}e)`} />
      </Ornament>
      <Ornament className="inset-x-0 top-[12px] h-[42px] w-full">
        <defs>
          <Tibeb id={`${id}t`} scale={0.7} />
        </defs>
        <rect width="100%" height="42" fill={`url(#${id}t)`} />
      </Ornament>
      <Ornament className="inset-x-0 bottom-[12px] h-[42px] w-full">
        <defs>
          <Tibeb id={`${id}b`} scale={0.7} />
        </defs>
        <rect width="100%" height="42" fill={`url(#${id}b)`} />
      </Ornament>
    </>
  );
}

/** Seven tapers under the signature, each one lit from the last. */
function PaperFoot({ finale, still }: SceneProps) {
  const id = useUid();
  const heights = [66, 80, 72, 92, 72, 80, 66];
  return (
    <div className="mt-4 h-[212px]">
      <svg data-ornament aria-hidden viewBox="0 0 320 146" className="mx-auto block h-[146px] w-full max-w-[320px] overflow-visible">
        <defs>
          <radialGradient id={`${id}g`}>
            <stop offset="0" stopColor="#ffc44f" stopOpacity=".7" />
            <stop offset=".5" stopColor="#ffb13b" stopOpacity=".2" />
            <stop offset="1" stopColor="#ffb13b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="160" cy="137" rx="146" ry="7" fill="#b99a62" opacity=".45" />
        <path d="M22,136 q138,-10 276,0 q-138,12 -276,0z" fill="#8d6a38" />
        {heights.map((h, i) => {
          const x = 40 + i * 40;
          return (
            <g key={x}>
              <Taper x={x} y={134} h={h} lit={false} />
              <g opacity={finale ? 1 : 0} style={{ transition: still ? undefined : `opacity .7s ease-out ${0.2 + i * 0.45}s` }}>
                <circle cx={x} cy={134 - h - 14} r="44" fill={`url(#${id}g)`} />
                <Taper x={x} y={134} h={h} still={still} delay={-i * 0.4} />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const kit: DesignKit = { Scene, Front, Inside, Pocket, Flap, FlapInside, Seal, PaperArt, PaperFoot };
export default function Genna({ children }: KitProps) {
  return children(kit);
}
