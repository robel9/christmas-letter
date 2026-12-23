import type { DesignConfig } from "../types";

export const fireside: DesignConfig = {
  id: "fireside",
  audio: "/audio/fireside.mp3",
  background: "#1d0f08",
  accentFont: "var(--f-fireside)",
  ink: { text: "#3a1f0e", sign: "#5a2410", address: "#2f1808", label: "#6d2d12", head: "#7d4218" },
  paper: {
    color: "#ecd3a4",
    texture: "paper",
    padding: "min(24cqw, 112px) min(10cqw, 62px) 0",
    shadow: "0 26px 50px -12px rgba(10,3,0,.8)",
  },
  controls: { text: "#fbe3b8", fill: "#f0b04c", onFill: "#33170a" },
  light: "rgba(255,170,70,.95)",
  envelope: { w: 600, h: 410, flap: 218, seal: { y: 212, size: 96, color: "#c9821c" } },
};
