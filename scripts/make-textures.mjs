// Generates the tiling, transparent paper textures in /public/textures.
// Run with: node scripts/make-textures.mjs
import sharp from "sharp";

let seed = 7;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const S = 256;
const mod = (n) => ((n % S) + S) % S;

// Periodic value noise, so every tile meets its neighbour without a seam.
function noise(cells) {
  const g = Array.from({ length: cells * cells }, rnd);
  const at = (x, y) => g[(((y % cells) + cells) % cells) * cells + (((x % cells) + cells) % cells)];
  const f = (t) => t * t * (3 - 2 * t);
  return (px, py) => {
    const x = (px / S) * cells, y = (py / S) * cells;
    const x0 = Math.floor(x), y0 = Math.floor(y), u = f(x - x0), v = f(y - y0);
    const a = at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u;
    const b = at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u;
    return a * (1 - v) + b * v - 0.5;
  };
}
async function write(name, height, strength) {
  const buf = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const v = height[y * S + x], i = (y * S + x) * 4;
      const light = v > 0 ? 255 : 0;
      buf[i] = light; buf[i + 1] = light; buf[i + 2] = light;
      buf[i + 3] = Math.min(255, Math.abs(v) * strength * 255);
    }
  await sharp(buf, { raw: { width: S, height: S, channels: 4 } }).webp({ quality: 60, alphaQuality: 70 }).toFile(`public/textures/${name}.webp`);
}
function fibres(h, count, len, amount) {
  for (let i = 0; i < count; i++) {
    let x = rnd() * S, y = rnd() * S, a = rnd() * Math.PI * 2;
    const s = (rnd() > 0.5 ? 1 : -1) * amount * (0.4 + rnd());
    for (let k = 0; k < len; k++) {
      x += Math.cos(a); y += Math.sin(a); a += (rnd() - 0.5) * 0.35;
      h[mod(Math.round(y)) * S + mod(Math.round(x))] += s;
    }
  }
}
{
  const a = noise(4), b = noise(16), c = noise(64), h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) h[y * S + x] = a(x, y) * 0.35 + b(x, y) * 0.35 + c(x, y) * 0.5 + (rnd() - 0.5) * 0.5;
  fibres(h, 90, 26, 0.35);
  await write("paper", h, 0.16);
}
{
  const a = noise(6), b = noise(32), h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) h[y * S + x] = a(x, y) * 0.6 + b(x, y) * 0.5 + (rnd() - 0.5) * 0.7;
  fibres(h, 260, 18, 0.7);
  await write("kraft", h, 0.24);
}
{
  // Hand-woven cotton: warp and weft threads of slightly uneven thickness.
  const a = noise(8), h = new Float32Array(S * S);
  const row = Array.from({ length: 64 }, () => 0.7 + rnd() * 0.6), col = Array.from({ length: 64 }, () => 0.7 + rnd() * 0.6);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const cx = x >> 2, cy = y >> 2, over = (cx + cy) % 2 === 0;
      const t = over ? Math.sin((((y % 4) + 0.5) / 4) * Math.PI) * row[cy] : Math.sin((((x % 4) + 0.5) / 4) * Math.PI) * col[cx];
      h[y * S + x] = (t - 0.62) * 0.9 + a(x, y) * 0.35 + (rnd() - 0.5) * 0.25;
    }
  await write("cotton", h, 0.2);
}
