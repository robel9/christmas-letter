"use client";

import { designs } from "@/designs/catalog";
import { DesignLoader } from "@/designs/kits";
import { useI18n } from "@/i18n/I18nProvider";
import type { DesignId, HandwritingId } from "@/lib/letter";
import { Envelope } from "./Envelope";
import { formatDate, LetterPaper } from "./LetterPaper";

type Props = { id: DesignId; senderName: string; receiverName: string; message: string; hand: HandwritingId; now: string };

/** A still picture of a design, made from the real artwork and the sender's own words. */
export function DesignPreview({ id, senderName, receiverName, message, hand, now }: Props) {
  const { t, lang } = useI18n();
  const config = designs[id];
  return (
    <div aria-hidden className="relative aspect-[4/5] overflow-hidden [container-type:inline-size]" style={{ background: config.background }}>
      <DesignLoader id={id}>
        {(kit) => (
          <>
            <kit.Scene still />
            <div className="absolute top-[7%] left-[9%] h-[62%] w-[82%] rotate-[1.5deg] overflow-hidden">
              <LetterPaper config={config} kit={kit} message={message.split("\n").slice(0, 14).join("\n")} senderName={senderName} date={formatDate(now, lang, id === "genna")} hand={hand} thumbnail />
            </div>
            <div className="absolute bottom-[6%] left-[12%] w-[76%] -rotate-3 drop-shadow-[0_10px_14px_rgba(0,0,0,.45)]">
              <Envelope config={config} kit={kit} receiverName={receiverName} senderName={senderName} hand={hand} t={t} />
            </div>
          </>
        )}
      </DesignLoader>
    </div>
  );
}
