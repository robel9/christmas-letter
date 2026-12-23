"use client";

import type { ReactNode } from "react";
import { Particles } from "@/components/Particles";
import { forest, hill, scatter } from "@/lib/art";
import { Backdrop, Ornament, Piece, Texture, useUid, WaxSeal } from "../shared";
import type { DesignKit, KitProps, SceneProps } from "../types";

const stars = scatter(3, 170, 1440, 560, 0.6, 2.4);
const back = forest(12, { from: -20, to: 1460, step: 30, y: 716, roll: 14, h: 160 });
const middle = forest(33, { from: -20, to: 1460, step: 48, y: 838, roll: 8, h: 262 });
const nearLeft = forest(8, { from: -60, to: 560, step: 92, y: 912, roll: 14, h: 370 });
const nearRight = forest(17, { from: 900, to: 1500, step: 92, y: 912, roll: 14, h: 380 });
const snowBack = hill(6, 700, 16);
const snowFront = hill(15, 812, 20);

function Scene({ still }: SceneProps) {
  const id = useUid();
  return (
    <>
      <Backdrop>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#060c1d" />
            <stop offset=".5" stopColor="#10204a" />
            <stop offset=".8" stopColor="#3a5588" />
          </linearGradient>
          <radialGradient id={`${id}h`}>
            <stop offset="0" stopColor="#dfe9ff" stopOpacity=".5" />
            <stop offset=".35" stopColor="#a9c1f0" stopOpacity=".16" />
            <stop offset="1" stopColor="#a9c1f0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}m`} cx=".4" cy=".38" r=".7">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#c3cfe6" />
          </radialGradient>
          <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fa8d4" />
            <stop offset="1" stopColor="#33497a" />
          </linearGradient>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c7d6f0" />
            <stop offset="1" stopColor="#5872a6" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill={`url(#${id}s)`} />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#e9f0ff" opacity={s.o} className={!still && i % 9 === 0 ? "twinkle" : undefined} style={{ animationDelay: `${(i % 7) * 0.6}s` }} />
        ))}
        <circle cx="826" cy="150" r="300" fill={`url(#${id}h)`} />
        <circle cx="826" cy="150" r="56" fill={`url(#${id}m)`} />
        <g fill="#aebcd8" opacity=".42">
          <circle cx="808" cy="136" r="11" />
          <circle cx="838" cy="166" r="15" />
          <circle cx="848" cy="128" r="6" />
          <circle cx="812" cy="172" r="6" />
        </g>
        <path d={back} fill="#2b4273" />
        <path d={snowBack} fill={`url(#${id}f)`} />
        <path d={middle} transform="translate(3 -2)" fill="#7f9bcd" opacity=".55" />
        <path d={middle} fill="#14244a" />
        <path d={snowFront} fill={`url(#${id}g)`} />
        <path d="M700,912 C716,870 790,862 770,832 C756,812 800,806 806,796" fill="none" stroke="#8ea6d2" strokeWidth="13" strokeLinecap="round" opacity=".6" />
        <path d={nearLeft} transform="translate(4 -3)" fill="#8ba6d8" opacity=".5" />
        <path d={nearRight} transform="translate(-4 -3)" fill="#a9c1ee" opacity=".6" />
        <path d={`${nearLeft} ${nearRight}`} fill="#0a1329" />
      </Backdrop>
      {!still && <Particles kind="snow" color="#eef4ff" />}
    </>
  );
}

const ridge = forest(5, { from: -20, to: 620, step: 34, y: 402, roll: 5, h: 92 });

function Front({ children }: { children: ReactNode }) {
  const id = useUid();
  return (
    <>
      <Piece w={600} h={400}>
        <defs>
          <Texture id={`${id}t`} name="paper" />
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#24375f" />
            <stop offset="1" stopColor="#14213f" />
          </linearGradient>
          <radialGradient id={`${id}m`} cx=".4" cy=".35">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#b9c6de" />
          </radialGradient>
        </defs>
        <rect width="600" height="400" fill={`url(#${id}b)`} />
        <path d={ridge} fill="#1b2c52" transform="translate(0 -14)" />
        <path d={ridge} fill="#0e1933" />
        <circle cx="520" cy="76" r="30" fill={`url(#${id}m)`} />
        <circle cx="533" cy="68" r="27" fill="#1f3158" />
        <g fill="#c6d3ea">
          {[[70, 52, 1.6], [130, 84, 1.1], [214, 44, 1.5], [330, 70, 1.2], [410, 40, 1.7], [456, 120, 1.2], [560, 150, 1.4], [44, 130, 1.2]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
        <rect x="13" y="13" width="574" height="374" fill="none" stroke="#b9c8e2" strokeWidth="1.400" opacity=".7" />
        <rect width="600" height="400" fill={`url(#${id}t)`} opacity=".8" />
      </Piece>
      <div className="absolute inset-x-[9%] top-[16%] bottom-[24%] flex flex-col justify-center text-center">{children}</div>
    </>
  );
}

function Sky({ id }: { id: string }) {
  return (
    <pattern id={`${id}k`} width="120" height="96" patternUnits="userSpaceOnUse">
      <rect width="120" height="96" fill="#aebcd4" />
      <g stroke="#30456f" strokeWidth="1" fill="#30456f">
        <path d="M14,20 L46,34 L64,14 L98,30 M30,74 L58,62 L88,80 L112,66" fill="none" opacity=".75" />
        {[[14, 20], [46, 34], [64, 14], [98, 30], [30, 74], [58, 62], [88, 80], [112, 66]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 2 : 3.2} />
        ))}
      </g>
    </pattern>
  );
}

