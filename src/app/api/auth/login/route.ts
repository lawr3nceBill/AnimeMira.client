import { NextRequest, NextResponse } from "next/server";
import { verifyPassword, generateToken, signToken } from "@/lib/auth";
import { findUserByEmail, updateUserToken, safeUser } from "@/lib/users";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email?.trim() || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const user = await findUserByEmail(email.trim());
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const valid = verifyPassword(password, user.passwordHash, user.passwordSalt);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const sessionToken = generateToken();
    await updateUserToken(user._id.toString(), sessionToken);
    const signed = signToken(user._id.toString(), sessionToken);

    const response = NextResponse.json({ user: safeUser(user) });

    response.cookies.set("auth_token", signed, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
