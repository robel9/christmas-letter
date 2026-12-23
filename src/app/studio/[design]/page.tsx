import { notFound } from "next/navigation";
import { Studio } from "./Studio";
import { designIds } from "@/lib/letter";

/** Development only: the stage that scripts/make-previews.mjs photographs. */
export default async function StudioPage({ params }: PageProps<"/studio/[design]">) {
  if (process.env.NODE_ENV === "production") notFound();
  const { design } = await params;
  const id = designIds.find((d) => d === design) ?? (design === "home" ? "home" : null);
  if (!id) notFound();
  return <Studio id={id} />;
}
