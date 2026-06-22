import { NextRequest, NextResponse } from "next/server";
import { hashPassword, generateToken, signToken } from "@/lib/auth";
import { findUserByEmail, findUserByUsername, createUser, safeUser } from "@/lib/users";
import { setupIndexes } from "@/lib/dbSetup";

// Ensure indexes exist (runs once per cold start)
setupIndexes().catch(console.error);

export async function POST(req: NextRequest) {
  try {
    const { username, email, password } = await req.json();

    if (!username?.trim() || !email?.trim() || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    if (username.trim().length < 3) {
      return NextResponse.json({ error: "Username must be at least 3 characters" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    if (await findUserByEmail(email.trim())) {
      return NextResponse.json({ error: "Email is already in use" }, { status: 400 });
    }
    if (await findUserByUsername(username.trim())) {
      return NextResponse.json({ error: "Username is already taken" }, { status: 400 });
    }

    const { hash, salt } = hashPassword(password);
    const sessionToken = generateToken();

    const user = await createUser({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hash,
      passwordSalt: salt,
      sessionToken,
    });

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
    console.error("[register]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
