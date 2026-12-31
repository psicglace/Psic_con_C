"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../../src/lib/supabase";

interface Client {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  status: string;
}

interface SessionItem {
  id: string;
  scheduled_at: string;
  status: string;
  client_summary: string | null;
}

interface ClinicalNote {
  id: string;
  note_date: string;
  content: string;
}

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const clientId = params?.id;

  const [token, setToken] = useState<string | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Session form
  const [scheduledAt, setScheduledAt] = useState("");
  const [sessionStatus, setSessionStatus] = useState<"scheduled" | "completed" | "cancelled">("scheduled");
  const [clientSummary, setClientSummary] = useState("");
  const [savingSession, setSavingSession] = useState(false);

  // Private note form
  const [noteDate, setNoteDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [noteContent, setNoteContent] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session || session.user?.app_metadata?.role !== "admin") {
        router.replace("/login");
        return;
      }
      setToken(session.access_token);
      if (clientId) {
        await loadClientData(session.access_token, clientId);
      }
    }
    init();
  }, [clientId, router]);

  async function loadClientData(accessToken: string, id: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/backend/clients/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "No se pudo cargar el cliente");

      setClient(json.client);
      setSessions(json.sessions ?? []);
      setNotes(json.clinicalNotes ?? []);
    } catch (err: any) {
      setError(err.message || "Error al conectar con el servidor");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddSession(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !clientId) return;
    setSavingSession(true);
    setError(null);

    try {
      const res = await fetch(`/backend/clients/${clientId}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          scheduledAt: new Date(scheduledAt).toISOString(),
          status: sessionStatus,
          clientSummary: clientSummary || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Error al guardar sesión");

      setScheduledAt("");
      setClientSummary("");
      await loadClientData(token, clientId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingSession(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !clientId) return;
    setSavingNote(true);
    setError(null);

    try {
      const res = await fetch(`/backend/clients/${clientId}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          noteDate,
          content: noteContent,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Error al guardar nota clínica");

      setNoteContent("");
      await loadClientData(token, clientId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingNote(false);
    }
  }

  if (loading) {
    return (
      <main style={{ maxWidth: 1000, margin: "4rem auto", padding: "1.5rem" }}>
        <p>Cargando ficha del cliente...</p>
      </main>
    );
  }

  if (!client) {
    return (
      <main style={{ maxWidth: 1000, margin: "4rem auto", padding: "1.5rem" }}>
        <p style={{ color: "#dc2626" }}>{error || "Cliente no encontrado."}</p>
        <Link href="/admin" style={{ color: "#2a8ee4" }}>
          ← Volver al Panel Admin
        </Link>
      </main>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc", paddingBottom: "3rem" }}>
      <header style={{ backgroundColor: "#2f2f66", color: "#ffffff", padding: "1rem 1.5rem" }}>
        <div
          style={{
            maxWidth: 1000,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <Link href="/admin" style={{ color: "#ffbd59", fontSize: "0.9rem" }}>
              ← Volver a Clientes
            </Link>
            <h1 style={{ color: "#ffffff", margin: "0.25rem 0 0", fontSize: "1.5rem" }}>
              {client.full_name}
            </h1>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "#cbd5e1" }}>
              {client.email} {client.phone ? `· ${client.phone}` : ""}
            </p>
          </div>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1000,
          margin: "2rem auto",
          padding: "0 1.5rem",
          display: "grid",
          gap: "2rem",
        }}
      >
        {error && (
          <p style={{ color: "#dc2626", backgroundColor: "#fef2f2", padding: "0.75rem", borderRadius: 8 }}>
            {error}
          </p>
        )}

        {/* Sessions Section */}
        <section style={{ backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: 12, border: "1px solid #e2e8f0" }}>
          <h2 style={{ marginBottom: "1rem" }}>Sesiones ({sessions.length})</h2>

          <form onSubmit={handleAddSession} style={{ display: "grid", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Fecha y hora *</label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Estado</label>
                <select
                  value={sessionStatus}
                  onChange={(e) => setSessionStatus(e.target.value as any)}
                  style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
                >
                  <option value="scheduled">Programada</option>
                  <option value="completed">Completada</option>
                  <option value="cancelled">Cancelada</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>
                Resumen visible para el cliente (opcional)
              </label>
              <textarea
                rows={2}
                value={clientSummary}
                onChange={(e) => setClientSummary(e.target.value)}
                placeholder="Acuerdos o resumen que el cliente podrá ver en su portal..."
                style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            </div>

            <button
              type="submit"
              disabled={savingSession}
              style={{
                width: "fit-content",
                padding: "0.65rem 1.25rem",
                backgroundColor: "#2a8ee4",
                color: "#ffffff",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {savingSession ? "Guardando..." : "Registrar sesión"}
            </button>
          </form>

          {sessions.length === 0 ? (
            <p style={{ color: "#64748b" }}>No hay sesiones registradas aún.</p>
          ) : (
            <ul style={{ listStyle: "none", display: "grid", gap: "0.75rem" }}>
              {sessions.map((s) => (
                <li key={s.id} style={{ padding: "0.9rem", border: "1px solid #e2e8f0", borderRadius: 8 }}>
                  <strong>{new Date(s.scheduled_at).toLocaleString("es-PE")}</strong> ·{" "}
                  <span style={{ color: "#2321a6", fontWeight: 600 }}>{s.status}</span>
                  {s.client_summary && (
                    <p style={{ marginTop: "0.4rem", color: "#475569", fontSize: "0.95rem" }}>
                      {s.client_summary}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Private Clinical Notes Section */}
        <section
          style={{
            backgroundColor: "#ffffff",
            padding: "1.5rem",
            borderRadius: 12,
            border: "2px solid #7a3a94",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <h2 style={{ margin: 0 }}>Notas Clínicas Privadas ({notes.length})</h2>
            <span
              style={{
                padding: "0.2rem 0.65rem",
                borderRadius: 999,
                backgroundColor: "#7a3a94",
                color: "#ffffff",
                fontSize: "0.75rem",
                fontWeight: 700,
              }}
            >
              SOLO ADMIN
            </span>
          </div>

          <form onSubmit={handleAddNote} style={{ display: "grid", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <div style={{ maxWidth: 220 }}>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Fecha</label>
              <input
                type="date"
                value={noteDate}
                onChange={(e) => setNoteDate(e.target.value)}
                style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>
                Nota clínica confidencial *
              </label>
              <textarea
                rows={4}
                required
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Observaciones clínicas privadas (nunca visibles para el cliente)..."
                style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            </div>

            <button
              type="submit"
              disabled={savingNote}
              style={{
                width: "fit-content",
                padding: "0.65rem 1.25rem",
                backgroundColor: "#7a3a94",
                color: "#ffffff",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {savingNote ? "Guardando..." : "Guardar nota privada"}
            </button>
          </form>

          {notes.length === 0 ? (
            <p style={{ color: "#64748b" }}>No hay notas clínicas registradas aún.</p>
          ) : (
            <ul style={{ listStyle: "none", display: "grid", gap: "0.75rem" }}>
              {notes.map((n) => (
                <li
                  key={n.id}
                  style={{
                    padding: "0.9rem",
                    backgroundColor: "#faf5ff",
                    borderLeft: "4px solid #7a3a94",
                    borderRadius: 8,
                  }}
                >
                  <div style={{ fontSize: "0.8rem", color: "#6b21a8", fontWeight: 700, marginBottom: 4 }}>
                    {n.note_date}
                  </div>
                  <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{n.content}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}