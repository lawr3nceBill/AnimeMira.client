import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export interface User {
  _id: ObjectId;
  username: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  sessionToken?: string;
  avatar?: string;
  createdAt: Date;
}

export function safeUser(user: User) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt?.toISOString?.() ?? null,
  };
}

export async function updateUserProfile(
  userId: string,
  data: { username?: string; email?: string; avatar?: string }
): Promise<void> {
  const updates: Partial<User> = {};
  if (data.username !== undefined) updates.username = data.username.trim();
  if (data.email !== undefined) updates.email = data.email.trim().toLowerCase();
  if (data.avatar !== undefined) updates.avatar = data.avatar.trim() || undefined;
  await (await col()).updateOne({ _id: new ObjectId(userId) }, { $set: updates });
}

async function col() {
  const db = await getDb();
  return db.collection<User>("users");
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return (await col()).findOne({ email: email.toLowerCase().trim() });
}

export async function findUserByUsername(username: string): Promise<User | null> {
  return (await col()).findOne({ username: new RegExp(`^${username}$`, "i") });
}

export async function findUserById(id: string): Promise<User | null> {
  return (await col()).findOne({ _id: new ObjectId(id) });
}

export async function updateUserToken(userId: string, token: string): Promise<void> {
  await (await col()).updateOne({ _id: new ObjectId(userId) }, { $set: { sessionToken: token } });
}

export async function createUser(data: {
  username: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  sessionToken?: string;
  avatar?: string;
}): Promise<User> {
  const c = await col();
  const doc = { ...data, createdAt: new Date() };
  const result = await c.insertOne(doc as User);
  return { ...doc, _id: result.insertedId } as User;
}
