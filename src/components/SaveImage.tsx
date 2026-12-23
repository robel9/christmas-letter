"use client";

import { useEffect, useRef, useState } from "react";
import type { DesignConfig } from "@/designs/types";
import { useI18n } from "@/i18n/I18nProvider";
import { site } from "@/config/site";
import { letterToImage } from "@/lib/export-image";

/**
 * Makes a picture of the letter and shows it. In-app browsers often block
 * downloads, so the picture itself can also be pressed and held to save.
 */
export function SaveImage({ config, getPaper }: { config: DesignConfig; getPaper: () => HTMLElement | null }) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [result, setResult] = useState<{ url: string; file: File; canShare: boolean } | null>(null);

  useEffect(() => {
    if (!result) return;
    dialog.current?.showModal();
    return () => URL.revokeObjectURL(result.url);
  }, [result]);

  async function make() {
    const paper = getPaper();
    if (!paper || state === "busy") return;
    setState("busy");
    try {
      const blob = await letterToImage(paper, config);
      const file = new File([blob], `${site.slug}.jpg`, { type: blob.type });
      const canShare = typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
      setResult({ url: URL.createObjectURL(blob), file, canShare });
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <button type="button" className="btn btn-line" onClick={make} aria-disabled={state === "busy"}>
        {state === "busy" ? t.letter.saving : t.letter.save}
      </button>
      {state === "failed" && (
        <p role="alert" className="basis-full text-center">
          {t.letter.saveFailed}
        </p>
      )}
      {result && (
        <dialog ref={dialog} className="keepsake" onClose={() => setResult(null)} aria-label={t.letter.saveTitle}>
          <p className="font-display text-xl">{t.letter.saveTitle}</p>
          <p className="mt-1">{t.letter.saveHint}</p>
          {/* A blob made on this device: next/image has nothing to optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.url} alt={t.letter.saveAlt} className="mx-auto my-4 max-h-[56vh] w-auto max-w-full" />
          <div className="flex flex-wrap items-center gap-3">
            <a className="btn" href={result.url} download={result.file.name}>
              {t.letter.download}
            </a>
            {result.canShare && (
              <button type="button" className="btn btn-line" onClick={() => navigator.share({ files: [result.file] }).catch(() => {})}>
                {t.letter.shareImage}
              </button>
            )}
            <button type="button" className="link" onClick={() => dialog.current?.close()}>
              {t.common.close}
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
