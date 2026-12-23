import "server-only";
import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { limits } from "@/config/site";
import { redis } from "./store";

const HOUR = 3_600_000;

const perHour = { rate: limits.lettersPerHour, "rate-admin": limits.adminTriesPerHour };
type Kind = keyof typeof perHour;

const limiter = (kind: Kind) =>
  redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(perHour[kind], "1 h"), prefix: kind }) : null;
const remote = { rate: limiter("rate"), "rate-admin": limiter("rate-admin") };

const local = ((globalThis as { __rate?: Map<string, number[]> }).__rate ??= new Map<string, number[]>());

export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** Counts one attempt and says whether it is allowed. Only a hash of the IP is kept. */
async function allow(kind: Kind, ip: string): Promise<boolean> {
  const id = createHash("sha256").update(ip).digest("hex").slice(0, 32);
  const shared = remote[kind];
  if (shared) return (await shared.limit(id)).success;
  const now = Date.now();
  const recent = (local.get(kind + id) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= perHour[kind]) return false;
  local.set(kind + id, [...recent, now]);
  return true;
}
export const allowCreate = (ip: string) => allow("rate", ip);
export const allowAdminTry = (ip: string) => allow("rate-admin", ip);
