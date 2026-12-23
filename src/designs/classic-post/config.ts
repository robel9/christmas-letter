import type { DesignConfig } from "../types";

export const classicPost: DesignConfig = {
  id: "classic-post",
  audio: "/audio/classic-post.mp3",
  background: "#12222b",
  accentFont: "var(--f-classic)",
  ink: { text: "#2b2a45", sign: "#2b2a45", address: "#26264a", label: "#9c2a22", head: "#7a5a3c" },
  paper: {
    color: "#f4e9d0",
    texture: "paper",
    padding: "min(14cqw, 68px) min(9.500cqw, 62px) 0",
    shadow: "0 1px 0 #fff8e6 inset, 0 18px 40px -12px rgba(0,0,0,.6)",
  },
  controls: { text: "#f6ecd4", fill: "#f4e9d0", onFill: "#7d1a15" },
  light: "rgba(255,206,120,.9)",
  envelope: { w: 600, h: 390, flap: 232, seal: { y: 222, size: 104, color: "#a81e1b" } },
};
