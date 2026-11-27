"use client";
import { useEffect, useState } from "react";
import { Modal } from "./shared";
import Booking from "./booking";
import Catalog from "./catalog";
import { maps, whatsapp, doctoralia } from "@/lib/dental";
import "./home.css";
type View = null | "book" | "catalog" | "lookup" | "privacy";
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
  useEffect(() => {
    if (!menu) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        document.getElementById("menu-toggle")?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [menu]);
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
      <div className="dm-site">
        <svg
          className="dm-sprite"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <symbol id="tooth" viewBox="0 0 32 36">
              <path d="M16 6C9-1 1 4 3 13c2 7 2 17 6 19 4 2 3-12 7-12s3 14 7 12c4-2 4-12 6-19 2-9-6-14-13-7Z" />
              <path d="M12 5c2 2 5 3 8 3" />
            </symbol>
            <symbol id="calendar" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 3v5M17 3v5M3 11h18M7 15h3M14 15h3" />
            </symbol>
            <symbol id="pin" viewBox="0 0 24 24">
              <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </symbol>
            <symbol id="chat" viewBox="0 0 24 24">
              <path d="m4 16-1 5 5-1a9 9 0 1 0-4-4Z" />
              <path d="M8 9c2 4 3 5 7 6l2-2-3-1-1 1-2-2 1-1-2-3Z" />
            </symbol>
            <symbol id="check" viewBox="0 0 24 24">
              <path d="m5 12 4 4 10-10" />
            </symbol>
            <symbol id="heart" viewBox="0 0 24 24">
              <path d="M12 21 3 12C-3 5 7-2 12 5c5-7 15 0 9 7Z" />
            </symbol>
            <symbol id="spark" viewBox="0 0 24 24">
              <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z" />
            </symbol>
            <symbol id="plus" viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </symbol>
            <symbol id="clock" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v6l4 2" />
            </symbol>
            <symbol id="phone" viewBox="0 0 24 24">
              <path d="m7 3 3 5-3 3c2 3 3 4 6 6l3-3 5 3c0 4-3 5-6 4C9 19 5 15 3 9 2 6 3 3 7 3Z" />
            </symbol>
          </defs>
        </svg>
        <a className="dm-skip" href="#main">
          Saltar al contenido
        </a>
        <div className="dm-topline">
          <span>Un espacio para cuidar de ti.</span>
          <a href="#ubicacion">
            <svg>
              <use href="#pin" />
            </svg>
            Santa María Nativitas · Naucalpan
          </a>
        </div>
        <header className="dm-header">
          <a href="#" className="dm-brand" aria-label="Dental Mancera, inicio">
            <span className="dm-brand-mark">
              <svg>
                <use href="#tooth" />
              </svg>
            </span>
            <span>
              Dental <b>Mancera</b>
              <small>ODONTOLOGÍA CON CALIDEZ</small>
            </span>
          </a>
          <nav
            id="mobile-menu"
            className={menu ? "dm-open" : ""}
            aria-label="Navegación principal"
            onClick={() => setMenu(false)}
          >
            <a href="#cuidados">Nuestros cuidados</a>
            <a href="#doctora">La doctora</a>
            <a href="#primera-visita">Tu primera visita</a>
            <button className="dm-text-link dm-menu-tracking" onClick={lookup}>
              Consultar mi cita
            </button>
          </nav>
          <button
            className="dm-button dm-dark dm-nav-book"
            onClick={() => book()}
          >
            <svg>
              <use href="#calendar" />
            </svg>
            Agendar una cita
          </button>
          <button
            id="menu-toggle"
            className="dm-menu-toggle"
            aria-label={menu ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu(!menu)}
          >
            <span></span>
            <span></span>
          </button>
        </header>
        <main id="main">
          <section className="dm-hero dm-wrap">
            <div className="dm-hero-copy">
              <div className="dm-eyebrow">
                <span className="dm-mini-line"></span> SALUD DENTAL, MUY CERCA
                DE TI
              </div>
              <h1>
                Una sonrisa.
                <br />
                <span>Muchas razones</span>
                <br />
                para cuidarla.
              </h1>
              <p>
                Comer a gusto. Reír sin pensarlo.
                <br />
                Sentirte bien contigo. Tu salud dental empieza con una
                conversación.
              </p>
              <div className="dm-hero-actions">
                <button className="dm-button dm-dark" onClick={() => book()}>
                  <svg>
                    <use href="#calendar" />
                  </svg>
                  Quiero mi primera cita
                </button>
                <a
                  className="dm-text-link"
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                >
                  <svg>
                    <use href="#chat" />
                  </svg>
                  Hablemos
                </a>
              </div>
              <div className="dm-hero-doctor">
                <span className="dm-tiny-tooth">
                  <svg>
                    <use href="#tooth" />
                  </svg>
                </span>
                <div>
                  <strong>Dra. Nelly Mancera</strong>
                  <span>Odontóloga · Cédula profesional 10261116</span>
                </div>
              </div>
            </div>
            <div className="dm-hero-visual">
              <div className="dm-photo-frame">
                <img
                  src="/images/redesign/hero.webp"
                  alt="Imagen ilustrativa de una mujer sonriendo de forma natural"
                  width="1024"
                  height="1280"
                  fetchPriority="high"
                />
              </div>
              <div className="dm-smile-stamp">
                <svg>
                  <use href="#spark" />
                </svg>
                <span>
                  Sin prisas.
                  <br />
                  Con confianza.
                </span>
              </div>
              <div className="dm-photo-caption">
                <span>
                  Pequeños cuidados.
                  <br />
                  <strong>Grandes motivos para sonreír.</strong>
                </span>
                <svg>
                  <use href="#heart" />
                </svg>
              </div>
              <span className="dm-image-label">Imagen ilustrativa</span>
            </div>
          </section>
          <section className="dm-values" aria-label="Nuestra forma de cuidarte">
            <div className="dm-wrap dm-values-grid">
              <div>
                <svg>
                  <use href="#heart" />
                </svg>
                <span>
                  Una atención <strong>que te escucha</strong>
                </span>
              </div>
              <div>
                <svg>
                  <use href="#chat" />
                </svg>
                <span>
                  Opciones explicadas <strong>con claridad</strong>
                </span>
              </div>
              <div>
                <svg>
                  <use href="#tooth" />
                </svg>
                <span>
                  Tu salud y tu presupuesto, <strong>en la conversación</strong>
                </span>
              </div>
            </div>
          </section>
          <span id="servicios" />
          <section id="cuidados" className="dm-care dm-wrap dm-section">
            <div className="dm-section-head">
              <div>
                <div className="dm-eyebrow">CUIDADOS PARA CADA ETAPA</div>
                <h2>
                  ¿Qué te gustaría
                  <br />
                  <em>volver a disfrutar?</em>
                </h2>
              </div>
              <p>
                Desde una revisión hasta un tratamiento específico. Empezamos
                por entender lo que necesitas.
              </p>
            </div>
            <div className="dm-care-grid">
              <button
                className="dm-care-card dm-peach"
                onClick={() => catalog("consulta")}
              >
                <span className="dm-card-top">
                  PREVENCIÓN{" "}
                  <svg>
                    <use href="#plus" />
                  </svg>
                </span>
                <div className="dm-care-art dm-art-smile">
                  <svg viewBox="0 0 220 120" aria-hidden="true">
                    <path d="M35 36q75 100 150 0" />
                    <path d="M35 36q75 29 150 0" />
                    <path d="m64 46 5 27M94 51l1 34M125 51l-1 34M156 46l-5 27" />
                    <path
                      className="dm-accent-stroke"
                      d="m190 15 6-12m4 26 13-4M22 31 9 26"
                    />
                  </svg>
                </div>
                <h3>
                  Que tu sonrisa
                  <br />
                  siga estando bien.
                </h3>
                <p>Revisión, limpieza y prevención.</p>
                <span className="dm-card-link">Conocer estos cuidados</span>
              </button>
              <button
                className="dm-care-card dm-mint"
                onClick={() => catalog("restauracion")}
              >
                <span className="dm-card-top">
                  SALUD DENTAL{" "}
                  <svg>
                    <use href="#plus" />
                  </svg>
                </span>
                <div className="dm-care-art dm-art-tooth">
                  <svg viewBox="0 0 220 120" aria-hidden="true">
                    <path d="M108 28c-37-24-57 5-43 31 10 20 10 42 22 42s7-36 23-36 9 36 23 36 12-24 22-42c14-26-6-55-43-31Z" />
                    <path d="M99 25q15 12 31 3" />
                    <path
                      className="dm-accent-stroke"
                      d="m174 17 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"
                    />
                  </svg>
                </div>
                <h3>
                  Comer, hablar.
                  <br />
                  Vivir con comodidad.
                </h3>
                <p>Resinas, endodoncia y restauración.</p>
                <span className="dm-card-link">Explorar las opciones</span>
              </button>
              <button
                className="dm-care-card dm-lilac"
                onClick={() => catalog("armonia")}
              >
                <span className="dm-card-top">
                  ESTÉTICA Y ARMONÍA{" "}
                  <svg>
                    <use href="#plus" />
                  </svg>
                </span>
                <div className="dm-care-art dm-art-spark">
                  <svg viewBox="0 0 220 120" aria-hidden="true">
                    <path d="m111 10 10 35 35 10-35 10-10 35-10-35-35-10 35-10Z" />
                    <path d="m169 69 5 15 15 5-15 5-5 15-5-15-15-5 15-5Z" />
                    <circle cx="54" cy="25" r="5" />
                  </svg>
                </div>
                <h3>
                  Sonreír a tu manera.
                  <br />
                  Sentirte tú.
                </h3>
                <p>Ortodoncia, blanqueamiento y carillas.</p>
                <span className="dm-card-link">Descubrir los tratamientos</span>
              </button>
            </div>
            <div className="dm-care-more">
              <span>También: encías, extracciones e implantes.</span>
              <button
                className="dm-text-link"
                id="all-services"
                onClick={() => catalog()}
              >
                Ver todos los servicios{" "}
                <svg>
                  <use href="#plus" />
                </svg>
              </button>
            </div>
          </section>
          <span id="consultorio" />
          <section id="doctora" className="dm-doctor dm-section">
            <div className="dm-wrap dm-doctor-grid">
              <div className="dm-doctor-note">
                <div className="dm-eyebrow">TU DENTISTA EN NAUCALPAN</div>
                <h2>
                  Detrás de cada sonrisa,
                  <br />
                  <em>una persona.</em>
                </h2>
                <p>
                  Y detrás de tu atención, la Dra. Nelly Mancera. Un primer
                  encuentro para hablar de lo que te preocupa, revisar tu salud
                  dental y conocer tus opciones.
                </p>
                <div className="dm-signature">
                  Nelly Mancera<span>ODONTÓLOGA · CÉD. 10261116</span>
                </div>
                <div className="dm-doctor-points">
                  <span>
                    <svg>
                      <use href="#check" />
                    </svg>
                    Espacio para tus preguntas
                  </span>
                  <span>
                    <svg>
                      <use href="#check" />
                    </svg>
                    Tu presupuesto, desde el inicio
                  </span>
                  <span>
                    <svg>
                      <use href="#check" />
                    </svg>
                    Decisiones con información
                  </span>
                </div>
                <button className="dm-button dm-dark" onClick={() => book()}>
                  Conocer a la doctora
                </button>
              </div>
              <div className="dm-doctor-composition">
                <div className="dm-care-message">
                  <svg>
                    <use href="#chat" />
                  </svg>
                  <p>
                    Cuéntanos
                    <br />
                    qué te preocupa.
                    <br />
                    <em>Empezamos por ahí.</em>
                  </p>
                  <span>TU PRIMERA CONSULTA</span>
                </div>
                <div className="dm-consult-photo">
                  <img
                    src="/images/redesign/consulta.webp"
                    alt="Fotografía ilustrativa de instrumentos de revisión dental"
                    width="768"
                    height="512"
                    loading="lazy"
                  />
                  <span>Fotografía ilustrativa</span>
                </div>
              </div>
            </div>
          </section>
          <section
            id="primera-visita"
            className="dm-first-visit dm-wrap dm-section"
          >
            <div className="dm-section-head">
              <div>
                <div className="dm-eyebrow">ASÍ DE SENCILLO</div>
                <h2>
                  Tu primera visita,
                  <br />
                  <em>con toda tranquilidad.</em>
                </h2>
              </div>
              <button className="dm-button dm-outline" onClick={() => book()}>
                Empezar mi solicitud{" "}
                <svg>
                  <use href="#calendar" />
                </svg>
              </button>
            </div>
            <div className="dm-journey">
              <article>
                <span className="dm-journey-icon">
                  <svg>
                    <use href="#calendar" />
                  </svg>
                </span>
                <h3>Encuentra tu momento</h3>
                <p>
                  Elige un horario disponible o propón una fecha. Si envías una
                  preferencia, el consultorio debe confirmar tu cita.
                </p>
              </article>
              <article>
                <span className="dm-journey-icon">
                  <svg>
                    <use href="#chat" />
                  </svg>
                </span>
                <h3>Hablemos de ti</h3>
                <p>
                  Comparte tus dudas, tus molestias y lo que buscas. No
                  necesitas saber qué tratamiento elegir.
                </p>
              </article>
              <article>
                <span className="dm-journey-icon">
                  <svg>
                    <use href="#tooth" />
                  </svg>
                </span>
                <h3>Conoce tus opciones</h3>
                <p>
                  Después de la valoración, podrás hablar con la doctora sobre
                  los siguientes pasos y sus costos.
                </p>
              </article>
            </div>
            <div className="dm-budget-note">
              <svg>
                <use href="#heart" />
              </svg>
              <p>
                <strong>Tu presupuesto también importa.</strong> Pregunta por el
                costo de tu valoración y por las opciones para tu tratamiento.
              </p>
              <a href={whatsapp} target="_blank" rel="noreferrer">
                Consultar por WhatsApp
              </a>
            </div>
          </section>
          <section className="dm-faq dm-wrap dm-section">
            <div>
              <div className="dm-eyebrow">ANTES DE VENIR</div>
              <h2>
                Está bien
                <br /> <em>tener preguntas.</em>
              </h2>
              <p>Y está bien hacerlas todas.</p>
            </div>
            <div className="dm-faq-list">
              <details>
                <summary>
                  No sé qué tratamiento necesito.
                  <svg>
                    <use href="#plus" />
                  </svg>
                </summary>
                <p>
                  Puedes solicitar una primera consulta. Es el momento de
                  explicar qué te preocupa y recibir una valoración antes de
                  elegir un tratamiento.
                </p>
              </details>
              <details>
                <summary>
                  ¿Cuánto cuesta la consulta?
                  <svg>
                    <use href="#plus" />
                  </svg>
                </summary>
                <p>
                  Confirma la tarifa vigente directamente con el consultorio. El
                  costo de otros tratamientos depende de la valoración y de tus
                  necesidades.
                </p>
              </details>
              <details>
                <summary>
                  Me pone nervioso ir al dentista.
                  <svg>
                    <use href="#plus" />
                  </svg>
                </summary>
                <p>
                  Coméntalo al solicitar tu cita y al llegar a consulta.
                  Explicar qué te preocupa ayuda a que la doctora lo tenga
                  presente durante tu atención.
                </p>
              </details>
              <details>
                <summary>
                  ¿Mi cita queda confirmada al solicitarla?
                  <svg>
                    <use href="#plus" />
                  </svg>
                </summary>
                <p>
                  Si propones una fecha, tu solicitud queda pendiente hasta que
                  el consultorio confirme el horario. Si reservas un horario
                  publicado como disponible, recibirás la confirmación al
                  completar la reserva. Guarda tu código privado para consultar
                  el estado o cancelar tu cita.
                </p>
              </details>
            </div>
          </section>
          <section id="ubicacion" className="dm-location">
            <div className="dm-wrap dm-location-grid">
              <div>
                <div className="dm-eyebrow">NOS VEMOS MUY CERCA</div>
                <h2>
                  Tu siguiente sonrisa
                  <br />
                  <em>empieza aquí.</em>
                </h2>
                <p>
                  Calle Cuauhtémoc 10, Santa María Nativitas.
                  <br />
                  53338 Naucalpan de Juárez, Estado de México.
                </p>
                <div className="dm-location-actions">
                  <a
                    className="dm-button dm-light"
                    href={maps}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <svg>
                      <use href="#pin" />
                    </svg>
                    Cómo llegar
                  </a>
                  <a className="dm-text-link" href="tel:+525535844156">
                    <svg>
                      <use href="#phone" />
                    </svg>
                    55 3584 4156
                  </a>
                </div>
              </div>
              <div className="dm-location-card">
                <span className="dm-eyebrow">DENTAL MANCERA</span>
                <svg className="dm-large-tooth">
                  <use href="#tooth" />
                </svg>
                <h3>
                  ¿Le damos un espacio
                  <br />a tu salud?
                </h3>
                <button className="dm-button dm-dark" onClick={() => book()}>
                  Agendar mi primera visita
                </button>
                <span>O escríbenos. Estamos para escucharte.</span>
                <button className="dm-text-link dm-tracking" onClick={lookup}>
                  Consultar mi cita
                </button>
              </div>
            </div>
          </section>
        </main>
        <footer className="dm-footer dm-wrap">
          <a className="dm-brand" href="#">
            <span className="dm-brand-mark">
              <svg>
                <use href="#tooth" />
              </svg>
            </span>
            <span>
              Dental <b>Mancera</b>
              <small>ODONTOLOGÍA CON CALIDEZ</small>
            </span>
          </a>
          <p>Una sonrisa. Muchas razones para cuidarla.</p>
          <div>
            <span>Imágenes ilustrativas</span>
            <span>
              © <span>2026</span> Dental Mancera
            </span>
          </div>
          <div className="dm-footer-links">
            <button onClick={lookup}>Consultar mi cita</button>
            <button onClick={() => setView("privacy")}>Datos de tu cita</button>
            <a href="/consultorio">Acceso al consultorio</a>
          </div>
        </footer>
        <div className="dm-wrap dm-legal">
          Precios de referencia publicados en{" "}
          <a href={doctoralia} target="_blank" rel="noreferrer">
            Doctoralia
          </a>
          . Confirma el costo con el consultorio. Fotografías ilustrativas.
        </div>
        <div className="dm-mobile-cta">
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            aria-label="Contactar por WhatsApp"
          >
            <svg>
              <use href="#chat" />
            </svg>
            WhatsApp
          </a>
          <button className="dm-button dm-dark" onClick={() => book()}>
            <svg>
              <use href="#calendar" />
            </svg>
            Agendar cita
          </button>
        </div>
      </div>
      <div className="dm-dialogs">
        {view === "catalog" && (
          <Modal key="catalog" title="Servicios dentales" wide close={close}>
            <Catalog initial={group} book={book} />
          </Modal>
        )}
        {(view === "book" || view === "lookup") && (
          <Modal
            key={view}
            title={
              view === "book"
                ? "Hagamos espacio para tu sonrisa."
                : "Consulta tu cita"
            }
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
                Tu código privado permite consultar o cancelar la cita.
                Compártelo únicamente con quien deba gestionarla.
              </p>
              <p>
                Para corregir o solicitar la eliminación de tus datos,
                comunícate al <a href="tel:+525535844156">55 3584 4156</a> o
                acude al consultorio en Calle Cuauhtémoc 10, Santa María
                Nativitas, Naucalpan.
              </p>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
}
