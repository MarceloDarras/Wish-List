"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Gift,
  Heart,
  Link2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api-client";
import { buildShareUrl } from "@/lib/share";
import type { Wishlist } from "@/types/wishlist";

export default function HomePage() {
  const { user, isLoading, loginDemo } = useAuth();
  const router = useRouter();
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [copied, setCopied] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    async function loadWishlist() {
      if (!user) {
        setWishlist(null);
        return;
      }
      const res = await apiRequest<{ wishlist: Wishlist }>("/api/wishlist");
      if (!active) return;
      if (res.ok) {
        setWishlist(res.data.wishlist);
      }
    }
    void loadWishlist();
    return () => {
      active = false;
    };
  }, [user]);

  const handleCopyShare = async () => {
    if (!wishlist || typeof window === "undefined") return;
    const url = buildShareUrl(window.location.origin, wishlist);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleTryDemo = async () => {
    setErrorMsg("");
    setDemoLoading(true);
    const result = await loginDemo();
    setDemoLoading(false);
    if (result.ok) {
      router.push("/wishlist");
    } else {
      setErrorMsg(result.error);
    }
  };

  const reservedCount = wishlist?.items.filter((i) => Boolean(i.reservedBy)).length ?? 0;

  return (
    <div className="pb-16">
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-sand-border/80 bg-canvas">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-muted shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>Listas de deseos conectadas a PostgreSQL</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl">
              Reúne lo que sueñas y{" "}
              <span className="text-accent">compártelo con un link</span>.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Crea tu wishlist personalizada para cumpleaños, mudanzas o fiestas. Tus amigos
              pueden ver tus ideas, abrir el enlace de cada tienda y reservar su regalo para no
              repetir nunca más.
            </p>

            {errorMsg && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!isLoading && user && wishlist ? (
              <div className="mt-8 rounded-2xl border border-sand-border bg-surface p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                      Tu espacio activo
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-semibold text-ink">
                      Hola, {user.name.split(" ")[0]} · {wishlist.title}
                    </h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      {wishlist.items.length}{" "}
                      {wishlist.items.length === 1 ? "deseo guardado" : "deseos guardados"} ·{" "}
                      {reservedCount} {reservedCount === 1 ? "reservado" : "reservados"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Link href="/wishlist" className="btn-primary">
                      <span>Administrar wishlist</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleCopyShare}
                      disabled={!wishlist.isPublic}
                      className="btn-secondary"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-sage" />
                          <span>Enlace copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copiar link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/register" className="btn-primary px-6 py-3 text-base">
                  <span>Crear mi wishlist gratis</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/login" className="btn-secondary px-6 py-3 text-base">
                  <span>Iniciar sesión</span>
                </Link>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  disabled={demoLoading}
                  className="btn-ghost px-4 py-3 text-sm font-semibold text-accent hover:bg-accent-soft"
                >
                  <Gift className="h-4 w-4" />
                  <span>{demoLoading ? "Cargando demo..." : "Probar cuenta demo"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Visual preview card */}
          <div className="lg:col-span-5">
            <div className="card-surface relative overflow-hidden p-6">
              <div className="flex items-center justify-between border-b border-sand-border pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                    <Heart className="h-3 w-3" />
                    Cumpleaños
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-ink">
                    Mi Cumpleaños & Estudio
                  </h3>
                </div>
                <span className="rounded-xl bg-sage-soft px-3 py-1 text-xs font-semibold text-sage">
                  Pública por link
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  {
                    title: "Cafetera Espresso Manual",
                    price: "$289",
                    tag: "Prioridad alta",
                    reserved: false,
                  },
                  {
                    title: "Auriculares Inalámbricos",
                    price: "$249",
                    tag: "Reservado por Lucas",
                    reserved: true,
                  },
                  {
                    title: "Taller de Cerámica para Dos",
                    price: "$90",
                    tag: "Experiencias",
                    reserved: false,
                  },
                ].map((preview) => (
                  <div
                    key={preview.title}
                    className="flex items-center justify-between rounded-xl border border-sand-border/80 bg-canvas/70 px-4 py-3"
                  >
                    <div className="min-w-0 pr-3">
                      <p
                        className={`truncate text-sm font-semibold text-ink ${
                          preview.reserved ? "line-through opacity-65" : ""
                        }`}
                      >
                        {preview.title}
                      </p>
                      <p
                        className={`mt-0.5 text-xs ${
                          preview.reserved ? "font-semibold text-sage" : "text-ink-muted"
                        }`}
                      >
                        {preview.tag}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-surface px-2.5 py-1 text-xs font-bold text-ink shadow-sm">
                      {preview.price}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl bg-sand/70 px-4 py-2.5 text-xs text-ink-muted">
                <span className="truncate font-mono">wishly.app/share/cumple-sofia-2026</span>
                <span className="ml-2 shrink-0 font-semibold text-accent">Compartir</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Todo lo que necesitas para organizar tus deseos
          </h2>
          <p className="mt-2 text-sm text-ink-muted sm:text-base">
            Simple para ti al crearla, cómodo para quienes te quieren sorprender.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="card-surface p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Heart className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-ink">1. Crea tu lista</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Agrega productos con precio estimado, enlace directo a la tienda, prioridad y
              notas sobre talle o color.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sand text-ink">
              <Link2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-ink">2. Comparte tu enlace</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Genera un enlace único con un clic para enviarlo por WhatsApp, correo o redes.
              Quien lo abra verá tu wishlist al instante.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-soft text-sage">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-ink">3. Evita regalos repetidos</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Tus invitados pueden reservar el regalo que eligieron y el estado se guarda en
              PostgreSQL para todos.
            </p>
          </div>
        </div>

        {/* Account & security strip */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand-border bg-surface p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand text-ink">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-ink">
                Control total de tu cuenta y privacidad
              </h3>
              <p className="mt-0.5 text-sm text-ink-muted">
                Activa o pausa el acceso público cuando quieras y actualiza tu contraseña desde
                el panel de seguridad.
              </p>
            </div>
          </div>
          <Link href="/change-password" className="btn-secondary shrink-0">
            Ir a seguridad
          </Link>
        </div>
      </section>
    </div>
  );
}
