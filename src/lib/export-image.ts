import type { DesignConfig } from "@/designs/types";
import { graphemes } from "./text";

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image"));
    img.src = src;
  });

/**
 * Draws the letter onto a canvas exactly as it is laid out on screen: paper,
 * then ornaments, then every word at its own position. Done by hand instead of
 * with a DOM-to-image library because those fail in many in-app browsers.
 */
export async function letterToImage(paper: HTMLElement, config: DesignConfig): Promise<Blob> {
  await document.fonts.ready;
  const box = paper.getBoundingClientRect();
  // Stay inside the canvas limits of older iPhones (about 16 million pixels).
  const margin = 26;
  const W = box.width + margin * 2;
  const H = box.height + margin * 2;
  const scale = Math.min(Math.max(2, 1080 / W), Math.sqrt(15_000_000 / (W * H)), 16_000 / H);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.scale(scale, scale);
  ctx.fillStyle = config.background;
  ctx.fillRect(0, 0, W, H);
  ctx.translate(margin, margin);

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.45)";
  ctx.shadowBlur = 18 * scale;
  ctx.shadowOffsetY = 6 * scale;
  ctx.fillStyle = config.paper.color;
  ctx.fillRect(0, 0, box.width, box.height);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, box.width, box.height);
  ctx.clip();
  try {
    const tile = ctx.createPattern(await loadImage(`/textures/${config.paper.texture}.webp`), "repeat");
    if (tile) {
      tile.setTransform(new DOMMatrix().scale(200 / 256));
      ctx.fillStyle = tile;
      ctx.fillRect(0, 0, box.width, box.height);
    }
  } catch {
    // The letter is still complete without the paper grain.
  }

  for (const svg of paper.querySelectorAll<SVGSVGElement>("svg[data-ornament]")) {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const copy = svg.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    if (!copy.hasAttribute("viewBox")) copy.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
    copy.setAttribute("width", String(r.width * scale));
    copy.setAttribute("height", String(r.height * scale));
    copy.removeAttribute("class");
    copy.removeAttribute("style");
    const source = new XMLSerializer().serializeToString(copy);
    const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`);
    ctx.drawImage(img, r.left - box.left, r.top - box.top, r.width, r.height);
  }
  ctx.restore();

  for (const block of paper.querySelectorAll<HTMLElement>("[data-text]")) drawText(ctx, block, box);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), "image/jpeg", 0.92),
  );
}

function drawText(ctx: CanvasRenderingContext2D, block: HTMLElement, box: DOMRect) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement;
    if (!parent || !node.data.trim()) continue;
    const style = getComputedStyle(parent);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fillStyle = style.color;
    ctx.textBaseline = "alphabetic";

    // Group characters by the visual line they landed on.
    let run = "";
    let runBox: DOMRect | null = null;
    const flush = () => {
      if (run.trim() && runBox) {
        const m = ctx.measureText(run);
        const ascent = m.fontBoundingBoxAscent ?? runBox.height * 0.78;
        const descent = m.fontBoundingBoxDescent ?? runBox.height * 0.22;
        const y = runBox.top - box.top + (runBox.height - ascent - descent) / 2 + ascent;
        ctx.fillText(run, runBox.left - box.left, y);
      }
      run = "";
      runBox = null;
    };
    range.selectNodeContents(node);
    const whole = range.getClientRects();
    if (whole.length === 1) {
      run = node.data;
      runBox = whole[0];
      flush();
      continue;
    }
    let offset = 0;
    for (const g of graphemes(node.data)) {
      range.setStart(node, offset);
      range.setEnd(node, offset + g.length);
      offset += g.length;
      const r = range.getBoundingClientRect();
      if (runBox && Math.abs(r.top - (runBox as DOMRect).top) > r.height * 0.5) flush();
      if (!runBox) {
        if (!g.trim()) continue;
        runBox = r;
      }
      run += g;
    }
    flush();
  }
}
