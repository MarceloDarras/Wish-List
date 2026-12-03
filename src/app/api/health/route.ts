import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";
import { handleDbError } from "@/lib/wishlist-repo";

export async function GET() {
  try {
    await ensureSchema();
    return NextResponse.json({ ok: true, database: "postgresql" });
  } catch (error) {
    return handleDbError(error);
  }
}
