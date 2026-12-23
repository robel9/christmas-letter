import type { DesignConfig } from "../types";

export const midnightSnow: DesignConfig = {
  id: "midnight-snow",
  audio: "/audio/midnight-snow.mp3",
  background: "#0a1329",
  accentFont: "var(--f-midnight)",
  ink: { text: "#dce5f3", sign: "#f3f7ff", address: "#e6edf9", label: "#cfdbf0", head: "#cfdbf0" },
  paper: {
    color: "#15233f",
    texture: "paper",
    padding: "min(15cqw, 78px) min(10cqw, 64px) 0",
    shadow: "0 0 0 1px rgba(190,208,238,.22), 0 24px 60px -14px rgba(0,0,10,.85)",
  },
  controls: { text: "#dfe8f7", fill: "#dfe8f7", onFill: "#13203c" },
  light: "rgba(255,226,170,.8)",
  envelope: { w: 600, h: 400, flap: 250, seal: { y: 236, size: 100, color: "#aab6c9" } },
};
