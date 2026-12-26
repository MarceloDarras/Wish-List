import { NextResponse } from "next/server";
import type { Currency, PublicUser, WishCategory, WishItem, Wishlist, WishPriority } from "@/types/wishlist";
import { DatabaseConfigError, query, withTransaction } from "@/lib/db";
import { hashPasswordServer } from "@/lib/auth-server";

export const DEMO_EMAIL = "demo@wishly.app";
export const DEMO_PASSWORD = "Demo1234!";

export interface UsuarioRow {
  id: number;
  nombre: string;
  username: string;
  email: string;
  password_hash: string;
  wishlist_titulo: string;
  wishlist_ocasion: string;
  wishlist_descripcion: string;
  wishlist_publica: boolean;
  wishlist_creada: boolean;
  mostrar_reservados: boolean;
  share_slug: string;
  created_at: Date | string;
}

export interface JoinedWishItemRow {
  id: number;
  titulo: string;
  precio: string | number | null;
  moneda: string;
  categoria: string;
  prioridad: string;
  url: string | null;
  imagen_url: string | null;
  notas: string | null;
  created_at: Date | string;
  reservado_por: string | null;
  reservado_at: Date | string | null;
}

export function slugify(text: string): string {
  const clean = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || "mi-wishlist";
}

export function mapUserRow(row: UsuarioRow): PublicUser {
  return {
    id: String(row.id),
    name: row.nombre,
    username: row.username,
    email: row.email,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export function mapJoinedWishItemRow(
  row: JoinedWishItemRow,
  includeReservations = true
): WishItem {
  const numericPrice =
    row.precio !== null && row.precio !== undefined ? Number(row.precio) : undefined;

  return {
    id: String(row.id),
    title: row.titulo,
    price: numericPrice !== undefined && !Number.isNaN(numericPrice) ? numericPrice : undefined,
    currency: (row.moneda || "USD") as Currency,
    category: (row.categoria || "Otros") as WishCategory,
    priority: (row.prioridad || "media") as WishPriority,
    url: row.url || undefined,
    imageUrl: row.imagen_url || undefined,
    notes: row.notas || undefined,
    reservedBy: includeReservations ? row.reservado_por || undefined : undefined,
    reservedAt:
      includeReservations && row.reservado_at
        ? new Date(row.reservado_at).toISOString()
        : undefined,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function mapWishlist(
  userRow: UsuarioRow,
  itemRows: JoinedWishItemRow[],
  includeReservations = true
): Wishlist {
  const showReserved = userRow.mostrar_reservados !== false;
  return {
    id: String(userRow.id),
    shareSlug: userRow.share_slug,
    ownerId: String(userRow.id),
    ownerName: userRow.nombre,
    title: userRow.wishlist_titulo,
    occasion: userRow.wishlist_ocasion,
    description: userRow.wishlist_descripcion,
    isPublic: userRow.wishlist_publica,
    isCreated: userRow.wishlist_creada !== false,
    showReserved,
    items: itemRows.map((row) => mapJoinedWishItemRow(row, includeReservations)),
    updatedAt: new Date().toISOString(),
  };
}

const JOINED_ITEMS_SQL = `
  SELECT
    i.id,
    i.titulo,
    i.precio,
    i.moneda,
    i.categoria,
    i.prioridad,
    i.url,
    i.imagen_url,
    i.notas,
    i.created_at,
    w.reservado_por,
    w.reservado_at
  FROM wishlist w
  INNER JOIN item i ON i.id = w.item_id
  WHERE w.usuario_id = $1
  ORDER BY w.created_at ASC, i.id ASC
`;

export async function getUserById(userId: number): Promise<UsuarioRow | null> {
  const res = await query<UsuarioRow>("SELECT * FROM usuario WHERE id = $1 LIMIT 1", [userId]);
  return res.rows[0] || null;
}

export async function getWishlistByUserId(userId: number): Promise<Wishlist | null> {
  const userRow = await getUserById(userId);
  if (!userRow) return null;

  const itemsRes = await query<JoinedWishItemRow>(JOINED_ITEMS_SQL, [userId]);
  // If owner chose not to see reservations (surprise mode), hide reservation fields from owner
  const includeReservations = userRow.mostrar_reservados !== false;
  return mapWishlist(userRow, itemsRes.rows, includeReservations);
}

export async function getPublicWishlistBySlug(
  slug: string
): Promise<
  | { status: "ok"; wishlist: Wishlist }
  | { status: "private" }
  | { status: "not_found" }
> {
  const res = await query<UsuarioRow>(
    "SELECT * FROM usuario WHERE share_slug = $1 LIMIT 1",
    [slug]
  );
  const userRow = res.rows[0];
  if (!userRow || userRow.wishlist_creada === false) return { status: "not_found" };
  if (!userRow.wishlist_publica) return { status: "private" };

  const itemsRes = await query<JoinedWishItemRow>(JOINED_ITEMS_SQL, [userRow.id]);
  return { status: "ok", wishlist: mapWishlist(userRow, itemsRes.rows) };
}

export async function ensureDemoUser(): Promise<UsuarioRow> {
  const existing = await query<UsuarioRow>(
    "SELECT * FROM usuario WHERE LOWER(email) = LOWER($1) LIMIT 1",
    [DEMO_EMAIL]
  );
  if (existing.rows[0]) {
    return existing.rows[0];
  }

  return withTransaction(async (client) => {
    const again = await client.query<UsuarioRow>(
      "SELECT * FROM usuario WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [DEMO_EMAIL]
    );
    if (again.rows[0]) {
      return again.rows[0];
    }

    const passwordHash = hashPasswordServer(DEMO_PASSWORD);
    const userInsert = await client.query<UsuarioRow>(
      `INSERT INTO usuario (
        nombre, username, email, password_hash,
        wishlist_titulo, wishlist_ocasion, wishlist_descripcion,
        wishlist_publica, wishlist_creada, share_slug
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        "Sofía Martínez",
        "sofia",
        DEMO_EMAIL,
        passwordHash,
        "Mi Cumpleaños & Nuevo Estudio",
        "Cumpleaños",
        "Ideas pensadas para renovar mi espacio de trabajo y disfrutar algunos gustos este año. ¡Si reservas algo, márcalo para no repetir!",
        true,
        true,
        "cumple-sofia-2026",
      ]
    );

    const demoUser = userInsert.rows[0];

    const demoItems: Array<{
      titulo: string;
      precio: number;
      moneda: string;
      categoria: string;
      prioridad: string;
      url?: string;
      notas?: string;
      reservadoPor?: string;
    }> = [
      {
        titulo: "Cafetera Espresso Manual Barista",
        precio: 289,
        moneda: "USD",
        categoria: "Hogar",
        prioridad: "alta",
        url: "https://example.com/cafetera-espresso",
        notas: "Color acero inoxidable o negro mate.",
      },
      {
        titulo: "Auriculares Inalámbricos Cancelación de Ruido",
        precio: 249,
        moneda: "USD",
        categoria: "Tecnología",
        prioridad: "alta",
        url: "https://example.com/auriculares",
        notas: "Ideales para concentrarme trabajando.",
        reservadoPor: "Lucas R.",
      },
      {
        titulo: "Lámpara de Escritorio Minimalista en Madera",
        precio: 75,
        moneda: "USD",
        categoria: "Hogar",
        prioridad: "media",
        notas: "Luz cálida regulable.",
      },
      {
        titulo: "El Diseño de las Cosas Cotidianas — Don Norman",
        precio: 28,
        moneda: "USD",
        categoria: "Libros",
        prioridad: "media",
        url: "https://example.com/libro-diseno",
        notas: "Edición en español, tapa blanda o dura.",
      },
      {
        titulo: "Taller de Cerámica para Dos Personas",
        precio: 90,
        moneda: "USD",
        categoria: "Experiencias",
        prioridad: "baja",
        notas: "Cualquier fin de semana en zona centro.",
      },
    ];

    for (const entry of demoItems) {
      const itemRes = await client.query<{ id: number }>(
        `INSERT INTO item (titulo, precio, moneda, categoria, prioridad, url, notas)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [
          entry.titulo,
          entry.precio,
          entry.moneda,
          entry.categoria,
          entry.prioridad,
          entry.url || null,
          entry.notas || null,
        ]
      );
      const itemId = itemRes.rows[0].id;
      await client.query(
        `INSERT INTO wishlist (usuario_id, item_id, reservado_por, reservado_at)
         VALUES ($1, $2, $3, $4)`,
        [
          demoUser.id,
          itemId,
          entry.reservadoPor || null,
          entry.reservadoPor ? new Date().toISOString() : null,
        ]
      );
    }

    return demoUser;
  });
}

export function handleDbError(error: unknown) {
  if (error instanceof DatabaseConfigError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }

  const pgErr = error as { code?: string; message?: string };
  const nestedCodes =
    error instanceof AggregateError
      ? error.errors.map((e) => (e as { code?: string })?.code).filter(Boolean)
      : [];
  const code = pgErr?.code || nestedCodes[0];

  if (
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT" ||
    code === "ECONNRESET"
  ) {
    return NextResponse.json(
      {
        error:
          "No se pudo conectar a PostgreSQL. Verifica que el servidor esté activo y DATABASE_URL sea correcta.",
      },
      { status: 503 }
    );
  }
  if (code === "28P01" || code === "3D000") {
    return NextResponse.json(
      {
        error:
          "Error de credenciales o base de datos inexistente en PostgreSQL. Revisa DATABASE_URL.",
      },
      { status: 503 }
    );
  }

  console.error("Database error:", error);
  return NextResponse.json(
    { error: "Error interno al consultar la base de datos." },
    { status: 500 }
  );
}
