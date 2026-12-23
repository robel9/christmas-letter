"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { site } from "@/config/site";
import type { Language } from "@/lib/letter";
import { translations, type Dictionary } from "./translations";

type I18n = { lang: Language; t: Dictionary; setLang: (l: Language) => void };
const Context = createContext<I18n | null>(null);

export function I18nProvider({ initial, children }: { initial: Language; children: ReactNode }) {
  const [lang, setLangState] = useState(initial);

  // A letter page has its own provider, because it starts in the sender's language.
  const outer = useContext(Context);

  useEffect(() => {
    // The server already set <html lang> for the outer provider.
    if (!outer) return;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = outer.lang;
    };
  }, [lang, outer]);

  const value = useMemo<I18n>(
    () => ({
      lang,
      t: translations[lang],
      setLang: (l) => {
        document.cookie = `${site.slug}-lang=${l}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = l;
        setLangState(l);
        outer?.setLang(l);
      },
    }),
    [lang, outer],
  );
  return <Context value={value}>{children}</Context>;
}

export function useI18n() {
  const v = useContext(Context);
  if (!v) throw new Error("useI18n must be used inside I18nProvider");
  return v;
}
