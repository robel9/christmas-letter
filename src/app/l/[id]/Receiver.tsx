"use client";

import { useRouter } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LetterExperience } from "@/components/LetterExperience";
import { useI18n } from "@/i18n/I18nProvider";
import { fill } from "@/i18n/translations";
import { setReply } from "@/lib/draft";
import type { Letter } from "@/lib/letter";

export function Receiver({ letter, reportEmail }: { letter: Letter; reportEmail: string | null }) {
  const { t, lang, setLang } = useI18n();
  const router = useRouter();
  return (
    <main lang={lang}>
      <LetterExperience
        letter={letter}
        onReply={() => {
          setReply({ senderName: letter.receiverName, receiverName: letter.senderName });
          setLang(lang);
          router.push("/create");
        }}
        footer={
          <div className="mt-2 flex flex-col items-center gap-1 pb-4 text-center text-base">
            <LanguageToggle />
            <p>{t.letter.privacy}</p>
            {reportEmail && (
              <a
                className="link"
                href={`mailto:${reportEmail}?subject=${encodeURIComponent(fill(t.letter.reportSubject, { id: letter.id }))}`}
              >
                {t.letter.report}
              </a>
            )}
          </div>
        }
      />
    </main>
  );
}
