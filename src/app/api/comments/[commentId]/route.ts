import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import { deleteComment } from "@/lib/comments";

async function getAuthUser(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const user = await findUserById(parsed.userId);
  if (!user || user.sessionToken !== parsed.token) return null;
  return user;
}

// DELETE /api/comments/[commentId]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ commentId: string }> }) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { commentId } = await params;
    const deleted = await deleteComment(commentId, user._id.toString());

    if (!deleted) return NextResponse.json({ error: "Comment not found or not yours" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[comments DELETE]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
