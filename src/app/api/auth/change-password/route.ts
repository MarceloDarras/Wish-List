import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  hashPasswordServer,
  verifyPasswordResetToken,
  verifyPasswordServer,
} from "@/lib/auth-server";
import { getUserById, handleDbError } from "@/lib/wishlist-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      token?: string;
      newPassword?: string;
    };

    const token = body.token?.trim() || "";
    const newPassword = body.newPassword || "";

    if (!token) {
      return NextResponse.json(
        { error: "Falta el token de recuperación. Solicita un nuevo correo." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "La nueva contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    const preliminary = verifyPasswordResetToken(token);
    if (!preliminary) {
      return NextResponse.json(
        { error: "El enlace es inválido o expiró. Solicita un nuevo correo." },
        { status: 400 }
      );
    }

    const userRow = await getUserById(preliminary.uid);
    if (!userRow) {
      return NextResponse.json(
        { error: "El enlace es inválido o el usuario ya no existe." },
        { status: 404 }
      );
    }

    const verified = verifyPasswordResetToken(token, userRow.password_hash);
    if (!verified) {
      return NextResponse.json(
        { error: "Este enlace ya fue utilizado o expiró. Solicita uno nuevo." },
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
    await query("UPDATE usuario SET password_hash = $1 WHERE id = $2", [
      nextHash,
      userRow.id,
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleDbError(error);
  }
}
