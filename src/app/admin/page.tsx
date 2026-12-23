import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/config/site";
import { getLanguage } from "@/i18n/server";
import { translations } from "@/i18n/translations";
import { adminReady, isAdmin } from "@/lib/admin";
import { isLetterId, type Language } from "@/lib/letter";
import { adminStore, storageMissing, type LetterRecord, type Page, type Person } from "@/lib/store";
import { signOut } from "./actions";
import { AdminLanguage, DeleteLetter, SignIn } from "./AdminForms";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const PER_PAGE = 50;

type Data = { kind: "people"; list: Page<Person> } | { kind: "letters"; list: Page<LetterRecord> } | { kind: "failed" };

async function load(people: boolean, find: string, page: number): Promise<Data> {
  if (storageMissing) return { kind: "failed" };
  try {
    const from = (page - 1) * PER_PAGE;
    if (people) return { kind: "people", list: await adminStore.people(from, PER_PAGE) };
    if (!find) return { kind: "letters", list: await adminStore.records(from, PER_PAGE) };
    const id = find.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop() ?? "";
    const hit = isLetterId(id) ? await adminStore.record(id) : null;
    return { kind: "letters", list: { items: hit ? [hit] : [], total: hit ? 1 : 0 } };
  } catch (error) {
    console.error("Admin page could not read the database:", error instanceof Error ? error.name : "unknown error");
    return { kind: "failed" };
  }
}

const when = (iso: string, lang: Language) =>
  new Intl.DateTimeFormat(lang === "am" ? "am-ET" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Addis_Ababa" }).format(new Date(iso));

/** One labelled value: a cell in a row on wide screens, a line on phones. */
function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="[overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const lang = await getLanguage();
  const t = translations[lang];
  const a = t.admin;
  const signedIn = await isAdmin();

  if (!signedIn)
    return (
      <main className="min-h-[100svh] bg-night px-5 pt-3 pb-12">
        <AdminLanguage className="justify-end" />
        <div className="mx-auto max-w-md pt-[10vh]">
          <h1 className="text-4xl">{a.title}</h1>
          {adminReady() ? <SignIn /> : <p className="mt-5 text-lg">{a.notReady}</p>}
        </div>
      </main>
    );

  const q = await searchParams;
  const people = q.view === "people";
  const find = typeof q.find === "string" ? q.find.trim() : "";
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(q.page)) || 1));
  const data = await load(people, find, page);
  const list = data.kind === "failed" ? null : data.list;
  const href = (p: number) => `/admin?${people ? "view=people&" : ""}page=${p}`;
  const tab = (active: boolean) => `link text-xl ${active ? "font-bold decoration-gold" : ""}`;

  return (
    <main className="min-h-[100svh] bg-night px-5 pt-3 pb-16">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-x-6">
          <Link href="/" className="font-display text-lg">
            {site.name[lang]}
          </Link>
          <div className="flex items-center gap-4">
            <AdminLanguage />
            <form action={signOut}>
              <button type="submit" className="link">
                {a.signOut}
              </button>
            </form>
          </div>
        </header>

        <h1 className="mt-8 text-4xl">{a.title}</h1>
        <nav className="mt-3 flex gap-7">
          <Link href="/admin" prefetch={false} className={tab(!people)} aria-current={people ? undefined : "page"}>
            {a.letters}
          </Link>
          <Link href="/admin?view=people" prefetch={false} className={tab(people)} aria-current={people ? "page" : undefined}>
            {a.people}
          </Link>
        </nav>

        {!people && (
          <form action="/admin" className="mt-6 flex max-w-2xl flex-wrap items-end gap-4">
            <div className="min-w-0 flex-1 basis-60">
              <label htmlFor="find" className="font-bold">
                {a.find}
              </label>
              <input id="find" name="find" defaultValue={find} placeholder={a.findHint} autoComplete="off" className="field border-cream placeholder:text-cream/75" />
            </div>
            <button type="submit" className="btn btn-line">
              {a.findButton}
            </button>
          </form>
        )}
        {find && !people && (
          <Link href="/admin" prefetch={false} className="link mt-2">
            {a.showAll}
          </Link>
        )}

        {!list ? (
          <p role="alert" className="mt-8 text-lg font-bold text-alert-light">
            {a.unavailable}
          </p>
        ) : (
          <>
            {!find && <p className="mt-7 tabular-nums">{`${people ? a.people : a.letters}: ${list.total}`}</p>}
            {!list.items.length && <p className="mt-6 text-lg">{find ? a.notFound : a.empty}</p>}
            {list.items.length > 0 && (
              <ul className="sheet mt-3 divide-y divide-ink/15 px-5">
                {data.kind === "people" &&
                  data.list.items.map((p) => (
                    <li key={p.phone} className="py-4">
                      <dl className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-[2fr_1.6fr_.7fr_1.6fr]">
                        <Cell label={a.name}>{p.name}</Cell>
                        <Cell label={a.phone}>
                          <a href={`tel:${p.phone}`} className="underline tabular-nums">
                            {p.phone}
                          </a>
                        </Cell>
                        <Cell label={a.count}>{p.letters}</Cell>
                        <Cell label={a.last}>{when(p.lastAt, lang)}</Cell>
                      </dl>
                    </li>
                  ))}
                {data.kind === "letters" &&
                  data.list.items.map((l) => (
                    <li key={l.id} className="py-4 sm:flex sm:items-start sm:gap-5">
                      <dl className="grid flex-1 grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-[1fr_1fr_1.3fr_1fr_1fr]">
                        <Cell label={a.from}>{l.senderName}</Cell>
                        <Cell label={a.to}>{l.receiverName}</Cell>
                        <Cell label={a.sender}>
                          {l.contact.name}
                          <a href={`tel:${l.contact.phone}`} className="block underline tabular-nums">
                            {l.contact.phone}
                          </a>
                        </Cell>
                        <Cell label={a.design}>{t.designs[l.designId].name}</Cell>
                        <Cell label={a.date}>{when(l.createdAt, lang)}</Cell>
                      </dl>
                      <div className="sm:w-28 sm:shrink-0">
                        <DeleteLetter id={l.id} />
                      </div>
                    </li>
                  ))}
              </ul>
            )}
            {!find && (page > 1 || list.total > page * PER_PAGE) && (
              <nav className="mt-5 flex justify-between">
                {page > 1 ? (
                  <Link href={href(page - 1)} prefetch={false} className="link">
                    {a.newer}
                  </Link>
                ) : (
                  <span />
                )}
                {list.total > page * PER_PAGE && (
                  <Link href={href(page + 1)} prefetch={false} className="link">
                    {a.older}
                  </Link>
                )}
              </nav>
            )}
            <p className="mt-6">{a.note}</p>
          </>
        )}
      </div>
    </main>
  );
}
