"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Edit3,
  Gift,
  Globe,
  Lock,
  Plus,
  Search,
  Share2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { WishCard } from "@/components/WishCard";
import { WishDetailModal } from "@/components/WishDetailModal";
import { WishItemModal } from "@/components/WishItemModal";
import { ShareModal } from "@/components/ShareModal";
import { apiRequest } from "@/lib/api-client";
import { CATEGORIES, MAX_WISHLIST_ITEMS, formatPrice, getPriorityMeta } from "@/lib/format";
import { buildShareUrl } from "@/lib/share";
import type { Currency, WishItem, Wishlist } from "@/types/wishlist";

type StatusFilter = "all" | "available" | "reserved";
type SortOrder = "added" | "newest" | "priority" | "price-asc" | "price-desc";

export default function WishlistPage() {
  const { user, isLoading, loginDemo } = useAuth();
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loadingWishlist, setLoadingWishlist] = useState(false);
  const [apiError, setApiError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("added");

  // Modals & header edit
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WishItem | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [editingHeader, setEditingHeader] = useState(false);
  const [headerTitle, setHeaderTitle] = useState("");
  const [headerOccasion, setHeaderOccasion] = useState("");
  const [headerDescription, setHeaderDescription] = useState("");
  const [headerShowReserved, setHeaderShowReserved] = useState(true);
  const [quickCopied, setQuickCopied] = useState(false);
  const [creatingWishlist, setCreatingWishlist] = useState(false);
  const [togglingPublic, setTogglingPublic] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setWishlist(null);
      return;
    }
    setLoadingWishlist(true);
    setApiError("");
    const res = await apiRequest<{ wishlist: Wishlist }>("/api/wishlist");
    setLoadingWishlist(false);
    if (!res.ok) {
      setApiError(res.error);
      return;
    }
    setWishlist(res.data.wishlist);
    setHeaderTitle(res.data.wishlist.title);
    setHeaderOccasion(res.data.wishlist.occasion);
    setHeaderDescription(res.data.wishlist.description);
    setHeaderShowReserved(res.data.wishlist.showReserved);
    if (!res.data.wishlist.showReserved) {
      setStatusFilter("all");
    }
  }, [user]);

  useEffect(() => {
    void loadWishlist();
  }, [loadWishlist]);

  const handleCreateWishlist = async () => {
    setCreatingWishlist(true);
    setApiError("");
    const res = await apiRequest<{ wishlist: Wishlist }>("/api/wishlist", {
      method: "POST",
    });
    setCreatingWishlist(false);
    if (!res.ok) {
      setApiError(res.error);
      return;
    }
    setWishlist(res.data.wishlist);
    setHeaderTitle(res.data.wishlist.title);
    setHeaderOccasion(res.data.wishlist.occasion);
    setHeaderDescription(res.data.wishlist.description);
    setHeaderShowReserved(res.data.wishlist.showReserved);
  };

  const handleSaveHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishlist) return;
    setApiError("");

    const res = await apiRequest<{ wishlist: Wishlist }>("/api/wishlist", {
      method: "PATCH",
      body: JSON.stringify({
        title: headerTitle.trim() || wishlist.title,
        occasion: headerOccasion.trim() || "General",
        description: headerDescription.trim(),
        showReserved: wishlist.showReserved ? headerShowReserved : false,
      }),
    });

    if (!res.ok) {
      setApiError(res.error);
      return;
    }

    setWishlist(res.data.wishlist);
    setHeaderShowReserved(res.data.wishlist.showReserved);
    if (!res.data.wishlist.showReserved) {
      setStatusFilter("all");
    }
    setEditingHeader(false);
  };

  const handleTogglePublic = async (isPublic: boolean) => {
    if (togglingPublic) return;
    setTogglingPublic(true);
    setApiError("");
    const res = await apiRequest<{ wishlist: Wishlist }>("/api/wishlist", {
      method: "PATCH",
      body: JSON.stringify({ isPublic }),
    });
    setTogglingPublic(false);
    if (!res.ok) {
      setApiError(res.error);
      return;
    }
    setWishlist(res.data.wishlist);
  };

  const handleSaveItem = async (data: Omit<WishItem, "id" | "createdAt">) => {
    setApiError("");
    if (editingItem) {
      const res = await apiRequest<{ wishlist: Wishlist }>(
        `/api/wishlist/items/${editingItem.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(data),
        }
      );
      if (!res.ok) {
        setApiError(res.error);
        return;
      }
      setWishlist(res.data.wishlist);
    } else {
      const res = await apiRequest<{ wishlist: Wishlist }>("/api/wishlist/items", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        setApiError(res.error);
        if (res.status === 409) {
          setItemModalOpen(false);
          setEditingItem(null);
        }
        return;
      }
      setWishlist(res.data.wishlist);
    }

    setItemModalOpen(false);
    setEditingItem(null);
  };

  const handleDeleteItem = async (itemId: string) => {
    setApiError("");
    const res = await apiRequest<{ wishlist: Wishlist }>(`/api/wishlist/items/${itemId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setApiError(res.error);
      return;
    }
    setWishlist(res.data.wishlist);
  };

  const handleQuickCopy = async () => {
    if (!wishlist || typeof window === "undefined") return;
    const url = buildShareUrl(window.location.origin, wishlist);
    await navigator.clipboard.writeText(url);
    setQuickCopied(true);
    setTimeout(() => setQuickCopied(false), 2200);
  };

  const handleDemo = async () => {
    setApiError("");
    const res = await loginDemo();
    if (!res.ok) {
      setApiError(res.error);
    }
  };

  const filteredItems = useMemo(() => {
    if (!wishlist) return [];
    return wishlist.items
      .filter((item) => {
        if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
        if (wishlist.showReserved) {
          if (statusFilter === "available" && item.reservedBy) return false;
          if (statusFilter === "reserved" && !item.reservedBy) return false;
        }
        if (search.trim()) {
          const q = search.toLowerCase();
          const inTitle = item.title.toLowerCase().includes(q);
          const inNotes = item.notes?.toLowerCase().includes(q) ?? false;
          if (!inTitle && !inNotes) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === "priority") {
          return getPriorityMeta(b.priority).rank - getPriorityMeta(a.priority).rank;
        }
        if (sortOrder === "price-asc") {
          return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
        }
        if (sortOrder === "price-desc") {
          return (b.price ?? -1) - (a.price ?? -1);
        }
        if (sortOrder === "newest") {
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
            Number(b.id) - Number(a.id)
          );
        }
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() ||
          Number(a.id) - Number(b.id)
        );
      });
  }, [wishlist, categoryFilter, statusFilter, search, sortOrder]);

  if (isLoading || loadingWishlist) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="card-surface h-48 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="card-surface p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
            Inicia sesión para ver tu Wishlist
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Crea tu lista de deseos personal, organiza regalos por prioridad y compártela con
            un enlace único.
          </p>
          {apiError && (
            <div className="alert-error mt-4 text-left">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link href="/login" className="btn-primary">
              Iniciar sesión
            </Link>
            <Link href="/register" className="btn-secondary">
              Crear cuenta
            </Link>
          </div>
          <button
            type="button"
            onClick={() => void handleDemo()}
            className="btn-ghost mt-4 w-full text-accent hover:bg-accent-soft"
          >
            <Gift className="h-4 w-4" />
            <span>Entrar rápido con cuenta demo</span>
          </button>
        </div>
      </div>
    );
  }

  if (!wishlist) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="card-surface p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-danger" />
          <p className="mt-3 text-sm font-medium text-ink">
            {apiError || "No se pudo cargar tu wishlist."}
          </p>
          <button
            type="button"
            onClick={() => void loadWishlist()}
            className="btn-primary mt-4"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (!wishlist.isCreated) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        {apiError && (
          <div className="alert-error w-full max-w-md text-left">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}
        <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">
          Crea tu propia lista
        </h1>
        <button
          type="button"
          onClick={() => void handleCreateWishlist()}
          disabled={creatingWishlist}
          className="btn-primary px-6 py-3 text-base"
        >
          <Plus className="h-5 w-5" />
          <span>{creatingWishlist ? "Creando lista..." : "Crear lista"}</span>
        </button>
      </div>
    );
  }

  const isLimitReached = wishlist.items.length >= MAX_WISHLIST_ITEMS;
  const reservedCount = wishlist.items.filter((i) => Boolean(i.reservedBy)).length;
  const availableCount = wishlist.items.length - reservedCount;
  const totalsByCurrency = wishlist.items.reduce<Partial<Record<Currency, number>>>(
    (acc, item) => {
      if (item.price === undefined) return acc;
      acc[item.currency] = (acc[item.currency] || 0) + item.price;
      return acc;
    },
    {}
  );
  const currencyEntries = Object.entries(totalsByCurrency) as Array<[Currency, number]>;

  const selectedItem =
    selectedItemId && wishlist
      ? wishlist.items.find((it) => it.id === selectedItemId) || null
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {apiError && (
        <div className="alert-error mb-5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {/* Wishlist Header (open on canvas, zero nested cards) */}
      <section className="border-b border-sand-border pb-7">
        {editingHeader ? (
          <form onSubmit={handleSaveHeader} className="card-surface space-y-4 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="wl-title" className="field-label">
                  Título de la wishlist
                </label>
                <input
                  id="wl-title"
                  type="text"
                  value={headerTitle}
                  onChange={(e) => setHeaderTitle(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wl-occasion" className="field-label">
                  Ocasión o temática
                </label>
                <input
                  id="wl-occasion"
                  type="text"
                  placeholder="Cumpleaños, Navidad, Mudanza..."
                  value={headerOccasion}
                  onChange={(e) => setHeaderOccasion(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="wl-desc" className="field-label">
                Mensaje para quienes la visiten
              </label>
              <textarea
                id="wl-desc"
                rows={2}
                value={headerDescription}
                onChange={(e) => setHeaderDescription(e.target.value)}
                className="input-field resize-none"
              />
            </div>
            <fieldset className="space-y-2.5">
              <legend className="field-label">¿Quieres ver los deseos reservados?</legend>
              <div className="flex flex-wrap gap-3">
                <label
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                    headerShowReserved
                      ? "border-accent bg-accent-soft/40 text-ink"
                      : "border-sand-border bg-canvas text-ink-muted"
                  } ${!wishlist.showReserved ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                >
                  <input
                    type="radio"
                    name="show-reserved"
                    value="yes"
                    checked={headerShowReserved}
                    disabled={!wishlist.showReserved}
                    onChange={() => setHeaderShowReserved(true)}
                    className="h-4 w-4 accent-accent"
                  />
                  <span>Sí, mostrar reservados</span>
                </label>

                <label
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                    !headerShowReserved
                      ? "border-accent bg-accent-soft/40 text-ink"
                      : "border-sand-border bg-canvas text-ink-muted"
                  } ${!wishlist.showReserved ? "cursor-not-allowed opacity-80" : "cursor-pointer"}`}
                >
                  <input
                    type="radio"
                    name="show-reserved"
                    value="no"
                    checked={!headerShowReserved}
                    disabled={!wishlist.showReserved}
                    onChange={() => setHeaderShowReserved(false)}
                    className="h-4 w-4 accent-accent"
                  />
                  <span>No, mantener en secreto</span>
                </label>
              </div>

              {!wishlist.showReserved ? (
                <p className="flex items-center gap-2 text-xs text-ink-muted">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Esta opción quedó bloqueada en «No» de forma permanente para conservar las
                    sorpresas.
                  </span>
                </p>
              ) : !headerShowReserved ? (
                <div className="alert-error border-red-400/80 py-2.5 text-xs leading-relaxed dark:border-red-500/50">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong>Advertencia:</strong> Esta decisión es permanente y no se puede
                    cambiar después de guardar. Si eliges «No», ya no podrás volver a ver qué
                    regalos fueron reservados.
                  </span>
                </div>
              ) : null}
            </fieldset>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingHeader(false)}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button type="submit" className="btn-primary">
                Guardar detalles
              </button>
            </div>
          </form>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void handleTogglePublic(!wishlist.isPublic)}
                disabled={togglingPublic}
                aria-pressed={wishlist.isPublic}
                aria-label={
                  wishlist.isPublic
                    ? "Enlace público activo. Pulsar para desactivar"
                    : "Enlace inactivo. Pulsar para activar"
                }
                title={
                  wishlist.isPublic
                    ? "Enlace activo (clic para desactivar)"
                    : "Enlace inactivo (clic para activar)"
                }
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 ${
                  wishlist.isPublic
                    ? "border-sage/30 bg-sage-soft text-sage hover:opacity-85"
                    : "border-sand-border bg-sand text-ink-muted hover:text-ink"
                }`}
              >
                {wishlist.isPublic ? (
                  <Globe className="h-5 w-5" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </button>
              <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">
                {wishlist.title}
              </h1>
            </div>

            {wishlist.description && (
              <p className="mx-auto mt-3 max-w-[60ch] text-sm leading-relaxed text-ink-muted sm:text-base">
                {wishlist.description}
              </p>
            )}

            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setHeaderTitle(wishlist.title);
                  setHeaderOccasion(wishlist.occasion);
                  setHeaderDescription(wishlist.description);
                  setHeaderShowReserved(wishlist.showReserved);
                  setEditingHeader(true);
                }}
                aria-label="Editar título y descripción"
                title="Editar título y descripción"
                className="icon-btn"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleQuickCopy}
                disabled={!wishlist.isPublic}
                aria-label={quickCopied ? "Link copiado" : "Copiar link"}
                title={quickCopied ? "Link copiado" : "Copiar link"}
                className="icon-btn"
              >
                {quickCopied ? (
                  <Check className="h-4 w-4 text-sage" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                aria-label="Compartir wishlist"
                title="Compartir wishlist"
                className="icon-btn"
              >
                <Share2 className="h-4 w-4 text-accent" />
              </button>
            </div>

            {/* Flat inline metrics (centered, no nested cards) */}
            <dl className="mt-7 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-4 text-center">
              <div>
                <dt className="text-xs font-medium text-ink-muted">Total deseos</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums text-ink">
                  {wishlist.items.length} / {MAX_WISHLIST_ITEMS}
                </dd>
              </div>
              {wishlist.showReserved && (
                <>
                  <div>
                    <dt className="text-xs font-medium text-ink-muted">Disponibles</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums text-ink">
                      {availableCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-sage">Reservados</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums text-sage">
                      {reservedCount}
                    </dd>
                  </div>
                </>
              )}
              <div>
                <dt className="text-xs font-medium text-ink-muted">
                  {currencyEntries.length === 1
                    ? `Estimado (${currencyEntries[0][0]})`
                    : "Estimado total"}
                </dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums text-ink">
                  {currencyEntries.length === 0
                    ? "—"
                    : currencyEntries
                        .map(([cur, total]) => formatPrice(total, cur))
                        .join(" · ")}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {/* Filter & Search Toolbar (direct on canvas, no outer card) */}
      <section className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
          <input
            type="search"
            placeholder="Buscar deseos o notas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field bg-surface pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-field w-auto bg-surface"
          >
            <option value="all">Todas las categorías</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {wishlist.showReserved && (
            <select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="input-field w-auto bg-surface"
            >
              <option value="all">Todos los estados</option>
              <option value="available">Disponibles</option>
              <option value="reserved">Reservados</option>
            </select>
          )}

          <select
            aria-label="Ordenar deseos"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="input-field w-auto bg-surface"
          >
            <option value="added">Orden añadido</option>
            <option value="newest">Más recientes</option>
            <option value="priority">Mayor prioridad</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
          </select>
        </div>
      </section>

      {/* Items Grid */}
      {wishlist.items.length > 0 && filteredItems.length === 0 ? (
        <div className="card-surface mt-8 px-6 py-12 text-center">
          <p className="text-base font-medium text-ink">
            No hay deseos que coincidan con tus filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategoryFilter("all");
              setStatusFilter("all");
            }}
            className="btn-secondary mt-4"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <WishCard
              key={item.id}
              item={item}
              mode="owner"
              onSelect={(target) => setSelectedItemId(target.id)}
              onEdit={(target) => {
                setEditingItem(target);
                setItemModalOpen(true);
              }}
              onDelete={handleDeleteItem}
            />
          ))}
          {isLimitReached ? (
            <div className="flex min-h-[296px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand-border/80 bg-transparent px-6 text-center text-ink-subtle">
              <Lock className="h-6 w-6" />
              <p className="text-sm font-semibold text-ink-muted">
                Límite de {MAX_WISHLIST_ITEMS} productos
              </p>
              <p className="max-w-[26ch] text-xs">
                Elimina un deseo para agregar uno nuevo.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setItemModalOpen(true);
              }}
              aria-label="Agregar deseo"
              title="Agregar deseo"
              className="flex min-h-[296px] items-center justify-center rounded-2xl border-2 border-dashed border-sand-border bg-transparent text-ink-muted transition-colors duration-150 hover:border-accent hover:bg-accent-soft/15 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Plus className="h-10 w-10 stroke-[1.75]" />
            </button>
          )}
        </div>
      )}

      {/* Modals */}
      <WishDetailModal
        item={selectedItem}
        mode="owner"
        hideReservationStatus={!wishlist.showReserved}
        onClose={() => setSelectedItemId(null)}
        onEdit={(target) => {
          setEditingItem(target);
          setItemModalOpen(true);
        }}
        onDelete={handleDeleteItem}
      />

      <WishItemModal
        isOpen={itemModalOpen}
        initialItem={editingItem}
        onClose={() => {
          setItemModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />

      <ShareModal
        isOpen={shareModalOpen}
        wishlist={wishlist}
        onClose={() => setShareModalOpen(false)}
        onTogglePublic={handleTogglePublic}
      />
    </div>
  );
}
