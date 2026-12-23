"use client";

import { Envelope } from "@/components/Envelope";
import { HomeEnvelope } from "@/components/HomeEnvelope";
import { HomeScene } from "@/components/HomeScene";
import { designs } from "@/designs/catalog";
import { DesignLoader } from "@/designs/kits";
import { useI18n } from "@/i18n/I18nProvider";
import type { DesignId } from "@/lib/letter";

/** Sealed envelope and scene at link-preview size, with calm space below for the name. */
export function Studio({ id }: { id: DesignId | "home" }) {
  const { t } = useI18n();
  if (id === "home")
    return (
      <div data-stage className="relative h-[630px] w-[1200px] overflow-hidden">
        <HomeScene quiet />
        <div className="absolute top-[88px] left-[290px] w-[620px]">
          <HomeEnvelope />
        </div>
      </div>
    );
  const config = designs[id];
  const { w, h } = config.envelope;
  const width = Math.round((372 * w) / h);
  return (
    <div data-stage className="relative h-[630px] w-[1200px] overflow-hidden" style={{ background: config.background }}>
      <DesignLoader id={id}>
        {(kit) => (
          <>
            <kit.Scene still />
            <div className="absolute inset-0" style={{ background: `linear-gradient(transparent 58%, ${config.background} 79%)` }} />
            <div className="absolute top-[42px] -rotate-1" style={{ width, left: (1200 - width) / 2 }}>
              <div className="absolute inset-x-[4%] -bottom-[6%] h-[14%] rounded-[50%] bg-black/50 blur-xl" />
              <Envelope config={config} kit={kit} receiverName="" senderName="" hand="pen" t={t} side="back" />
            </div>
          </>
        )}
      </DesignLoader>
    </div>
  );
}
