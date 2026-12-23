"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DesignPreview } from "@/components/DesignPreview";
import { handStyle } from "@/components/handwriting";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LetterExperience } from "@/components/LetterExperience";
import { limits, site } from "@/config/site";
import { useI18n } from "@/i18n/I18nProvider";
import { fill } from "@/i18n/translations";
import { useHydrated } from "@/lib/device";
import { normalizePhone } from "@/lib/contact";
import { clearDraft, emptyDraft, getReply, loadContact, loadDraft, saveContact, saveDraft, setReply, type Draft, type Reply } from "@/lib/draft";
import { designIds, handwritingIds, letterInput } from "@/lib/letter";
import { clampChars, countChars, textLang } from "@/lib/text";

const stepKeys = ["names", "letter", "design", "preview"] as const;
const starterKeys = ["family", "partner", "friend", "colleague", "faraway"] as const;
type StarterKey = (typeof starterKeys)[number];
type Failure = "network" | "rate_limited" | "unavailable" | "invalid";

export function Create() {
  // The draft lives in the browser, so the form starts there too.
  return useHydrated() ? <Form /> : <div className="min-h-[100svh] bg-night" />;
}

function start(): { draft: Draft; reply: Reply | null } {
  const draft = loadDraft();
  const reply = getReply();
  if (!reply) return { draft, reply: null };
  const sameLetter = draft.receiverName.trim() === reply.receiverName;
  // Answering someone never throws away a letter that is already under way.
  if (draft.message.trim() && !sameLetter) return { draft, reply };
  return { draft: { ...draft, ...reply }, reply: null };
}

