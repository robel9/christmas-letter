import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getLanguage } from "@/i18n/server";
import { fill, translations } from "@/i18n/translations";
import { expiryDate } from "@/lib/letter";
import { siteOrigin } from "@/lib/origin";
import { getLetter } from "@/lib/store";
import { Sent } from "./Sent";

export async function generateMetadata({ params }: PageProps<"/sent/[id]">): Promise<Metadata> {
  const letter = await getLetter((await params).id);
  const t = translations[await getLanguage()];
  return {
    title: letter ? fill(t.sent.title, { name: letter.receiverName }) : t.missing.metaTitle,
    robots: { index: false, follow: false },
  };
}

export default async function SentPage({ params }: PageProps<"/sent/[id]">) {
  const letter = await getLetter((await params).id);
  if (!letter) notFound();
  return (
    <Sent
      url={`${siteOrigin(await headers())}/l/${letter.id}`}
      senderName={letter.senderName}
      receiverName={letter.receiverName}
      designId={letter.designId}
      handwritingId={letter.handwritingId}
      expires={expiryDate(letter.createdAt).toISOString()}
    />
  );
}
