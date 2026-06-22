import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export interface Comment {
  _id?: ObjectId;
  animeId: string;
  episode: string;
  parentId?: string; // undefined = top-level, set = reply
  userId: string;
  username: string;
  avatar?: string;
  text: string;
  thumbsUp: string[];   // array of userIds
  thumbsDown: string[]; // array of userIds
  createdAt: Date;
}

async function col() {
  const db = await getDb();
  return db.collection<Comment>("comments");
}

export async function getComments(animeId: string, episode: string): Promise<Comment[]> {
  return (await col())
    .find({ animeId, episode })
    .sort({ createdAt: 1 })
    .limit(500)
    .toArray();
}

export async function addComment(data: Omit<Comment, "_id" | "createdAt" | "thumbsUp" | "thumbsDown">): Promise<Comment> {
  const c = await col();
  const doc: Comment = { ...data, thumbsUp: [], thumbsDown: [], createdAt: new Date() };
  const result = await c.insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

export async function deleteComment(commentId: string, userId: string): Promise<boolean> {
  const result = await (await col()).deleteOne({
    _id: new ObjectId(commentId),
    userId,
  });
  return result.deletedCount === 1;
}

export async function reactToComment(
  commentId: string,
  userId: string,
  type: "up" | "down"
): Promise<{ thumbsUp: string[]; thumbsDown: string[] } | null> {
  const c = await col();
  const comment = await c.findOne({ _id: new ObjectId(commentId) });
  if (!comment) return null;

  const up = comment.thumbsUp ?? [];
  const down = comment.thumbsDown ?? [];
  const alreadyUp = up.includes(userId);
  const alreadyDown = down.includes(userId);

  let newUp = [...up];
  let newDown = [...down];

  if (type === "up") {
    newDown = newDown.filter((id) => id !== userId);
    newUp = alreadyUp ? newUp.filter((id) => id !== userId) : [...newUp, userId];
  } else {
    newUp = newUp.filter((id) => id !== userId);
    newDown = alreadyDown ? newDown.filter((id) => id !== userId) : [...newDown, userId];
  }

  await c.updateOne(
    { _id: new ObjectId(commentId) },
    { $set: { thumbsUp: newUp, thumbsDown: newDown } }
  );

  return { thumbsUp: newUp, thumbsDown: newDown };
}

export async function setupCommentsIndexes(): Promise<void> {
  const c = await col();
  await c.createIndex({ animeId: 1, episode: 1, createdAt: 1 });
  await c.createIndex({ userId: 1 });
  await c.createIndex({ parentId: 1 });
}
