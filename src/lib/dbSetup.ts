import { getDb } from "./mongodb";

export async function setupIndexes() {
  const db = await getDb();
  const users = db.collection("users");

  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ username: 1 }, { unique: true });
}
