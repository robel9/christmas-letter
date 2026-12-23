import { limits, site } from "@/config/site";
import { designIds, handwritingIds, type DesignId, type HandwritingId } from "./letter";
import { clampChars } from "./text";

export type Draft = {
  senderName: string;
  receiverName: string;
  message: string;
  designId: DesignId;
  handwritingId: HandwritingId;
  musicEnabled: boolean;
};

export const emptyDraft: Draft = {
  senderName: "",
  receiverName: "",
  message: "",
  designId: "classic-post",
  handwritingId: "pen",
  musicEnabled: true,
};

const DRAFT = `${site.slug}-draft`;
const CONTACT = `${site.slug}-contact`;
const REPLY = `${site.slug}-reply`;

// Storage can be blocked (private windows, some in-app browsers). The form
// keeps working from memory in that case.
function read(storage: "localStorage" | "sessionStorage", key: string): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(window[storage].getItem(key) ?? "null");
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
function write(storage: "localStorage" | "sessionStorage", key: string, value: unknown) {
  try {
    if (value === null) window[storage].removeItem(key);
    else window[storage].setItem(key, JSON.stringify(value));
  } catch {}
}

const str = (v: unknown, max: number) => (typeof v === "string" ? clampChars(v, max) : "");

export function loadDraft(): Draft {
  const d = read("localStorage", DRAFT);
  if (!d) return emptyDraft;
  return {
    senderName: str(d.senderName, limits.name),
    receiverName: str(d.receiverName, limits.name),
    message: str(d.message, limits.message),
    designId: designIds.find((x) => x === d.designId) ?? emptyDraft.designId,
    handwritingId: handwritingIds.find((x) => x === d.handwritingId) ?? emptyDraft.handwritingId,
    musicEnabled: d.musicEnabled !== false,
  };
}
export const saveDraft = (d: Draft) => write("localStorage", DRAFT, d);
export const clearDraft = () => write("localStorage", DRAFT, null);

/** Remembered on this device only, so the next letter needs one tap. */
export type SavedContact = { name: string; phone: string };
export const saveContact = (c: SavedContact) => write("localStorage", CONTACT, c);
export function loadContact(): SavedContact {
  const c = read("localStorage", CONTACT);
  return { name: str(c?.name, limits.name), phone: str(c?.phone, 40) };
}

/** Names for "Write a letter back". Kept out of the URL because they are private. */
export type Reply = { senderName: string; receiverName: string };
export const setReply = (r: Reply | null) => write("sessionStorage", REPLY, r);
export function getReply(): Reply | null {
  const r = read("sessionStorage", REPLY);
  if (!r) return null;
  const reply = { senderName: str(r.senderName, limits.name), receiverName: str(r.receiverName, limits.name) };
  return reply.receiverName ? reply : null;
}
