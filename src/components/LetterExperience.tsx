"use client";

import { useAnimate } from "motion/react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { designs } from "@/designs/catalog";
import { DesignLoader } from "@/designs/kits";
import type { DesignConfig, DesignKit } from "@/designs/types";
import { useI18n } from "@/i18n/I18nProvider";
import { fill } from "@/i18n/translations";
import type { Letter } from "@/lib/letter";
import { useReducedMotion } from "@/lib/device";
import { startWriting, type Writing } from "@/lib/writing";
import { Envelope } from "./Envelope";
import { BlankPaper, formatDate, LetterPaper, paperSurface } from "./LetterPaper";
import { SaveImage } from "./SaveImage";
import { useMusic } from "./useMusic";

type Content = Omit<Letter, "id" | "language">;
type Props = {
  letter: Content;
  /** Extra links under the letter, such as reporting it. */
  footer?: ReactNode;
  /** Shown at the end on the receiver's page. */
  onReply?: () => void;
  /** Room to keep free at the bottom, for the bar in the sender's preview. */
  bottomInset?: number;
};

/** The whole gift: a sealed envelope that opens into the letter. */
export function LetterExperience(props: Props) {
  const [round, setRound] = useState(0);
  return (
    <DesignLoader id={props.letter.designId}>
      {(kit) => <Play key={round} {...props} kit={kit} replay={() => setRound((r) => r + 1)} />}
    </DesignLoader>
  );
}

type Stage = "sealed" | "opening" | "writing" | "written";
type Sheet = { left: number; top: number; width: number; height: number };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const EASE_OUT = [0.22, 0.8, 0.3, 1] as const;
const EASE_IN_OUT = [0.6, 0.05, 0.25, 1] as const;

