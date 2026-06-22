import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export interface WatchlistEntry {
  _id?: ObjectId;
  userId: string;
  animeId: string;
  title: string;
  poster: string;
  type?: string;
  episodes?: { sub: number; dub: number };
  addedAt: Date;
}

async function col() {
  const db = await getDb();
  return db.collection<WatchlistEntry>("watchlist");
}

export async function getWatchlist(userId: string): Promise<WatchlistEntry[]> {
  return (await col())
    .find({ userId })
    .sort({ addedAt: -1 })
    .toArray();
}

export async function addToWatchlist(entry: Omit<WatchlistEntry, "_id" | "addedAt">): Promise<WatchlistEntry> {
  const c = await col();
  // Prevent duplicates
  const existing = await c.findOne({ userId: entry.userId, animeId: entry.animeId });
  if (existing) return existing;

  const doc: WatchlistEntry = { ...entry, addedAt: new Date() };
  const result = await c.insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

export async function removeFromWatchlist(userId: string, animeId: string): Promise<void> {
  await (await col()).deleteOne({ userId, animeId });
}

export async function isInWatchlist(userId: string, animeId: string): Promise<boolean> {
  const entry = await (await col()).findOne({ userId, animeId });
  return !!entry;
}

export async function setupWatchlistIndexes(): Promise<void> {
  const c = await col();
  await c.createIndex({ userId: 1, animeId: 1 }, { unique: true });
  await c.createIndex({ userId: 1, addedAt: -1 });
}
