import type { DesignId } from "@/lib/letter";
import type { DesignConfig } from "./types";
import { classicPost } from "./classic-post/config";
import { fireside } from "./fireside/config";
import { genna } from "./genna/config";
import { goldenNight } from "./golden-night/config";
import { midnightSnow } from "./midnight-snow/config";
import { paperVillage } from "./paper-village/config";

/** Every design's settings. The order here is the order in the gallery. */
export const designs: Record<DesignId, DesignConfig> = {
  "classic-post": classicPost,
  "midnight-snow": midnightSnow,
  fireside,
  genna,
  "golden-night": goldenNight,
  "paper-village": paperVillage,
};
