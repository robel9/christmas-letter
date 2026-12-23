"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Envelope } from "@/components/Envelope";
import { HomeScene } from "@/components/HomeScene";
import { LanguageToggle } from "@/components/LanguageToggle";
import { formatDate } from "@/components/LetterPaper";
import { site } from "@/config/site";
import { designs } from "@/designs/catalog";
import { DesignLoader } from "@/designs/kits";
import { useI18n } from "@/i18n/I18nProvider";
import { fill } from "@/i18n/translations";
import type { DesignId, HandwritingId } from "@/lib/letter";
import { textLang } from "@/lib/text";

type Props = { url: string; senderName: string; receiverName: string; designId: DesignId; handwritingId: HandwritingId; expires: string };

const never = () => () => {};

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older in-app browsers have no clipboard API.
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    return ok;
  }
}

export function Sent({ url, senderName, receiverName, designId, handwritingId, expires }: Props) {
  const { t, lang } = useI18n();
  const s = t.sent;
  const text = fill(s.shareText, { sender: senderName });
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const canShare = useSyncExternalStore(never, () => typeof navigator.share === "function", () => false);
  const timer = useRef(0);

  useEffect(() => {
    let live = true;
    import("qrcode")
      .then((m) => m.toDataURL(url, { width: 1024, margin: 3, errorCorrectionLevel: "M", color: { dark: "#1c3a52", light: "#ffffff" } }))
      .then((d) => live && setQr(d))
      .catch(() => {});
    return () => {
      live = false;
      clearTimeout(timer.current);
    };
  }, [url]);

  async function copy() {
    setCopied((await copyText(url)) ? "yes" : "no");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 3500);
  }

  return (
    <main className="relative isolate min-h-[100svh] overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <HomeScene quiet />
      </div>
      <header className="flex items-center justify-between px-5 pt-3">
        <Link href="/" className="font-display text-lg">
          {site.name[lang]}
        </Link>
        <LanguageToggle className="-mr-2" />
      </header>
      <div className="mx-auto grid w-full max-w-5xl gap-x-16 gap-y-9 px-5 pt-6 pb-16 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:pt-14">
        <div className="mx-auto w-[min(76vw,440px)] lg:sticky lg:top-14 lg:w-full">
          <div className="float relative">
            <div className="absolute inset-x-[4%] -bottom-[7%] h-[14%] rounded-[50%] bg-[#05141f]/60 blur-xl" />
            <DesignLoader id={designId}>
              {(kit) => <Envelope config={designs[designId]} kit={kit} receiverName={receiverName} senderName={senderName} hand={handwritingId} t={t} />}
            </DesignLoader>
          </div>
        </div>
        <div>
          <h1 className="text-[clamp(1.9rem,7vw,3.1rem)] [overflow-wrap:anywhere]" lang={lang}>
            {fill(s.title, { name: receiverName })}
          </h1>
          <p className="mt-3 text-[1.15rem] [overflow-wrap:anywhere]">{fill(s.lead, { name: receiverName })}</p>

          <div className="sheet mt-6 p-4">
            <label htmlFor="letter-link" className="text-base font-bold">
              {s.link}
            </label>
            <input id="letter-link" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="field text-[1rem]" />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={copy}>
              {copied === "yes" ? s.copied : s.copy}
            </button>
            <a className="btn btn-line" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}>
              {s.whatsapp}
            </a>
            <a className="btn btn-line" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}>
              {s.telegram}
            </a>
            {canShare && (
              <button type="button" className="btn btn-line" onClick={() => navigator.share({ text: `${text} ${url}` }).catch(() => {})}>
                {s.share}
              </button>
            )}
          </div>
          <p role="status" className={copied === "no" ? "mt-3 font-bold" : "sr-only"}>
            {copied === "yes" ? s.copied : copied === "no" ? s.copyFailed : ""}
          </p>

          <div className="mt-7 space-y-2">
            <p className="font-bold">{s.privacy}</p>
            <p suppressHydrationWarning>{fill(s.expiry, { date: formatDate(expires, lang) })}</p>
          </div>

          <div className="sheet mt-8 flex items-center gap-4 p-4">
            {qr ? (
              // A data URL drawn on this device: nothing for next/image to optimise.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={fill(s.qrAlt, { name: receiverName })} className="w-[38%] max-w-[168px] shrink-0" />
            ) : (
              <div className="aspect-square w-[38%] max-w-[168px] shrink-0 bg-white" />
            )}
            <div>
              <h2 className="text-xl">{s.qrTitle}</h2>
              <p className="mt-1 text-base">{s.qrText}</p>
              {qr && (
                <a className="link font-bold" href={qr} download={`${site.slug}-qr.png`}>
                  {s.qrDownload}
                </a>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/create" className="btn">
              {s.another}
            </Link>
            <a href={url} className="link" lang={textLang(s.open)}>
              {s.open}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
