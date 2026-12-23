"use client";

import { Notice } from "@/components/Notice";
import { useI18n } from "@/i18n/I18nProvider";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const { t } = useI18n();
  return (
    <Notice
      kind="failure"
      action={
        <button type="button" className="btn" onClick={() => retry()}>
          {t.failure.retry}
        </button>
      }
    />
  );
}
