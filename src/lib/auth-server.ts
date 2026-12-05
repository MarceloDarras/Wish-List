import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "wishly_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days
const RESET_TOKEN_TTL_SECONDS = 60 * 30; // 30 minutes

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || "wishly-dev-fallback-secret-change-in-prod";
}

export function hashPasswordServer(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordServer(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

function signToken(payload: string): string {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: number): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp }), "utf8").toString(
    "base64url"
  );
  const sig = signToken(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = signToken(payload);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: number;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUserId(): Promise<number | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

function getPasswordFingerprint(passwordHash: string): string {
  return createHash("sha256").update(passwordHash).digest("hex").slice(0, 12);
}

export function createPasswordResetToken(userId: number, currentPasswordHash: string): string {
  const exp = Math.floor(Date.now() / 1000) + RESET_TOKEN_TTL_SECONDS;
  const ph = getPasswordFingerprint(currentPasswordHash);
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp, ph, purpose: "pwd_reset" }),
    "utf8"
  ).toString("base64url");
  const sig = signToken(payload);
  return `${payload}.${sig}`;
}

export function verifyPasswordResetToken(
  token: string,
  expectedPasswordHash?: string
): { uid: number; ph: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = signToken(payload);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: number;
      exp?: number;
      ph?: string;
      purpose?: string;
    };
    if (
      parsed.purpose !== "pwd_reset" ||
      !parsed.uid ||
      !parsed.exp ||
      !parsed.ph
    ) {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    if (expectedPasswordHash !== undefined) {
      const actualPh = Buffer.from(getPasswordFingerprint(expectedPasswordHash));
      const tokenPh = Buffer.from(parsed.ph);
      if (actualPh.length !== tokenPh.length || !timingSafeEqual(actualPh, tokenPh)) {
        return null;
      }
    }

    return { uid: parsed.uid, ph: parsed.ph };
  } catch {
    return null;
  }
}
