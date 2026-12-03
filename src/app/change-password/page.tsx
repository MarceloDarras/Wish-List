"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PasswordInput } from "@/components/PasswordInput";
import { apiRequest } from "@/lib/api-client";
import { evaluatePasswordStrength } from "@/lib/format";

export default function ChangePasswordPage() {
  const { user, isLoading } = useAuth();

  const [mode, setMode] = useState<"authenticated" | "recovery">("authenticated");
  const [currentPassword, setCurrentPassword] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const effectiveMode = user ? mode : "recovery";
  const strength = evaluatePasswordStrength(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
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

    if (effectiveMode === "authenticated" && !currentPassword) {
      setError("Ingresa tu contraseña actual.");
      return;
    }
    if (effectiveMode === "recovery" && (!recoveryEmail.trim() || !recoveryEmail.includes("@"))) {
      setError("Ingresa el correo de la cuenta que deseas restablecer.");
      return;
    }

    setSubmitting(true);
    const res = await apiRequest<{ ok: boolean }>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({
        mode: effectiveMode,
        currentPassword: effectiveMode === "authenticated" ? currentPassword : undefined,
        email: effectiveMode === "recovery" ? recoveryEmail : undefined,
        newPassword,
      }),
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccess(
      effectiveMode === "authenticated"
        ? "Tu contraseña se actualizó correctamente en la base de datos."
        : "Contraseña restablecida. Ya puedes iniciar sesión con tu nueva clave."
    );
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="card-surface h-80 animate-pulse p-8" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <div className="card-surface p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-ink">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Cambio de contraseña
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {user
              ? `Cuenta activa: ${user.email}`
              : "Restablece tu contraseña o inicia sesión para actualizarla."}
          </p>
        </div>

        {user && (
          <div className="mt-5 grid grid-cols-2 rounded-xl bg-sand p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("authenticated");
                setError("");
                setSuccess("");
              }}
              className={`rounded-lg py-2 transition-colors ${
                mode === "authenticated"
                  ? "bg-surface text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Cambiar clave actual
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("recovery");
                setRecoveryEmail(user.email);
                setError("");
                setSuccess("");
              }}
              className={`rounded-lg py-2 transition-colors ${
                mode === "recovery"
                  ? "bg-surface text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Recuperar por correo
            </button>
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sage/30 bg-sage-soft px-3.5 py-3 text-sm text-sage">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">{success}</p>
              {!user && (
                <Link
                  href="/login"
                  className="mt-1 inline-block font-semibold underline hover:opacity-80"
                >
                  Ir a iniciar sesión
                </Link>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {effectiveMode === "authenticated" ? (
            <PasswordInput
              id="current-password"
              label="Contraseña actual"
              autoComplete="current-password"
              placeholder="Ingresa tu contraseña actual"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="recovery-email" className="block text-sm font-medium text-ink">
                Correo de tu cuenta
              </label>
              <div className="relative">
                <input
                  id="recovery-email"
                  type="email"
                  autoComplete="email"
                  placeholder="tu@correo.com"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  className="input-field pl-10"
                  required
                />
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
              </div>
            </div>
          )}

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

        <div className="mt-6 flex items-center justify-between border-t border-sand-border pt-4 text-sm">
          <Link href="/" className="text-ink-muted hover:text-ink">
            Volver al inicio
          </Link>
          {user ? (
            <Link href="/wishlist" className="font-semibold text-accent hover:underline">
              Ir a mi Wishlist
            </Link>
          ) : (
            <Link href="/login" className="font-semibold text-accent hover:underline">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
