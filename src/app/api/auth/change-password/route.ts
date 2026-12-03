import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  getAuthenticatedUserId,
  hashPasswordServer,
  verifyPasswordServer,
} from "@/lib/auth-server";
import { getUserById, handleDbError, type UsuarioRow } from "@/lib/wishlist-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode?: "authenticated" | "recovery";
      currentPassword?: string;
      email?: string;
      newPassword?: string;
    };

    const newPassword = body.newPassword || "";
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "La nueva contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    if (body.mode === "authenticated") {
      const userId = await getAuthenticatedUserId();
      if (!userId) {
        return NextResponse.json(
          { error: "Debes iniciar sesión para cambiar tu contraseña." },
          { status: 401 }
        );
      }

      const userRow = await getUserById(userId);
      if (!userRow) {
        return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
      }

      if (!body.currentPassword || !verifyPasswordServer(body.currentPassword, userRow.password_hash)) {
        return NextResponse.json(
          { error: "La contraseña actual no coincide." },
          { status: 400 }
        );
      }

      if (verifyPasswordServer(newPassword, userRow.password_hash)) {
        return NextResponse.json(
          { error: "La nueva contraseña debe ser diferente a la actual." },
          { status: 400 }
        );
      }

      const nextHash = hashPasswordServer(newPassword);
      await query("UPDATE usuario SET password_hash = $1 WHERE id = $2", [nextHash, userId]);
      return NextResponse.json({ ok: true });
    }

    const email = body.email?.trim().toLowerCase() || "";
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Ingresa el correo electrónico de tu cuenta." },
        { status: 400 }
      );
    }

    const userRes = await query<UsuarioRow>(
      "SELECT * FROM usuario WHERE LOWER(email) = $1 LIMIT 1",
      [email]
    );
    const targetUser = userRes.rows[0];
    if (!targetUser) {
      return NextResponse.json(
        { error: "No existe una cuenta registrada con ese correo." },
        { status: 404 }
      );
    }

    const nextHash = hashPasswordServer(newPassword);
    await query("UPDATE usuario SET password_hash = $1 WHERE id = $2", [
      nextHash,
      targetUser.id,
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleDbError(error);
  }
}
