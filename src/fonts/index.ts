import localFont from "next/font/local";

/*
 * All fonts are open source (SIL Open Font License, Special Elite: Apache 2.0)
 * and stored in the project, so builds never depend on a font server.
 *
 * Only the interface fonts are preloaded. Handwriting, Ethiopic and per-design
 * fonts are downloaded by the browser when a page actually uses them.
 *
 * Handwriting faces are visually small, so the Ethiopic face paired with each
 * one is scaled down (size-adjust) to sit at the same height on the line.
 * (Next reads these options at build time, so they must be written out in full.)
 */
// ── Interface ────────────────────────────────────────────────────────────
const display = localFont({
  src: "./files/young-serif-latin-400-normal.woff2",
  variable: "--f-display",
  weight: "400",
  display: "swap",
});
const body = localFont({
  src: [
    { path: "./files/alegreya-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./files/alegreya-sans-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--f-body",
  display: "swap",
});
const ethiopic = localFont({
  src: [
    { path: "./files/noto-serif-ethiopic-ethiopic-400-normal.woff2", weight: "400" },
    { path: "./files/noto-serif-ethiopic-ethiopic-700-normal.woff2", weight: "700" },
  ],
  variable: "--f-ethiopic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+1200-139F, U+2D80-2DDF, U+AB00-AB2F, U+1E7E0-1E7FF" },
    { prop: "size-adjust", value: "90%" },
  ],
});

// ── Handwriting (Latin + the Ethiopic face it is paired with) ────────────
const handQuick = localFont({
  src: "./files/caveat-latin-500-normal.woff2",
  variable: "--f-quick",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const handPen = localFont({
  src: "./files/la-belle-aurore-latin-400-normal.woff2",
  variable: "--f-pen",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const handFormal = localFont({
  src: "./files/great-vibes-latin-400-normal.woff2",
  variable: "--f-formal",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const quickEthiopic = localFont({
  src: "./files/noto-sans-ethiopic-ethiopic-400-normal.woff2",
  variable: "--f-quick-et",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+1200-139F, U+2D80-2DDF, U+AB00-AB2F, U+1E7E0-1E7FF" },
    { prop: "size-adjust", value: "74%" },
  ],
});
const penEthiopic = localFont({
  src: "./files/abyssinica-sil-ethiopic-400-normal.woff2",
  variable: "--f-pen-et",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+1200-139F, U+2D80-2DDF, U+AB00-AB2F, U+1E7E0-1E7FF" },
    { prop: "size-adjust", value: "88%" },
  ],
});
const formalEthiopic = localFont({
  src: "./files/noto-serif-ethiopic-ethiopic-400-normal.woff2",
  variable: "--f-formal-et",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+1200-139F, U+2D80-2DDF, U+AB00-AB2F, U+1E7E0-1E7FF" },
    { prop: "size-adjust", value: "74%" },
  ],
});

// ── One accent face per letter design ────────────────────────────────────
const accentMidnight = localFont({
  src: "./files/poiret-one-latin-400-normal.woff2",
  variable: "--f-midnight",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const accentClassic = localFont({
  src: "./files/special-elite-latin-400-normal.woff2",
  variable: "--f-classic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const accentFireside = localFont({
  src: "./files/berkshire-swash-latin-400-normal.woff2",
  variable: "--f-fireside",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const accentGenna = localFont({
  src: "./files/marcellus-latin-400-normal.woff2",
  variable: "--f-genna",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const accentGolden = localFont({
  src: "./files/bodoni-moda-latin-500-normal.woff2",
  variable: "--f-golden",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const accentVillage = localFont({
  src: "./files/londrina-solid-latin-400-normal.woff2",
  variable: "--f-village",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const fontVariables = [
  display,
  body,
  ethiopic,
  handQuick,
  handPen,
  handFormal,
  quickEthiopic,
  penEthiopic,
  formalEthiopic,
  accentMidnight,
  accentClassic,
  accentFireside,
  accentGenna,
  accentGolden,
  accentVillage,
]
  .map((f) => f.variable)
  .join(" ");
