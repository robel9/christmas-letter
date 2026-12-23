import { n } from "@/lib/art";

/** A sheet of cut paper: its shadow, its body, and the pale cut edge. */
export function Cut({ d, fill, lift = 7, edge = "#ffffff" }: { d: string; fill: string; lift?: number; edge?: string }) {
  return (
    <>
      <path d={d} transform={`translate(${n(lift * 0.5)} ${lift})`} fill="#0b2233" opacity=".2" />
      <path d={d} transform={`translate(${n(lift * 0.25)} ${n(lift * 0.5)})`} fill="#0b2233" opacity=".2" />
      <path d={d} fill={fill} stroke={edge} strokeOpacity=".5" strokeWidth="1.200" />
    </>
  );
}

export const LIT = "#ffd34d";
export type House = { x: number; w: number; h: number; roof: number; wall: string; top: string; chimney?: boolean };

/** `order` staggers the windows so the village wakes up house by house. */
export function PaperHouse({ x, y, w, h, roof, wall, top, chimney, lit, order, still }: House & { y: number; lit?: boolean; order: number; still?: boolean }) {
  const cols = w > 74 ? 3 : 2;
  const rows = h > 78 ? 2 : 1;
  const ww = 13;
  const gap = (w - cols * ww) / (cols + 1);
  const panes = Array.from({ length: cols * rows }, (_, i) => ({ px: gap + (i % cols) * (ww + gap), py: -h + 14 + Math.floor(i / cols) * 32 }));
  const on = (i: number) => ({ opacity: lit ? 1 : 0, style: { transition: still ? undefined : `opacity .35s ease-out ${n(0.15 + order * 0.34 + i * 0.13)}s` } });
  return (
    <g transform={`translate(${x} ${y})`}>
      {chimney && <Cut d={`M${w * 0.66},${-h - roof * 0.28} V${-h - roof - 6} h14 V${-h - roof * 0.1}Z`} fill={wall} lift={3} />}
      <Cut d={`M0,2 V${-h} H${w} V2Z`} fill={wall} lift={6} />
      <Cut d={`M-9,${-h + 3} L${w / 2},${-h - roof} L${w + 9},${-h + 3}Z`} fill={top} lift={5} />
      <path
        d={`M${n(w * 0.17)},${n(-h - roof * 0.42)} L${w / 2},${-h - roof - 2} L${n(w * 0.83)},${n(-h - roof * 0.42)} q-7,9 -13,1 q-6,10 -13,0 q-7,9 -13,0 q-5,8 ${n(-w * 0.66 + 39)},-1z`}
        fill="#fff"
      />
      <path d={`M${w / 2 - 8},2 v-21 q8,-10 16,0 v21z`} fill="#17354a" opacity=".75" />
      {panes.map((p, i) => (
        <g key={i} transform={`translate(${n(p.px)} ${n(p.py)})`}>
          <rect width={ww} height="17" fill="#17354a" />
          <rect width={ww} height="17" fill={LIT} {...on(i)} />
          <path d={`M${ww / 2},0 v17 M0,8.500 h${ww}`} stroke={wall} strokeWidth="1.800" />
        </g>
      ))}
    </g>
  );
}

export const PaperTree = ({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-3.500" y={-h * 0.2} width="7" height={h * 0.2 + 2} fill="#7a4a2c" />
    {[0.62, 0.38, 0.14].map((k, i) => (
      <Cut key={k} d={`M${n(-h * (0.17 + i * 0.05))},${n(-h * k)} L0,${n(-h * (k + 0.4 - i * 0.02))} L${n(h * (0.17 + i * 0.05))},${n(-h * k)}Z`} fill={fill} lift={3} />
    )).reverse()}
  </g>
);

export const RED = "#d5513c";
export const TEAL = "#2f8f8b";
export const OCHRE = "#e9a83a";
export const PINK = "#e58f86";
export const BLUE = "#4a7fa5";
