"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../src/lib/supabase";

interface ClientProfile {
  id: string;
  full_name: string;
  email: string;
  status: string;
}

interface SessionItem {
  id: string;
  scheduled_at: string;
  status: string;
  client_summary: string | null;
}

interface SharedVocational {
  id: string;
  stage: string;
  shared_summary: string | null;
  created_at: string;
}

interface SharedMaterial {
  id: string;
  title: string;
  description: string | null;
  resource_url: string | null;
  due_date: string | null;
  is_completed: boolean;
}

export default function ClientPortalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [vocational, setVocational] = useState<SharedVocational[]>([]);
  const [materials, setMaterials] = useState<SharedMaterial[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPortal() {
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData.session;

      if (!session) {
        router.replace("/login");
        return;
      }

      setUserEmail(session.user.email ?? null);

      try {
        // 1. Fetch client's own profile (RLS enforces user_id = auth.uid())
        const { data: clientData, error: clientError } = await supabase
          .from("clients")
          .select("id, full_name, email, status")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (clientError) throw clientError;

        if (!clientData) {
          setProfile(null);
          setLoading(false);
          return;
        }

        setProfile(clientData);

        // 2. Fetch client-visible records in parallel
        const [
          { data: sessionsData, error: sessionsError },
          { data: vocData, error: vocError },
          { data: matData, error: matError },
        ] = await Promise.all([
          supabase
            .from("sessions")
            .select("id, scheduled_at, status, client_summary")
            .eq("client_id", clientData.id)
            .order("scheduled_at", { ascending: false }),
          supabase
            .from("vocational_processes")
            .select("id, stage, shared_summary, created_at")
            .eq("client_id", clientData.id)
            .eq("is_shared", true)
            .order("created_at", { ascending: false }),
          supabase
            .from("shared_materials")
            .select("id, title, description, resource_url, due_date, is_completed")
            .eq("client_id", clientData.id)
            .order("created_at", { ascending: false }),
        ]);

        if (sessionsError) throw sessionsError;
        if (vocError) throw vocError;
        if (matError) throw matError;

        setSessions(sessionsData ?? []);
        setVocational(vocData ?? []);
        setMaterials(matData ?? []);
      } catch (err: any) {
        setError(err.message || "No se pudo cargar tu portal.");
      } finally {
        setLoading(false);
      }
    }

    loadPortal();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <main style={{ maxWidth: 960, margin: "4rem auto", padding: "1.5rem" }}>
        <p>Cargando tu portal...</p>
      </main>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc", paddingBottom: "3rem" }}>
      {/* Header */}
      <header style={{ backgroundColor: "#2f2f66", color: "#ffffff", padding: "1.25rem 1.5rem" }}>
        <div
          style={{
            maxWidth: 960,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <h1 style={{ color: "#ffffff", margin: 0, fontSize: "1.45rem" }}>
              Mi Portal — Psicología con Cecil
            </h1>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.9rem", color: "#cbd5e1" }}>
              {profile ? `Hola, ${profile.full_name}` : userEmail}
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <Link
              href="/"
              style={{
                padding: "0.5rem 1rem",
                border: "1px solid rgba(255,255,255,0.35)",
                borderRadius: 8,
                color: "#ffffff",
                fontSize: "0.9rem",
              }}
            >
              Inicio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: "0.5rem 1rem",
                backgroundColor: "#ffbd59",
                color: "#2f2f66",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                cursor: "pointer",
                fontSize: "0.9rem",
              }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main
        style={{
          maxWidth: 960,
          margin: "2rem auto",
          padding: "0 1.5rem",
          display: "grid",
          gap: "1.75rem",
        }}
      >
        {error && (
          <p style={{ color: "#dc2626", backgroundColor: "#fef2f2", padding: "0.9rem", borderRadius: 8 }}>
            {error}
          </p>
        )}

        {!profile ? (
          <section
            style={{
              backgroundColor: "#ffffff",
              padding: "2rem",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
            }}
          >
            <h2 style={{ marginBottom: "0.5rem" }}>Cuenta aún no vinculada</h2>
            <p style={{ color: "#475569", margin: 0 }}>
              Tu usuario (<strong>{userEmail}</strong>) no está vinculado a una ficha de cliente
              todavía. Si eres administradora, puedes volver al{" "}
              <Link href="/admin" style={{ color: "#2a8ee4", textDecoration: "underline" }}>
                Panel Admin
              </Link>
              .
            </p>
          </section>
        ) : (
          <>
            {/* Sessions */}
            <section
              style={{
                backgroundColor: "#ffffff",
                padding: "1.5rem",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                borderTop: "4px solid #2a8ee4",
              }}
            >
              <h2 style={{ marginBottom: "1rem" }}>Mis Sesiones ({sessions.length})</h2>
              {sessions.length === 0 ? (
                <p style={{ color: "#64748b" }}>Aún no tienes sesiones registradas.</p>
              ) : (
                <ul style={{ listStyle: "none", display: "grid", gap: "0.75rem" }}>
                  {sessions.map((s) => (
                    <li
                      key={s.id}
                      style={{ padding: "1rem", border: "1px solid #e2e8f0", borderRadius: 8 }}
                    >
                      <strong>{new Date(s.scheduled_at).toLocaleString("es-PE")}</strong> ·{" "}
                      <span style={{ color: "#2321a6", fontWeight: 600 }}>{s.status}</span>
                      {s.client_summary && (
                        <p style={{ margin: "0.45rem 0 0", color: "#334155" }}>
                          {s.client_summary}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Shared Vocational Orientation */}
            <section
              style={{
                backgroundColor: "#ffffff",
                padding: "1.5rem",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                borderTop: "4px solid #7a3a94",
              }}
            >
              <h2 style={{ marginBottom: "1rem" }}>
                Orientación Vocacional ({vocational.length})
              </h2>
              {vocational.length === 0 ? (
                <p style={{ color: "#64748b" }}>
                  No hay avances de orientación vocacional compartidos por el momento.
                </p>
              ) : (
                <ul style={{ listStyle: "none", display: "grid", gap: "0.75rem" }}>
                  {vocational.map((v) => (
                    <li
                      key={v.id}
                      style={{ padding: "1rem", border: "1px solid #e2e8f0", borderRadius: 8 }}
                    >
                      <strong style={{ color: "#2f2f66" }}>{v.stage}</strong>
                      {v.shared_summary && (
                        <p style={{ margin: "0.45rem 0 0", color: "#334155" }}>
                          {v.shared_summary}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Shared Materials */}
            <section
              style={{
                backgroundColor: "#ffffff",
                padding: "1.5rem",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                borderTop: "4px solid #ffbd59",
              }}
            >
              <h2 style={{ marginBottom: "1rem" }}>
                Materiales y Tareas ({materials.length})
              </h2>
              {materials.length === 0 ? (
                <p style={{ color: "#64748b" }}>No tienes materiales compartidos aún.</p>
              ) : (
                <ul style={{ listStyle: "none", display: "grid", gap: "0.75rem" }}>
                  {materials.map((m) => (
                    <li
                      key={m.id}
                      style={{ padding: "1rem", border: "1px solid #e2e8f0", borderRadius: 8 }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                        <strong>{m.title}</strong>
                        {m.due_date && (
                          <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                            Fecha sugerida: {m.due_date}
                          </span>
                        )}
                      </div>
                      {m.description && (
                        <p style={{ margin: "0.4rem 0", color: "#475569" }}>{m.description}</p>
                      )}
                      {m.resource_url && (
                        <a
                          href={m.resource_url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "#2a8ee4", textDecoration: "underline", fontSize: "0.9rem" }}
                        >
                          Abrir recurso ↗
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}