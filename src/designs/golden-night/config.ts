import type { DesignConfig } from "../types";

export const goldenNight: DesignConfig = {
  id: "golden-night",
  audio: "/audio/golden-night.mp3",
  background: "#0a0907",
  accentFont: "var(--f-golden)",
  ink: { text: "#ecd59a", sign: "#ffe9ae", address: "#f0d794", label: "#c39a47", head: "#d3ac57" },
  paper: {
    color: "#14110c",
    texture: "paper",
    padding: "min(28cqw, 144px) min(11cqw, 74px) 0",
    shadow: "0 0 0 1px rgba(201,162,74,.5), 0 26px 60px -10px #000",
  },
  controls: { text: "#f0d794", fill: "#dcb45a", onFill: "#171207" },
  light: "rgba(255,214,120,.85)",
  envelope: { w: 600, h: 380, flap: 292, seal: { y: 262, size: 96, color: "#d8ae52" } },
};
