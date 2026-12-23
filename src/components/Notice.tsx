"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { HomeScene } from "./HomeScene";
import { LanguageToggle } from "./LanguageToggle";

/** An open, empty envelope: used when there is no letter to show. */
function EmptyEnvelope() {
  return (
    <svg viewBox="0 0 320 300" className="mx-auto w-[min(56vw,240px)]" aria-hidden>
      <ellipse cx="160" cy="284" rx="140" ry="11" fill="#05141f" opacity=".45" />
      <path d="M20,120 L148,16 Q160,8 172,16 L300,120Z" fill="#a5392a" />
      <path d="M34,120 L150,28 Q160,21 170,28 L286,120Z" fill="#e2705a" />
      <rect x="20" y="118" width="280" height="164" fill="#8f2f28" />
      <path d="M20,118 L160,222 L300,118 V282 H20Z" fill="#c4452f" />
      <path d="M20,282 L150,194 Q160,187 170,194 L300,282Z" fill="#d5513c" stroke="#a5392a" strokeWidth="1.500" />
      <path d="M120,150 q14,-22 40,-14 q24,-20 44,4 q22,2 20,18 q-54,14 -108,0 q-4,-4 4,-8z" fill="#fffef8" />
    </svg>
  );
}

export function Notice({ kind, action }: { kind: "missing" | "pageMissing" | "failure"; action?: ReactNode }) {
  const { t } = useI18n();
  return (
    <main className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <HomeScene quiet />
      <LanguageToggle className="relative self-end px-3 pt-3" />
      <div className="relative mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
        <EmptyEnvelope />
        <h1 className="mt-7 text-[clamp(1.9rem,7.5vw,3rem)]">{t[kind].title}</h1>
        <p className="mt-4 max-w-[42ch] text-[1.15rem]">{t[kind].text}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          {action ?? (
            <Link href="/create" className="btn">
              {t.missing.button}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
