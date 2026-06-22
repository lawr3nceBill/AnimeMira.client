import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import { reactToComment } from "@/lib/comments";

async function getAuthUser(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const user = await findUserById(parsed.userId);
  if (!user || user.sessionToken !== parsed.token) return null;
  return user;
}

// PATCH /api/comments/[commentId]/react
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ commentId: string }> }) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { type } = await req.json();
    if (type !== "up" && type !== "down") {
      return NextResponse.json({ error: "type must be 'up' or 'down'" }, { status: 400 });
    }

    const { commentId } = await params;
    const result = await reactToComment(commentId, user._id.toString(), type);
    if (!result) return NextResponse.json({ error: "Comment not found" }, { status: 404 });

    return NextResponse.json(result);
  } catch (err) {
    console.error("[react PATCH]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
