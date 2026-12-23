"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(query);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
export const useReducedMotion = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);

const never = () => () => {};
/** False during server rendering and the first client render, then true. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);

/** 0.35 to 1: how much particle work this device should be given. */
export function deviceStrength(): number {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  let s = 1;
  if ((nav.deviceMemory ?? 8) <= 4) s *= 0.65;
  if ((nav.hardwareConcurrency ?? 8) <= 4) s *= 0.75;
  if (nav.connection?.saveData) s *= 0.6;
  return Math.max(0.35, s);
}
