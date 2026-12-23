import { nanoid } from "nanoid";
import { contactInput } from "@/lib/contact";
import { letterInput } from "@/lib/letter";
import { allowCreate, clientIp } from "@/lib/rate-limit";
import { saveLetter, storageMissing } from "@/lib/store";

type ErrorCode = "invalid" | "rate_limited" | "unavailable";
const fail = (error: ErrorCode, status: number) => Response.json({ error }, { status });

const MAX_BODY = 40_000;

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return fail("invalid", 413);

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return fail("invalid", 413);
    body = JSON.parse(text);
  } catch {
    return fail("invalid", 400);
  }

  // Honeypot: people never see this field, so anything in it came from a bot.
  if (body && typeof body === "object" && "nickname" in body && body.nickname) return fail("invalid", 400);

  const parsed = letterInput.safeParse(body);
  // No link without a name and a phone number. They are not verified.
  const contact = contactInput.safeParse(body);
  if (!parsed.success || !contact.success) return fail("invalid", 400);

  if (storageMissing) {
    console.error("Letter storage is not configured: connect Upstash Redis to this project.");
    return fail("unavailable", 503);
  }

  try {
    if (!(await allowCreate(clientIp(request.headers)))) return fail("rate_limited", 429);
    const id = nanoid(16);
    await saveLetter(
      { ...parsed.data, id, createdAt: new Date().toISOString() },
      { name: contact.data.contactName, phone: contact.data.contactPhone },
    );
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    // Only the kind of failure is logged, never anything from the letter. A
    // Redis error message can quote the command, and with it the text.
    console.error("Saving a letter failed:", error instanceof Error ? error.name : "unknown error");
    return fail("unavailable", 503);
  }
}
