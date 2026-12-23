import type { Metadata } from "next";
import { Suspense } from "react";
import { getLanguage } from "@/i18n/server";
import { translations } from "@/i18n/translations";
import { Create } from "./Create";

export async function generateMetadata(): Promise<Metadata> {
  return { title: translations[await getLanguage()].create.title };
}

export default function CreatePage() {
  return (
    <Suspense>
      <Create />
    </Suspense>
  );
}