function Form() {
  const { t, lang } = useI18n();
  const c = t.create;
  const router = useRouter();
  const params = useSearchParams();
  const [initial] = useState(start);
  const [draft, setDraft] = useState(initial.draft);
  const [reply, setReplyOffer] = useState(initial.reply);
  const [now] = useState(() => new Date().toISOString());
  const [tried, setTried] = useState(false);
  const [starter, setStarter] = useState<StarterKey | null>(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [contact, setContact] = useState(() => {
    const saved = loadContact();
    return { name: saved.name || null, phone: saved.phone } as { name: string | null; phone: string };
  });
  const [website, setWebsite] = useState("");
  const busy = useRef(false);
  const created = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstPaint = useRef(true);

  const from = draft.senderName.trim();
  const to = draft.receiverName.trim();
  const namesOk = Boolean(from && to);
  const textOk = Boolean(draft.message.trim());
  // The name on the letter is a good first guess, until another one is typed.
  const contactName = contact.name ?? from;
  const phone = normalizePhone(contact.phone);
  // The step lives in the address, so the phone's own back button works.
  const asked = Math.min(5, Math.max(1, Number(params.get("step")) || 1));
  const step = !namesOk ? 1 : !textOk ? Math.min(asked, 2) : asked;

  useEffect(() => {
    if (!created.current) saveDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (!initial.reply) setReply(null);
  }, [initial.reply]);

  useEffect(() => {
    if (firstPaint.current) {
      firstPaint.current = false;
      return;
    }
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  function go(next: number) {
    setTried(false);
    setFailure(null);
    if (next < step && window.history.state?.fromStep === next) window.history.back();
    else window.history.pushState({ fromStep: step }, "", next === 1 ? "/create" : `/create?step=${next}`);
  }

  function submitStep(e: FormEvent) {
    e.preventDefault();
    if ((step === 1 && !namesOk) || (step === 2 && !textOk)) {
      setTried(true);
      const id = step === 2 ? "message" : to ? "from" : "to";
      document.getElementById(id)?.focus();
      return;
    }
    go(step + 1);
  }

  const starterText = (k: StarterKey) => clampChars(fill(c.starters[k].text, { to, from }), limits.message);
  function chooseStarter(k: StarterKey) {
    const untouched = !draft.message.trim() || starterKeys.some((s) => starterText(s) === draft.message);
    if (untouched) update({ message: starterText(k) });
    else setStarter(k);
  }

  async function createLetter(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    if (!contactName.trim() || !phone) {
      setTried(true);
      document.getElementById(contactName.trim() ? "phone" : "contact")?.focus();
      return;
    }
    busy.current = true;
    setSaving(true);
    setFailure(null);
    const parsed = letterInput.safeParse({ ...draft, language: lang });
    let problem: Failure = "invalid";
    if (parsed.success) {
      try {
        const res = await fetch("/api/letters", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...parsed.data, contactName, contactPhone: phone, nickname: website }),
          signal: AbortSignal.timeout?.(25_000),
        });
        const body = (await res.json().catch(() => null)) as { id?: string; error?: Failure } | null;
        if (res.ok && body?.id) {
          created.current = true;
          clearDraft();
          saveContact({ name: contactName.trim(), phone });
          // Stay locked: the page is leaving, and a second tap must not send twice.
          router.push(`/sent/${body.id}`);
          return;
        }
        problem = body?.error && body.error in c.errors ? body.error : "unavailable";
      } catch {
        problem = "network";
      }
    }
    setFailure(problem);
    setSaving(false);
    busy.current = false;
  }

  if (reply) {
    return (
      <main className="grid min-h-[100svh] place-items-center bg-night px-5 py-10">
        <div className="sheet w-full max-w-md p-7">
          <h1 className="text-3xl [overflow-wrap:anywhere]">{fill(c.draft.found, { to: to || "…" })}</h1>
          <div className="mt-6 flex flex-col items-start gap-3">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setReply(null);
                setReplyOffer(null);
              }}
            >
              {c.draft.continue}
            </button>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                setDraft({ ...emptyDraft, ...reply });
                setReply(null);
                setReplyOffer(null);
              }}
            >
              {fill(c.draft.reply, { name: reply.receiverName })}
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (step === 4) {
    return (
      <main>
        <h1 className="sr-only" tabIndex={-1} ref={heading}>
          {fill(c.preview.heading, { to })}
        </h1>
        <LetterExperience
          letter={{ ...draft, senderName: from, receiverName: to, message: draft.message.trimEnd(), createdAt: now }}
          bottomInset={84}
        />
        <div className="fixed inset-x-0 bottom-0 z-20 bg-night-deep px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <button type="button" className="btn btn-line" onClick={() => go(3)}>
              {c.preview.edit}
            </button>
            <button type="button" className="btn" onClick={() => go(5)}>
              {c.preview.create}
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (step === 5) {
    const l = c.login;
    const nameMissing = tried && !contactName.trim();
    const phoneWrong = tried && !phone;
    return (
      <main className="flex min-h-[100svh] flex-col bg-night">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 pt-3">
          <Link href="/" className="font-display text-lg">
            {site.name[lang]}
          </Link>
          <LanguageToggle className="-mr-2" />
        </header>
        <form onSubmit={createLetter} noValidate className="mx-auto w-full max-w-xl px-5 pt-8 pb-12 sm:pt-16">
          <h1 ref={heading} tabIndex={-1} className="text-[clamp(2rem,8vw,3rem)] outline-none">
            {l.heading}
          </h1>
          <p className="mt-3 text-[1.15rem] [overflow-wrap:anywhere]">{fill(l.lead, { to })}</p>
          <div className="sheet mt-7 space-y-7 px-6 pt-7 pb-8 sm:px-10">
            <div>
              <label htmlFor="contact" className="font-display text-2xl">
                {l.name}
              </label>
              <input
                id="contact"
                name="name"
                autoComplete="name"
                autoCapitalize="words"
                enterKeyHint="next"
                className="field text-[1.4rem]"
                value={contactName}
                onChange={(e) => setContact((v) => ({ ...v, name: clampChars(e.target.value, limits.name) }))}
                aria-invalid={nameMissing}
                aria-describedby="contact-note"
              />
              <p id="contact-note" className="mt-1.5 text-base font-bold text-alert">
                {nameMissing ? c.names.required : ""}
              </p>
            </div>
            <div>
              <label htmlFor="phone" className="font-display text-2xl">
                {l.phone}
              </label>
              <input
                id="phone"
                name="tel"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                enterKeyHint="go"
                className="field text-[1.4rem] tabular-nums"
                value={contact.phone}
                onChange={(e) => setContact((v) => ({ ...v, phone: e.target.value.slice(0, 40) }))}
                aria-invalid={phoneWrong}
                aria-describedby="phone-note"
              />
              <p id="phone-note" className={`mt-1.5 text-base ${phoneWrong ? "font-bold text-alert" : ""}`}>
                {phoneWrong ? l.phoneWrong : l.phoneHint}
              </p>
            </div>
          </div>
          <p className="mt-5 [overflow-wrap:anywhere]">{fill(l.privacy, { to })}</p>
          {failure && (
            <p role="alert" className="mt-5 font-bold text-alert-light">
              {fill(c.errors[failure], { max: limits.lettersPerHour })}
            </p>
          )}
          <div className="mt-7 flex items-center justify-between gap-4">
            <button type="button" className="btn btn-line" onClick={() => go(4)} disabled={saving}>
              {t.common.back}
            </button>
            <button type="submit" className="btn" aria-disabled={saving}>
              {saving ? c.preview.creating : failure ? c.errors.retry : l.button}
            </button>
          </div>
        </form>
      </main>
    );
  }

  const sampleTo = to;
  const count = countChars(draft.message);
  return (
    <main className="min-h-[100svh] bg-night">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-3">
        <Link href="/" className="font-display text-lg">
          {site.name[lang]}
        </Link>
        <LanguageToggle className="-mr-2" />
      </header>

      <form onSubmit={submitStep} noValidate className={`mx-auto px-5 pt-4 pb-32 ${step === 3 ? "max-w-5xl" : "max-w-2xl"}`}>
        <Progress step={step} labels={stepKeys.map((k) => c.steps[k])} text={fill(c.progress, { step })} />

        {step === 1 && (
          <>
            <h1 ref={heading} tabIndex={-1} className="mt-8 text-[clamp(2rem,8vw,3rem)] outline-none">
              {c.names.heading}
            </h1>
            <div className="sheet mt-7 space-y-8 px-6 pt-7 pb-9 sm:px-10">
              {(
                [
                  ["to", "receiverName", c.names.to, c.names.toHint],
                  ["from", "senderName", c.names.from, c.names.fromHint],
                ] as const
              ).map(([id, key, label, hint]) => {
                const missing = tried && !draft[key].trim();
                return (
                  <div key={id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <label htmlFor={id} className="font-display text-2xl">
                        {label}
                      </label>
                      <span className="text-base tabular-nums">{`${countChars(draft[key])}/${limits.name}`}</span>
                    </div>
                    <input
                      id={id}
                      value={draft[key]}
                      onChange={(e) => update({ [key]: clampChars(e.target.value, limits.name) })}
                      autoComplete="off"
                      autoCapitalize="words"
                      enterKeyHint="next"
                      aria-invalid={missing}
                      aria-describedby={`${id}-note`}
                      className="field text-[1.9rem]"
                      style={{ ...handStyle(draft.handwritingId), lineHeight: 1.5 }}
                    />
                    <p id={`${id}-note`} className={`mt-1.5 text-base ${missing ? "font-bold text-alert" : ""}`}>
                      {missing ? c.names.required : hint}
                    </p>
                  </div>
                );
              })}
            </div>
            {/* Honeypot: hidden from people and screen readers, tempting for bots. */}
            <div aria-hidden className="absolute top-0 -left-[9999px] h-px w-px overflow-hidden">
              <input tabIndex={-1} name="nickname" autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 ref={heading} tabIndex={-1} className="mt-8 text-[clamp(1.8rem,7vw,2.6rem)] outline-none [overflow-wrap:anywhere]">
              {fill(c.letter.heading, { to })}
            </h1>
            <p id="starters" className="mt-4">
              {c.letter.starters}
            </p>
            <div role="group" aria-labelledby="starters" className="mt-1 flex flex-wrap gap-x-5">
              {starterKeys.map((k) => (
                <button key={k} type="button" className="link font-bold" onClick={() => chooseStarter(k)}>
                  {c.starters[k].label}
                </button>
              ))}
            </div>
            {starter && (
              <div role="alertdialog" aria-labelledby="replace-title" aria-describedby="replace-text" className="mt-3 border-l-4 border-gold py-1 pl-4">
                <p id="replace-title" className="font-display text-xl">
                  {c.letter.replaceTitle}
                </p>
                <p id="replace-text">{c.letter.replaceText}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="button" autoFocus className="btn" onClick={() => setStarter(null)}>
                    {c.letter.keep}
                  </button>
                  <button
                    type="button"
                    className="btn btn-line"
                    onClick={() => {
                      update({ message: starterText(starter) });
                      setStarter(null);
                    }}
                  >
                    {c.letter.replace}
                  </button>
                </div>
              </div>
            )}
            <div className="sheet relative mt-4 px-6 pt-6 pb-3 sm:px-10">
              <label htmlFor="message" className="sr-only">
                {c.letter.label}
              </label>
              <textarea
                id="message"
                value={draft.message}
                onChange={(e) => update({ message: clampChars(e.target.value, limits.message) })}
                placeholder={c.letter.placeholder}
                aria-invalid={tried && !textOk}
                aria-describedby="message-note"
                lang={draft.message ? textLang(draft.message) : undefined}
                className="block min-h-[46svh] w-full resize-none [field-sizing:content] bg-transparent text-[1.45rem] outline-none placeholder:text-ink-soft"
                style={{
                  ...handStyle(draft.handwritingId),
                  lineHeight: "2.4rem",
                  backgroundImage: "linear-gradient(transparent calc(2.4rem - 1.5px), rgb(74 127 165 / .4) 0)",
                  backgroundSize: "100% 2.4rem",
                  backgroundAttachment: "local",
                }}
              />
              <p id="message-note" className="mt-2 flex justify-between gap-4 text-base">
                <span className="font-bold text-alert">{tried && !textOk ? c.letter.required : ""}</span>
                <span className="shrink-0 tabular-nums">{fill(c.letter.count, { count, max: limits.message })}</span>
              </p>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h1 ref={heading} tabIndex={-1} className="mt-8 text-[clamp(2rem,8vw,3rem)] outline-none">
              {c.design.heading}
            </h1>
            <fieldset className="mt-5 min-w-0">
              <legend className="sr-only">{c.design.designs}</legend>
              <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pt-2 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0">
                {designIds.map((id) => (
                  <label key={id} className="group relative w-[70vw] max-w-[300px] shrink-0 cursor-pointer snap-start sm:w-auto sm:max-w-none">
                    <input type="radio" name="design" className="peer sr-only" checked={draft.designId === id} onChange={() => update({ designId: id })} />
                    <span className="block bg-page p-2 text-ink pb-3 shadow-[0_10px_20px_-10px_rgb(5_20_34/.8)] outline-gold peer-checked:outline-4 peer-focus-visible:outline-4 peer-focus-visible:outline-dashed">
                      <DesignPreview id={id} senderName={from} receiverName={to} message={draft.message} hand={draft.handwritingId} now={now} />
                      <span className="mt-2.5 flex items-start justify-between gap-2 px-1">
                        <span>
                          <span className="block font-display text-xl leading-tight">{t.designs[id].name}</span>
                          <span className="mt-0.5 block text-base leading-snug">{t.designs[id].note}</span>
                        </span>
                        {draft.designId === id && (
                          <svg viewBox="0 0 28 28" className="mt-0.5 w-7 shrink-0" aria-hidden>
                            <circle cx="14" cy="14" r="13" fill="#c4452f" />
                            <path d="M8 14.500l4 4 8-9" fill="none" stroke="#fff8e8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <fieldset className="min-w-0">
                <legend className="font-display text-2xl">{c.design.handwriting}</legend>
                <div className="sheet mt-3 divide-y-2 divide-ink/15 px-4">
                  {handwritingIds.map((id) => (
                    <label key={id} className="flex min-h-16 cursor-pointer items-center gap-3 py-2">
                      <input type="radio" name="hand" className="h-5 w-5 shrink-0 accent-ink" checked={draft.handwritingId === id} onChange={() => update({ handwritingId: id })} />
                      <span className="min-w-0">
                        <span className="block text-base">{t.handwriting[id]}</span>
                        <span className="block truncate py-1 text-[1.55rem] leading-snug" style={handStyle(id)}>
                          {fill(c.design.sample, { to: sampleTo })}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="min-w-0">
                <legend className="font-display text-2xl">{c.design.music}</legend>
                <label className="sheet mt-3 flex min-h-16 cursor-pointer items-center gap-3 px-4 py-3">
                  <input type="checkbox" className="h-5 w-5 shrink-0 accent-ink" checked={draft.musicEnabled} onChange={(e) => update({ musicEnabled: e.target.checked })} />
                  {c.design.musicOn}
                </label>
              </fieldset>
            </div>
          </>
        )}

        <div className="fixed inset-x-0 bottom-0 z-10 bg-night-deep px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
            {step > 1 ? (
              <button type="button" className="btn btn-line" onClick={() => go(step - 1)}>
                {t.common.back}
              </button>
            ) : (
              <Link href="/" className="link">
                {t.common.back}
              </Link>
            )}
            <button type="submit" className="btn">
              {step === 3 ? c.steps.preview : t.common.next}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}

/** A thread with four wax dots, filled as the letter comes together. */
function Progress({ step, labels, text }: { step: number; labels: string[]; text: string }) {
  return (
    <div>
      <p className="sr-only" role="status">
        {text}: {labels[step - 1]}
      </p>
      <ol aria-hidden className="grid grid-cols-4">
        {labels.map((label, i) => {
          const done = i < step;
          return (
            <li key={label} className="relative flex flex-col items-center text-center text-[.95rem] leading-tight">
              {i > 0 && <span className={`absolute top-[9px] right-1/2 h-[3px] w-full ${done ? "bg-gold" : "bg-cream/30"}`} />}
              <span className={`relative z-10 h-[21px] w-[21px] rounded-[48%_52%_55%_45%] border-[3px] ${done ? "border-gold bg-gold" : "border-cream/70 bg-night"}`} />
              <span className={`mt-1.5 ${i === step - 1 ? "font-bold" : ""}`}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
