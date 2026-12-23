"use client";

import type { ReactNode } from "react";
import { Particles } from "@/components/Particles";
import { forest, n, random } from "@/lib/art";
import { Backdrop, Ornament, Piece, Texture, useUid } from "../shared";
import type { DesignKit, KitProps, SceneProps } from "../types";

const r = random(77);
/** Long, slightly wavering lines of wood grain, drawn into the table top. */
const grain = Array.from({ length: 46 }, () => {
  const x = r() * 1440;
  const spread = (x - 720) * 0.55;
  const w = (r() - 0.5) * 26;
  return `M${n(x)},610 C${n(x + spread * 0.3 + w)},700 ${n(x + spread * 0.62 - w)},790 ${n(x + spread)},905`;
}).join(" ");
const seams = [60, 290, 500, 700, 905, 1120, 1350].map((x) => `M${x},606 L${n(x + (x - 720) * 0.6)},905`).join(" ");
const outside = forest(14, { from: 440, to: 1000, step: 34, y: 372, roll: 8, h: 104 });

function Candle({ x, y, h, w = 34, still, delay = 0 }: { x: number; y: number; h: number; w?: number; still?: boolean; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="4" rx={w * 1.3} ry="9" fill="#000" opacity=".4" />
      <path d={`M${-w * 1.1},0 q0,-11 ${w * 1.1},-11 q${w * 1.1},0 ${w * 1.1},11 q${-w * 1.1},12 ${-w * 2.2},0z`} fill="#8a5a22" />
      <path d={`M${-w * 1.1},0 q${w * 1.1},12 ${w * 2.2},0`} stroke="#e0a551" strokeWidth="2" fill="none" />
      <path
        d={`M${-w / 2},-4 V${-h} q${w * 0.16},7 ${w * 0.3},0 q${w * 0.1},-5 ${w * 0.22},0 q${w * 0.2},8 ${w * 0.48},0 V-4 q${-w / 2},7 ${-w},0z`}
        fill="#f2dcae"
      />
      <path d={`M${w * 0.16},${-h + 4} H${w / 2} V-4 q${-w * 0.16},3 ${-w * 0.34},4z`} fill="#c98f45" opacity=".6" />
      <path d={`M${-w / 2},${-h + 2} q3,26 6,${h * 0.34} q4,8 6,-2 q-1,${-h * 0.2} 0,${-h * 0.3}z`} fill="#fdf0cf" />
      <path d={`M0,${-h + 2} v-10`} stroke="#3a1d0c" strokeWidth="2.600" />
      <g className={still ? undefined : "flicker"} style={{ transformOrigin: `0px ${-h - 6}px`, animationDelay: `${delay}s` }}>
        <path d={`M0,${-h - 54} C16,${-h - 28} 12,${-h - 8} 0,${-h - 5} C-12,${-h - 8} -14,${-h - 26} 0,${-h - 54}z`} fill="#f79a2d" />
        <path d={`M0,${-h - 42} C9,${-h - 24} 7,${-h - 9} 0,${-h - 7} C-7,${-h - 9} -8,${-h - 24} 0,${-h - 42}z`} fill="#ffe9a6" />
      </g>
    </g>
  );
}

