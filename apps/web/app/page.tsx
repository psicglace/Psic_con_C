import Link from "next/link";

const services = [
  {
    title: "Psicoterapia Individual",
    accent: "#2a8ee4",
    description:
      "Acompañamiento psicológico personalizado en un espacio confidencial, ético y basado en evidencia para trabajar bienestar emocional y metas personales.",
  },
  {
    title: "Orientación Vocacional",
    accent: "#7a3a94",
    description:
      "Proceso estructurado de exploración de intereses, habilidades y proyecto de vida para tomar decisiones académicas y profesionales con claridad.",
  },
  {
    title: "Seguimiento y Materiales",
    accent: "#ffbd59",
    description:
      "Acceso privado al portal de clientes para consultar avances acordados, ejercicios prácticos y recursos compartidos entre sesiones.",
  },
];

const credentials = [
  "Licenciatura en Psicología — Formación clínica y educativa.",
  "Especialización en evaluación y acompañamiento en orientación vocacional.",
  "Atención presencial y online bajo estrictos estándares de confidencialidad.",
];

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Navigation */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "1rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <a
            href="#inicio"
            style={{
              fontFamily: "var(--font-heading), sans-serif",
              fontSize: "1.35rem",
              fontWeight: 700,
              color: "var(--brand-navy)",
            }}
          >
            Psicología con <span style={{ color: "var(--brand-blue)" }}>Cecil</span>
          </a>

          <nav style={{ display: "flex", alignItems: "center", gap: "1.5rem", flexWrap: "wrap" }}>
            <a href="#servicios" style={{ fontSize: "0.95rem", fontWeight: 500 }}>
              Servicios
            </a>
            <a href="#formacion" style={{ fontSize: "0.95rem", fontWeight: 500 }}>
              Formación
            </a>
            <a href="#contacto" style={{ fontSize: "0.95rem", fontWeight: 500 }}>
              Contacto
            </a>
            <Link
              href="/login"
              style={{
                padding: "0.55rem 1.1rem",
                backgroundColor: "var(--brand-navy)",
                color: "var(--brand-white)",
                borderRadius: 999,
                fontSize: "0.9rem",
                fontWeight: 600,
              }}
            >
              Portal de Clientes
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="inicio"
        style={{
          background: "linear-gradient(135deg, #f8fbff 0%, #ffffff 60%, #fdf8ff 100%)",
          padding: "5rem 1.5rem",
          borderBottom: "1px solid #f1f5f9",
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gap: "1.5rem" }}>
          <span
            style={{
              display: "inline-block",
              width: "fit-content",
              padding: "0.35rem 0.9rem",
              borderRadius: 999,
              backgroundColor: "rgba(42, 142, 228, 0.12)",
              color: "var(--brand-indigo)",
              fontWeight: 600,
              fontSize: "0.85rem",
            }}
          >
            Espacio profesional de psicología
          </span>

          <h1 style={{ fontSize: "clamp(2.2rem, 5vw, 3.4rem)", maxWidth: 740 }}>
            Acompañamiento psicológico cercano, claro y profesional.
          </h1>

          <p style={{ fontSize: "1.15rem", maxWidth: 640, color: "#475569" }}>
            Un espacio seguro para procesos terapéuticos y orientación vocacional, diseñado para
            acompañarte con calidez, estructura y total confidencialidad.
          </p>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
            <a
              href="#contacto"
              style={{
                padding: "0.85rem 1.6rem",
                backgroundColor: "var(--brand-blue)",
                color: "var(--brand-white)",
                borderRadius: 10,
                fontWeight: 600,
              }}
            >
              Solicitar primera consulta
            </a>
            <a
              href="#servicios"
              style={{
                padding: "0.85rem 1.6rem",
                border: "2px solid var(--brand-navy)",
                color: "var(--brand-navy)",
                borderRadius: 10,
                fontWeight: 600,
              }}
            >
              Conocer servicios
            </a>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="servicios" style={{ padding: "4.5rem 1.5rem", backgroundColor: "#ffffff" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>Servicios</h2>
          <p style={{ color: "#475569", marginBottom: "2.5rem", maxWidth: 600 }}>
            Cada proceso se adapta a tus objetivos y ritmo, combinando rigor profesional con un trato
            humano.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {services.map((service) => (
              <article
                key={service.title}
                style={{
                  padding: "1.75rem",
                  borderRadius: 16,
                  border: "1px solid #e2e8f0",
                  borderTop: `5px solid ${service.accent}`,
                  backgroundColor: "#ffffff",
                }}
              >
                <h3 style={{ fontSize: "1.3rem", marginBottom: "0.75rem" }}>{service.title}</h3>
                <p style={{ color: "#475569", fontSize: "0.98rem" }}>{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Formation / About Section */}
      <section id="formacion" style={{ padding: "4.5rem 1.5rem", backgroundColor: "var(--bg-soft)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>Formación y Enfoque</h2>
          <p style={{ color: "#475569", marginBottom: "2rem", maxWidth: 680 }}>
            Mi práctica se basa en el respeto, la escucha activa y el cuidado estricto de la privacidad
            de cada persona que decide iniciar un proceso.
          </p>

          <ul style={{ listStyle: "none", display: "grid", gap: "0.9rem", maxWidth: 720 }}>
            {credentials.map((item) => (
              <li
                key={item}
                style={{
                  padding: "1rem 1.25rem",
                  backgroundColor: "#ffffff",
                  borderRadius: 12,
                  borderLeft: "4px solid var(--brand-purple)",
                  boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
                }}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact & Socials Section */}
      <section
        id="contacto"
        style={{
          padding: "4.5rem 1.5rem",
          backgroundColor: "var(--brand-navy)",
          color: "var(--brand-white)",
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gap: "1.25rem" }}>
          <h2 style={{ fontSize: "2rem", color: "var(--brand-white)" }}>Contacto y Redes</h2>
          <p style={{ maxWidth: 600, color: "#cbd5e1" }}>
            ¿Tienes dudas sobre cómo iniciar un proceso terapéutico o de orientación vocacional?
            Escríbeme para coordinar una primera entrevista.
          </p>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
            <a
              href="mailto:contacto@psicologiaconcecil.com"
              style={{
                padding: "0.8rem 1.4rem",
                backgroundColor: "var(--brand-yellow)",
                color: "var(--brand-navy)",
                borderRadius: 10,
                fontWeight: 700,
              }}
            >
              Enviar correo
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "0.8rem 1.4rem",
                border: "1px solid rgba(255,255,255,0.35)",
                borderRadius: 10,
                fontWeight: 600,
              }}
            >
              Instagram
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "0.8rem 1.4rem",
                border: "1px solid rgba(255,255,255,0.35)",
                borderRadius: 10,
                fontWeight: 600,
              }}
            >
              LinkedIn
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          marginTop: "auto",
          padding: "1.5rem",
          textAlign: "center",
          fontSize: "0.85rem",
          color: "#64748b",
          backgroundColor: "#ffffff",
          borderTop: "1px solid #e2e8f0",
        }}
      >
        © {new Date().getFullYear()} Psicología con Cecil. Todos los derechos reservados.
      </footer>
    </div>
  );
}