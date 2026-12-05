import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createPasswordResetToken } from "@/lib/auth-server";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { handleDbError, type UsuarioRow } from "@/lib/wishlist-repo";

function getBaseUrl(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (envUrl) return envUrl.replace(/\/+$/, "");
  const url = new URL(request.url);
  return url.origin;
}

function formatMailError(mailError: unknown): string {
  const err = mailError as { code?: string; responseCode?: number; message?: string };
  if (err?.code === "EAUTH" || err?.responseCode === 535) {
    return "Error de autenticación con el servidor de correo (verifica SMTP_USER y tu contraseña de aplicación en SMTP_PASS).";
  }
  if (
    err?.code === "ECONNECTION" ||
    err?.code === "ETIMEDOUT" ||
    err?.code === "ENOTFOUND" ||
    err?.code === "ESOCKET"
  ) {
    return "No se pudo conectar al servidor de correo (verifica SMTP_HOST, SMTP_PORT y tu conexión).";
  }
  if (err?.message) {
    return `No se pudo enviar el correo: ${err.message}`;
  }
  return "No se pudo enviar el correo de recuperación.";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() || "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }

    const res = await query<UsuarioRow>(
      "SELECT * FROM usuario WHERE LOWER(email) = $1 LIMIT 1",
      [email]
    );
    const user = res.rows[0];

    if (!user) {
      return NextResponse.json({
        ok: true,
        message:
          "Si el correo está registrado, enviamos un enlace para cambiar tu contraseña.",
      });
    }

    const token = createPasswordResetToken(user.id, user.password_hash);
    const resetUrl = `${getBaseUrl(request)}/change-password?token=${encodeURIComponent(
      token
    )}`;

    let mailResult;
    try {
      mailResult = await sendPasswordResetEmail({
        to: user.email,
        userName: user.nombre,
        resetUrl,
      });
    } catch (mailError) {
      console.error("Email send error:", mailError);
      return NextResponse.json({ error: formatMailError(mailError) }, { status: 502 });
    }

    if (!mailResult.sent) {
      if (process.env.NODE_ENV !== "production") {
        return NextResponse.json({
          ok: true,
          message:
            "Correo no configurado en .env.local; usa este enlace de prueba para continuar.",
          devResetUrl: resetUrl,
        });
      }

      return NextResponse.json(
        {
          error:
            "El envío de correos no está configurado en el servidor (define RESEND_API_KEY o SMTP_HOST/SMTP_USER/SMTP_PASS).",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        "Te enviamos un correo con el enlace para cambiar tu contraseña. Revisa tu bandeja de entrada o spam.",
    });
  } catch (error) {
    return handleDbError(error);
  }
}
