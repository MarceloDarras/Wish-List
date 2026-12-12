"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  Heart,
  Link2,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api-client";
import { buildShareUrl } from "@/lib/share";
import type { Wishlist } from "@/types/wishlist";

const WORKFLOW_ITEMS = [
  {
    icon: Heart,
    tone: "bg-accent-soft text-accent",
    title: "Crea tu lista con detalle",
    description:
      "Guarda cada deseo con precio, moneda, enlace directo a la tienda, prioridad y notas de talle o color.",
    meta: "Precio · URL · Notas",
  },
  {
    icon: Link2,
    tone: "bg-sand text-ink",
    title: "Comparte un enlace único",
    description:
      "Copia tu link en un clic y envíalo por WhatsApp o correo. Quien lo abra entra directo a la lista, sin registro.",
    meta: "/share/tu-lista",
  },
  {
    icon: Users,
    tone: "bg-sage-soft text-sage",
    title: "Reservas sin regalos repetidos",
    description:
      "Tus invitados marcan el regalo que eligieron y el estado se guarda en tiempo real en PostgreSQL para todos.",
    meta: "Estado compartido",
  },
];

const HERO_PREVIEW_ITEMS = [
  {
    title: "Cafetera Espresso Manual",
    price: "$289",
    meta: "Prioridad alta",
    reserved: false,
  },
  {
    title: "Auriculares Inalámbricos",
    price: "$249",
    meta: "Reservado por Lucas",
    reserved: true,
  },
  {
    title: "Taller de Cerámica para Dos",
    price: "$90",
    meta: "Experiencias",
    reserved: false,
  },
];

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
    <div className="pb-20">
      {/* Hero section */}
      <section className="border-b border-sand-border bg-canvas">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-4xl font-extrabold leading-[1.03] tracking-[-0.035em] text-ink sm:text-6xl">
              Reúne lo que sueñas.
              <span className="mt-1 block text-accent">Compártelo con un link.</span>
            </h1>

            <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-ink-muted sm:text-lg">
              Arma tu wishlist para cumpleaños, mudanzas o fiestas. Tus amigos ven tus
              deseos, abren el enlace de cada tienda y reservan su regalo para no repetir.
            </p>

            {errorMsg && (
              <div className="alert-error mt-6 max-w-xl">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!isLoading && user && wishlist ? (
              <div className="card-surface mt-9 p-6 shadow-elevated">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                      Hola, {user.name.split(" ")[0]} · {wishlist.title}
                    </h2>
                    <p className="mt-1.5 text-sm tabular-nums text-ink-muted">
                      {wishlist.items.length}{" "}
                      {wishlist.items.length === 1 ? "deseo guardado" : "deseos guardados"}
                      {wishlist.showReserved
                        ? ` · ${reservedCount} ${reservedCount === 1 ? "reservado" : "reservados"}`
                        : ""}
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
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/register" className="btn-primary px-6 py-3.5 text-base">
                  <span>Crear mi wishlist gratis</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/login" className="btn-secondary px-6 py-3.5 text-base">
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

          {/* Elevated product specimen */}
          <div className="lg:col-span-5">
            <div className="card-surface overflow-hidden shadow-elevated">
              <div className="flex items-center justify-between gap-3 border-b border-sand-border bg-canvas px-5 py-3 text-xs">
                <span className="truncate font-mono font-medium text-ink-muted">
                  wishly.app/share/cumple-sofia-2026
                </span>
                <span className="shrink-0 rounded-full bg-sage-soft px-2.5 py-0.5 font-semibold text-sage">
                  Pública
                </span>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                      <Heart className="h-3 w-3" />
                      Cumpleaños
                    </span>
                    <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-ink">
                      Mi Cumpleaños & Estudio
                    </h2>
                  </div>
                  <span className="rounded-xl border border-sand-border bg-canvas px-3 py-1.5 text-xs font-bold tabular-nums text-ink">
                    2 de 3 libres
                  </span>
                </div>

                <div className="mt-5 space-y-2.5">
                  {HERO_PREVIEW_ITEMS.map((preview) => (
                    <div
                      key={preview.title}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                        preview.reserved
                          ? "border-sage/30 bg-sage-soft/50"
                          : "border-sand-border bg-canvas"
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-semibold text-ink ${
                            preview.reserved ? "line-through opacity-75" : ""
                          }`}
                        >
                          {preview.title}
                        </p>
                        <p
                          className={`mt-0.5 flex items-center gap-1.5 text-xs ${
                            preview.reserved ? "font-semibold text-sage" : "text-ink-muted"
                          }`}
                        >
                          {preview.reserved && <CheckCircle2 className="h-3.5 w-3.5" />}
                          <span>{preview.meta}</span>
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-surface px-2.5 py-1 text-xs font-bold tabular-nums text-ink">
                        {preview.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow band: asymmetric rhythm replacing identical boxes */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              Simple de armar.
              <span className="block text-ink-muted">Sin enredos al regalar.</span>
            </h2>
            <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-ink-muted sm:text-base">
              Todo gira en torno a una lista clara y un enlace compartible que evita mensajes
              repetidos y regalos duplicados.
            </p>
          </div>

          <div className="divide-y divide-sand-border border-y border-sand-border lg:col-span-7">
            {WORKFLOW_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold tracking-tight text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 max-w-[52ch] text-sm leading-relaxed text-ink-muted">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 self-start rounded-lg bg-sand px-2.5 py-1 text-xs font-medium text-ink-muted sm:mt-1">
                    {item.meta}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
