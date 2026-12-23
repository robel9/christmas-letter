import type { DesignConfig } from "../types";

export const paperVillage: DesignConfig = {
  id: "paper-village",
  audio: "/audio/paper-village.mp3",
  background: "#1d3f56",
  accentFont: "var(--f-village)",
  ink: { text: "#23405a", sign: "#b5392a", address: "#23405a", label: "#c4452f", head: "#2f7a78" },
  paper: {
    color: "#fdf9ee",
    texture: "paper",
    padding: "min(26cqw, 116px) min(9.500cqw, 60px) 0",
    shadow: "0 3px 0 #e2d9c2, 0 6px 0 #cfc5ab, 0 26px 44px -10px rgba(5,20,34,.7)",
    radius: "10px",
  },
  controls: { text: "#ffffff", fill: "#f7c948", onFill: "#23405a" },
  light: "rgba(255,222,130,.9)",
  envelope: { w: 600, h: 430, flap: 252, seal: { y: 236, size: 100, color: "#f2b632" } },
};
