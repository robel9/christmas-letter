"use client";

import { useI18n } from "@/i18n/I18nProvider";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t.common.language} className={`flex items-center text-base ${className}`}>
      {(["en", "am"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`min-h-11 px-2.5 ${lang === l ? "font-bold" : "underline decoration-1 underline-offset-4"}`}
        >
          {l === "en" ? t.common.english : t.common.amharic}
        </button>
      ))}
    </div>
  );
}
