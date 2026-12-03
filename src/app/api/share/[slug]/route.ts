import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  getPublicWishlistBySlug,
  handleDbError,
  type UsuarioRow,
} from "@/lib/wishlist-repo";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const result = await getPublicWishlistBySlug(decodeURIComponent(slug));

    if (result.status === "not_found") {
      return NextResponse.json({ error: "Wishlist no encontrada." }, { status: 404 });
    }
    if (result.status === "private") {
      return NextResponse.json({ error: "Esta wishlist es privada." }, { status: 403 });
    }
    return NextResponse.json({ wishlist: result.wishlist });
  } catch (error) {
    return handleDbError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const cleanSlug = decodeURIComponent(slug);
    const body = (await request.json()) as {
      itemId?: string;
      reservedBy?: string | null;
    };

    const itemId = Number(body.itemId);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json({ error: "ID de ítem inválido." }, { status: 400 });
    }

    const userRes = await query<UsuarioRow>(
      "SELECT * FROM usuario WHERE share_slug = $1 LIMIT 1",
      [cleanSlug]
    );
    const owner = userRes.rows[0];
    if (!owner) {
      return NextResponse.json({ error: "Wishlist no encontrada." }, { status: 404 });
    }
    if (!owner.wishlist_publica) {
      return NextResponse.json({ error: "Esta wishlist es privada." }, { status: 403 });
    }

    const reservedBy = body.reservedBy ? body.reservedBy.trim() : null;
    const updateRes = await query<{ id: number }>(
      `UPDATE wishlist
       SET reservado_por = $1,
           reservado_at = $2
       WHERE usuario_id = $3 AND item_id = $4
       RETURNING id`,
      [reservedBy, reservedBy ? new Date().toISOString() : null, owner.id, itemId]
    );

    if (!updateRes.rows[0]) {
      return NextResponse.json(
        { error: "Ítem no encontrado en esta wishlist." },
        { status: 404 }
      );
    }

    const refreshed = await getPublicWishlistBySlug(cleanSlug);
    if (refreshed.status !== "ok") {
      return NextResponse.json({ error: "No disponible." }, { status: 404 });
    }
    return NextResponse.json({ wishlist: refreshed.wishlist });
  } catch (error) {
    return handleDbError(error);
  }
}
