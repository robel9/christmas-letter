import { z } from "zod";
import { limits } from "@/config/site";
import { countChars } from "./text";

export const designIds = ["classic-post", "midnight-snow", "fireside", "genna", "golden-night", "paper-village"] as const;
export type DesignId = (typeof designIds)[number];

export const handwritingIds = ["quick", "pen", "formal"] as const;
export type HandwritingId = (typeof handwritingIds)[number];

export const languages = ["en", "am"] as const;
export type Language = (typeof languages)[number];

// Control characters and direction overrides have no place in a letter and can
// be used to disguise text. Line breaks and tabs are kept.
const UNSAFE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;

export const personName = z
  .string()
  .transform((s) => s.replace(UNSAFE, "").replace(/\s+/g, " ").trim())
  .refine((s) => s.length > 0 && countChars(s) <= limits.name);

const message = z
  .string()
  .transform((s) => s.replace(/\r\n?/g, "\n").replace(UNSAFE, "").replace(/^\n+|\s+$/g, ""))
  .refine((s) => s.length > 0 && countChars(s) <= limits.message);

export const letterInput = z.object({
  senderName: personName,
  receiverName: personName,
  message,
  designId: z.enum(designIds),
  handwritingId: z.enum(handwritingIds),
  musicEnabled: z.boolean(),
  language: z.enum(languages),
});
export type LetterInput = z.infer<typeof letterInput>;

export type Letter = LetterInput & { id: string; createdAt: string };

export const isLetterId = (id: string) => /^[A-Za-z0-9_-]{12,32}$/.test(id);

export const expiryDate = (createdAt: string) =>
  new Date(new Date(createdAt).getTime() + limits.expiryDays * 86_400_000);
