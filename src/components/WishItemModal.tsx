"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import type { Currency, WishCategory, WishItem, WishPriority } from "@/types/wishlist";
import { CATEGORIES, CURRENCIES, PRIORITIES, isValidHttpUrl } from "@/lib/format";

interface WishItemModalProps {
  isOpen: boolean;
  initialItem: WishItem | null;
  onClose: () => void;
  onSave: (data: Omit<WishItem, "id" | "createdAt">) => void;
}

export function WishItemModal({
  isOpen,
  initialItem,
  onClose,
  onSave,
}: WishItemModalProps) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [category, setCategory] = useState<WishCategory>("Otros");
  const [priority, setPriority] = useState<WishPriority>("media");
  const [url, setUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (initialItem) {
      setTitle(initialItem.title);
      setPrice(initialItem.price !== undefined ? String(initialItem.price) : "");
      setCurrency(initialItem.currency);
      setCategory(initialItem.category);
      setPriority(initialItem.priority);
      setUrl(initialItem.url || "");
      setImageUrl(initialItem.imageUrl || "");
      setNotes(initialItem.notes || "");
    } else {
      setTitle("");
      setPrice("");
      setCurrency("USD");
      setCategory("Otros");
      setPriority("media");
      setUrl("");
      setImageUrl("");
      setNotes("");
    }
  }, [isOpen, initialItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("El nombre del deseo es obligatorio.");
      return;
    }

    const parsedPrice = price.trim() ? Number(price) : undefined;
    if (parsedPrice !== undefined && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      setError("Ingresa un precio válido mayor o igual a 0.");
      return;
    }

    if (!isValidHttpUrl(url)) {
      setError("El enlace del producto debe comenzar con http:// o https://");
      return;
    }

    if (!isValidHttpUrl(imageUrl)) {
      setError("La URL de la imagen debe comenzar con http:// o https://");
      return;
    }

    onSave({
      title: title.trim(),
      price: parsedPrice,
      currency,
      category,
      priority,
      url: url.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      notes: notes.trim() || undefined,
      reservedBy: initialItem?.reservedBy,
      reservedAt: initialItem?.reservedAt,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-modal-title"
    >
      <div className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
        <div className="flex items-center justify-between border-b border-sand-border pb-4">
          <h2 id="wish-modal-title" className="font-serif text-xl font-semibold text-ink">
            {initialItem ? "Editar deseo" : "Agregar nuevo deseo"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="wish-title" className="block text-sm font-medium text-ink">
              ¿Qué te gustaría recibir? *
            </label>
            <input
              id="wish-title"
              type="text"
              placeholder="Ej. Teclado mecánico inalámbrico"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="wish-price" className="block text-sm font-medium text-ink">
                Precio estimado
              </label>
              <input
                id="wish-price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wish-currency" className="block text-sm font-medium text-ink">
                Moneda
              </label>
              <select
                id="wish-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="input-field"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="wish-category" className="block text-sm font-medium text-ink">
                Categoría
              </label>
              <select
                id="wish-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as WishCategory)}
                className="input-field"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wish-priority" className="block text-sm font-medium text-ink">
                Prioridad
              </label>
              <select
                id="wish-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as WishPriority)}
                className="input-field"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wish-url" className="block text-sm font-medium text-ink">
              Enlace de tienda (opcional)
            </label>
            <input
              id="wish-url"
              type="url"
              placeholder="https://tienda.com/producto"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wish-image" className="block text-sm font-medium text-ink">
              URL de imagen (opcional)
            </label>
            <input
              id="wish-image"
              type="url"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wish-notes" className="block text-sm font-medium text-ink">
              Notas (talle, color, edición...)
            </label>
            <textarea
              id="wish-notes"
              rows={3}
              placeholder="Detalles útiles para quien te lo regale..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input-field resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {initialItem ? "Guardar cambios" : "Agregar deseo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