function Play({ letter, footer, onReply, bottomInset = 0, kit, replay }: Props & { kit: DesignKit; replay: () => void }) {
  const { t, lang } = useI18n();
  const config = designs[letter.designId];
  const reduced = useReducedMotion();
  const music = useMusic(config.audio, letter.musicEnabled);

  const [stage, setStage] = useState<Stage>("sealed");
  const [finale, setFinale] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [scope, animate] = useAnimate<HTMLDivElement>();

  const float = useRef<HTMLDivElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLElement>(null);
  const writing = useRef<Writing | null>(null);
  const skipped = useRef(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  async function open() {
    if (stage !== "sealed") return;
    setStage("opening");
    music.restart();
    const env = envelope.current;
    if (!env || !float.current) return;

    if (reduced) {
      await animate(env, { opacity: 0 }, { duration: 0.5 });
      if (!alive.current || !reader.current || !page.current) return;
      page.current.dataset.ink = "done";
      reader.current.style.visibility = "visible";
      await animate(reader.current, { opacity: [0, 1] }, { duration: 0.7 });
      if (alive.current) setStage("written");
      return;
    }

    // Settle the floating envelope from wherever it is.
    const now = getComputedStyle(float.current).transform;
    float.current.style.animation = "none";
    float.current.animate([{ transform: now }, { transform: "none" }], { duration: 380, easing: "ease-out" });

    const part = (name: string) => env.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
    const el = {
      front: part("front"), back: part("back"), flap: part("flap"), flapInside: part("flapInside"), seal: part("seal"), crumbs: part("crumbs"),
      left: part("sealLeft"), right: part("sealRight"), slot: part("slot"), glow: part("glow"), flood: flood.current!,
    };
    const bits = Array.from(el.crumbs.children) as HTMLElement[];
    const unit = env.clientWidth / 100;

    // 1. Turn over, crack the seal, lift the flap.
    await animate([
      [env, { scale: [1, 0.97, 1.03, 1] }, { at: 0, duration: 0.95, ease: "easeInOut" }],
      [el.front, { rotateY: [0, 90], transformPerspective: [1100, 1100] }, { at: 0.08, duration: 0.34, ease: "easeIn" }],
      [el.front, { opacity: [1, 0] }, { at: 0.42, duration: 0.001 }],
      [el.back, { rotateY: [-90, 0], transformPerspective: [1100, 1100] }, { at: 0.42, duration: 0.42, ease: EASE_OUT }],
      [el.back, { opacity: [0, 1] }, { at: 0.42, duration: 0.001 }],
      // Pressure, then the snap.
      [el.seal, { scale: [1, 0.93, 0.93, 1.05, 1], rotate: [0, -2, 2, -1, 0] }, { at: 0.86, duration: 0.42, ease: "easeInOut" }],
      [el.left, { x: [0, -1.1 * unit, -5 * unit], y: [0, 0, 26 * unit], rotate: [0, -7, -58] }, { at: 1.12, duration: 0.72, times: [0, 0.3, 1], ease: ["easeOut", "easeIn"] }],
      [el.right, { x: [0, 1.1 * unit, 7 * unit], y: [0, 0.4 * unit, 30 * unit], rotate: [0, 8, 74] }, { at: 1.12, duration: 0.78, times: [0, 0.3, 1], ease: ["easeOut", "easeIn"] }],
      [el.left, { opacity: [1, 0] }, { at: 1.62, duration: 0.22 }],
      [el.right, { opacity: [1, 0] }, { at: 1.66, duration: 0.22 }],
      [el.crumbs, { opacity: [0, 1] }, { at: 1.12, duration: 0.001 }],
      ...bits.map(
        (bit, i) =>
          [
            bit,
            { x: [0, ((i % 2 ? 1 : -1) * (4 + ((i * 37) % 11))) * unit], y: [0, -(2 + (i % 3) * 2) * unit, (20 + ((i * 13) % 12)) * unit], rotate: [0, i * 70 - 200], opacity: [1, 1, 0] },
            { at: 1.12, duration: 0.7 + (i % 3) * 0.1, ease: "easeIn" },
          ] as [HTMLElement, Record<string, number[]>, Record<string, unknown>],
      ),
      [el.flap, { rotateX: [0, 90], transformPerspective: [900, 900] }, { at: 1.42, duration: 0.36, ease: "easeIn" }],
      [el.flap, { opacity: [1, 0] }, { at: 1.78, duration: 0.001 }],
      [el.flapInside, { rotateX: [-90, 0], transformPerspective: [900, 900] }, { at: 1.78, duration: 0.46, ease: EASE_OUT }],
      [el.flapInside, { opacity: [0, 1] }, { at: 1.78, duration: 0.001 }],
      [el.slot, { opacity: [0, 1] }, { at: 0.42, duration: 0.001 }],
      [el.glow, { opacity: [0, 0.95] }, { at: 1.52, duration: 0.62, ease: "easeOut" }],
      [el.flood, { opacity: [0, 1] }, { at: 1.5, duration: 0.68, ease: "easeOut" }],
    ]);
    if (!alive.current) return;
    await Promise.race([document.fonts.ready, sleep(400)]);
    if (!alive.current || !page.current || !reader.current) return;

    // 2. Measure where the finished page will lie, then size the folded sheet to match.
    const target = page.current.querySelector("[data-paper]")!.getBoundingClientRect();
    const view = reader.current.getBoundingClientRect();
    const height = Math.min(target.height, view.bottom - target.top + 40);
    const slotWidth = el.slot.clientWidth;
    const scale = slotWidth / target.width;
    const folded = Math.min((height / 3) * scale, env.clientHeight * 0.92);
    el.slot.style.height = `${folded}px`;
    setSheet({ left: target.left - view.left, top: target.top - view.top, width: target.width, height });

    const lift = Math.max(folded * 0.8, env.clientHeight * 0.5);
    await animate(el.slot, { y: [0, -lift] }, { duration: 0.66, ease: EASE_IN_OUT });
    if (!alive.current || !scope.current) return;

    // 3. Out of the envelope and into the hand: the sheet takes over in place.
    const find = (name: string) => scope.current.querySelector<HTMLElement>(`[data-sheet="${name}"]`)!;
    const whole = find("whole");
    const from = el.slot.getBoundingClientRect();
    const start = { x: from.left - target.left, y: from.top - target.top - (height / 3) * scale };
    whole.style.transform = `translate(${start.x}px, ${start.y}px) scale(${scale})`;
    whole.style.opacity = "1";
    el.slot.style.opacity = "0";
    await animate([
      [whole, { x: [start.x, 0], y: [start.y, 0], scale: [scale, 1] }, { at: 0, duration: 0.95, ease: EASE_IN_OUT }],
      [env, { y: [0, window.innerHeight * 0.55], opacity: [1, 0], rotate: [0, 4] }, { at: 0.02, duration: 0.8, ease: "easeIn" }],
      [find("bottom"), { rotateX: [180, 0], transformPerspective: [1500, 1500] }, { at: 0.38, duration: 0.7, ease: EASE_IN_OUT }],
      [find("bottom-back"), { opacity: [1, 0] }, { at: 0.73, duration: 0.001 }],
      [find("top"), { rotateX: [-180, 0], transformPerspective: [1500, 1500] }, { at: 0.64, duration: 0.7, ease: EASE_IN_OUT }],
      [find("top-back"), { opacity: [1, 0] }, { at: 0.99, duration: 0.001 }],
      [find("top-shade"), { opacity: [0.35, 0] }, { at: 0.99, duration: 0.35 }],
      [find("bottom-shade"), { opacity: [0.35, 0] }, { at: 0.73, duration: 0.4 }],
      [el.flood, { opacity: [1, 0.35] }, { at: 0.6, duration: 0.74 }],
    ]);
    if (!alive.current || !page.current || !reader.current) return;

    // 4. Swap the folded sheet for the real, scrollable page and begin to write.
    page.current.dataset.ink = "blank";
    reader.current.style.visibility = "visible";
    await animate(reader.current, { opacity: [0, 1] }, { duration: 0.22 });
    if (!alive.current || !page.current || !reader.current) return;
    setSheet(null);
    setStage("writing");
    writing.current = startWriting(page.current, reader.current);
    await writing.current.done;
    if (alive.current) setStage("written");
  }

  useEffect(() => {
    if (stage === "writing" || (stage === "written" && reduced)) article.current?.focus({ preventScroll: true });
  }, [stage, reduced]);

  // The final effect waits until the signature has actually been read to.
  useEffect(() => {
    if (stage !== "written") return;
    const sign = page.current?.querySelector("[data-signature]");
    if (!sign) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          setFinale(true);
          // Someone who asked for the whole letter is reading at their own pace.
          if (skipped.current) return;
          const r = reader.current;
          const s = sign.getBoundingClientRect();
          // Bring the space under the signature into view for the effect.
          if (r && s.bottom > r.clientHeight * 0.6) r.scrollBy({ top: s.bottom - r.clientHeight * 0.6, behavior: reduced ? "auto" : "smooth" });
        }, 450);
      },
      { rootMargin: skipped.current ? "0px 0px -26% 0px" : "0px 0px -8% 0px" },
    );
    io.observe(sign);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [stage, reduced]);

  const finish = useCallback(() => {
    skipped.current = true;
    writing.current?.finish();
  }, []);
  const written = stage === "written";
  const { w, h } = config.envelope;
  const vars = {
    background: config.background,
    color: config.controls.text,
    "--scene-fill": config.controls.fill,
    "--scene-on-fill": config.controls.onFill,
  } as CSSProperties;
  const date = formatDate(letter.createdAt, lang, config.id === "genna");

  return (
    <div ref={scope} className="fixed inset-0 overflow-hidden" style={vars}>
      <kit.Scene finale={finale} still={reduced} />
      <div
        ref={flood}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{ background: `radial-gradient(90% 60% at 50% 46%, ${config.light}, transparent 75%)`, mixBlendMode: "soft-light" }}
      />

      {/* The envelope */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ paddingBottom: bottomInset, visibility: stage === "sealed" || stage === "opening" ? "visible" : "hidden" }}
      >
        <button
          type="button"
          onClick={open}
          disabled={stage !== "sealed"}
          aria-label={fill(t.letter.openLabel, { name: letter.receiverName })}
          className="envelope-button group relative block"
          style={{ width: `min(86vw, 500px, ${Math.round((58 * w) / h)}vh)` }}
        >
          <div className="arrive">
            <div ref={float} className="float">
              <div ref={envelope} className="relative">
                <div className="absolute inset-x-[4%] -bottom-[7%] h-[14%] rounded-[50%] bg-black/45 blur-xl" />
                <Envelope
                  config={config}
                  kit={kit}
                  receiverName={letter.receiverName}
                  senderName={letter.senderName}
                  hand={letter.handwritingId}
                  t={t}
                />
              </div>
            </div>
          </div>
        </button>
        <p
          aria-hidden
          className="hint mt-[7vh] px-4 py-1.5 text-[1.2rem] transition-opacity duration-300"
          style={{ background: config.background, opacity: stage === "sealed" ? undefined : 0, animation: stage === "sealed" ? undefined : "none" }}
        >
          {t.letter.tap}
        </p>
      </div>

      {/* The letter. Laid out from the first tap, shown once it has unfolded. */}
      {stage !== "sealed" && (
        <div
          ref={reader}
          onClick={stage === "writing" ? finish : undefined}
          className="reader absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain opacity-0"
          style={{ visibility: "hidden" }}
        >
          <div className="flex min-h-full flex-col items-center justify-center px-3 pt-16 sm:pt-14" style={{ paddingBottom: 24 + bottomInset }}>
            <article
              ref={article}
              tabIndex={-1}
              aria-label={fill(t.letter.region, { sender: letter.senderName, name: letter.receiverName })}
              className="w-full max-w-[640px] outline-none"
            >
              <div className="sr-only">
                <p className="whitespace-pre-wrap">{letter.message}</p>
                <p>{fill(t.letter.signedBy, { sender: letter.senderName })}</p>
              </div>
              <div ref={page} aria-hidden data-ink="blank" className="ink-page">
                <LetterPaper
                  config={config}
                  kit={kit}
                  message={letter.message}
                  senderName={letter.senderName}
                  date={date}
                  hand={letter.handwritingId}
                  finale={finale}
                  still={reduced}
                />
              </div>
            </article>
            <div
              className="mt-8 flex w-full max-w-[470px] flex-col items-center gap-4 px-4 pt-7 pb-3 transition-opacity duration-700"
              style={{ background: config.background, opacity: written ? 1 : 0, visibility: written ? "visible" : "hidden" }}
            >
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3">
                {onReply && (
                  <button type="button" className="btn btn-scene" onClick={onReply}>
                    {t.letter.reply}
                  </button>
                )}
                <SaveImage config={config} getPaper={() => page.current?.querySelector<HTMLElement>("[data-paper]") ?? null} />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
                <button type="button" className="link" onClick={replay}>
                  {t.letter.replay}
                </button>
                {music.available && (
                  <button type="button" className="link" onClick={music.toggle}>
                    {music.playing ? t.letter.soundOff : t.letter.soundOn}
                  </button>
                )}
              </div>
              {footer}
            </div>
          </div>
        </div>
      )}

      {sheet && <UnfoldingSheet sheet={sheet} config={config} kit={kit} />}
      {kit.Overlay && <kit.Overlay finale={finale} still={reduced} />}

      {stage === "writing" && (
        <button
          type="button"
          onClick={finish}
          className="skip absolute left-1/2 z-10 -translate-x-1/2 px-4 py-2 text-[0.95rem] whitespace-nowrap"
          style={{ bottom: bottomInset + 14, background: config.background }}
        >
          {t.letter.showAll}
        </button>
      )}
      {music.available && stage !== "sealed" && (
        <button
          type="button"
          onClick={music.toggle}
          aria-label={music.playing ? t.letter.soundOff : t.letter.soundOn}
          className="absolute top-2 right-2 z-10 grid h-12 w-12 place-items-center"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full" style={{ background: config.background }}>
            <SoundIcon on={music.playing} />
          </span>
        </button>
      )}
    </div>
  );
}

