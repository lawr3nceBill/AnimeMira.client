import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import { getComments, addComment, setupCommentsIndexes } from "@/lib/comments";

async function getAuthUser(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const user = await findUserById(parsed.userId);
  if (!user || user.sessionToken !== parsed.token) return null;
  return user;
}

function serializeComment(c: ReturnType<typeof Object.assign>) {
  return {
    ...c,
    _id: c._id?.toString(),
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
    thumbsUp: c.thumbsUp ?? [],
    thumbsDown: c.thumbsDown ?? [],
  };
}

// GET /api/comments?animeId=x&episode=y
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const animeId = searchParams.get("animeId");
    const episode = searchParams.get("episode");

    if (!animeId || !episode) {
      return NextResponse.json({ error: "animeId and episode are required" }, { status: 400 });
    }

    const comments = await getComments(animeId, episode);
    return NextResponse.json({ comments: comments.map(serializeComment) });
  } catch (err) {
    console.error("[comments GET]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/comments
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { animeId, episode, text, parentId } = await req.json();

    if (!animeId || !episode || !text?.trim()) {
      return NextResponse.json({ error: "animeId, episode and text are required" }, { status: 400 });
    }
    if (text.trim().length > 1000) {
      return NextResponse.json({ error: "Comment must be under 1000 characters" }, { status: 400 });
    }

    await setupCommentsIndexes();
    const comment = await addComment({
      animeId,
      episode,
      parentId: parentId ?? undefined,
      userId: user._id.toString(),
      username: user.username,
      avatar: user.avatar,
      text: text.trim(),
    });

    return NextResponse.json({ comment: serializeComment(comment) }, { status: 201 });
  } catch (err) {
    console.error("[comments POST]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
