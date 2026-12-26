import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPasswordServer,
} from "@/lib/auth-server";
import {
  handleDbError,
  mapUserRow,
  slugify,
  type UsuarioRow,
} from "@/lib/wishlist-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      username?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";
    const rawUsername = body.username?.trim() || name;
    const username = slugify(rawUsername);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Ingresa tu nombre completo (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    const existing = await query<{ email: string; username: string }>(
      "SELECT email, username FROM usuario WHERE LOWER(email) = $1 OR LOWER(username) = $2 LIMIT 1",
      [email, username]
    );
    if (existing.rows[0]) {
      const conflict = existing.rows[0];
      if (conflict.email.toLowerCase() === email) {
        return NextResponse.json(
          { error: "Ya existe una cuenta registrada con este correo." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "Ese nombre de usuario ya está en uso. Prueba con otro." },
        { status: 409 }
      );
    }

    const passwordHash = hashPasswordServer(password);
    const firstName = name.split(" ")[0] || name;
    const shareSlug = `${username}-${Math.random().toString(36).slice(2, 6)}`;

    const insertRes = await query<UsuarioRow>(
      `INSERT INTO usuario (
        nombre, username, email, password_hash,
        wishlist_titulo, wishlist_ocasion, wishlist_descripcion,
        wishlist_publica, wishlist_creada, share_slug
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        name,
        username,
        email,
        passwordHash,
        `Wishlist de ${firstName}`,
        "General",
        "Mis ideas y deseos favoritos reunidos en un solo lugar.",
        true,
        false,
        shareSlug,
      ]
    );

    const userRow = insertRes.rows[0];
    const token = createSessionToken(userRow.id);
    const response = NextResponse.json({ user: mapUserRow(userRow) }, { status: 201 });
    response.cookies.set({
      ...getSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (error) {
    return handleDbError(error);
  }
}
