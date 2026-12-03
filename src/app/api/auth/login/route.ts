import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
  verifyPasswordServer,
} from "@/lib/auth-server";
import {
  ensureDemoUser,
  handleDbError,
  mapUserRow,
  type UsuarioRow,
} from "@/lib/wishlist-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      demo?: boolean;
    };

    let userRow: UsuarioRow | undefined;

    if (body.demo) {
      userRow = await ensureDemoUser();
    } else {
      const email = body.email?.trim().toLowerCase() || "";
      const password = body.password || "";

      if (!email || !password) {
        return NextResponse.json(
          { error: "Ingresa correo electrónico y contraseña." },
          { status: 400 }
        );
      }

      const res = await query<UsuarioRow>(
        "SELECT * FROM usuario WHERE LOWER(email) = $1 LIMIT 1",
        [email]
      );
      userRow = res.rows[0];

      if (!userRow || !verifyPasswordServer(password, userRow.password_hash)) {
        return NextResponse.json(
          { error: "Correo o contraseña incorrectos." },
          { status: 401 }
        );
      }
    }

    const token = createSessionToken(userRow.id);
    const response = NextResponse.json({ user: mapUserRow(userRow) });
    response.cookies.set({
      ...getSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (error) {
    return handleDbError(error);
  }
}
