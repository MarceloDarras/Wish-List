import { NextResponse } from "next/server";
import {
  getAuthenticatedUserId,
  SESSION_COOKIE_NAME,
} from "@/lib/auth-server";
import { getUserById, handleDbError, mapUserRow } from "@/lib/wishlist-repo";

export async function GET() {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ user: null });
    }
    const row = await getUserById(userId);
    if (!row) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({ user: mapUserRow(row) });
  } catch (error) {
    return handleDbError(error);
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
