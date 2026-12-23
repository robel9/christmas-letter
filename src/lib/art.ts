/** Small deterministic helpers for generated artwork: same output on server and phone. */
export function random(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const n = (v: number) => Math.round(v * 10) / 10;

/** One hand-cut pine, standing on (x, y). */
export function pine(x: number, y: number, h: number, r: () => number, tiers = 7): string {
  const w = h * (0.36 + r() * 0.08);
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers;
    const half = (w / 2) * t ** 0.85 * (0.86 + r() * 0.28);
    const half2 = (w / 2) * t ** 0.85 * (0.86 + r() * 0.28);
    const yy = y - h + h * 0.93 * t;
    const notch = i < tiers ? 0.5 : 0.12;
    left.push(`L${n(x - half)},${n(yy)} L${n(x - half * notch)},${n(yy - h * 0.022)}`);
    right.unshift(`L${n(x + half2 * notch)},${n(yy - h * 0.022)} L${n(x + half2)},${n(yy)}`);
  }
  const tr = h * 0.022;
  return `M${n(x)},${n(y - h)} ${left.join(" ")} L${n(x - tr)},${n(y - h * 0.08)} L${n(x - tr)},${n(y)} L${n(x + tr)},${n(y)} L${n(x + tr)},${n(y - h * 0.08)} ${right.join(" ")}Z`;
}

/** A row of pines along a gently rolling line. */
export function forest(seed: number, o: { from: number; to: number; step: number; y: number; roll: number; h: number }): string {
  const r = random(seed);
  const out: string[] = [];
  for (let x = o.from; x < o.to; x += o.step * (0.6 + r() * 0.8)) {
    out.push(pine(x, o.y + Math.sin(x / 170 + seed) * o.roll, o.h * (0.62 + r() * 0.6), r));
  }
  return out.join(" ");
}

/** A rolling hillside filling everything below it. */
export function hill(seed: number, y: number, roll: number, w = 1440, bottom = 920): string {
  const r = random(seed);
  let d = `M-20,${y}`;
  const steps = 6;
  let px = -20;
  let py = y;
  for (let i = 1; i <= steps; i++) {
    const x = (w + 40) * (i / steps) - 20;
    const yy = n(y + (r() - 0.5) * 2 * roll);
    d += ` C${n(px + w / steps / 2)},${n(py)} ${n(x - w / steps / 2)},${yy} ${n(x)},${yy}`;
    px = x;
    py = yy;
  }
  return `${d} L${w + 20},${bottom} L-20,${bottom}Z`;
}

export type Dot = { x: number; y: number; r: number; o: number };
export function scatter(seed: number, count: number, w: number, h: number, min: number, max: number): Dot[] {
  const r = random(seed);
  return Array.from({ length: count }, () => ({ x: n(r() * w), y: n(r() * h), r: n(min + r() ** 3 * (max - min)), o: n(0.3 + r() * 0.7) }));
}

/** An outline with small irregular steps, like a torn or deckled edge. */
export function deckle(seed: number, w: number, h: number, step: number, depth: number): string {
  const r = random(seed);
  const p: string[] = [];
  const j = () => r() * depth;
  for (let x = 0; x < w; x += step) p.push(`${n(x)},${n(j())}`);
  for (let y = 0; y < h; y += step) p.push(`${n(w - j())},${n(y)}`);
  for (let x = w; x > 0; x -= step) p.push(`${n(x)},${n(h - j())}`);
  for (let y = h; y > 0; y -= step) p.push(`${n(j())},${n(y)}`);
  return `M${p.join(" L")}Z`;
}

export const star = (cx: number, cy: number, R: number, r: number, points = 4, turn = -90) =>
  "M" +
  Array.from({ length: points * 2 }, (_, i) => {
    const a = ((turn + (i * 180) / points) * Math.PI) / 180;
    const q = i % 2 ? r : R;
    return `${n(cx + Math.cos(a) * q)},${n(cy + Math.sin(a) * q)}`;
  }).join(" L") +
  "Z";