function Scene({ still }: SceneProps) {
  const id = useUid();
  return (
    <>
      <Backdrop>
        <defs>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#180b05" />
            <stop offset="1" stopColor="#4a2612" />
          </linearGradient>
          <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0e1a30" />
            <stop offset="1" stopColor="#3b5478" />
          </linearGradient>
          <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a3602b" />
            <stop offset=".25" stopColor="#7d4219" />
            <stop offset="1" stopColor="#3a1b0a" />
          </linearGradient>
          <radialGradient id={`${id}g`}>
            <stop offset="0" stopColor="#ffc163" stopOpacity=".75" />
            <stop offset=".35" stopColor="#ff9a37" stopOpacity=".28" />
            <stop offset="1" stopColor="#ff8a20" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill={`url(#${id}w)`} />
        <path d={Array.from({ length: 13 }, (_, i) => `M${i * 120},0 V610`).join(" ")} stroke="#120702" strokeWidth="3" opacity=".6" />
        {/* Window onto the snow */}
        <rect x="528" y="34" width="384" height="352" fill="#2a1408" />
        <rect x="546" y="52" width="348" height="316" fill={`url(#${id}n)`} />
        <clipPath id={`${id}c`}>
          <rect x="546" y="52" width="348" height="316" />
        </clipPath>
        <g clipPath={`url(#${id}c)`}>
          <circle cx="828" cy="118" r="24" fill="#eef1ee" opacity=".9" />
          <path d={outside} fill="#13233c" />
          <path d="M540,350 q90,-24 180,-6 t180,-8 v40 h-360z" fill="#b8c7da" />
          {!still &&
            Array.from({ length: 26 }, (_, i) => (
              <circle key={i} className="pane-snow" cx={552 + ((i * 97) % 336)} cy="44" r={1.4 + (i % 4) * 0.7} fill="#eef3f8" style={{ animationDelay: `${-((i * 1.7) % 13)}s`, animationDuration: `${9 + (i % 5) * 1.6}s` }} />
            ))}
        </g>
        <path d="M720,52 V368 M546,208 H894" stroke="#4b2511" strokeWidth="13" />
        <rect x="546" y="52" width="348" height="316" fill="none" stroke="#6b3818" strokeWidth="10" />
        <path d="M551,363 v-26 q26,20 62,26z M889,363 v-20 q-30,16 -70,20z M551,202 v-12 q22,8 40,12z M727,363 v-14 q18,10 40,14z" fill="#e9eff4" opacity=".85" />
        <path d="M508,386 h424 v20 h-424z" fill="#6b3818" />
        <path d="M508,386 h424" stroke="#a5662f" strokeWidth="3" />
        {/* Table */}
        <rect y="604" width="1440" height="296" fill={`url(#${id}t)`} />
        <path d={grain} fill="none" stroke="#2f1406" strokeWidth="1.600" opacity=".42" />
        <path d={seams} fill="none" stroke="#1f0c03" strokeWidth="4" opacity=".75" />
        <path d="M0,605 H1440" stroke="#d79350" strokeWidth="3" opacity=".7" />
        <ellipse cx="860" cy="805" rx="330" ry="92" fill={`url(#${id}g)`} opacity=".8" />
        <ellipse cx="560" cy="696" rx="260" ry="60" fill={`url(#${id}g)`} opacity=".8" />
        {/* Pine sprig and cones */}
        <g transform="translate(610 842) rotate(-14)">
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(1 ${s})`}>
              {Array.from({ length: 17 }, (_, i) => (
                <path key={i} d={`M${i * 11 - 90},0 q12,-14 ${26 + (i % 3) * 4},${-24 - (i % 4) * 3}`} stroke={i % 2 ? "#3f5a2c" : "#2c4422"} strokeWidth="4" fill="none" strokeLinecap="round" />
              ))}
            </g>
          ))}
          <path d="M-96,0 H112" stroke="#4a2a12" strokeWidth="5" strokeLinecap="round" />
          <circle cx="-22" cy="9" r="9" fill="#a92a1c" />
          <circle cx="-4" cy="-6" r="9" fill="#c03a26" />
          <circle cx="-25" cy="6" r="2.400" fill="#f0a890" />
          <circle cx="-7" cy="-9" r="2.400" fill="#f0a890" />
        </g>
        <circle cx="880" cy="600" r="330" fill={`url(#${id}g)`} className={still ? undefined : "glow-flicker"} />
        <circle cx="556" cy="560" r="230" fill={`url(#${id}g)`} className={still ? undefined : "glow-flicker"} style={{ animationDelay: "-1.300s" }} />
        <Candle x={880} y={800} h={136} still={still} />
        <Candle x={818} y={836} h={74} w={42} still={still} delay={-0.7} />
        <Candle x={556} y={690} h={92} w={28} still={still} delay={-1.6} />
      </Backdrop>
      {!still && <Particles kind="motes" color="#ffbf6a" amount={0.5} />}
    </>
  );
}

const Twine = ({ d }: { d: string }) => (
  <>
    <path d={d} transform="translate(2 5)" stroke="#2c1404" strokeWidth="7" opacity=".3" fill="none" />
    <path d={d} stroke="#d8bd8a" strokeWidth="7" fill="none" />
    <path d={d} stroke="#8d6a38" strokeWidth="7" strokeDasharray="3 5" fill="none" opacity=".75" />
  </>
);

function Front({ children }: { children: ReactNode }) {
  const id = useUid();
  return (
    <>
      <Piece w={600} h={410}>
        <defs>
          <Texture id={`${id}t`} name="kraft" />
          <radialGradient id={`${id}b`} cx=".5" cy=".4" r=".8">
            <stop offset="0" stopColor="#cb9a5e" />
            <stop offset="1" stopColor="#a87238" />
          </radialGradient>
        </defs>
        <rect width="600" height="410" rx="5" fill={`url(#${id}b)`} />
        <rect width="600" height="410" rx="5" fill={`url(#${id}t)`} />
        <Twine d="M92,0 V410" />
        <Twine d="M0,334 H600" />
        <g transform="translate(92 334)">
          {[-58, -34, -10, 14, 160, 190].map((a, i) => (
            <path key={a} d="M0,0 C14,-22 14,-52 0,-72 C-13,-50 -14,-24 0,0z M0,-6 V-62" transform={`rotate(${a + 40})`} fill={i % 2 ? "#5b7440" : "#46602f"} stroke="#2f4420" strokeWidth="1.500" />
          ))}
          <path d="M-4,-2 C-52,-34 -60,14 -4,4 M4,-2 C50,-36 62,10 4,4 M-2,4 L-26,52 M3,4 L22,50" stroke="#d8bd8a" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="-10" cy="-14" r="8" fill="#a92a1c" />
          <circle cx="9" cy="-12" r="8" fill="#c4402a" />
          <circle cx="1" cy="3" r="8.500" fill="#b13322" />
        </g>
      </Piece>
      <div className="absolute top-[12%] right-[7%] bottom-[24%] left-[23%] flex flex-col justify-center text-center">{children}</div>
    </>
  );
}

function Plaid({ id }: { id: string }) {
  return (
    <pattern id={`${id}p`} width="72" height="72" patternUnits="userSpaceOnUse">
      <rect width="72" height="72" fill="#7c2417" />
      <path d="M0,18 H72 M18,0 V72" stroke="#35180c" strokeWidth="22" opacity=".6" />
      <path d="M0,52 H72 M52,0 V72" stroke="#d9a24a" strokeWidth="3" opacity=".85" />
      <path d="M0,60 H72 M60,0 V72" stroke="#efd9ae" strokeWidth="1.400" opacity=".7" />
    </pattern>
  );
}

function Inside() {
  const id = useUid();
  return (
    <Piece w={600} h={410}>
      <defs>
        <Plaid id={id} />
      </defs>
      <rect width="600" height="410" rx="5" fill="#8d5c2b" />
      <rect x="10" y="4" width="580" height="396" fill={`url(#${id}p)`} />
      <rect width="600" height="410" fill="#1c0a03" opacity=".34" />
    </Piece>
  );
}

function Pocket() {
  const id = useUid();
  const body = "M0,0 L88,128 Q96,138 110,138 H490 Q504,138 512,128 L600,0 V405 Q600,410 595,410 H5 Q0,410 0,405Z";
  return (
    <Piece w={600} h={410}>
      <defs>
        <Texture id={`${id}t`} name="kraft" />
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c6945a" />
          <stop offset="1" stopColor="#a46e35" />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#${id}b)`} />
      <path d="M0,0 L96,136 V410 H0Z M600,0 L504,136 V410 H600Z" fill="#5b3310" opacity=".17" />
      <path d="M96,136 V410 M504,136 V410" stroke="#5b3310" strokeWidth="2" opacity=".4" />
      <path d={body} fill={`url(#${id}t)`} />
      <Twine d="M0,300 H600" />
    </Piece>
  );
}

const FLAP = "M0,0 H600 L520,198 Q513,216 494,216 H106 Q87,216 80,198Z";

function Flap() {
  const id = useUid();
  return (
    <Piece w={600} h={218}>
      <defs>
        <Texture id={`${id}t`} name="kraft" />
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b17b41" />
          <stop offset=".1" stopColor="#cf9f63" />
          <stop offset="1" stopColor="#bd8a4f" />
        </linearGradient>
      </defs>
      <path d={FLAP} transform="translate(0 8)" fill="#2c1404" opacity=".34" />
      <path d={FLAP} fill={`url(#${id}f)`} />
      <path d={FLAP} fill={`url(#${id}t)`} />
      <path d="M22,10 L94,192 Q98,202 110,202 H490 Q502,202 506,192 L578,10" fill="none" stroke="#f2ddb2" strokeWidth="2.500" strokeDasharray="11 8" opacity=".85" />
    </Piece>
  );
}

function FlapInside() {
  const id = useUid();
  return (
    <Piece w={600} h={218}>
      <defs>
        <Plaid id={id} />
      </defs>
      <g transform="translate(0 218) scale(1 -1)">
        <path d={FLAP} fill="#b58248" />
        <path d="M22,0 H578 L506,186 Q500,198 488,198 H112 Q100,198 94,186Z" fill={`url(#${id}p)`} />
        <path d="M0,0 H600 L588,30 H12Z" fill="#000" opacity=".24" />
      </g>
    </Piece>
  );
}

/** Beeswax, dripped straight from the candle and pressed with a sprig of pine. */
function Seal() {
  const id = useUid();
  return (
    <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id={`${id}a`} cx=".36" cy=".3" r=".85">
          <stop offset="0" stopColor="#ffdc83" />
          <stop offset=".45" stopColor="#e0992a" />
          <stop offset="1" stopColor="#94560d" />
        </radialGradient>
      </defs>
      {["translate(2 5)", ""].map((move, i) => (
        <path
          key={i}
          transform={move}
          d="M60,6 C90,4 112,28 111,56 C110,72 104,80 103,92 C102,106 90,108 86,96 C78,110 70,108 66,116 C60,128 48,122 48,110 C22,108 8,86 9,60 C10,30 30,8 60,6z"
          fill={i ? `url(#${id}a)` : "#2c1404"}
          opacity={i ? 1 : 0.34}
        />
      ))}
      <circle cx="60" cy="58" r="37" fill="#a9680f" fillOpacity=".35" stroke="#8d520c" strokeWidth="2" />
      <circle cx="61" cy="59.500" r="37" fill="none" stroke="#ffe6a2" strokeWidth="1.500" opacity=".7" />
      <g stroke="#83490a" strokeWidth="3.200" strokeLinecap="round" fill="none">
        <path d="M60,86 V32 M60,44 l-9,-9 M60,44 l9,-9 M60,55 l-13,-11 M60,55 l13,-11 M60,66 l-15,-12 M60,66 l15,-12 M60,77 l-13,-11 M60,77 l13,-11" />
      </g>
      <path d="M24,44 Q32,20 56,15" fill="none" stroke="#fff6d8" strokeOpacity=".75" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function PaperArt() {
  const id = useUid();
  return (
    <>
      <Ornament className="inset-0 h-full w-full">
        <defs>
          <linearGradient id={`${id}h`}>
            <stop offset="0" stopColor="#5b2a08" stopOpacity=".62" />
            <stop offset=".025" stopColor="#8a4a14" stopOpacity=".34" />
            <stop offset=".11" stopColor="#a8652a" stopOpacity="0" />
            <stop offset=".89" stopColor="#a8652a" stopOpacity="0" />
            <stop offset=".975" stopColor="#8a4a14" stopOpacity=".34" />
            <stop offset="1" stopColor="#5b2a08" stopOpacity=".62" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}h)`} />
      </Ornament>
      {(["top-0", "bottom-0"] as const).map((pos) => (
        <Ornament key={pos} className={`inset-x-0 h-[70px] w-full ${pos}`} viewBox="0 0 100 100" ratio="none">
          <defs>
            <linearGradient id={`${id}${pos[0]}`} x1="0" y1={pos[0] === "t" ? 0 : 1} x2="0" y2={pos[0] === "t" ? 1 : 0}>
              <stop offset="0" stopColor="#5b2a08" stopOpacity=".62" />
              <stop offset=".22" stopColor="#8a4a14" stopOpacity=".3" />
              <stop offset="1" stopColor="#a8652a" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill={`url(#${id}${pos[0]})`} />
        </Ornament>
      ))}
      <Ornament className="top-[min(26px,6cqw)] left-1/2 h-[min(62px,17cqw)] w-[min(220px,60cqw)] -translate-x-1/2" viewBox="0 0 220 62">
        <g stroke="#6b3a14" strokeWidth="1.700" fill="none" strokeLinecap="round">
          <path d="M8,40 Q60,20 104,34 M212,40 Q160,20 116,34" />
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "translate(220 0) scale(-1 1)" : undefined}>
              {Array.from({ length: 13 }, (_, i) => {
                const x = 12 + i * 7;
                const y = n(39 - Math.sin((i / 14) * Math.PI * 0.8) * 11);
                return <path key={i} d={`M${x},${y} l-7,-12 M${x},${y} l-9,9`} />;
              })}
            </g>
          ))}
        </g>
        <circle cx="103" cy="38" r="6" fill="#9c2f1a" />
        <circle cx="117" cy="38" r="6" fill="#9c2f1a" />
        <circle cx="110" cy="28" r="6" fill="#b23a20" />
      </Ornament>
    </>
  );
}

const PaperFoot = () => <div className="h-[96px]" />;

function Overlay({ finale, still }: SceneProps) {
  if (!finale) return null;
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="fade-in absolute inset-x-0 bottom-0 h-1/2" style={{ background: "radial-gradient(70% 70% at 50% 110%, rgba(255,120,30,.55), transparent)" }} />
      {!still && <Particles kind="embers" color="#ff9a3c" className="fade-in" />}
    </div>
  );
}

const kit: DesignKit = { Scene, Front, Inside, Pocket, Flap, FlapInside, Seal, PaperArt, PaperFoot, Overlay };
export default function Fireside({ children }: KitProps) {
  return children(kit);
}
