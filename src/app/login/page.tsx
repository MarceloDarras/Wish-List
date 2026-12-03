"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Gift, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PasswordInput } from "@/components/PasswordInput";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/format";

export default function LoginPage() {
  const { login, loginDemo } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if (!password) {
      setError("Ingresa tu contraseña.");
      return;
    }

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/wishlist");
  };

  const handleDemoLogin = async () => {
    setError("");
    setSubmitting(true);
    const result = await loginDemo();
    setSubmitting(false);
    if (result.ok) {
      router.push("/wishlist");
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <div className="card-surface p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Iniciar sesión
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Accede a tu cuenta para editar y compartir tu wishlist.
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-sm font-medium text-ink">
              Correo electrónico
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <PasswordInput
            id="login-password"
            label="Contraseña"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="flex items-center justify-between text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2 text-ink-muted">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-sand-border text-accent focus:ring-accent"
              />
              <span>Recordar sesión</span>
            </label>
            <Link
              href="/change-password"
              className="font-medium text-accent hover:text-accent-hover hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? "Ingresando..." : "Entrar a mi cuenta"}
          </button>
        </form>

        <div className="mt-5 border-t border-sand-border pt-5">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting}
            className="btn-secondary w-full"
          >
            <Gift className="h-4 w-4 text-accent" />
            <span>Entrar con cuenta demo</span>
          </button>
          <p className="mt-2 text-center text-xs text-ink-subtle">
            Demo: <span className="font-mono">{DEMO_EMAIL}</span> /{" "}
            <span className="font-mono">{DEMO_PASSWORD}</span>
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-ink-muted">
          ¿Aún no tienes cuenta?{" "}
          <Link href="/register" className="font-semibold text-accent hover:underline">
            Regístrate gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
