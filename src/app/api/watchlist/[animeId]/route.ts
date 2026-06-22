import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import { removeFromWatchlist, isInWatchlist } from "@/lib/watchlist";

async function getAuthUser(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const user = await findUserById(parsed.userId);
  if (!user || user.sessionToken !== parsed.token) return null;
  return user;
}

// GET /api/watchlist/[animeId] — check if anime is in watchlist
export async function GET(req: NextRequest, { params }: { params: Promise<{ animeId: string }> }) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ inList: false }, { status: 401 });

    const { animeId } = await params;
    const inList = await isInWatchlist(user._id.toString(), animeId);
    return NextResponse.json({ inList });
  } catch (err) {
    console.error("[watchlist check]", err);
    return NextResponse.json({ inList: false }, { status: 500 });
  }
}

// DELETE /api/watchlist/[animeId] — remove anime from watchlist
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ animeId: string }> }) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { animeId } = await params;
    await removeFromWatchlist(user._id.toString(), animeId);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[watchlist DELETE]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
