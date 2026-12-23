import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { site } from "@/config/site";

const COOKIE = `${site.slug}-admin`;
const SESSION_SECONDS = 12 * 3600;
const MIN_LENGTH = 10;

const password = () => {
  const p = process.env.ADMIN_PASSWORD?.trim() ?? "";
  return p.length >= MIN_LENGTH ? p : null;
};
export const adminReady = () => password() !== null;

const digest = (s: string) => createHash("sha256").update(s).digest();
// Signed with the password, so changing the password signs everyone out.
const sign = (p: string, expires: string) => createHmac("sha256", digest(`admin:${p}`)).update(expires).digest("hex");

export function passwordMatches(input: string): boolean {
  const p = password();
  return p !== null && timingSafeEqual(digest(input.trim()), digest(p));
}

export async function startSession() {
  const p = password();
  if (!p) return;
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(p, expires)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: Boolean(process.env.VERCEL),
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const p = password();
  const [expires, mark] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!p || !expires || !mark || !(Number(expires) > Date.now())) return false;
  return timingSafeEqual(digest(mark), digest(sign(p, expires)));
}
