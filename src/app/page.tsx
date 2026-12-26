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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api-client";
import { MAX_WISHLIST_ITEMS } from "@/lib/format";
import { buildShareUrl } from "@/lib/share";
import type { Wishlist } from "@/types/wishlist";

const INSTRUCTION_STEPS = [
  {
    step: "1",
    icon: Heart,
    tone: "bg-accent-soft text-accent",
    title: "Crea tu lista",
    description: `Agrega hasta ${MAX_WISHLIST_ITEMS} deseos con precio, notas y enlace.`,
  },
  {
    step: "2",
    icon: Link2,
    tone: "bg-sand text-ink",
    title: "Comparte el link",
    description: "Envía tu enlace único. Tus invitados entran sin registrarse.",
  },
  {
    step: "3",
    icon: CheckCircle2,
    tone: "bg-sage-soft text-sage",
    title: "Reserva sin repetir",
    description: "Cada persona marca el regalo elegido y queda guardado al instante.",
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

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
      {/* Minimal centered hero */}
      <section className="hero-section mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] text-ink sm:text-6xl">
          Reúne tus deseos.
          <span className="mt-1 block text-accent">Compártelos con un link.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-ink-muted sm:text-lg">
          Tu lista de regalos simple, clara y lista para compartir en segundos.
        </p>

        {errorMsg && (
          <div className="alert-error mx-auto mt-6 max-w-md text-left">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!isLoading && user && wishlist ? (
          wishlist.isCreated ? (
            <div className="card-surface mx-auto mt-8 flex max-w-xl flex-col items-center justify-between gap-4 p-5 sm:flex-row">
              <div className="text-center sm:text-left">
                <p className="text-base font-bold text-ink">{wishlist.title}</p>
                <p className="mt-0.5 text-sm tabular-nums text-ink-muted">
                  {wishlist.items.length} / {MAX_WISHLIST_ITEMS} deseos
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Link href="/wishlist" className="btn-primary">
                  <span>Mi wishlist</span>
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
                      <span>Copiado</span>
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
          ) : (
            <div className="mt-8 flex justify-center">
              <Link href="/wishlist" className="btn-primary px-6 py-3.5 text-base">
                <span>Crea tu propia lista</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )
        ) : (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className="btn-primary px-6 py-3 text-base">
              <span>Crear cuenta</span>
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
              <span>{demoLoading ? "Cargando..." : "Ver demo"}</span>
            </button>
          </div>
        )}
      </section>

      {/* Clear 3-step instruction boxes */}
      <section aria-labelledby="how-it-works" className="mt-16 sm:mt-20">
        <h2
          id="how-it-works"
          className="text-center text-xl font-bold tracking-tight text-ink sm:text-2xl"
        >
          Cómo funciona
        </h2>

        <div className="mt-7 grid gap-5 sm:grid-cols-3">
          {INSTRUCTION_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="card-surface flex flex-col items-center p-6 text-center"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold tracking-tight text-ink">
                  {item.step}. {item.title}
                </h3>
                <p className="mt-2 max-w-[26ch] text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
