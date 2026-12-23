"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { endSession, isAdmin, passwordMatches, startSession } from "@/lib/admin";
import { isLetterId } from "@/lib/letter";
import { allowAdminTry, clientIp } from "@/lib/rate-limit";
import { adminStore, storageMissing } from "@/lib/store";

export type SignInState = "wrong" | "tooMany" | "unavailable" | null;

export async function signIn(_: SignInState, form: FormData): Promise<SignInState> {
  // Without the database tries cannot be counted, so nobody gets to guess.
  if (storageMissing) return "unavailable";
  try {
    if (!(await allowAdminTry(clientIp(await headers())))) return "tooMany";
  } catch {
    return "unavailable";
  }
  if (!passwordMatches(String(form.get("password") ?? ""))) return "wrong";
  await startSession();
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin");
}

export async function deleteLetter(form: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(form.get("id") ?? "");
  if (isLetterId(id)) await adminStore.remove(id);
  revalidatePath("/admin");
}
