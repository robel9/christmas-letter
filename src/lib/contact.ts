import { z } from "zod";
import { personName } from "./letter";

/**
 * A phone number in international form, or null. Ethiopian numbers may be
 * typed the usual way (0911…, 911…, 251911…); others need their country code.
 */
export function normalizePhone(input: string): string | null {
  let s = input.replace(/[\s().\-\u2010-\u2015\u200e\u200f\u202a-\u202e]/g, "").replace(/^00/, "+");
  if (/^0[1-9]\d{8}$/.test(s)) s = `+251${s.slice(1)}`;
  else if (/^[79]\d{8}$/.test(s)) s = `+251${s}`;
  else if (/^251[1-9]\d{8}$/.test(s)) s = `+${s}`;
  s = s.replace(/^\+2510/, "+251");
  if (s.startsWith("+251")) return /^\+251[1-9]\d{8}$/.test(s) ? s : null;
  return /^\+[1-9]\d{7,14}$/.test(s) ? s : null;
}

/** Who asked for the link. The number is not verified: anyone can type any number. */
export const contactInput = z.object({
  contactName: personName,
  contactPhone: z
    .string()
    .max(40)
    .transform((s, ctx) => {
      const phone = normalizePhone(s);
      if (phone) return phone;
      ctx.addIssue({ code: "custom", message: "phone" });
      return z.NEVER;
    }),
});
export type Contact = { name: string; phone: string };
