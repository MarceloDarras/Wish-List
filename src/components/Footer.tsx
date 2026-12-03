import Link from "next/link";
import { Gift } from "lucide-react";

export function Footer() {
  return (
    <footer className="app-footer mt-auto border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sand text-ink">
            <Gift className="h-4 w-4" />
          </span>
          <span className="font-serif font-semibold text-ink">Wishly</span>
          <span className="text-ink-subtle">· Tu lista de deseos compartible</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/" className="hover:text-ink">
            Inicio
          </Link>
          <Link href="/wishlist" className="hover:text-ink">
            Mi Wishlist
          </Link>
          <Link href="/login" className="hover:text-ink">
            Iniciar sesión
          </Link>
          <Link href="/register" className="hover:text-ink">
            Registro
          </Link>
          <Link href="/change-password" className="hover:text-ink">
            Cambiar contraseña
          </Link>
        </div>
      </div>
    </footer>
  );
}
