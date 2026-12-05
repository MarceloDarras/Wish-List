"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import type { Currency, WishCategory, WishItem, WishPriority } from "@/types/wishlist";
import { apiRequest } from "@/lib/api-client";
import { CATEGORIES, CURRENCIES, PRIORITIES, isValidHttpUrl } from "@/lib/format";

interface WishItemModalProps {
  isOpen: boolean;
  initialItem: WishItem | null;
  onClose: () => void;
  onSave: (data: Omit<WishItem, "id" | "createdAt">) => void;
}

interface CloudinarySignResponse {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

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
  const [uploadingImage, setUploadingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setUploadingImage(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen válido (JPG, PNG, WebP, etc.).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("La imagen supera el límite de 10 MB.");
      return;
    }

    setUploadingImage(true);
    try {
      const signRes = await apiRequest<CloudinarySignResponse>("/api/cloudinary/sign", {
        method: "POST",
      });
      if (!signRes.ok) {
        setError(signRes.error);
        return;
      }

      const { cloudName, apiKey, timestamp, folder, signature } = signRes.data;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("folder", folder);
      formData.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const uploadJson = (await uploadRes.json().catch(() => ({}))) as {
        secure_url?: string;
        error?: { message?: string };
      };

      if (!uploadRes.ok || !uploadJson.secure_url) {
        setError(
          uploadJson.error?.message || "No se pudo subir la imagen a Cloudinary."
        );
        return;
      }

      setImageUrl(uploadJson.secure_url);
    } catch {
      setError("Error de red al subir la imagen a Cloudinary.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (uploadingImage) {
      setError("Espera a que termine de subirse la imagen.");
      return;
    }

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
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-modal-title"
      onClick={onClose}
    >
      <div
        className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sand-border pb-4">
          <h2 id="wish-modal-title" className="text-xl font-bold tracking-tight text-ink">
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
          <div className="alert-error mt-4">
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

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="wish-image" className="block text-sm font-medium text-ink">
                Imagen (opcional)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
                aria-label="Subir imagen a Cloudinary"
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sand-border bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-sand disabled:opacity-50"
              >
                {uploadingImage ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                    <span>Subiendo...</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-3.5 w-3.5 text-accent" />
                    <span>Subir archivo</span>
                  </>
                )}
              </button>
            </div>

            {imageUrl && isValidHttpUrl(imageUrl) && (
              <div className="relative h-36 w-full overflow-hidden rounded-xl border border-sand-border bg-canvas">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Vista previa del deseo"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  aria-label="Quitar imagen"
                  title="Quitar imagen"
                  className="absolute right-2 top-2 rounded-lg bg-canvas/90 p-1.5 text-ink shadow-sm transition-colors hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}

            <input
              id="wish-image"
              type="url"
              placeholder="O pega una URL de imagen (https://...)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={uploadingImage}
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
            <button type="submit" disabled={uploadingImage} className="btn-primary">
              {uploadingImage
                ? "Subiendo imagen..."
                : initialItem
                  ? "Guardar cambios"
                  : "Agregar deseo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
