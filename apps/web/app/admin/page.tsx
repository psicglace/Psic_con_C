"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../src/lib/supabase";

interface Client {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  status: string;
  created_at: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New client form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function verifyAdmin() {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      const role = session?.user?.app_metadata?.role;

      if (!session || role !== "admin") {
        router.replace("/login");
        return;
      }

      setToken(session.access_token);
      setAdminEmail(session.user.email ?? null);
      setCheckingAuth(false);
    }

    verifyAdmin();
  }, [router]);

  useEffect(() => {
    if (!token) return;
    fetchClients(token);
  }, [token]);

  async function fetchClients(accessToken: string) {
    setLoadingClients(true);
    setError(null);
    try {
      const res = await fetch("/backend/clients", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Error al cargar clientes");
      }

      setClients(json.clients ?? []);
    } catch (err: any) {
      setError(err.message || "No se pudo conectar con el servidor");
    } finally {
      setLoadingClients(false);
    }
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/backend/clients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Error al crear cliente");
      }

      setFullName("");
      setEmail("");
      setPhone("");
      setSuccessMsg("Cliente registrado correctamente.");
      await fetchClients(token);
    } catch (err: any) {
      setError(err.message || "No se pudo registrar el cliente");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (checkingAuth) {
    return (
      <main style={{ maxWidth: 960, margin: "4rem auto", padding: "1.5rem" }}>
        <p>Verificando acceso de administrador...</p>
      </main>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      {/* Top Bar */}
      <header
        style={{
          backgroundColor: "#2f2f66",
          color: "#ffffff",
          padding: "1rem 1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <h1 style={{ color: "#ffffff", fontSize: "1.4rem", margin: 0 }}>
              Panel Admin — Psicología con Cecil
            </h1>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "#cbd5e1" }}>
              Sesión: {adminEmail}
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
              Ver sitio público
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
          maxWidth: 1080,
          margin: "2rem auto",
          padding: "0 1.5rem 3rem",
          display: "grid",
          gap: "2rem",
        }}
      >
        {/* Create Client Card */}
        <section
          style={{
            backgroundColor: "#ffffff",
            padding: "1.5rem",
            borderRadius: 12,
            border: "1px solid #e2e8f0",
          }}
        >
          <h2 style={{ marginBottom: "1rem", fontSize: "1.25rem" }}>
            Registrar nuevo cliente
          </h2>

          <form
            onSubmit={handleCreateClient}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem",
              alignItems: "end",
            }}
          >
            <div>
              <label htmlFor="fullName" style={{ display: "block", marginBottom: 4, fontSize: "0.9rem" }}>
                Nombre completo *
              </label>
              <input
                id="fullName"
                type="text"
                required
                placeholder="Ej. Ana Prueba"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.65rem",
                  border: "1px solid #cbd5e1",
                  borderRadius: 8,
                }}
              />
            </div>

            <div>
              <label htmlFor="clientEmail" style={{ display: "block", marginBottom: 4, fontSize: "0.9rem" }}>
                Correo electrónico *
              </label>
              <input
                id="clientEmail"
                type="email"
                required
                placeholder="ana.prueba@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.65rem",
                  border: "1px solid #cbd5e1",
                  borderRadius: 8,
                }}
              />
            </div>

            <div>
              <label htmlFor="phone" style={{ display: "block", marginBottom: 4, fontSize: "0.9rem" }}>
                Teléfono (opcional)
              </label>
              <input
                id="phone"
                type="text"
                placeholder="+51 999 000 000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.65rem",
                  border: "1px solid #cbd5e1",
                  borderRadius: 8,
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: "0.7rem 1.25rem",
                backgroundColor: "#2a8ee4",
                color: "#ffffff",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                cursor: "pointer",
                height: 42,
              }}
            >
              {submitting ? "Guardando..." : "Agregar cliente"}
            </button>
          </form>

          {error && (
            <p style={{ color: "#dc2626", marginTop: "0.75rem", fontSize: "0.9rem" }}>
              {error}
            </p>
          )}
          {successMsg && (
            <p style={{ color: "#15803d", marginTop: "0.75rem", fontSize: "0.9rem" }}>
              {successMsg}
            </p>
          )}
        </section>

        {/* Clients List Card */}
        <section
          style={{
            backgroundColor: "#ffffff",
            padding: "1.5rem",
            borderRadius: 12,
            border: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <h2 style={{ fontSize: "1.25rem", margin: 0 }}>
              Clientes ({clients.length})
            </h2>
            <button
              type="button"
              onClick={() => token && fetchClients(token)}
              style={{
                padding: "0.45rem 0.9rem",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: "0.85rem",
              }}
            >
              Actualizar
            </button>
          </div>

          {loadingClients ? (
            <p>Cargando clientes...</p>
          ) : clients.length === 0 ? (
            <p style={{ color: "#64748b" }}>
              Aún no hay clientes registrados. Agrega un cliente de prueba arriba.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #e2e8f0", color: "#2f2f66" }}>
                    <th style={{ padding: "0.75rem 0.5rem" }}>Nombre</th>
                    <th style={{ padding: "0.75rem 0.5rem" }}>Correo</th>
                    <th style={{ padding: "0.75rem 0.5rem" }}>Teléfono</th>
                    <th style={{ padding: "0.75rem 0.5rem" }}>Estado</th>
                    <th style={{ padding: "0.75rem 0.5rem" }}>Creado</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "0.75rem 0.5rem", fontWeight: 600 }}>
                        <Link
                          href={`/admin/clients/${client.id}`}
                          style={{ color: "#2a8ee4", textDecoration: "underline" }}
                        >
                          {client.full_name}
                        </Link>
                      </td>
                      <td style={{ padding: "0.75rem 0.5rem" }}>{client.email}</td>
                      <td style={{ padding: "0.75rem 0.5rem", color: "#64748b" }}>
                        {client.phone || "—"}
                      </td>
                      <td style={{ padding: "0.75rem 0.5rem" }}>
                        <span
                          style={{
                            padding: "0.2rem 0.6rem",
                            borderRadius: 999,
                            fontSize: "0.8rem",
                            backgroundColor: "rgba(42, 142, 228, 0.12)",
                            color: "#2321a6",
                            fontWeight: 600,
                          }}
                        >
                          {client.status}
                        </span>
                      </td>
                      <td style={{ padding: "0.75rem 0.5rem", color: "#64748b", fontSize: "0.9rem" }}>
                        {new Date(client.created_at).toLocaleDateString("es-PE")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}