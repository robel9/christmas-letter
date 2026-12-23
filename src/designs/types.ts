import type { ComponentType, CSSProperties, ReactNode } from "react";
import type { DesignId } from "@/lib/letter";

/** Plain data describing a design. No components, so it is cheap to load anywhere. */
export type DesignConfig = {
  id: DesignId;
  /** File in /public/audio. If it is missing the letter simply opens in silence. */
  audio: string;
  /** Behind everything, before the artwork loads. Also the browser bar colour. */
  background: string;
  /** Optional printed greeting above the date. */
  letterhead?: string;
  /** Font for the letterhead and envelope labels. */
  accentFont: string;
  ink: { text: string; sign: string; address: string; label: string; head: string };
  paper: {
    color: string;
    texture: "paper" | "kraft" | "cotton";
    /** Space around the text, in CSS lengths (cqw = 1% of the paper width). */
    padding: CSSProperties["padding"];
    shadow: string;
    radius?: string;
  };
  /** Buttons and hints drawn over the scene. */
  controls: { text: string; fill: string; onFill: string };
  /** Colour of the light that spills from the envelope. */
  light: string;
  envelope: {
    /** Drawing size. Every envelope piece shares this coordinate system. */
    w: number;
    h: number;
    /** Height of the flap in the same units. */
    flap: number;
    seal: { y: number; size: number; color: string };
  };
};

export type SceneProps = {
  /** A still picture: no particles and no movement. Used for thumbnails and reduced motion. */
  still?: boolean;
  /** Turns true for the design's final effect. */
  finale?: boolean;
};

/** The artwork of a design. Each file in /designs/<id> exports one of these. */
export type DesignKit = {
  /** Fills its container. */
  Scene: ComponentType<SceneProps>;
  /** The addressed side. Children are the "To …" lines. */
  Front: ComponentType<{ children: ReactNode }>;
  /** Behind the letter, visible once the flap is open. */
  Inside: ComponentType;
  /** The pocket that covers the lower part of the letter. */
  Pocket: ComponentType;
  Flap: ComponentType;
  /** The lined underside of the flap, pointing up. */
  FlapInside: ComponentType;
  Seal: ComponentType<{ initial: string }>;
  /**
   * Ornament behind the text. Must be plain SVG with inline attributes and
   * data-ornament on each <svg>, so "Save as image" can copy it exactly.
   */
  PaperArt: ComponentType;
  /** Space and ornament under the signature, where the final effect happens. */
  PaperFoot?: ComponentType<SceneProps>;
  /** Effects drawn above everything. */
  Overlay?: ComponentType<SceneProps>;
};

/** Props of a lazily loaded design: it hands its artwork to whoever renders it. */
export type KitProps = { children: (kit: DesignKit) => ReactNode };
