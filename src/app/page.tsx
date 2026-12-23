"use client";

import Link from "next/link";
import { HomeEnvelope } from "@/components/HomeEnvelope";
import { HomeScene } from "@/components/HomeScene";
import { LanguageToggle } from "@/components/LanguageToggle";
import { site } from "@/config/site";
import { useI18n } from "@/i18n/I18nProvider";

export default function Home() {
  const { t, lang } = useI18n();
  return (
    <main className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <HomeScene />
      <header className="relative flex items-center justify-between px-5 pt-3">
        <span className="font-display text-lg">{site.name[lang]}</span>
        <LanguageToggle className="-mr-2" />
      </header>
      <div className="relative mx-auto grid w-full max-w-6xl flex-1 content-evenly justify-items-center gap-x-16 gap-y-6 px-5 pt-3 pb-9 text-center lg:grid-cols-[1.05fr_1fr] lg:content-center lg:justify-items-start lg:gap-y-8 lg:pb-28 lg:text-left">
        <div className="lg:self-end">
          <h1 className="text-[clamp(2.1rem,8.8vw,4.4rem)]">{t.home.headline}</h1>
          <p className="mx-auto mt-3 max-w-[34ch] text-[1.2rem] lg:mx-0 lg:mt-5 lg:text-[1.35rem]">{t.home.line}</p>
        </div>
        <div className="w-[min(80vw,46svh,540px)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-full lg:self-center">
          <div className="arrive">
            <div className="float">
              <HomeEnvelope />
            </div>
          </div>
        </div>
        <Link href="/create" className="btn self-start text-xl">
          {t.home.button}
        </Link>
      </div>
    </main>
  );
}