/** Three panels of the real paper, folded like a business letter and opened in 3D. */
function UnfoldingSheet({ sheet, config, kit }: { sheet: Sheet; config: DesignConfig; kit: DesignKit }) {
  const third = sheet.height / 3;
  const slice = (i: number) => (
    <div className="absolute inset-0 overflow-hidden">
      <div style={{ marginTop: -i * third }}>
        <BlankPaper config={config} kit={kit} height={sheet.height} />
      </div>
    </div>
  );
  const panel = (name: "top" | "bottom", i: number, origin: string, turned: number) => (
    <div
      data-sheet={name}
      className="absolute inset-x-0"
      style={{ top: i * third, height: third, transformOrigin: origin, transform: `perspective(1500px) rotateX(${turned}deg)` }}
    >
      {slice(i)}
      <div data-sheet={`${name}-shade`} className="absolute inset-0 bg-black" style={{ opacity: 0.35 }} />
      <div data-sheet={`${name}-back`} className="absolute inset-0" style={paperSurface(config)}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-transparent" />
      </div>
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        data-sheet="whole"
        className="absolute opacity-0"
        style={{ left: sheet.left, top: sheet.top, width: sheet.width, height: sheet.height, transformOrigin: "0 0" }}
      >
        <div className="absolute inset-x-0" style={{ top: third, height: third }}>
          {slice(1)}
        </div>
        {panel("bottom", 2, "50% 0%", 180)}
        {panel("top", 0, "50% 100%", -180)}
      </div>
    </div>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 10v4h3.5L12 18V6L7.500 10z" fill="currentColor" stroke="none" />
      {on ? <path d="M15 9.200c1.300 1.600 1.300 4 0 5.600M17.600 6.800c2.600 3 2.600 7.400 0 10.400" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}
    </svg>
  );
}
