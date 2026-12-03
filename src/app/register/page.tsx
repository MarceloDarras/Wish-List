"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PasswordInput } from "@/components/PasswordInput";
import { evaluatePasswordStrength } from "@/lib/format";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Ingresa tu nombre completo (mínimo 2 caracteres).");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if (!strength.checks.length) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setSubmitting(true);
    const result = await register({
      name,
      username,
      email,
      password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/wishlist");
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <div className="card-surface p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Crear cuenta
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Empieza tu wishlist personal y compártela con quien quieras.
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
            <label htmlFor="reg-name" className="block text-sm font-medium text-ink">
              Nombre completo
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              placeholder="Ej. Sofía Martínez"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-username" className="block text-sm font-medium text-ink">
              Nombre de usuario <span className="text-ink-subtle">(para tu enlace)</span>
            </label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              placeholder="Ej. sofia-martinez"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-sm font-medium text-ink">
              Correo electrónico
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="space-y-2">
            <PasswordInput
              id="reg-password"
              label="Contraseña"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {password.length > 0 && (
              <div className="rounded-xl border border-sand-border bg-canvas p-3">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-ink-muted">Seguridad de la contraseña</span>
                  <span
                    className={
                      strength.score === 3
                        ? "text-sage"
                        : strength.score === 2
                          ? "text-amber-700"
                          : "text-red-600"
                    }
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= step
                          ? strength.score === 3
                            ? "bg-sage"
                            : strength.score === 2
                              ? "bg-amber-500"
                              : "bg-red-500"
                          : "bg-sand-border"
                      }`}
                    />
                  ))}
                </div>
                <ul className="mt-2.5 space-y-1 text-xs text-ink-muted">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        strength.checks.length ? "text-sage" : "text-ink-subtle"
                      }`}
                    />
                    <span>Al menos 8 caracteres</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        strength.checks.upper ? "text-sage" : "text-ink-subtle"
                      }`}
                    />
                    <span>Una letra mayúscula</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        strength.checks.number ? "text-sage" : "text-ink-subtle"
                      }`}
                    />
                    <span>Al menos un número</span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          <PasswordInput
            id="reg-confirm-password"
            label="Confirmar contraseña"
            autoComplete="new-password"
            placeholder="Repite tu contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={
              confirmPassword && confirmPassword !== password
                ? "Las contraseñas no coinciden."
                : undefined
            }
            required
          />

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? "Creando cuenta..." : "Registrarme"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          ¿Ya tienes una cuenta?{" "}
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
