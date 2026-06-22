import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import { getWatchlist, addToWatchlist, setupWatchlistIndexes } from "@/lib/watchlist";

async function getAuthUser(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const user = await findUserById(parsed.userId);
  if (!user || user.sessionToken !== parsed.token) return null;
  return user;
}

// GET /api/watchlist — return the current user's watchlist
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const list = await getWatchlist(user._id.toString());
    return NextResponse.json({ watchlist: list });
  } catch (err) {
    console.error("[watchlist GET]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/watchlist — add an anime to the watchlist
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { animeId, title, poster, type, episodes } = body;

    if (!animeId || !title || !poster) {
      return NextResponse.json({ error: "animeId, title and poster are required" }, { status: 400 });
    }

    await setupWatchlistIndexes();
    const entry = await addToWatchlist({
      userId: user._id.toString(),
      animeId,
      title,
      poster,
      type,
      episodes,
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    console.error("[watchlist POST]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
