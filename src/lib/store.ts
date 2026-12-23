import "server-only";
import { Redis } from "@upstash/redis";
import { limits } from "@/config/site";
import type { Contact } from "./contact";
import { isLetterId, type Letter } from "./letter";

const TTL_SECONDS = limits.expiryDays * 86_400;
const key = (id: string) => `letter:${id}`;

/**
 * What the admin page knows about a letter. It is kept apart from the letter,
 * so the sender's number never travels with it and the text is never listed.
 */
export type LetterRecord = Pick<Letter, "id" | "senderName" | "receiverName" | "designId" | "createdAt"> & { contact: Contact };
export type Person = Contact & { firstAt: string; lastAt: string; letters: number };
export type Page<T> = { items: T[]; total: number };

interface LetterStore {
  save(letter: Letter, contact: Contact): Promise<void>;
  get(id: string): Promise<Letter | null>;
  record(id: string): Promise<LetterRecord | null>;
  records(from: number, count: number): Promise<Page<LetterRecord>>;
  people(from: number, count: number): Promise<Page<Person>>;
  remove(id: string): Promise<void>;
}

const toRecord = (l: Letter, contact: Contact): LetterRecord => ({
  id: l.id,
  senderName: l.senderName,
  receiverName: l.receiverName,
  designId: l.designId,
  createdAt: l.createdAt,
  contact,
});

// The Vercel Marketplace names these KV_REST_API_*; Upstash's own console
// names them UPSTASH_REDIS_REST_*. Either pair works.
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;

/** On Vercel each request may hit a different machine, so memory would lose letters. */
export const storageMissing = !redis && Boolean(process.env.VERCEL);

const LETTERS = "index:letters";
const PEOPLE = "index:people";
const recordKey = (id: string) => `record:${id}`;
const personKey = (phone: string) => `person:${phone}`;

class RedisStore implements LetterStore {
  constructor(private db: Redis) {}

  async save(letter: Letter, contact: Contact) {
    const now = Date.parse(letter.createdAt);
    const person = personKey(contact.phone);
    await this.db
      .multi()
      .set(key(letter.id), letter, { ex: TTL_SECONDS })
      .set(recordKey(letter.id), toRecord(letter, contact), { ex: TTL_SECONDS })
      .zadd(LETTERS, { score: now, member: letter.id })
      .hsetnx(person, "firstAt", letter.createdAt)
      .hset(person, { latest: { ...contact, lastAt: letter.createdAt } })
      .hincrby(person, "letters", 1)
      .expire(person, TTL_SECONDS)
      .zadd(PEOPLE, { score: now, member: person })
      .exec();
  }

  async get(id: string) {
    return this.db.get<Letter>(key(id));
  }

  async record(id: string) {
    return this.db.get<LetterRecord>(recordKey(id));
  }

  /** Newest first. Entries whose letter has expired are dropped from the index. */
  private async page(index: string, from: number, count: number) {
    const [, total, members] = await this.db
      .multi()
      .zremrangebyscore(index, 0, Date.now() - TTL_SECONDS * 1000)
      .zcard(index)
      .zrange<string[]>(index, from, from + count - 1, { rev: true })
      .exec<[number, number, unknown[]]>();
    return { total, members: members.map(String) };
  }

  async records(from: number, count: number) {
    const { total, members } = await this.page(LETTERS, from, count);
    const found = members.length ? await this.db.mget<(LetterRecord | null)[]>(members.map(recordKey)) : [];
    return { total, items: found.filter((r) => r !== null) };
  }

  async people(from: number, count: number) {
    const { total, members } = await this.page(PEOPLE, from, count);
    if (!members.length) return { total, items: [] };
    const read = this.db.pipeline();
    members.forEach((m) => read.hgetall(m));
    type Row = { firstAt: string; letters: number; latest: Contact & { lastAt: string } } | null;
    const rows = await read.exec<Row[]>();
    return { total, items: rows.flatMap((r) => (r?.latest ? [{ ...r.latest, firstAt: r.firstAt, letters: Number(r.letters) }] : [])) };
  }

  async remove(id: string) {
    await this.db.multi().del(key(id), recordKey(id)).zrem(LETTERS, id).exec();
  }
}

type Memory = { letters: Map<string, Letter>; records: Map<string, LetterRecord>; people: Map<string, Person> };

class MemoryStore implements LetterStore {
  // On globalThis so letters survive hot reloads during development.
  private data = ((globalThis as { __store?: Memory }).__store ??= { letters: new Map(), records: new Map(), people: new Map() });

  async save(letter: Letter, contact: Contact) {
    this.data.letters.set(letter.id, letter);
    this.data.records.set(letter.id, toRecord(letter, contact));
    const known = this.data.people.get(contact.phone);
    this.data.people.delete(contact.phone); // Set again below, to move it to the end.
    this.data.people.set(contact.phone, {
      ...contact,
      firstAt: known?.firstAt ?? letter.createdAt,
      lastAt: letter.createdAt,
      letters: (known?.letters ?? 0) + 1,
    });
  }
  async get(id: string) {
    const letter = this.data.letters.get(id);
    if (!letter) return null;
    const age = Date.now() - new Date(letter.createdAt).getTime();
    return age > TTL_SECONDS * 1000 ? null : letter;
  }
  async record(id: string) {
    return this.data.records.get(id) ?? null;
  }
  async records(from: number, count: number) {
    return { total: this.data.records.size, items: [...this.data.records.values()].reverse().slice(from, from + count) };
  }
  async people(from: number, count: number) {
    return { total: this.data.people.size, items: [...this.data.people.values()].reverse().slice(from, from + count) };
  }
  async remove(id: string) {
    this.data.letters.delete(id);
    this.data.records.delete(id);
  }
}

const store: LetterStore = redis ? new RedisStore(redis) : new MemoryStore();

export const saveLetter = (letter: Letter, contact: Contact) => store.save(letter, contact);

/** For the admin page only: check isAdmin() before calling any of these. */
export const adminStore: Pick<LetterStore, "record" | "records" | "people" | "remove"> = store;

export async function getLetter(id: string): Promise<Letter | null> {
  if (!isLetterId(id)) return null;
  if (storageMissing) throw new Error("Letter storage is not configured");
  return store.get(id);
}
