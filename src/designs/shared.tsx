import { useId, type ReactNode } from "react";
import { n, random } from "@/lib/art";

/** A prefix for gradient and clip ids, unique per drawing on the page. */
export const useUid = () => useId().replace(/[^\w]/g, "");

/** A full-bleed illustration, anchored to the bottom and cropped at the sides. */
export function Backdrop({ children, align = "xMidYMax" }: { children: ReactNode; align?: "xMidYMax" | "xMidYMin" | "xMidYMid" }) {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio={`${align} slice`} aria-hidden>
      {children}
    </svg>
  );
}

/** One piece of an envelope, stretched over its box. */
export function Piece({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg className="absolute inset-0 block h-full w-full" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      {children}
    </svg>
  );
}

/** Paper texture as an SVG fill. Not for PaperArt: exported images add it separately. */
export function Texture({ id, name, size = 170 }: { id: string; name: "paper" | "kraft" | "cotton"; size?: number }) {
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
      <image href={`/textures/${name}.webp`} width={size} height={size} />
    </pattern>
  );
}

/** A poured wax blob with a pressed centre. `mark` is drawn as if stamped into it. */
export function WaxSeal({ seed, base, dark, light, mark }: { seed: number; base: string; dark: string; light: string; mark: (fill: string) => ReactNode }) {
  const id = useUid();
  const r = random(seed);
  const bumps = Array.from({ length: 11 }, () => 51 + r() * 8);
  const pt = (i: number, k = 1) => {
    const a = (i / 11) * Math.PI * 2;
    const q = bumps[((i % 11) + 11) % 11] * k;
    return [n(60 + Math.cos(a) * q), n(60 + Math.sin(a) * q)];
  };
  let d = "";
  for (let i = 0; i < 11; i++) {
    const [x, y] = pt(i);
    const [nx, ny] = pt(i + 1);
    const mx = n((x + nx) / 2);
    const my = n((y + ny) / 2);
    d += i ? ` Q${x},${y} ${mx},${my}` : `M${mx},${my}`;
  }
  const [x0, y0] = pt(0);
  d += ` Q${x0},${y0} ${n((x0 + pt(1)[0]) / 2)},${n((y0 + pt(1)[1]) / 2)}Z`;
  return (
    <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id={`${id}a`} cx=".34" cy=".28" r=".85">
          <stop offset="0" stopColor={light} />
          <stop offset=".38" stopColor={base} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
      </defs>
      <path d={d} transform="translate(1.500 5)" fill="#000" opacity=".28" />
      <path d={d} fill={`url(#${id}a)`} />
      <path d={d} fill="none" stroke={light} strokeOpacity=".35" strokeWidth="1.2" transform="translate(60 60) scale(.955) translate(-60 -60)" />
      <circle cx="60" cy="60" r="39" fill={dark} fillOpacity=".34" stroke={`url(#${id}b)`} strokeWidth="2.600" />
      <g transform="translate(-1 -1.300)">{mark(dark)}</g>
      <g transform="translate(1 1.200)" opacity=".75">{mark(light)}</g>
      {mark(base)}
      <path d="M24,44 Q32,20 58,14" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3.500" strokeLinecap="round" />
    </svg>
  );
}

/** Full-size ornament on the letter paper. Coordinates are real pixels. */
export function Ornament({ className, viewBox, ratio = "xMidYMid meet", children }: { className: string; viewBox?: string; ratio?: string; children: ReactNode }) {
  return (
    <svg data-ornament aria-hidden className={`pointer-events-none absolute ${className}`} viewBox={viewBox} preserveAspectRatio={viewBox ? ratio : undefined}>
      {children}
    </svg>
  );
}
