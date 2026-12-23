import type { CSSProperties } from "react";
import type { DesignConfig, DesignKit } from "@/designs/types";
import type { HandwritingId, Language } from "@/lib/letter";
import { hasEthiopic, textLang, tokenize } from "@/lib/text";
import { hands } from "./handwriting";

export const paperSurface = (config: DesignConfig): CSSProperties => ({
  backgroundColor: config.paper.color,
  backgroundImage: `url(/textures/${config.paper.texture}.webp)`,
  backgroundSize: "200px",
});

/** The letter while it is still folded in thirds: one plain, shaded panel. */
export function FoldedPaper({ config }: { config: DesignConfig }) {
  return (
    <div className="relative h-full w-full" style={{ ...paperSurface(config), boxShadow: config.paper.shadow }}>
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(rgba(255,255,255,.14), transparent 12%, transparent 80%, rgba(0,0,0,.16))" }}
      />
    </div>
  );
}

/** One line of text as whole words, so lines can be inked in without ever splitting a letter. */
function Words({ text, sign = false }: { text: string; sign?: boolean }) {
  return tokenize(text).map((word, i) =>
    /^\s+$/.test(word) ? (
      word
    ) : (
      <span key={i} data-word={sign ? "sign" : ""} className="ink">
        {word}
      </span>
    ),
  );
}

export function formatDate(iso: string, lang: Language, ethiopian = false) {
  const locale = lang === "am" ? (ethiopian ? "am-ET-u-ca-ethiopic" : "am-ET") : "en-GB";
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(iso))
    .replace(/\s*(ERA1|ዓ\/ም|ዓ\.ም\.?)\s*$/, "");
}

type Props = {
  config: DesignConfig;
  kit: DesignKit;
  message: string;
  senderName: string;
  date: string;
  hand: HandwritingId;
  /** Smaller, cropped version for the design gallery. */
  thumbnail?: boolean;
  finale?: boolean;
  still?: boolean;
};

export function LetterPaper({ config, kit, message, senderName, date, hand, thumbnail, finale, still }: Props) {
  const { ink, paper, letterhead } = config;
  const h = hands[hand];
  const size = (k: number) => `calc(min(5.9cqw, 25px) * ${k * h.scale})`;
  // Ethiopic letters are taller than handwriting, so give their lines more air.
  const lineHeight = h.lineHeight + (hasEthiopic(message) ? 0.16 : 0);
  return (
    <div className="[container-type:inline-size]">
      <div
        data-paper
        className="relative isolate overflow-hidden"
        style={{ ...paperSurface(config), padding: paper.padding, boxShadow: paper.shadow, borderRadius: paper.radius }}
      >
        <kit.PaperArt />
        <div
          data-text
          className="relative mb-[1.6em] text-right"
          style={{ color: ink.head, fontFamily: `${config.accentFont}, var(--f-ethiopic), serif`, fontSize: "min(3.6cqw, 16px)", lineHeight: 1.5 }}
        >
          {letterhead && (
            <div className="mb-[.2em] text-center" style={{ fontSize: "1.7em" }} lang={textLang(letterhead)}>
              {letterhead}
            </div>
          )}
          <div>{date}</div>
        </div>
        <div
          data-text
          lang={textLang(message)}
          className="relative [overflow-wrap:anywhere]"
          style={{ color: ink.text, fontFamily: h.family, fontSize: size(1), lineHeight }}
        >
          {message.split("\n").map((line, i) => (
            <p key={i} className="min-h-[1lh] whitespace-pre-wrap">
              <Words text={line} />
            </p>
          ))}
        </div>
        <div
          data-text
          data-signature
          lang={textLang(senderName)}
          className="relative mt-[.9em] ml-auto w-fit max-w-full text-right [overflow-wrap:anywhere]"
          style={{ color: ink.sign, fontFamily: h.family, fontSize: size(senderName.length > 22 ? 1.2 : 1.55), lineHeight: 1.25, paddingLeft: ".2em" }}
        >
          <Words text={senderName} sign />
        </div>
        {!thumbnail && kit.PaperFoot && <kit.PaperFoot finale={finale} still={still} />}
      </div>
    </div>
  );
}

/** The same sheet without words, used for the three panels while it unfolds. */
export function BlankPaper({ config, kit, height }: { config: DesignConfig; kit: DesignKit; height: number }) {
  return (
    <div className="[container-type:inline-size]">
      <div className="relative isolate overflow-hidden" style={{ ...paperSurface(config), height, borderRadius: config.paper.radius }}>
        <kit.PaperArt />
      </div>
    </div>
  );
}
