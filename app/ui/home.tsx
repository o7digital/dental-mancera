"use client";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  MessageCircle,
  Menu,
  X,
  Plus,
  Grid2X2,
  Phone,
  BadgeCheck,
} from "lucide-react";
import { Brand, Modal, Tooth } from "./shared";
import Booking from "./booking";
import Catalog from "./catalog";
import { categories, maps, whatsapp, doctoralia } from "@/lib/dental";
type View = null | "book" | "catalog" | "lookup" | "privacy";
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span className="bar" />
      {children}
    </div>
  );
}
export default function Home() {
  const [menu, setMenu] = useState(false),
    [view, setView] = useState<View>(null),
    [group, setGroup] = useState(""),
    [selected, setSelected] = useState("Primera consulta"),
    [initialKey, setInitialKey] = useState("");
  useEffect(() => {
    const check = () => {
      if (location.hash.startsWith("#cita=")) {
        setInitialKey(location.hash.slice(6));
        setView("lookup");
      } else if (location.hash === "#agendar") {
        setSelected("Primera consulta");
        setView("book");
      } else if (location.hash === "#mi-cita") {
        setInitialKey("");
        setView("lookup");
      }
    };
    check();
    window.addEventListener("hashchange", check);
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => window.removeEventListener("hashchange", check);
  }, []);
  const close = () => {
    setView(null);
    if (/^#(cita=|agendar|mi-cita)/.test(location.hash))
      history.replaceState(null, "", location.pathname + location.search);
  };
  const book = (s = "Primera consulta") => {
    setSelected(s);
    setMenu(false);
    setView("book");
  };
  const catalog = (id = "") => {
    setGroup(id);
    setMenu(false);
    setView("catalog");
  };
  const lookup = () => {
    setMenu(false);
    setInitialKey("");
    setView("lookup");
  };
  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <header className="site-header">
        <div className="wrap nav-wrap">
          <Brand />
          <nav className="main-nav" aria-label="Navegación principal">
            <a href="#servicios">Servicios</a>
            <a href="#consultorio">El consultorio</a>
            <a href="#ubicacion">Ubicación</a>
          </nav>
          <div className="header-actions">
            <button className="btn primary nav-book" onClick={() => book()}>
              <CalendarDays />
              Agendar cita
            </button>
            <button
              aria-label={menu ? "Cerrar menú" : "Abrir menú"}
              aria-controls="mobile-menu"
              aria-expanded={menu}
              className="icon-btn hamburger"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            id="mobile-menu"
            className="mobile-menu"
            aria-label="Navegación móvil"
          >
            {[
              ["Servicios", "#servicios"],
              ["El consultorio", "#consultorio"],
              ["Ubicación", "#ubicacion"],
            ].map(([l, h]) => (
              <a href={h} onClick={() => setMenu(false)} key={h}>
                {l}
              </a>
            ))}
            <button onClick={lookup}>Consultar mi cita</button>
          </nav>
        )}
      </header>
      <main id="contenido">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <a className="location-pill" href="#ubicacion">
                <MapPin />
                Naucalpan de Juárez, Edomex
              </a>
              <h1>
                Tu sonrisa,
                <br />
                <em>en buenas manos.</em>
              </h1>
              <p>
                Atención dental cercana y profesional, con opciones que se
                adaptan a tu presupuesto.
              </p>
              <div className="action-row hero-actions">
                <button className="btn primary" onClick={() => book()}>
                  <CalendarDays />
                  Agendar mi cita
                </button>
                <a
                  className="btn outline"
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle />
                  WhatsApp
                </a>
              </div>
              <div className="doctor-byline">
                <BadgeCheck />
                Dra. Nelly Mancera
                <span />
                Céd. 10261116
              </div>
            </div>
            <div className="hero-art">
              <div className="photo-backing" />
              <picture>
                <source
                  media="(max-width:700px)"
                  srcSet="/images/consulta-dental-768.webp"
                />
                <img
                  fetchPriority="high"
                  className="hero-photo"
                  src="/images/consulta-dental.webp"
                  width="1536"
                  height="1024"
                  alt="Una paciente sonríe mientras conversa con su dentista."
                />
              </picture>
              <svg
                className="sun-strokes"
                viewBox="0 0 70 62"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 24 18 5M28 31 46 12M36 44 62 37"
                  stroke="currentColor"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </svg>
              <div className="price-card">
                <div className="price-icon">
                  <Tooth />
                </div>
                <div>
                  <span>Primera consulta</span>
                  <strong>
                    Desde $50 <small>MXN*</small>
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="services-section wrap" id="servicios">
          <div className="section-head">
            <div>
              <Eyebrow>Servicios dentales</Eyebrow>
              <h2>¿Qué necesitas cuidar?</h2>
            </div>
            <button
              className="btn outline catalog-button"
              onClick={() => catalog()}
            >
              <Grid2X2 />
              Ver los 29 servicios
            </button>
          </div>
          <div className="service-cards">
            {categories.slice(0, 4).map((c) => (
              <button
                key={c.id}
                className={"service-card " + c.color}
                onClick={() => catalog(c.id)}
              >
                <div className="card-photo">
                  <img
                    loading="lazy"
                    src={"/images/" + c.image + ".webp"}
                    alt=""
                  />
                  <span className="card-plus">
                    <Plus size={19} />
                  </span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.detail}</p>
              </button>
            ))}
          </div>
          <div className="more-services">
            <span>También puedes consultar</span>
            <button onClick={() => catalog("encias")}>Cuidado de encías</button>
            <span className="middot">·</span>
            <button onClick={() => catalog("cirugia")}>
              Cirugía e implantes
            </button>
          </div>
        </section>
        <section className="practice wrap" id="consultorio">
          <div className="practice-photo">
            <img
              loading="lazy"
              src="/images/sonrisa.webp"
              alt="Una paciente en un consultorio dental."
              width="800"
              height="840"
            />
          </div>
          <div className="practice-copy">
            <Eyebrow>El consultorio</Eyebrow>
            <h2>
              Tu primera visita con la <em>Dra. Nelly Mancera.</em>
            </h2>
            <p>
              Cuéntanos qué te preocupa y qué presupuesto tienes en mente. La
              primera consulta es un buen momento para revisar tus dientes y
              hablar de las opciones de tratamiento.
            </p>
            <div className="credential">
              <BadgeCheck />
              Odontóloga · Cédula profesional 10261116
            </div>
            <button className="btn primary" onClick={() => book()}>
              <CalendarDays />
              Agendar primera consulta
            </button>
          </div>
        </section>
        <section className="contact-section" id="ubicacion">
          <div className="wrap contact-grid">
            <div>
              <Eyebrow>Ubicación y contacto</Eyebrow>
              <h2>
                Encuéntranos en <em>Santa María Nativitas.</em>
              </h2>
              <p>
                Calle Cuauhtémoc 10, Santa María Nativitas,
                <br />
                53338 Naucalpan de Juárez, Estado de México.
              </p>
              <div className="action-row">
                <a
                  className="btn primary"
                  href={maps}
                  rel="noreferrer"
                  target="_blank"
                >
                  <MapPin />
                  Cómo llegar
                </a>
                <a className="btn outline" href="tel:+525535844156">
                  <Phone />
                  55 3584 4156
                </a>
              </div>
            </div>
            <div className="appointment-box">
              <CalendarDays />
              <h3>¿Ya solicitaste tu cita?</h3>
              <p>
                Consulta el estado de tu solicitud o cancela tu cita con tu
                código privado.
              </p>
              <button className="inline-link" onClick={lookup}>
                Consultar mi cita
              </button>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap footer-inner">
          <Brand />
          <div>
            <button onClick={() => setView("privacy")}>Datos de tu cita</button>
            <a href="/consultorio">Acceso al consultorio</a>
          </div>
        </div>
        <div className="wrap footer-note">
          * Precios de referencia en pesos mexicanos publicados en{" "}
          <a href={doctoralia} rel="noreferrer" target="_blank">
            Doctoralia
          </a>
          . Confirma el costo con el consultorio. Fotografías ilustrativas.
        </div>
      </footer>
      {view === "catalog" && (
        <Modal key="catalog" title="Servicios dentales" wide close={close}>
          <Catalog initial={group} book={book} />
        </Modal>
      )}
      {(view === "book" || view === "lookup") && (
        <Modal
          key={view}
          title={view === "book" ? "Agenda tu cita" : "Consulta tu cita"}
          close={close}
        >
          <Booking
            service={selected}
            lookup={view === "lookup"}
            initialKey={initialKey}
          />
        </Modal>
      )}
      {view === "privacy" && (
        <Modal title="Datos de tu cita" close={close}>
          <div className="modal-body">
            <p>
              Dental Mancera utiliza tu nombre, teléfono, servicio y horario
              para gestionar tu cita y comunicarse contigo. El equipo del
              consultorio puede consultar estos datos en su agenda.
            </p>
            <p>
              Tu código privado permite consultar o cancelar la cita. Compártelo
              únicamente con quien deba gestionarla.
            </p>
            <p>
              Para corregir o solicitar la eliminación de tus datos, comunícate
              al <a href="tel:+525535844156">55 3584 4156</a> o acude al
              consultorio en Calle Cuauhtémoc 10, Santa María Nativitas,
              Naucalpan.
            </p>
          </div>
        </Modal>
      )}
    </>
  );
}
