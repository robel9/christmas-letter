import "server-only";
import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { limits } from "@/config/site";
import { redis } from "./store";

const HOUR = 3_600_000;

const remote = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(limits.lettersPerHour, "1 h"), prefix: "rate" })
  : null;

const local = ((globalThis as { __rate?: Map<string, number[]> }).__rate ??= new Map<string, number[]>());

export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** True when this address may create another letter. Only a hash of the IP is kept. */
export async function allowCreate(ip: string): Promise<boolean> {
  const id = createHash("sha256").update(ip).digest("hex").slice(0, 32);
  if (remote) return (await remote.limit(id)).success;
  const now = Date.now();
  const recent = (local.get(id) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= limits.lettersPerHour) return false;
  local.set(id, [...recent, now]);
  return true;
}
