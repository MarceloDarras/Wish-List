"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, KeyRound, Mail, Send } from "lucide-react";
import { PasswordInput } from "@/components/PasswordInput";
import { apiRequest } from "@/lib/api-client";
import { evaluatePasswordStrength } from "@/lib/format";

function ChangePasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const strength = evaluatePasswordStrength(newPassword);

  const handleRequestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setDevResetUrl("");

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    setSubmitting(true);
    const res = await apiRequest<{ ok: boolean; message: string; devResetUrl?: string }>(
      "/api/auth/forgot-password",
      {
        method: "POST",
        body: JSON.stringify({ email }),
      }
    );
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setSuccess(res.data.message);
    if (res.data.devResetUrl) {
      setDevResetUrl(res.data.devResetUrl);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!strength.checks.length) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("La confirmación de la nueva contraseña no coincide.");
      return;
    }

    setSubmitting(true);
    const res = await apiRequest<{ ok: boolean }>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword }),
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    setSuccess("Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.");
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <div className="card-surface p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink">
            {token ? <KeyRound className="h-6 w-6" /> : <Mail className="h-6 w-6" />}
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {token ? "Nueva contraseña" : "Cambiar contraseña"}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {token
              ? "Elige una nueva contraseña segura para tu cuenta."
              : "Ingresa tu correo y te enviaremos un enlace para cambiar tu contraseña."}
          </p>
        </div>

        {error && (
          <div className="alert-error mt-5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sage/30 bg-sage-soft px-3.5 py-3 text-sm text-sage">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 space-y-1.5">
              <p className="font-medium">{success}</p>
              {devResetUrl && (
                <Link
                  href={devResetUrl.replace(/^https?:\/\/[^/]+/, "")}
                  className="inline-block break-all text-xs font-semibold underline hover:opacity-80"
                >
                  Abrir enlace de recuperación (modo local)
                </Link>
              )}
              {token && (
                <Link
                  href="/login"
                  className="inline-block font-semibold underline hover:opacity-80"
                >
                  Ir a iniciar sesión
                </Link>
              )}
            </div>
          </div>
        )}

        {!token ? (
          <form onSubmit={handleRequestEmail} className="mt-6 space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="reset-email" className="field-label">
                Correo electrónico
              </label>
              <div className="relative">
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  required
                />
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              <Send className="h-4 w-4" />
              <span>{submitting ? "Enviando correo..." : "Enviar enlace al correo"}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4" noValidate>
            <PasswordInput
              id="new-password"
              label="Nueva contraseña"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              hint={
                newPassword
                  ? `Seguridad: ${strength.label} (usa mayúsculas y números para mayor protección)`
                  : "Debe tener al menos 8 caracteres."
              }
              required
            />

            <PasswordInput
              id="confirm-new-password"
              label="Confirmar nueva contraseña"
              autoComplete="new-password"
              placeholder="Repite tu nueva contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={
                confirmPassword && confirmPassword !== newPassword
                  ? "Las contraseñas no coinciden."
                  : undefined
              }
              required
            />

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? "Guardando cambios..." : "Actualizar contraseña"}
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-sand-border pt-4 text-sm">
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Volver a iniciar sesión
          </Link>
          {token && (
            <Link href="/change-password" className="text-ink-muted hover:text-ink">
              Solicitar nuevo correo
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16">
          <div className="card-surface h-80 animate-pulse p-8" />
        </div>
      }
    >
      <ChangePasswordForm />
    </Suspense>
  );
}
