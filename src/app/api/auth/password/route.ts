import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, verifyPassword, hashPassword } from "@/lib/auth";
import { findUserById } from "@/lib/users";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

async function getAuthUser(req: NextRequest) {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  const user = await findUserById(parsed.userId);
  if (!user || user.sessionToken !== parsed.token) return null;
  return user;
}

// PATCH /api/auth/password — change password
export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "Both current and new password are required" }, { status: 400 });
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "New password must be at least 6 characters" }, { status: 400 });
    }

    const valid = verifyPassword(currentPassword, user.passwordHash, user.passwordSalt);
    if (!valid) return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });

    const { hash, salt } = hashPassword(newPassword);
    const db = await getDb();
    await db.collection("users").updateOne(
      { _id: new ObjectId(user._id) },
      { $set: { passwordHash: hash, passwordSalt: salt } }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[password PATCH]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
