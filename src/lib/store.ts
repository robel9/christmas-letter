import "server-only";
import { Redis } from "@upstash/redis";
import { limits } from "@/config/site";
import { isLetterId, type Letter } from "./letter";

const TTL_SECONDS = limits.expiryDays * 86_400;
const key = (id: string) => `letter:${id}`;

interface LetterStore {
  save(letter: Letter): Promise<void>;
  get(id: string): Promise<Letter | null>;
}

// The Vercel Marketplace names these KV_REST_API_*; Upstash's own console
// names them UPSTASH_REDIS_REST_*. Either pair works.
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;

/** On Vercel each request may hit a different machine, so memory would lose letters. */
export const storageMissing = !redis && Boolean(process.env.VERCEL);

class RedisStore implements LetterStore {
  constructor(private db: Redis) {}
  async save(letter: Letter) {
    await this.db.set(key(letter.id), letter, { ex: TTL_SECONDS });
  }
  async get(id: string) {
    return this.db.get<Letter>(key(id));
  }
}

class MemoryStore implements LetterStore {
  // On globalThis so letters survive hot reloads during development.
  private letters = ((globalThis as { __letters?: Map<string, Letter> }).__letters ??= new Map());
  async save(letter: Letter) {
    this.letters.set(key(letter.id), letter);
  }
  async get(id: string) {
    const letter = this.letters.get(key(id));
    if (!letter) return null;
    const age = Date.now() - new Date(letter.createdAt).getTime();
    return age > TTL_SECONDS * 1000 ? null : letter;
  }
}

const store: LetterStore = redis ? new RedisStore(redis) : new MemoryStore();

export const saveLetter = (letter: Letter) => store.save(letter);

export async function getLetter(id: string): Promise<Letter | null> {
  if (!isLetterId(id)) return null;
  if (storageMissing) throw new Error("Letter storage is not configured");
  return store.get(id);
}
