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

interface VocationalProcess {
  id: string;
  stage: string;
  private_observations: string | null;
  shared_summary: string | null;
  is_shared: boolean;
  created_at: string;
}

interface SharedMaterial {
  id: string;
  title: string;
  description: string | null;
  resource_url: string | null;
  due_date: string | null;
  is_completed: boolean;
  created_at: string;
}

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const clientId = params?.id;

  const [token, setToken] = useState<string | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [vocational, setVocational] = useState<VocationalProcess[]>([]);
  const [materials, setMaterials] = useState<SharedMaterial[]>([]);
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

  // Vocational form
  const [vocStage, setVocStage] = useState("Exploración inicial");
  const [vocPrivate, setVocPrivate] = useState("");
  const [vocShared, setVocShared] = useState("");
  const [vocIsShared, setVocIsShared] = useState(false);
  const [savingVoc, setSavingVoc] = useState(false);
  const [togglingVocId, setTogglingVocId] = useState<string | null>(null);

  // Shared material form
  const [matTitle, setMatTitle] = useState("");
  const [matDesc, setMatDesc] = useState("");
  const [matUrl, setMatUrl] = useState("");
  const [matDueDate, setMatDueDate] = useState("");
  const [savingMat, setSavingMat] = useState(false);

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
      setVocational(json.vocationalProcesses ?? []);
      setMaterials(json.sharedMaterials ?? []);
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

  async function handleAddVocational(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !clientId) return;
    setSavingVoc(true);
    setError(null);

    try {
      const res = await fetch(`/backend/clients/${clientId}/vocational`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          stage: vocStage,
          privateObservations: vocPrivate || undefined,
          sharedSummary: vocShared || undefined,
          isShared: vocIsShared,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Error al guardar proceso vocacional");

      setVocPrivate("");
      setVocShared("");
      setVocIsShared(false);
      await loadClientData(token, clientId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingVoc(false);
    }
  }

  async function handleToggleVocationalShare(item: VocationalProcess) {
    if (!token || !clientId) return;
    setTogglingVocId(item.id);
    setError(null);

    try {
      const res = await fetch(`/backend/clients/${clientId}/vocational/${item.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isShared: !item.is_shared }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Error al actualizar visibilidad");

      await loadClientData(token, clientId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setTogglingVocId(null);
    }
  }

  async function handleAddMaterial(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !clientId) return;
    setSavingMat(true);
    setError(null);

    try {
      const res = await fetch(`/backend/clients/${clientId}/materials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: matTitle,
          description: matDesc || undefined,
          resourceUrl: matUrl || undefined,
          dueDate: matDueDate || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Error al guardar material");

      setMatTitle("");
      setMatDesc("");
      setMatUrl("");
      setMatDueDate("");
      await loadClientData(token, clientId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingMat(false);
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

        {/* Vocational Orientation Section */}
        <section
          style={{
            backgroundColor: "#ffffff",
            padding: "1.5rem",
            borderRadius: 12,
            border: "1px solid #e2e8f0",
            borderTop: "4px solid #2321a6",
          }}
        >
          <h2 style={{ marginBottom: "1rem" }}>Orientación Vocacional ({vocational.length})</h2>

          <form onSubmit={handleAddVocational} style={{ display: "grid", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <div style={{ maxWidth: 320 }}>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Etapa del proceso *</label>
              <input
                type="text"
                required
                value={vocStage}
                onChange={(e) => setVocStage(e.target.value)}
                placeholder="Ej. Exploración de intereses, Evaluación, Devolución"
                style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>
                Observaciones privadas (solo admin)
              </label>
              <textarea
                rows={2}
                value={vocPrivate}
                onChange={(e) => setVocPrivate(e.target.value)}
                placeholder="Notas internas de evaluación vocacional..."
                style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>
                Resumen para el cliente (visible solo si está compartido)
              </label>
              <textarea
                rows={2}
                value={vocShared}
                onChange={(e) => setVocShared(e.target.value)}
                placeholder="Conclusiones, áreas afines o siguientes pasos para compartir..."
                style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={vocIsShared}
                onChange={(e) => setVocIsShared(e.target.checked)}
              />
              Compartir resumen inmediatamente con el cliente en su portal
            </label>

            <button
              type="submit"
              disabled={savingVoc}
              style={{
                width: "fit-content",
                padding: "0.65rem 1.25rem",
                backgroundColor: "#2321a6",
                color: "#ffffff",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {savingVoc ? "Guardando..." : "Registrar avance vocacional"}
            </button>
          </form>

          {vocational.length === 0 ? (
            <p style={{ color: "#64748b" }}>No hay registros de orientación vocacional aún.</p>
          ) : (
            <ul style={{ listStyle: "none", display: "grid", gap: "0.75rem" }}>
              {vocational.map((v) => (
                <li key={v.id} style={{ padding: "1rem", border: "1px solid #e2e8f0", borderRadius: 8 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <strong style={{ color: "#2f2f66" }}>{v.stage}</strong>
                    <button
                      type="button"
                      disabled={togglingVocId === v.id}
                      onClick={() => handleToggleVocationalShare(v)}
                      style={{
                        padding: "0.3rem 0.75rem",
                        borderRadius: 999,
                        border: "none",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        backgroundColor: v.is_shared ? "#dcfce7" : "#f1f5f9",
                        color: v.is_shared ? "#166534" : "#475569",
                      }}
                    >
                      {togglingVocId === v.id
                        ? "Actualizando..."
                        : v.is_shared
                          ? "Compartido con cliente (Ocultar)"
                          : "Privado (Compartir)"}
                    </button>
                  </div>

                  {v.private_observations && (
                    <p style={{ fontSize: "0.9rem", color: "#6b21a8", margin: "0.35rem 0" }}>
                      <strong>Privado:</strong> {v.private_observations}
                    </p>
                  )}
                  {v.shared_summary && (
                    <p style={{ fontSize: "0.95rem", color: "#334155", margin: "0.35rem 0 0" }}>
                      <strong>Resumen cliente:</strong> {v.shared_summary}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Shared Materials Section */}
        <section
          style={{
            backgroundColor: "#ffffff",
            padding: "1.5rem",
            borderRadius: 12,
            border: "1px solid #e2e8f0",
            borderTop: "4px solid #ffbd59",
          }}
        >
          <h2 style={{ marginBottom: "1rem" }}>Materiales y Tareas Compartidas ({materials.length})</h2>

          <form onSubmit={handleAddMaterial} style={{ display: "grid", gap: "0.75rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Título *</label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Ej. Guía de intereses profesionales"
                  style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Enlace / Recurso (opcional)</label>
                <input
                  type="url"
                  value={matUrl}
                  onChange={(e) => setMatUrl(e.target.value)}
                  placeholder="https://..."
                  style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Fecha sugerida (opcional)</label>
                <input
                  type="date"
                  value={matDueDate}
                  onChange={(e) => setMatDueDate(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", marginBottom: 4 }}>Instrucciones / Descripción</label>
              <textarea
                rows={2}
                value={matDesc}
                onChange={(e) => setMatDesc(e.target.value)}
                placeholder="Indicaciones para el ejercicio o lectura..."
                style={{ width: "100%", padding: "0.6rem", border: "1px solid #cbd5e1", borderRadius: 8 }}
              />
            </div>

            <button
              type="submit"
              disabled={savingMat}
              style={{
                width: "fit-content",
                padding: "0.65rem 1.25rem",
                backgroundColor: "#ffbd59",
                color: "#2f2f66",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {savingMat ? "Guardando..." : "Compartir material"}
            </button>
          </form>

          {materials.length === 0 ? (
            <p style={{ color: "#64748b" }}>No hay materiales compartidos aún.</p>
          ) : (
            <ul style={{ listStyle: "none", display: "grid", gap: "0.75rem" }}>
              {materials.map((m) => (
                <li key={m.id} style={{ padding: "0.9rem", border: "1px solid #e2e8f0", borderRadius: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                    <strong>{m.title}</strong>
                    {m.due_date && (
                      <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                        Fecha sugerida: {m.due_date}
                      </span>
                    )}
                  </div>
                  {m.description && (
                    <p style={{ margin: "0.35rem 0", color: "#475569", fontSize: "0.95rem" }}>
                      {m.description}
                    </p>
                  )}
                  {m.resource_url && (
                    <a
                      href={m.resource_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#2a8ee4", fontSize: "0.9rem", textDecoration: "underline" }}
                    >
                      Abrir recurso ↗
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}