function Inside() {
  const id = useUid();
  return (
    <Piece w={600} h={400}>
      <defs>
        <Sky id={id} />
      </defs>
      <rect width="600" height="400" fill="#14213f" />
      <rect x="8" y="4" width="584" height="388" fill={`url(#${id}k)`} />
      <rect width="600" height="400" fill="#050a18" opacity=".36" />
    </Piece>
  );
}

function Pocket() {
  const id = useUid();
  const body = "M0,0 C100,32 170,200 300,200 C430,200 500,32 600,0 V400 H0Z";
  return (
    <Piece w={600} h={400}>
      <defs>
        <Texture id={`${id}t`} name="paper" />
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#263a66" />
          <stop offset="1" stopColor="#14213f" />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#${id}b)`} />
      <path d={ridge} fill="#1a2a4f" transform="translate(0 -12)" />
      <path d={ridge} fill="#0f1b37" />
      <path d="M0,0 C100,32 170,200 300,200 C430,200 500,32 600,0" fill="none" stroke="#c3d0e8" strokeWidth="1.600" opacity=".6" />
      <path d={body} fill={`url(#${id}t)`} opacity=".8" />
    </Piece>
  );
}

const FLAP = "M0,0 H600 C500,40 430,250 300,250 C170,250 100,40 0,0Z";

function Flap() {
  const id = useUid();
  return (
    <Piece w={600} h={250}>
      <defs>
        <Texture id={`${id}t`} name="paper" />
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2d55" />
          <stop offset="1" stopColor="#30477a" />
        </linearGradient>
      </defs>
      <path d={FLAP} transform="translate(0 8)" fill="#02050f" opacity=".45" />
      <path d={FLAP} fill={`url(#${id}f)`} />
      <path d={FLAP} fill={`url(#${id}t)`} opacity=".8" />
      <path d="M26,0 C118,48 184,232 300,232 C416,232 482,48 574,0" fill="none" stroke="#ccd8ee" strokeWidth="1.600" opacity=".75" />
    </Piece>
  );
}

function FlapInside() {
  const id = useUid();
  return (
    <Piece w={600} h={250}>
      <defs>
        <Sky id={id} />
      </defs>
      <g transform="translate(0 250) scale(1 -1)">
        <path d={FLAP} fill="#1d2d55" />
        <path d="M36,0 C126,52 188,226 300,226 C412,226 474,52 564,0Z" fill={`url(#${id}k)`} />
        <path d="M0,0 H600 C586,8 570,18 556,32 H44 C30,18 14,8 0,0Z" fill="#000" opacity=".24" />
      </g>
    </Piece>
  );
}

const crystal = (fill: string) => (
  <g stroke={fill} strokeWidth="3.400" strokeLinecap="round" fill="none">
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <path key={a} d="M60,60 V31 M60,46 l-7,-7 M60,46 l7,-7 M60,37 l-4.500,-4.500 M60,37 l4.500,-4.500" transform={`rotate(${a} 60 60)`} />
    ))}
  </g>
);

const Seal = () => <WaxSeal seed={9} base="#a9b5c9" dark="#5b6880" light="#f1f5fc" mark={crystal} />;

const paperRidge = forest(27, { from: -20, to: 660, step: 25, y: 132, roll: 6, h: 78 });
const paperRidgeFar = forest(41, { from: -20, to: 660, step: 20, y: 118, roll: 8, h: 56 });

function PaperArt() {
  const id = useUid();
  const corner = (
    <g stroke="#c4d2ea" strokeWidth="1.100" fill="none" strokeLinecap="round">
      <path d="M2,58 V2 H58 M2,2 L40,40 M12,12 v13 M12,12 h13 M21,21 v14 M21,21 h14 M30,30 v10 M30,30 h10 M2,30 l7,-7 M2,44 l6,-6 M30,2 l-7,7 M44,2 l-6,6" />
      <circle cx="42" cy="42" r="1.800" fill="#c4d2ea" />
    </g>
  );
  return (
    <>
      <Ornament className="inset-0 h-full w-full" viewBox="0 0 100 100" ratio="none">
        <defs>
          <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2d447a" stopOpacity=".75" />
            <stop offset=".5" stopColor="#15233f" stopOpacity="0" />
            <stop offset="1" stopColor="#3a5588" stopOpacity=".55" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id}n)`} />
      </Ornament>
      <Ornament className="inset-[13px] h-[calc(100%-26px)] w-[calc(100%-26px)]">
        <rect x=".5" y=".5" width="99.800%" height="99.900%" fill="none" stroke="#b7c6e2" strokeOpacity=".55" />
      </Ornament>
      <Ornament className="top-[13px] left-[13px] h-[60px] w-[60px]" viewBox="0 0 60 60">
        {corner}
      </Ornament>
      <Ornament className="bottom-0 left-0 h-[132px] w-full" viewBox="0 0 640 132" ratio="xMidYMax slice">
        <path d={paperRidgeFar} fill="#2b4170" />
        <path d={paperRidge} fill="#0b152c" />
        <path d="M0,132 V124 Q160,112 320,122 T640,118 V132Z" fill="#b9c9e6" />
      </Ornament>
    </>
  );
}

const PaperFoot = () => <div className="h-[176px]" />;

function Overlay({ finale, still }: SceneProps) {
  if (!finale || still) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <span className="shooting-star" style={{ top: "8%" }} />
      <span className="shooting-star shooting-star-late" style={{ top: "26%" }} />
    </div>
  );
}

const kit: DesignKit = { Scene, Front, Inside, Pocket, Flap, FlapInside, Seal, PaperArt, PaperFoot, Overlay };
export default function MidnightSnow({ children }: KitProps) {
  return children(kit);
}
