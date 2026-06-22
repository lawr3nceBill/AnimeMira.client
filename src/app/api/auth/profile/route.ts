import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { findUserById, findUserByEmail, findUserByUsername, updateUserProfile, safeUser } from "@/lib/users";

async function getAuthUser(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const user = await findUserById(parsed.userId);
  if (!user || user.sessionToken !== parsed.token) return null;
  return user;
}

// PATCH /api/auth/profile — update username, email, avatar
export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { username, email, avatar } = body;

    // Validate username if provided
    if (username !== undefined) {
      const trimmed = username.trim();
      if (trimmed.length < 3) {
        return NextResponse.json({ error: "Username must be at least 3 characters" }, { status: 400 });
      }
      if (trimmed.toLowerCase() !== user.username.toLowerCase()) {
        const existing = await findUserByUsername(trimmed);
        if (existing) return NextResponse.json({ error: "Username is already taken" }, { status: 400 });
      }
    }

    // Validate email if provided
    if (email !== undefined) {
      const trimmed = email.trim().toLowerCase();
      if (!trimmed.includes("@")) {
        return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
      }
      if (trimmed !== user.email) {
        const existing = await findUserByEmail(trimmed);
        if (existing) return NextResponse.json({ error: "Email is already in use" }, { status: 400 });
      }
    }

    await updateUserProfile(user._id.toString(), { username, email, avatar });

    // Return fresh user data
    const updated = await findUserById(user._id.toString());
    return NextResponse.json({ user: safeUser(updated!) });
  } catch (err) {
    console.error("[profile PATCH]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
