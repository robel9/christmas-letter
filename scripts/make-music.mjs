// Renders the background music from scratch into /public/audio.
//
// The melodies are traditional or long out of copyright (Silent Night 1818,
// The First Noel, Greensleeves, Shchedryk 1916, Deck the Halls). "Genna" is an
// original piece in the pentatonic tizita scale. The recordings are synthesised
// here, so there is nothing to license.
//
// Needs ffmpeg. Run with: node scripts/make-music.mjs
import { spawnSync } from "node:child_process";

const SR = 44100;
const SEMI = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
const midi = (n) => { const m = /^([A-G]#?)(\d)$/.exec(n); return 12 * (Number(m[2]) + 1) + SEMI[m[1]]; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);

// ── Instruments: each adds one note into the buffer ──
const partials = (list, attack = 0.002) => (buf, at, f, vol) => {
  for (const [ratio, amp, decay] of list) {
    if (f * ratio > 15000) continue;
    const n = Math.min(buf.length - at, Math.floor(decay * 6 * SR)), w = (2 * Math.PI * f * ratio) / SR;
    for (let i = 0; i < n; i++) buf[at + i] += vol * amp * Math.min(1, i / (attack * SR)) * Math.exp(-i / (decay * SR)) * Math.sin(w * i);
  }
};
const musicBox = partials([[1, 1, 0.75], [2, 0.18, 0.4], [3.01, 0.16, 0.22], [6.2, 0.1, 0.07]]);
const feltPiano = partials([[1, 1, 0.9], [2, 0.32, 0.6], [3, 0.12, 0.4], [4, 0.05, 0.25]], 0.012);
const celesta = partials([[1, 1, 0.9], [4, 0.14, 0.3], [2, 0.08, 0.6], [8.1, 0.04, 0.08]], 0.003);
const pluck = (soft) => (buf, at, f, vol) => {
  const N = Math.round(SR / f), line = Float32Array.from({ length: N }, () => rnd() * 2 - 1);
  for (let k = 0; k < soft; k++) for (let i = 0; i < N; i++) line[i] = (line[i] + line[(i + 1) % N]) / 2;
  let peak = 0; for (const v of line) peak = Math.max(peak, Math.abs(v));
  const n = Math.min(buf.length - at, SR * 4);
  for (let i = 0, p = 0; i < n; i++, p = (p + 1) % N) {
    const v = line[p];
    line[p] = 0.4985 * (v + line[(p + 1) % N]);
    buf[at + i] += (vol * 0.9 * v) / peak;
  }
};
function reverb(x, mix) {
  const out = new Float32Array(x.length);
  for (const [d, g] of [[1557, 0.82], [1617, 0.81], [1491, 0.83], [1422, 0.84], [1277, 0.85], [1356, 0.845]]) {
    const b = new Float32Array(d); let lp = 0;
    for (let i = 0, p = 0; i < x.length; i++, p = (p + 1) % d) { const y = b[p]; lp = y * 0.75 + lp * 0.25; b[p] = x[i] + lp * g; out[i] += y / 6; }
  }
  for (const d of [225, 556, 441]) {
    const b = new Float32Array(d);
    for (let i = 0, p = 0; i < x.length; i++, p = (p + 1) % d) { const y = b[p] - 0.5 * out[i]; b[p] = out[i] + 0.5 * y; out[i] = y; }
  }
  return x.map((v, i) => v * (1 - mix) + out[i] * mix * 1.6);
}

const CH = { C: ["C3", "G3", "E4"], G: ["G2", "D3", "B3"], F: ["F2", "C3", "A3"], Am: ["A2", "E3", "C4"], E: ["E2", "B2", "G#3"], Em: ["E2", "B2", "G3"], Dm: ["D3", "A3", "F4"], O: [] };
const seq = (t) => t.trim().split(/[\s|]+/).filter(Boolean).map((x) => { const [n, d] = x.split(":"); return [n, Number(d ?? 1)]; });

function render(name, { bpm, melody, chords = "", bar = 3, pickup = 0, lead, bass, shift = 0, mix = 0.35, bassVol = 0.3, pattern = [0, 1, 2], events = [] }) {
  const beat = 60 / bpm, notes = [];
  let t = 0.15;
  for (const [n, d] of seq(melody)) { if (n !== "-") notes.push([t + rnd() * 0.012, midi(n) + shift, 0.5 + rnd() * 0.08, lead]); t += d * beat; }
  let c = 0.15 + pickup * beat;
  for (const [ch] of seq(chords)) { if (CH[ch].length) pattern.forEach((p, i) => notes.push([c + (i * bar * beat) / pattern.length + rnd() * 0.015, midi(CH[ch][p]) + shift, bassVol * (i ? 0.7 : 1), bass])); c += bar * beat; }
  for (const [at, n, v, inst] of events) notes.push([0.15 + at * beat, midi(n) + shift, v, inst]);
  const len = Math.ceil((Math.max(t, c) + 3.2) * SR), buf = new Float32Array(len);
  for (const [at, m, v, inst] of notes) inst(buf, Math.floor(at * SR), hz(m), v);
  let wet = reverb(buf, mix), peak = 0;
  for (const v of wet) peak = Math.max(peak, Math.abs(v));
  // Fades are part of the file because iPhones ignore volume set by a page.
  const fi = 1.2 * SR, fo = 2.8 * SR;
  wet = wet.map((v, i) => (v / peak) * 0.62 * Math.min(1, 0.15 + i / fi, 1) * Math.min(1, (len - i) / fo));
  const pcm = Buffer.alloc(len * 2);
  wet.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", SR, "-ac", 1, "-i", "-", "-b:a", "64k", `public/audio/${name}.mp3`], { input: pcm, maxBuffer: 1e9 });
  if (r.status) throw new Error(String(r.stderr));
  console.log(name, (len / SR).toFixed(1) + "s");
}

render("midnight-snow", {
  bpm: 88, lead: musicBox, bass: musicBox, shift: 0, mix: 0.45,
  melody: `G5:1.5 A5:.5 G5 E5:3 | G5:1.5 A5:.5 G5 E5:3 | D6:2 D6 B5:3 | C6:2 C6 G5:3 | A5:2 A5 C6:1.5 B5:.5 A5 | G5:1.5 A5:.5 G5 E5:3
    | A5:2 A5 C6:1.5 B5:.5 A5 | G5:1.5 A5:.5 G5 E5:3 | D6:2 D6 F6:1.5 D6:.5 B5 | C6:3 E6:3 | C6 G5 E5 G5:1.5 F5:.5 D5 | C5:6`,
  chords: "C C C C G G C C F F C C F F C C G G C C C G C C",
});
render("classic-post", {
  bpm: 92, lead: feltPiano, bass: feltPiano, pickup: 1, mix: 0.3, bassVol: 0.34,
  melody: `E5:.5 D5:.5 | C5:1.5 D5:.5 E5:.5 F5:.5 | G5:2 A5:.5 B5:.5 | C6 B5 A5 | G5:2 A5:.5 B5:.5 | C6 B5 A5 | G5 A5 B5 | C6 G5 F5 | E5:2
    E5:.5 D5:.5 | C5:1.5 D5:.5 E5:.5 F5:.5 | G5:2 A5:.5 B5:.5 | C6 B5 A5 | G5:2 A5:.5 B5:.5 | C6 B5 A5 | G5 A5 B5 | C6 G5 F5 | E5:2
    E5:.5 D5:.5 | C5:1.5 D5:.5 E5:.5 F5:.5 | G5:2 C6:.5 B5:.5 | A5:2 A5 | G5:3 | C6 B5 A5 | G5 A5 B5 | C6 G5 F5 | E5:3`,
  chords: "C C F C F G F C  C C F C F G F C  C Em F C Am G F C",
});
render("fireside", {
  bpm: 108, lead: pluck(3), bass: pluck(5), pickup: 1, mix: 0.25, bassVol: 0.42, shift: -5,
  melody: `A4 | C5:2 D5 | E5:1.5 F5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:2 A4 | A4:1.5 G#4:.5 A4 | B4:2 G#4 | E4:2 A4 | C5:2 D5 | E5:1.5 F5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:1.5 B4:.5 A4 | G#4:1.5 F#4:.5 G#4 | A4:3 | A4:3
    | G5:3 | G5:1.5 F#5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:2 A4 | A4:1.5 G#4:.5 A4 | B4:2 G#4 | E4:3 | G5:3 | G5:1.5 F#5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:1.5 B4:.5 A4 | G#4:1.5 F#4:.5 G#4 | A4:3 | A4:3`,
  chords: "Am Am G G Am Am E E Am Am G G Am E Am Am C C G G Am Am E E C C G G Am E Am Am",
});
{
  const k = pluck(1), low = pluck(4), ev = [];
  for (let b = 0; b < 24; b++) { ev.push([b * 3, b % 4 === 3 ? "G2" : "C3", 0.4, low], [b * 3 + 1, "G3", 0.16, low], [b * 3 + 2, b % 2 ? "A3" : "C4", 0.2, low]); }
  render("genna", {
    bpm: 84, lead: k, bass: low, mix: 0.34, events: ev, shift: 0,
    melody: `C5:2 D5 | E5:1.5 G5:.5 E5 | D5:1 E5:.5 D5:.5 C5 | D5:3 | E5:2 G5 | A5:1.5 G5:.5 E5 | G5:.5 E5:.5 D5 C5 | C5:3
      | G5:2 A5 | C6:1.5 A5:.5 G5 | A5:.5 G5:.5 E5 G5 | A5:3 | C6:1 A5 G5 | E5:1.5 G5:.5 E5 | D5:.5 E5:.5 D5 C5 | D5:3
      | E5:1.5 D5:.5 C5 | A4:2 C5 | D5:.5 E5:.5 G5 E5 | D5:3 | C5:1 D5 E5 | G5:.5 E5:.5 D5 C5 | A4:1.5 C5:.5 D5 | C5:3`,
  });
}
{
  const ev = [], bassline = ["A3", "G3", "F3", "E3"];
  for (let b = 4; b < 24; b++) ev.push([b * 3, bassline[b % 4], 0.34, celesta]);
  for (let b = 8; b < 20; b++) ev.push([b * 3, ["E5", "E5", "D5", "D5"][b % 4], 0.26, celesta], [b * 3 + 2, ["C5", "D5", "C5", "B4"][b % 4], 0.2, celesta]);
  for (let b = 12; b < 16; b++) ev.push([b * 3, "E6", 0.2, celesta], [b * 3 + 1, "D6", 0.14, celesta], [b * 3 + 1.5, "E6", 0.14, celesta], [b * 3 + 2, "C6", 0.16, celesta]);
  render("golden-night", { bpm: 126, lead: celesta, bass: celesta, mix: 0.45, events: ev, melody: Array(24).fill("C6 B5:.5 C6:.5 A5").join(" ") + " A5:3" });
}
render("paper-village", {
  bpm: 132, lead: musicBox, bass: pluck(6), bar: 2, pattern: [0, 2], mix: 0.25, bassVol: 0.3,
  melody: `G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5 B4 C5:2 | G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5 B4 C5:2
    | D5:1.5 E5:.5 F5 D5 | E5:1.5 F5:.5 G5 D5 | E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 | B5 A5 G5:2 | G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 | E5 D5 C5:2
    | G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 | E5 D5 C5:2`,
  chords: "C G C C G C G C  C G C C G C G C  G G C G C C G G  C G C C F C G C  C G C C F C G C",
});
