import Link from "next/link";
import { Gift } from "lucide-react";

export function Footer() {
  return (
    <footer className="app-footer mt-auto border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sand text-ink">
            <Gift className="h-4 w-4" />
          </span>
          <span className="font-bold tracking-tight text-ink">PickWish</span>
          <span className="text-ink-subtle">· Tu lista de deseos compartible</span>
        </div>
        <nav aria-label="Pie de página" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/" className="transition-colors hover:text-ink hover:underline">
            Inicio
          </Link>
          <Link href="/wishlist" className="transition-colors hover:text-ink hover:underline">
            Mi Wishlist
          </Link>
          <Link href="/login" className="transition-colors hover:text-ink hover:underline">
            Iniciar sesión
          </Link>
          <Link href="/register" className="transition-colors hover:text-ink hover:underline">
            Registro
          </Link>
        </nav>
      </div>
    </footer>
  );
}
