import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { findUserById, safeUser } from "@/lib/users";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ user: null }, { status: 401 });

    const parsed = verifySessionToken(token);
    if (!parsed) return NextResponse.json({ user: null }, { status: 401 });

    const user = await findUserById(parsed.userId);
    if (!user || user.sessionToken !== parsed.token) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user: safeUser(user) });
  } catch (err) {
    console.error("[me]", err);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
