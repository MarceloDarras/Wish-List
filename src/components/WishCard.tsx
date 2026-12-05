"use client";

import React from "react";
import {
  CheckCircle2,
  ExternalLink,
  Gift,
  Pencil,
  Trash2,
} from "lucide-react";
import type { WishItem } from "@/types/wishlist";
import { CategoryIcon } from "@/components/CategoryIcon";
import { formatPrice, getPriorityMeta } from "@/lib/format";

interface WishCardProps {
  item: WishItem;
  mode: "owner" | "visitor";
  onSelect?: (item: WishItem) => void;
  onEdit?: (item: WishItem) => void;
  onDelete?: (itemId: string) => void;
  onToggleReserve?: (item: WishItem) => void;
}

export function WishCard({
  item,
  mode,
  onSelect,
  onEdit,
  onDelete,
  onToggleReserve,
}: WishCardProps) {
  const priority = getPriorityMeta(item.priority);
  const isReserved = Boolean(item.reservedBy);

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!onSelect || e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(item);
    }
  };

  return (
    <article
      onClick={onSelect ? () => onSelect(item) : undefined}
      onKeyDown={onSelect ? handleCardKeyDown : undefined}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      className={`card-surface group flex flex-col overflow-hidden transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-elevated ${
        onSelect ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent" : ""
      } ${isReserved ? "ring-1 ring-sage/30" : ""}`}
    >
      {/* Visual header / image */}
      <div className="relative h-44 w-full overflow-hidden border-b border-sand-border/60">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-sand/75 text-ink-muted">
            <CategoryIcon category={item.category} />
            <span className="mt-2 text-xs font-medium opacity-80">{item.category}</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm ${priority.badgeClass}`}
          >
            {priority.label}
          </span>
          <span className="inline-flex items-center rounded-full border border-sand-border bg-canvas/90 px-2.5 py-0.5 text-xs font-medium text-ink backdrop-blur-sm">
            {item.category}
          </span>
        </div>

        {isReserved && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-semibold text-white shadow-sm">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Reservado{item.reservedBy ? ` por ${item.reservedBy}` : ""}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3
            className={`text-base font-semibold leading-snug text-ink ${
              isReserved && mode === "visitor" ? "line-through decoration-sage/50 opacity-80" : ""
            }`}
          >
            {item.title}
          </h3>
          <span className="shrink-0 rounded-lg bg-sand px-2.5 py-1 text-sm font-bold tabular-nums text-ink">
            {formatPrice(item.price, item.currency)}
          </span>
        </div>

        {item.notes && (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {item.notes}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover hover:underline"
            >
              <span>Ver producto</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="text-xs text-ink-subtle">Sin enlace externo</span>
          )}

          {mode === "owner" ? (
            <div className="flex items-center gap-1">
              {onToggleReserve && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleReserve(item);
                  }}
                  title={
                    isReserved ? "Marcar como disponible" : "Marcar como reservado/recibido"
                  }
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isReserved
                      ? "bg-sage-soft text-sage hover:bg-sage/20"
                      : "bg-sand text-ink-muted hover:text-ink"
                  }`}
                >
                  {isReserved ? "Liberar" : "Reservado"}
                </button>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(item);
                  }}
                  aria-label="Editar deseo"
                  className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-sand hover:text-ink"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  aria-label="Eliminar deseo"
                  className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            onToggleReserve && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleReserve(item);
                }}
                className={
                  isReserved
                    ? "btn-secondary px-3 py-1.5 text-xs"
                    : "btn-primary px-3.5 py-1.5 text-xs"
                }
              >
                <Gift className="h-3.5 w-3.5" />
                <span>{isReserved ? "Cancelar reserva" : "Reservar regalo"}</span>
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );
}
