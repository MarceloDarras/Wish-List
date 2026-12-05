"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  MessageCircle,
  Share2,
  X,
} from "lucide-react";
import type { Wishlist } from "@/types/wishlist";
import { buildShareUrl } from "@/lib/share";

interface ShareModalProps {
  isOpen: boolean;
  wishlist: Wishlist;
  onClose: () => void;
  onTogglePublic: (isPublic: boolean) => void;
}

export function ShareModal({
  isOpen,
  wishlist,
  onClose,
  onTogglePublic,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return buildShareUrl(window.location.origin, wishlist);
  }, [wishlist]);

  const relativeSharePath = useMemo(() => {
    if (!shareUrl || typeof window === "undefined") return `/share/${wishlist.shareSlug}`;
    return shareUrl.replace(window.location.origin, "");
  }, [shareUrl, wishlist.shareSlug]);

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

  const handleCopy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `¡Hola! Te comparto mi wishlist "${wishlist.title}": ${shareUrl}`
  )}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="card-surface w-full max-w-lg p-6 shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sand-border pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Share2 className="h-4 w-4" />
            </span>
            <h2 id="share-modal-title" className="text-xl font-bold tracking-tight text-ink">
              Compartir wishlist
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-sand hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Privacy switch */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-sand-border bg-canvas p-4">
            <div className="flex items-start gap-3">
              {wishlist.isPublic ? (
                <Globe className="mt-0.5 h-5 w-5 text-sage" />
              ) : (
                <Lock className="mt-0.5 h-5 w-5 text-ink-muted" />
              )}
              <div>
                <p className="text-sm font-semibold text-ink">
                  {wishlist.isPublic
                    ? "Enlace público activado"
                    : "Wishlist privada"}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {wishlist.isPublic
                    ? "Cualquier persona con el enlace podrá ver tus deseos y reservar regalos."
                    : "Activa el acceso público para que otros puedan abrir el enlace."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onTogglePublic(!wishlist.isPublic)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                wishlist.isPublic
                  ? "bg-sage text-white hover:opacity-90"
                  : "bg-sand text-ink hover:bg-sand-border"
              }`}
            >
              {wishlist.isPublic ? "Pública" : "Activar"}
            </button>
          </div>

          {/* Share URL box */}
          <div className="space-y-2">
            <label htmlFor="share-link-input" className="block text-sm font-medium text-ink">
              Tu enlace compartible
            </label>
            <div className="flex gap-2">
              <input
                id="share-link-input"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="input-field bg-canvas font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleCopy}
                disabled={!wishlist.isPublic}
                className="btn-primary shrink-0 px-4"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-ink-muted">
              Enlace directo conectado a PostgreSQL: cualquier usuario que lo abra verá tus
              deseos actualizados y sus reservas quedarán guardadas.
            </p>
          </div>

          {/* Quick share actions */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn-secondary w-full ${
                !wishlist.isPublic ? "pointer-events-none opacity-50" : ""
              }`}
            >
              <MessageCircle className="h-4 w-4 text-sage" />
              <span>Enviar por WhatsApp</span>
            </a>
            <Link
              href={relativeSharePath}
              target="_blank"
              className={`btn-secondary w-full ${
                !wishlist.isPublic ? "pointer-events-none opacity-50" : ""
              }`}
            >
              <ExternalLink className="h-4 w-4" />
              <span>Abrir vista pública</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
