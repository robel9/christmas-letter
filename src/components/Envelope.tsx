import type { DesignConfig, DesignKit } from "@/designs/types";
import type { Dictionary } from "@/i18n/translations";
import { countChars, firstLetter, hasEthiopic, textLang } from "@/lib/text";
import { handStyle } from "./handwriting";
import { FoldedPaper } from "./LetterPaper";
import type { HandwritingId } from "@/lib/letter";

/** The jagged line a wax seal breaks along, shared by both halves. */
const CRACK = "54% -5%, 47% 14%, 57% 27%, 44% 41%, 55% 54%, 45% 68%, 56% 82%, 48% 105%";
const LEFT = `polygon(-10% -5%, ${CRACK}, -10% 105%)`;
const RIGHT = `polygon(110% -5%, ${CRACK}, 110% 105%)`;

/** Sizes of the wax crumbs that fall when the seal breaks. */
const CRUMBS = [1.6, 1, 2.1, 1.2, 0.9, 1.8, 1.1, 1.4];

/** Address lettering shrinks as names get longer. Sizes are % of envelope width. */
function addressSize(name: string, hand: HandwritingId) {
  const len = countChars(name);
  const base = len <= 8 ? 12.5 : len <= 14 ? 10.4 : len <= 22 ? 8.2 : len <= 30 ? 7 : 6;
  // Rough width of the name in ems. Very wide names shrink further, so that the
  // wrapped lines always fit the smallest address panel (Paper Village).
  const ems = Array.from(name).reduce((sum, c) => sum + (/[WMQ@]/.test(c) ? 1.5 : hasEthiopic(c) || /\p{Lu}/u.test(c) ? 0.85 : 0.45), 0);
  const fits = Math.sqrt(1100 / Math.max(1, ems));
  return `${(Math.min(base, fits) * (hand === "pen" ? 0.86 : 1)).toFixed(2)}cqw`;
}

export function Address({ name, label, hand, config }: { name: string; label: string; hand: HandwritingId; config: DesignConfig }) {
  return (
    <>
      <span
        className="block"
        style={{ fontFamily: `${config.accentFont}, var(--f-ethiopic), serif`, color: config.ink.label, fontSize: hasEthiopic(label) ? "6.4cqw" : "4.8cqw", lineHeight: 1.2 }}
      >
        {label}
      </span>
      <span
        lang={textLang(name)}
        className="block [overflow-wrap:anywhere]"
        style={{ ...handStyle(hand), color: config.ink.address, fontSize: addressSize(name, hand), lineHeight: 1.14, textWrap: "balance" }}
      >
        {name}
      </span>
    </>
  );
}

type Props = {
  config: DesignConfig;
  kit: DesignKit;
  receiverName: string;
  senderName: string;
  hand: HandwritingId;
  t: Dictionary;
  /** Which side faces the viewer before anything is animated. */
  side?: "front" | "back";
};

/**
 * The envelope as a stack of real pieces: lining, letter, pocket, flap, seal.
 * LetterExperience finds the pieces by data-part and animates them. Sizes are fractions of the
 * container width, so the same envelope works from thumbnail to full screen.
 */
export function Envelope({ config, kit, receiverName, senderName, hand, t, side = "front" }: Props) {
  const { w, h, flap, seal } = config.envelope;
  const pct = (v: number) => `${v * 100}%`;
  const flapBox = { height: pct(flap / h) };
  return (
    <div className="relative w-full [container-type:inline-size]" style={{ aspectRatio: `${w} / ${h}` }}>
      <div data-part="front" className="absolute inset-0" style={{ opacity: side === "front" ? 1 : 0 }}>
        <kit.Front>
          <Address name={receiverName} label={t.letter.to} hand={hand} config={config} />
        </kit.Front>
      </div>

      <div data-part="back" className="absolute inset-0" style={{ opacity: side === "back" ? 1 : 0 }}>
        <kit.Inside />
        <div
          data-part="flapInside"
          className="absolute inset-x-0 bottom-full origin-bottom"
          style={{ height: pct(flap / h), opacity: 0 }}
        >
          <kit.FlapInside />
        </div>
        <div
          data-part="glow"
          className="pointer-events-none absolute inset-x-[-20%] top-[-75%] h-[150%] opacity-0"
          style={{ background: `radial-gradient(closest-side, ${config.light}, transparent)` }}
        />
        {/* The folded letter is placed here while it is still inside. */}
        <div data-part="slot" className="absolute inset-x-[5%] top-[6%] opacity-0" style={{ height: "84%" }}>
          <FoldedPaper config={config} />
        </div>
        <kit.Pocket />
        <div data-part="flap" className="absolute inset-x-0 top-0 origin-top" style={flapBox}>
          <kit.Flap />
        </div>
        <div data-part="crumbs" className="absolute left-1/2 opacity-0" style={{ top: pct(seal.y / h) }}>
          {CRUMBS.map((size, i) => (
            <span
              key={i}
              className="absolute block"
              style={{ width: `${size}cqw`, height: `${size * 0.8}cqw`, background: seal.color, clipPath: "polygon(10% 0, 80% 10%, 100% 70%, 40% 100%, 0 60%)" }}
            />
          ))}
        </div>
        <div
          data-part="seal"
          className="absolute left-1/2 aspect-square"
          style={{ width: pct(seal.size / w), top: pct(seal.y / h), translate: "-50% -50%" }}
        >
          <div data-part="sealLeft" className="absolute inset-0" style={{ clipPath: LEFT }}>
            <kit.Seal initial={firstLetter(senderName)} />
          </div>
          <div data-part="sealRight" className="absolute inset-0" style={{ clipPath: RIGHT }}>
            <kit.Seal initial={firstLetter(senderName)} />
          </div>
        </div>
      </div>
    </div>
  );
}
