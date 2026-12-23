const navigation = [
  { label: "Inicio", href: "#inicio" },
  { label: "Sobre mí", href: "#sobre-mi" },
  { label: "Servicios", href: "#servicios" },
  { label: "Contacto", href: "#contacto" }
];

export default function HomePage() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Psicología con Cecil, inicio">
          <span className="brand-mark">Ψ</span>
          <span className="brand-name">Psicología <span>con Cecil</span></span>
        </a>
        <nav className="main-nav" aria-label="Navegación principal">
          {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <a className="header-cta" href="#contacto">Conversemos <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <p className="eyebrow">PSICOLOGÍA · ORIENTACIÓN · DESARROLLO</p>
          <h1>Aprender a elegir también es parte del camino.</h1>
          <p className="hero-description">
            Un espacio para conocerte, comprender tus experiencias y construir decisiones alineadas con lo que valoras.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#servicios">Conoce mis servicios</a>
            <a className="button button-secondary" href="#sobre-mi">Conoce más sobre mí</a>
          </div>
        </div>
        <div className="hero-art" aria-label="Identidad visual de Psicología con Cecil">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-symbol">Ψ</div>
          <span className="art-caption">Un espacio para construir tu camino.</span>
        </div>
      </section>

      <section className="intro-section" id="sobre-mi">
        <p className="eyebrow">SOBRE MÍ</p>
        <h2>Hola, soy Cecil.</h2>
        <p>Psicólogo orientado al acompañamiento de adolescentes y jóvenes adultos en sus procesos personales, académicos y vocacionales.</p>
        <p className="draft-note">Texto provisional: lo ajustaremos con tu biografía, formación y enfoque profesional confirmados.</p>
      </section>

      <section className="services-section" id="servicios">
        <p className="eyebrow">CÓMO PODEMOS TRABAJAR</p>
        <h2>Un acompañamiento para cada proceso.</h2>
        <div className="service-grid">
          <article className="service-card">
            <span className="service-number">01</span>
            <h3>Psicoterapia</h3>
            <p>Un espacio de acompañamiento para comprender experiencias y desarrollar nuevas formas de responder.</p>
          </article>
          <article className="service-card">
            <span className="service-number">02</span>
            <h3>Orientación vocacional</h3>
            <p>Un proceso de autoconocimiento y exploración para construir decisiones académicas y profesionales.</p>
          </article>
          <article className="service-card">
            <span className="service-number">03</span>
            <h3>Aprendizaje y habilidades</h3>
            <p>Herramientas para acompañar procesos de aprendizaje, organización y desarrollo de habilidades.</p>
          </article>
        </div>
      </section>

      <footer className="site-footer" id="contacto">
        <div>
          <p className="eyebrow">PSICOLOGÍA CON CECIL</p>
          <h2>Podemos empezar por una conversación.</h2>
        </div>
        <p className="footer-note">TikTok · Instagram · WhatsApp<br />Añadiremos tus enlaces oficiales aquí.</p>
      </footer>
    </main>
  );
}
