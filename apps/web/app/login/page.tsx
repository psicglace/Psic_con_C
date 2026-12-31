"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../../src/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiResult, setApiResult] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
    }

    setSubmitting(false);
  }

  async function handleLogout() {
    setError(null);
    setApiResult(null);
    await supabase.auth.signOut();
  }

  async function handleVerifyBackend() {
    setApiResult("Verificando...");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) {
      setApiResult("No hay token de sesión.");
      return;
    }

    try {
      const res = await fetch("/backend/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setApiResult(JSON.stringify(json, null, 2));
    } catch {
      setApiResult("No se pudo conectar con NestJS (¿está corriendo npm run dev:api?).");
    }
  }

  if (loading) {
    return (
      <main style={{ maxWidth: 420, margin: "4rem auto", padding: "1.5rem" }}>
        <p>Cargando sesión...</p>
      </main>
    );
  }

  const role = (user?.app_metadata?.role as string) ?? "sin rol";

  return (
    <main
      style={{
        maxWidth: 420,
        margin: "4rem auto",
        padding: "2rem",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ color: "#2f2f66", marginBottom: "1rem" }}>
        Psicología con Cecil
      </h1>

      {user ? (
        <div>
          <p style={{ marginBottom: "0.5rem" }}>
            <strong>Sesión activa:</strong> {user.email}
          </p>
          <p style={{ marginBottom: "1.5rem" }}>
            <strong>Rol:</strong> {role}
          </p>
          {role === "admin" && (
            <Link
              href="/admin"
              style={{
                display: "block",
                textAlign: "center",
                width: "100%",
                padding: "0.75rem",
                marginBottom: "0.75rem",
                backgroundColor: "#7a3a94",
                color: "#ffffff",
                borderRadius: 8,
                fontWeight: 700,
              }}
            >
              Ir al Panel Admin
            </Link>
          )}
          {role !== "admin" && (
            <Link
              href="/portal"
              style={{
                display: "block",
                textAlign: "center",
                width: "100%",
                padding: "0.75rem",
                marginBottom: "0.75rem",
                backgroundColor: "#2a8ee4",
                color: "#ffffff",
                borderRadius: 8,
                fontWeight: 700,
              }}
            >
              Ir a Mi Portal
            </Link>
          )}
          <button
            type="button"
            onClick={handleVerifyBackend}
            style={{
              width: "100%",
              padding: "0.75rem",
              marginBottom: "0.75rem",
              backgroundColor: "#2a8ee4",
              color: "#ffffff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            Probar conexión Admin con NestJS
          </button>

          {apiResult && (
            <pre
              style={{
                backgroundColor: "#f8fafc",
                padding: "0.75rem",
                borderRadius: 8,
                fontSize: "0.8rem",
                overflowX: "auto",
                marginBottom: "1rem",
              }}
            >
              {apiResult}
            </pre>
          )}

          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "0.75rem",
              backgroundColor: "#2f2f66",
              color: "#ffffff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            Cerrar sesión
          </button>
        </div>
      ) : (
        <form onSubmit={handleLogin} style={{ display: "grid", gap: "1rem" }}>
          <div>
            <label htmlFor="email" style={{ display: "block", marginBottom: 4 }}>
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: "block", marginBottom: 4 }}>
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                boxSizing: "border-box",
              }}
            />
          </div>

          {error && (
            <p style={{ color: "#dc2626", margin: 0, fontSize: "0.9rem" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              padding: "0.75rem",
              backgroundColor: "#2a8ee4",
              color: "#ffffff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            {submitting ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>
      )}
    </main>
  );
}