import "server-only";
import { cookies, headers } from "next/headers";
import { site } from "@/config/site";
import type { Language } from "@/lib/letter";

const isLanguage = (v: string | undefined): v is Language => v === "en" || v === "am";

/** The language this visitor picked, if they ever used the toggle. */
export async function chosenLanguage(): Promise<Language | null> {
  const v = (await cookies()).get(`${site.slug}-lang`)?.value;
  return isLanguage(v) ? v : null;
}

export async function getLanguage(): Promise<Language> {
  const chosen = await chosenLanguage();
  if (chosen) return chosen;
  return /^\s*am\b/i.test((await headers()).get("accept-language") ?? "") ? "am" : "en";
}
