import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { site } from "@/config/site";
import { fontVariables } from "@/fonts";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getLanguage } from "@/i18n/server";
import { translations } from "@/i18n/translations";
import { siteOrigin } from "@/lib/origin";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLanguage();
  return {
    metadataBase: new URL(siteOrigin(await headers())),
    title: { default: site.name[lang], template: `%s · ${site.name[lang]}` },
    description: translations[lang].home.description,
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1d3f56" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLanguage();
  return (
    <html lang={lang} className={fontVariables}>
      <body>
        <I18nProvider initial={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
