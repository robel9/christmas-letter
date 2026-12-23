import type { DesignConfig } from "../types";

export const genna: DesignConfig = {
  id: "genna",
  audio: "/audio/genna.mp3",
  background: "#1b1210",
  letterhead: "መልካም ገና",
  accentFont: "var(--f-genna), var(--f-pen-et)",
  ink: { text: "#33231a", sign: "#7c1d17", address: "#3a2418", label: "#8c211a", head: "#8c211a" },
  paper: {
    color: "#faf6ec",
    texture: "cotton",
    padding: "max(62px, min(22cqw, 100px)) min(9.500cqw, 60px) 0",
    shadow: "0 24px 50px -14px rgba(0,0,0,.75)",
  },
  controls: { text: "#fbf0d9", fill: "#e5b33a", onFill: "#33160c" },
  light: "rgba(255,208,120,.9)",
  envelope: { w: 600, h: 390, flap: 190, seal: { y: 152, size: 100, color: "#a3271c" } },
};
