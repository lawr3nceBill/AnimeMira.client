import crypto from "crypto";

const AUTH_SECRET =
  process.env.AUTH_SECRET || "amira-dev-secret-change-in-production";

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(
  password: string,
  hash: string,
  salt: string
): boolean {
  try {
    const attempt = crypto.scryptSync(password, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(attempt), Buffer.from(hash));
  } catch {
    return false;
  }
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function signToken(userId: string, token: string): string {
  const payload = `${userId}:${token}`;
  const sig = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64");
}

export function verifySessionToken(
  sessionToken: string
): { userId: string; token: string } | null {
  try {
    const decoded = Buffer.from(sessionToken, "base64").toString();
    // userId can contain hyphens, token is 64 hex chars, sig is 64 hex chars
    // format: userId:token:sig  — but userId has hyphens so split differently
    const lastColon = decoded.lastIndexOf(":");
    const secondLastColon = decoded.lastIndexOf(":", lastColon - 1);
    const userId = decoded.slice(0, secondLastColon);
    const token = decoded.slice(secondLastColon + 1, lastColon);
    const sig = decoded.slice(lastColon + 1);

    const payload = `${userId}:${token}`;
    const expected = crypto
      .createHmac("sha256", AUTH_SECRET)
      .update(payload)
      .digest("hex");

    if (
      sig.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    )
      return null;

    return { userId, token };
  } catch {
    return null;
  }
}
