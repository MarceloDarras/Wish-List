"use client";

import React, { useEffect } from "react";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Gift,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import type { WishItem } from "@/types/wishlist";
import { CategoryIcon } from "@/components/CategoryIcon";
import { formatPrice, getPriorityMeta } from "@/lib/format";

interface WishDetailModalProps {
  item: WishItem | null;
  mode: "owner" | "visitor";
  hideReservationStatus?: boolean;
  onClose: () => void;
  onEdit?: (item: WishItem) => void;
  onDelete?: (itemId: string) => void;
  onToggleReserve?: (item: WishItem) => void;
}

export function WishDetailModal({
  item,
  mode,
  hideReservationStatus = false,
  onClose,
  onEdit,
  onDelete,
  onToggleReserve,
}: WishDetailModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const priority = getPriorityMeta(item.priority);
  const isReserved = Boolean(item.reservedBy);
  const addedDate = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(item.createdAt));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-detail-title"
      onClick={onClose}
    >
      <div
        className="card-surface relative max-h-[92vh] w-full max-w-2xl overflow-y-auto shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-sand-border bg-canvas/90 text-ink shadow-sm backdrop-blur-sm transition-colors hover:bg-sand"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Large image area */}
        <div className="relative flex w-full items-center justify-center overflow-hidden border-b border-sand-border bg-canvas">
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt={item.title}
              className="max-h-[420px] min-h-[240px] w-full object-contain bg-canvas"
            />
          ) : (
            <div className="flex h-64 w-full flex-col items-center justify-center bg-sand/75 text-ink-muted">
              <CategoryIcon category={item.category} className="h-14 w-14" />
              <span className="mt-3 text-sm font-medium">{item.category}</span>
            </div>
          )}
        </div>

        {/* Detailed info below */}
        <div className="space-y-5 p-6 sm:p-7">
          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${priority.badgeClass}`}
            >
              Prioridad {priority.label.toLowerCase()}
            </span>
            <span className="inline-flex items-center rounded-full border border-sand-border bg-sand px-3 py-1 text-xs font-medium text-ink">
              {item.category}
            </span>
            {!hideReservationStatus &&
              (isReserved ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-semibold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Reservado{item.reservedBy ? ` por ${item.reservedBy}` : ""}</span>
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage">
                  Disponible
                </span>
              ))}
          </div>

          {/* Title & Price */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <h2
              id="wish-detail-title"
              className="text-2xl font-bold leading-snug text-ink sm:text-3xl"
            >
              {item.title}
            </h2>
            <div className="shrink-0 rounded-xl border border-sand-border bg-canvas px-4 py-2 text-right">
              <p className="text-xs font-medium text-ink-muted">
                Precio estimado
              </p>
              <p className="text-xl font-bold tabular-nums text-ink">
                {formatPrice(item.price, item.currency)}
              </p>
            </div>
          </div>

          {/* Detailed notes */}
          <div className="rounded-xl border border-sand-border bg-canvas p-4">
            <p className="text-xs font-semibold text-ink-muted">
              Detalles y notas
            </p>
            <p className="mt-1.5 max-w-[65ch] whitespace-pre-line text-sm leading-relaxed text-ink">
              {item.notes?.trim()
                ? item.notes
                : "Sin notas adicionales (talle, color o especificaciones)."}
            </p>
          </div>

          {/* Metadata & external URL */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>Agregado el {addedDate}</span>
            </span>
            {item.url && (
              <span className="truncate font-mono text-ink-subtle max-w-xs sm:max-w-sm">
                {item.url}
              </span>
            )}
          </div>

          {/* Action footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-border pt-4">
            {item.url ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <span>Ver en tienda</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <span className="text-xs text-ink-subtle">Sin enlace de tienda</span>
            )}

            {mode === "owner" ? (
              <div className="flex flex-wrap items-center gap-2">
                {onToggleReserve && (
                  <button
                    type="button"
                    onClick={() => onToggleReserve(item)}
                    className={`btn-secondary px-4 py-2 text-sm ${
                      isReserved ? "text-sage" : ""
                    }`}
                  >
                    {isReserved ? "Marcar disponible" : "Marcar reservado"}
                  </button>
                )}
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEdit(item);
                    }}
                    className="btn-primary px-4 py-2 text-sm"
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Editar</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDelete(item.id);
                    }}
                    aria-label="Eliminar deseo"
                    className="btn-secondary px-3 py-2 text-danger hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ) : (
              onToggleReserve && (
                <button
                  type="button"
                  onClick={() => onToggleReserve(item)}
                  className={isReserved ? "btn-secondary" : "btn-primary"}
                >
                  <Gift className="h-4 w-4" />
                  <span>{isReserved ? "Cancelar reserva" : "Reservar regalo"}</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
