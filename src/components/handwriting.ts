import type { CSSProperties } from "react";
import type { HandwritingId } from "@/lib/letter";

type Hand = {
  family: string;
  /** Text size relative to the design's normal letter size; line height in em. */
  scale: number;
  lineHeight: number;
};

/** The Ethiopic face comes second: it only contains Ethiopic letters. */
export const hands: Record<HandwritingId, Hand> = {
  quick: { family: "var(--f-quick), var(--f-quick-et), cursive", scale: 1.12, lineHeight: 1.38 },
  pen: { family: "var(--f-pen), var(--f-pen-et), cursive", scale: 1, lineHeight: 1.62 },
  formal: { family: "var(--f-formal), var(--f-formal-et), cursive", scale: 1.16, lineHeight: 1.42 },
};

export const handStyle = (id: HandwritingId): CSSProperties => ({ fontFamily: hands[id].family });
