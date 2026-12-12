import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth-server";
import { getWishlistByUserId, handleDbError } from "@/lib/wishlist-repo";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    const { itemId: rawItemId } = await context.params;
    const itemId = Number(rawItemId);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json({ error: "ID de ítem inválido." }, { status: 400 });
    }

    const ownership = await query<{ id: number }>(
      "SELECT id FROM wishlist WHERE usuario_id = $1 AND item_id = $2 LIMIT 1",
      [userId, itemId]
    );
    if (!ownership.rows[0]) {
      return NextResponse.json(
        { error: "Ítem no encontrado en tu wishlist." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      title?: string;
      price?: number | null;
      currency?: string;
      category?: string;
      priority?: string;
      url?: string | null;
      imageUrl?: string | null;
      notes?: string | null;
      toggleReserve?: boolean;
      reservedBy?: string | null;
    };

    await withTransaction(async (client) => {
      if (body.title !== undefined) {
        const title = body.title.trim();
        if (!title) {
          throw new Error("EMPTY_TITLE");
        }
        const price =
          body.price !== undefined && body.price !== null && !Number.isNaN(Number(body.price))
            ? Number(body.price)
            : null;

        await client.query(
          `UPDATE item
           SET titulo = $1,
               precio = $2,
               moneda = $3,
               categoria = $4,
               prioridad = $5,
               url = $6,
               imagen_url = $7,
               notas = $8
           WHERE id = $9`,
          [
            title,
            price,
            body.currency || "USD",
            body.category || "Otros",
            body.priority || "media",
            body.url?.trim() || null,
            body.imageUrl?.trim() || null,
            body.notes?.trim() || null,
            itemId,
          ]
        );
      }

      if (body.reservedBy !== undefined) {
        const ownerRes = await client.query<{ mostrar_reservados: boolean }>(
          "SELECT mostrar_reservados FROM usuario WHERE id = $1 LIMIT 1",
          [userId]
        );
        if (ownerRes.rows[0]?.mostrar_reservados !== false) {
          const reservedBy = body.reservedBy ? body.reservedBy.trim() : null;
          await client.query(
            `UPDATE wishlist
             SET reservado_por = $1,
                 reservado_at = $2
             WHERE usuario_id = $3 AND item_id = $4`,
            [reservedBy, reservedBy ? new Date().toISOString() : null, userId, itemId]
          );
        }
      }
    });

    const wishlist = await getWishlistByUserId(userId);
    return NextResponse.json({ wishlist });
  } catch (error) {
    if (error instanceof Error && error.message === "EMPTY_TITLE") {
      return NextResponse.json(
        { error: "El nombre del deseo es obligatorio." },
        { status: 400 }
      );
    }
    return handleDbError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    const { itemId: rawItemId } = await context.params;
    const itemId = Number(rawItemId);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json({ error: "ID de ítem inválido." }, { status: 400 });
    }

    const deleted = await query<{ id: number }>(
      `DELETE FROM item
       WHERE id = $1
         AND EXISTS (
           SELECT 1 FROM wishlist WHERE usuario_id = $2 AND item_id = $1
         )
       RETURNING id`,
      [itemId, userId]
    );

    if (!deleted.rows[0]) {
      return NextResponse.json(
        { error: "Ítem no encontrado en tu wishlist." },
        { status: 404 }
      );
    }

    const wishlist = await getWishlistByUserId(userId);
    return NextResponse.json({ wishlist });
  } catch (error) {
    return handleDbError(error);
  }
}
