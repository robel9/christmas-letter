"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { DesignId } from "@/lib/letter";
import type { KitProps } from "./types";

/** Artwork is split per design, so opening a letter only downloads its own. */
const loaders: Record<DesignId, ComponentType<KitProps>> = {
  "classic-post": dynamic(() => import("./classic-post")),
  "midnight-snow": dynamic(() => import("./midnight-snow")),
  fireside: dynamic(() => import("./fireside")),
  genna: dynamic(() => import("./genna")),
  "golden-night": dynamic(() => import("./golden-night")),
  "paper-village": dynamic(() => import("./paper-village")),
};

export function DesignLoader({ id, children }: KitProps & { id: DesignId }) {
  const Kit = loaders[id];
  return <Kit>{children}</Kit>;
}
