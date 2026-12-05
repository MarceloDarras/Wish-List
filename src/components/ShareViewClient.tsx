"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Gift,
  Lock,
  Search,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { WishCard } from "@/components/WishCard";
import { WishDetailModal } from "@/components/WishDetailModal";
import { apiRequest } from "@/lib/api-client";
import { CATEGORIES } from "@/lib/format";
import type { WishItem, Wishlist } from "@/types/wishlist";

export function ShareViewClient({ slug }: { slug: string }) {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "private" | "missing">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [reserveTarget, setReserveTarget] = useState<WishItem | null>(null);
  const [guestName, setGuestName] = useState("");
  const [submittingReserve, setSubmittingReserve] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setStatus("loading");
      const res = await apiRequest<{ wishlist: Wishlist }>(
        `/api/share/${encodeURIComponent(slug)}`
      );
      if (!active) return;

      if (res.ok) {
        setWishlist(res.data.wishlist);
        setStatus("ok");
        return;
      }

      if (res.status === 403) {
        setStatus("private");
        return;
      }

      setErrorMessage(res.error);
      setStatus("missing");
    }

    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const handleReserveClick = async (item: WishItem) => {
    if (!wishlist) return;

    if (item.reservedBy) {
      const res = await apiRequest<{ wishlist: Wishlist }>(
        `/api/share/${encodeURIComponent(slug)}`,
        {
          method: "POST",
          body: JSON.stringify({ itemId: item.id, reservedBy: null }),
        }
      );
      if (res.ok) {
        setWishlist(res.data.wishlist);
        showToast("Reserva cancelada. El regalo vuelve a estar disponible.");
      } else {
        showToast(res.error);
      }
      return;
    }

    setGuestName("");
    setReserveTarget(item);
  };

  const confirmReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishlist || !reserveTarget) return;
    const label = guestName.trim() || "Un amigo";

    setSubmittingReserve(true);
    const res = await apiRequest<{ wishlist: Wishlist }>(
      `/api/share/${encodeURIComponent(slug)}`,
      {
        method: "POST",
        body: JSON.stringify({ itemId: reserveTarget.id, reservedBy: label }),
      }
    );
    setSubmittingReserve(false);

    if (!res.ok) {
      showToast(res.error);
      return;
    }

    setWishlist(res.data.wishlist);
    const reservedTitle = reserveTarget.title;
    setReserveTarget(null);
    showToast(`¡Gracias! Reservaste "${reservedTitle}".`);
  };

  const filteredItems = useMemo(() => {
    if (!wishlist) return [];
    return wishlist.items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          (item.notes?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [wishlist, categoryFilter, search]);

  useEffect(() => {
    if (!reserveTarget) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setReserveTarget(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [reserveTarget]);

  const brandHeader = (
    <div className="mb-6 flex items-center">
      <div className="flex items-center gap-2.5 text-ink">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
          <Gift className="h-5 w-5" />
        </span>
        <span className="text-xl font-bold tracking-tight">Wishly</span>
      </div>
    </div>
  );

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {brandHeader}
        <div className="card-surface h-52 animate-pulse" />
      </div>
    );
  }

  if (status === "private") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {brandHeader}
        <div className="mx-auto max-w-lg py-10 text-center">
          <div className="card-surface p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-ink">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
              Esta wishlist es privada
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Su creador desactivó temporalmente el enlace público. Pídele que habilite la
              visibilidad pública para poder verla.
            </p>
            <Link href="/register" className="btn-primary mt-6">
              <UserPlus className="h-4 w-4" />
              <span>Crear mi cuenta gratis</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (status === "missing" || !wishlist) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {brandHeader}
        <div className="mx-auto max-w-lg py-10 text-center">
          <div className="card-surface p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Gift className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
              Wishlist no encontrada
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              {errorMessage ||
                "El enlace compartido parece inválido o la lista ya no existe."}
            </p>
            <Link href="/register" className="btn-primary mt-6">
              <UserPlus className="h-4 w-4" />
              <span>Crear mi cuenta gratis</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const reservedCount = wishlist.items.filter((i) => Boolean(i.reservedBy)).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {brandHeader}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-sand-border bg-surface px-4 py-3 text-sm font-medium text-ink shadow-elevated">
          <CheckCircle2 className="h-4 w-4 text-sage" />
          <span>{toast}</span>
        </div>
      )}

      {/* Shared header */}
      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                {wishlist.occasion}
              </span>
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink-muted">
                Wishlist de {wishlist.ownerName}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {wishlist.title}
            </h1>
            {wishlist.description && (
              <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-ink-muted sm:text-base">
                {wishlist.description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-sand-border bg-canvas px-4 py-3 text-sm">
            <div>
              <p className="text-xs text-ink-muted">Disponibles</p>
              <p className="text-lg font-bold tabular-nums text-ink">
                {wishlist.items.length - reservedCount} de {wishlist.items.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter bar */}
      {wishlist.items.length > 0 && (
        <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-sand-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
            <input
              type="search"
              placeholder="Buscar en esta wishlist..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-field sm:w-52"
          >
            <option value="all">Todas las categorías</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </section>
      )}

      {/* Items */}
      {wishlist.items.length === 0 ? (
        <div className="card-surface mt-8 p-12 text-center">
          <p className="text-base font-medium text-ink">
            {wishlist.ownerName} aún no agregó deseos a esta lista.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <WishCard
              key={item.id}
              item={item}
              mode="visitor"
              onSelect={(target) => setSelectedItemId(target.id)}
              onToggleReserve={(target) => void handleReserveClick(target)}
            />
          ))}
        </div>
      )}

      {/* Bottom CTA */}
      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand-border bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            ¿Quieres crear tu propia wishlist?
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Organiza tus regalos favoritos y compártelos en segundos.
          </p>
        </div>
        <Link href="/register" className="btn-primary shrink-0">
          <UserPlus className="h-4 w-4" />
          <span>Crear mi cuenta gratis</span>
        </Link>
      </div>

      {/* Detail modal */}
      <WishDetailModal
        item={
          selectedItemId
            ? wishlist.items.find((it) => it.id === selectedItemId) || null
            : null
        }
        mode="visitor"
        onClose={() => setSelectedItemId(null)}
        onToggleReserve={(target) => void handleReserveClick(target)}
      />

      {/* Reserve modal */}
      {reserveTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setReserveTarget(null)}
        >
          <div
            className="card-surface w-full max-w-md p-6 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h2 className="text-xl font-bold tracking-tight text-ink">
                Reservar regalo
              </h2>
              <button
                type="button"
                onClick={() => setReserveTarget(null)}
                aria-label="Cerrar"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-sand"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={confirmReservation} className="mt-4 space-y-4">
              <p className="text-sm text-ink-muted">
                Vas a reservar{" "}
                <span className="font-semibold text-ink">{reserveTarget.title}</span> para
                que nadie más lo repita.
              </p>
              <div className="space-y-1.5">
                <label htmlFor="guest-name" className="block text-sm font-medium text-ink">
                  Tu nombre (opcional)
                </label>
                <input
                  id="guest-name"
                  type="text"
                  placeholder="Ej. María o Anónimo"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setReserveTarget(null)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingReserve}
                  className="btn-primary"
                >
                  {submittingReserve ? "Reservando..." : "Confirmar reserva"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
