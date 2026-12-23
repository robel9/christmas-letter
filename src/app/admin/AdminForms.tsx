"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/i18n/I18nProvider";
import { deleteLetter, signIn } from "./actions";

/** The admin page is written on the server, so a new language needs a refresh. */
export function AdminLanguage({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <div onClick={() => router.refresh()}>
      <LanguageToggle className={className} />
    </div>
  );
}

export function SignIn() {
  const a = useI18n().t.admin;
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="sheet mt-7 p-7">
      <label htmlFor="password" className="font-display text-2xl">
        {a.password}
      </label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className="field text-xl" aria-invalid={Boolean(state)} />
      {state && (
        <p role="alert" className="mt-3 font-bold text-alert">
          {a[state]}
        </p>
      )}
      <button type="submit" className="btn mt-6" disabled={pending}>
        {a.signIn}
      </button>
    </form>
  );
}

/** Deleting cannot be undone, so it takes a second tap. */
export function DeleteLetter({ id }: { id: string }) {
  const a = useI18n().t.admin;
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" className="link" onClick={() => setAsking(true)}>
        {a.remove}
      </button>
    );
  return (
    <form action={deleteLetter} className="flex flex-wrap items-center gap-x-5">
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="link font-bold text-alert">
        {a.confirm}
      </button>
      <button type="button" autoFocus className="link" onClick={() => setAsking(false)}>
        {a.cancel}
      </button>
    </form>
  );
}
