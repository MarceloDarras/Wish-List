import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth-server";
import { getWishlistByUserId, handleDbError, slugify } from "@/lib/wishlist-repo";

export async function GET() {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }
    const wishlist = await getWishlistByUserId(userId);
    if (!wishlist) {
      return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
    }
    return NextResponse.json({ wishlist });
  } catch (error) {
    return handleDbError(error);
  }
}

export async function POST() {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    const res = await query<{ id: number }>(
      `UPDATE usuario
       SET wishlist_creada = TRUE
       WHERE id = $1
       RETURNING id`,
      [userId]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
    }

    const wishlist = await getWishlistByUserId(userId);
    return NextResponse.json({ wishlist });
  } catch (error) {
    return handleDbError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as {
      title?: string;
      occasion?: string;
      description?: string;
      isPublic?: boolean;
      showReserved?: boolean;
    };

    const current = await getWishlistByUserId(userId);
    if (!current) {
      return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
    }

    if (!current.showReserved && body.showReserved === true) {
      return NextResponse.json(
        {
          error:
            "La opción de ocultar deseos reservados es permanente y no se puede volver a activar.",
        },
        { status: 400 }
      );
    }

    const nextTitle = body.title !== undefined ? body.title.trim() || current.title : current.title;
    const nextOccasion =
      body.occasion !== undefined ? body.occasion.trim() || "General" : current.occasion;
    const nextDescription =
      body.description !== undefined ? body.description.trim() : current.description;
    const nextIsPublic =
      body.isPublic !== undefined ? Boolean(body.isPublic) : current.isPublic;
    const nextShowReserved = current.showReserved
      ? body.showReserved !== undefined
        ? Boolean(body.showReserved)
        : current.showReserved
      : false;
    const nextSlug =
      body.title !== undefined && body.title.trim()
        ? `${slugify(nextTitle)}-${userId}`
        : current.shareSlug;

    await query(
      `UPDATE usuario
       SET wishlist_titulo = $1,
           wishlist_ocasion = $2,
           wishlist_descripcion = $3,
           wishlist_publica = $4,
           mostrar_reservados = $5,
           share_slug = $6
       WHERE id = $7`,
      [
        nextTitle,
        nextOccasion,
        nextDescription,
        nextIsPublic,
        nextShowReserved,
        nextSlug,
        userId,
      ]
    );

    const updated = await getWishlistByUserId(userId);
    return NextResponse.json({ wishlist: updated });
  } catch (error) {
    return handleDbError(error);
  }
}
