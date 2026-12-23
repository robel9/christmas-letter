import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { I18nProvider } from "@/i18n/I18nProvider";
import { chosenLanguage } from "@/i18n/server";
import { fill, translations } from "@/i18n/translations";
import { designs } from "@/designs/catalog";
import { getLetter } from "@/lib/store";
import { Receiver } from "./Receiver";

const load = cache(getLetter);

// The text of the letter must never appear here: previews are public.
export async function generateMetadata({ params }: PageProps<"/l/[id]">): Promise<Metadata> {
  const letter = await load((await params).id);
  if (!letter) return { title: translations.en.missing.metaTitle, robots: { index: false, follow: false } };
  const t = translations[letter.language].letter;
  const title = fill(t.metaTitle, { name: letter.receiverName });
  const description = fill(t.metaDescription, { sender: letter.senderName });
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", locale: letter.language === "am" ? "am_ET" : "en_GB" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export async function generateViewport({ params }: PageProps<"/l/[id]">) {
  const letter = await load((await params).id);
  return { themeColor: letter ? designs[letter.designId].background : "#1d3f56" };
}

export default async function LetterPage({ params }: PageProps<"/l/[id]">) {
  const letter = await load((await params).id);
  if (!letter) notFound();
  // Follow the sender's language unless the receiver has picked one.
  const lang = (await chosenLanguage()) ?? letter.language;
  return (
    <I18nProvider initial={lang}>
      <Receiver letter={letter} reportEmail={process.env.REPORT_EMAIL?.trim() || null} />
    </I18nProvider>
  );
}
