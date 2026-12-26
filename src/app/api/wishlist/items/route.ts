import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth-server";
import { MAX_WISHLIST_ITEMS } from "@/lib/format";
import {
  getWishlistByUserId,
  handleDbError,
  mapJoinedWishItemRow,
  type JoinedWishItemRow,
} from "@/lib/wishlist-repo";

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as {
      title?: string;
      price?: number;
      currency?: string;
      category?: string;
      priority?: string;
      url?: string;
      imageUrl?: string;
      notes?: string;
    };

    const title = body.title?.trim() || "";
    if (!title) {
      return NextResponse.json(
        { error: "El nombre del deseo es obligatorio." },
        { status: 400 }
      );
    }

    const price =
      body.price !== undefined && body.price !== null && !Number.isNaN(Number(body.price))
        ? Number(body.price)
        : null;

    const createdItem = await withTransaction(async (client) => {
      // Serializa inserciones concurrentes para respetar el límite por lista
      await client.query("SELECT id FROM usuario WHERE id = $1 FOR UPDATE", [userId]);

      const countRes = await client.query<{ total: number }>(
        "SELECT COUNT(*)::int AS total FROM wishlist WHERE usuario_id = $1",
        [userId]
      );
      if ((countRes.rows[0]?.total ?? 0) >= MAX_WISHLIST_ITEMS) {
        throw new Error("WISHLIST_LIMIT_REACHED");
      }

      const itemRes = await client.query<{
        id: number;
        titulo: string;
        precio: string | null;
        moneda: string;
        categoria: string;
        prioridad: string;
        url: string | null;
        imagen_url: string | null;
        notas: string | null;
        created_at: Date;
      }>(
        `INSERT INTO item (titulo, precio, moneda, categoria, prioridad, url, imagen_url, notas)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          title,
          price,
          body.currency || "USD",
          body.category || "Otros",
          body.priority || "media",
          body.url?.trim() || null,
          body.imageUrl?.trim() || null,
          body.notes?.trim() || null,
        ]
      );

      const itemRow = itemRes.rows[0];
      await client.query(
        `INSERT INTO wishlist (usuario_id, item_id) VALUES ($1, $2)`,
        [userId, itemRow.id]
      );

      const joined: JoinedWishItemRow = {
        ...itemRow,
        reservado_por: null,
        reservado_at: null,
      };
      return mapJoinedWishItemRow(joined);
    });

    const wishlist = await getWishlistByUserId(userId);
    return NextResponse.json({ item: createdItem, wishlist }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "WISHLIST_LIMIT_REACHED") {
      return NextResponse.json(
        {
          error: `Has alcanzado el máximo de ${MAX_WISHLIST_ITEMS} productos por lista. Elimina uno para agregar otro.`,
        },
        { status: 409 }
      );
    }
    return handleDbError(error);
  }
}
