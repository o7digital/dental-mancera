"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CalendarCheck,
  CalendarDays,
  Copy,
  MessageCircle,
  Search,
  Check,
} from "lucide-react";
import {
  categories,
  periods,
  today,
  lastDay,
  formatDay,
  validDay,
  validSlot,
  whatsapp,
  statusText,
  type Appointment,
} from "@/lib/dental";
import { agenda, message } from "./shared";
type RecordView = { appointment: Appointment; key: string };
function code() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function Receipt({
  entry,
  update,
}: {
  entry: RecordView;
  update: (r: RecordView) => void;
}) {
  const a = entry.appointment;
  const [copied, setCopied] = useState(false),
    [confirm, setConfirm] = useState(false),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const link =
    typeof window !== "undefined"
      ? window.location.origin + "/#cita=" + entry.key
      : "";
  const sendText =
    a.status === "pending"
      ? "Hola, envié la solicitud " +
        a.ref +
        " y quisiera confirmar mi horario."
      : "Hola, tengo una pregunta sobre mi cita " + a.ref + ".";
  return (
    <div className="receipt">
      <span className="receipt-icon">
        <CalendarCheck />
      </span>
      <h3>{statusText[a.status]}</h3>
      <p>
        {a.status === "pending"
          ? "El consultorio revisará tu fecha preferida. Puedes consultar la respuesta aquí o escribir por WhatsApp con tu folio."
          : a.status === "confirmed"
            ? "Tu horario está reservado en la agenda del consultorio."
            : "Este folio ya no tiene una cita activa."}
      </p>
      <dl className="summary">
        <div>
          <dt>Servicio</dt>
          <dd>{a.service}</dd>
        </div>
        <div>
          <dt>{a.status === "pending" ? "Preferencia" : "Fecha"}</dt>
          <dd>
            {formatDay(a.day)} · {a.slot ? a.slot.slice(11) : a.period}
          </dd>
        </div>
        <div>
          <dt>Folio</dt>
          <dd>{a.ref}</dd>
        </div>
      </dl>
      <label className="field">
        Tu código privado
        <input readOnly value={entry.key} onFocus={(e) => e.target.select()} />
      </label>
      <p className="hint">
        Guarda este código para revisar tu cita desde otro dispositivo.
      </p>
      <div className="action-row">
        <button
          className="btn outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setCopied(true);
            } catch {
              setErr("Copia el código de arriba para consultar tu cita.");
            }
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Enlace copiado" : "Copiar enlace"}
        </button>
        <a
          className="btn primary"
          href={whatsapp + "?text=" + encodeURIComponent(sendText)}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle />
          WhatsApp
        </a>
      </div>
      {a.status !== "cancelled" &&
        (!confirm ? (
          <button className="text-btn danger" onClick={() => setConfirm(true)}>
            Cancelar mi cita
          </button>
        ) : (
          <div className="notice">
            <p>¿Quieres cancelar esta cita?</p>
            <div className="action-row">
              <button
                className="btn outline"
                disabled={busy}
                onClick={() => setConfirm(false)}
              >
                Conservar cita
              </button>
              <button
                className="btn primary"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const r = await agenda({
                      action: "cancel",
                      key: entry.key,
                    });
                    update({ ...entry, appointment: r.appointment });
                    setConfirm(false);
                  } catch (e) {
                    setErr(message(e));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Sí, cancelar
              </button>
            </div>
          </div>
        ))}
      {err && (
        <p role="alert" className="error">
          {err}
        </p>
      )}
    </div>
  );
}
export default function Booking({
  service = "Primera consulta",
  lookup = false,
  initialKey = "",
}: {
  service?: string;
  lookup?: boolean;
  initialKey?: string;
}) {
  const [entry, setEntry] = useState<RecordView | null>(null),
    [step, setStep] = useState(0),
    [slots, setSlots] = useState<string[]>([]),
    [loading, setLoading] = useState(!lookup),
    [offline, setOffline] = useState(false),
    [slot, setSlot] = useState(""),
    [kind, setKind] = useState<"preferred" | "exact">("preferred");
  const [selected, setSelected] = useState(service),
    [day, setDay] = useState(""),
    [period, setPeriod] = useState(periods[0]),
    [name, setName] = useState(""),
    [phone, setPhone] = useState(""),
    [ok, setOk] = useState(false),
    [secret, setSecret] = useState(""),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!lookup && !entry) stepHeading.current?.focus();
  }, [step, lookup, entry]);
  useEffect(() => {
    let live = true;
    if (lookup) {
      let saved = initialKey;
      try {
        saved ||= localStorage.getItem("dental-last-code") || "";
      } catch {}
      setSecret(saved);
      if (saved) {
        setBusy(true);
        agenda({ action: "lookup", key: saved })
          .then((r) => {
            if (live) setEntry({ appointment: r.appointment, key: saved });
          })
          .catch((e) => {
            if (live) setErr(message(e));
          })
          .finally(() => {
            if (live) setBusy(false);
          });
      }
    } else {
      setSecret(code());
      agenda()
        .then((r) => {
          if (live) {
            setSlots(r.slots);
            if (r.slots.length) {
              setKind("exact");
              setSlot(r.slots[0]);
            }
          }
        })
        .catch(() => {
          if (live) setOffline(true);
        })
        .finally(() => {
          if (live) setLoading(false);
        });
    }
    return () => {
      live = false;
    };
  }, [lookup, initialKey]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!lookup && step < 2) {
      setErr("");
      setStep(step + 1);
      return;
    }
    if (!lookup) {
      if (kind === "preferred" ? !validDay(day) : !validSlot(slot)) {
        setErr("Selecciona una fecha y un horario válidos.");
        setStep(1);
        return;
      }
      if (!name.trim() || !/^\d{10,15}$/.test(phone.replace(/[^0-9]/g, ""))) {
        setErr("Revisa tu nombre y escribe un teléfono de 10 a 15 dígitos.");
        return;
      }
    }
    setBusy(true);
    setErr("");
    try {
      const r = lookup
        ? await agenda({ action: "lookup", key: secret.trim().toLowerCase() })
        : await agenda({
            action: "book",
            key: secret,
            slot: kind === "exact" ? slot : "",
            day,
            period,
            service: selected,
            name,
            phone,
            consent: ok,
          });
      const k = secret.trim().toLowerCase();
      setEntry({ appointment: r.appointment, key: k });
      try {
        localStorage.setItem("dental-last-code", k);
      } catch {}
    } catch (e) {
      setErr(message(e));
      if (!lookup) {
        try {
          const r = await agenda();
          setSlots(r.slots);
          if (!r.slots.includes(slot)) {
            setSlot(r.slots[0] || "");
            if (!r.slots.length) setKind("preferred");
            if (kind === "exact") setStep(1);
          }
        } catch {
          setOffline(true);
        }
      }
    } finally {
      setBusy(false);
    }
  }
  if (entry)
    return (
      <div className="modal-body">
        <Receipt entry={entry} update={setEntry} />
        {lookup && (
          <button
            className="text-btn"
            onClick={() => {
              setEntry(null);
              setSecret("");
              setErr("");
            }}
          >
            Consultar otro código
          </button>
        )}
      </div>
    );
  if (lookup)
    return (
      <form className="modal-body form" onSubmit={submit}>
        <p>Escribe el código privado que recibiste al solicitar tu cita.</p>
        <label className="field">
          Código de consulta
          <input
            required
            value={secret}
            autoCapitalize="none"
            onChange={(e) => setSecret(e.target.value)}
            maxLength={40}
            placeholder="Código privado"
          />
        </label>
        {err && (
          <p role="alert" className="error">
            {err}
          </p>
        )}
        <button className="btn primary" disabled={busy}>
          <Search />
          {busy ? "Consultando…" : "Consultar mi cita"}
        </button>
      </form>
    );
  return (
    <form className="modal-body form" onSubmit={submit}>
      <ol className="booking-steps" aria-label="Pasos de tu cita">
        {["Motivo", "Tu momento", "Tus datos"].map((label, index) => (
          <li key={label} aria-current={step === index ? "step" : undefined}>
            {label}
          </li>
        ))}
      </ol>
      <h3 ref={stepHeading} tabIndex={-1} className="booking-step-heading">
        {
          [
            "¿Cómo podemos ayudarte?",
            "¿Qué día te viene bien?",
            "¿Cómo te contactamos?",
          ][step]
        }
      </h3>
      {step === 0 && (
        <>
          <p className="intro">
            Si no sabes qué elegir, una primera consulta es un buen comienzo.
          </p>
          <label className="field">
            Servicio
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              {categories.map((g) => (
                <optgroup key={g.id} label={g.title}>
                  {g.items.map(([s]) => (
                    <option key={s}>{s}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        </>
      )}
      {step === 1 && (
        <>
          {loading ? (
            <p role="status">Consultando la agenda…</p>
          ) : (
            <>
              {!!slots.length && (
                <div className="segmented">
                  <button
                    type="button"
                    aria-pressed={kind === "exact"}
                    onClick={() => setKind("exact")}
                  >
                    Horarios disponibles
                  </button>
                  <button
                    type="button"
                    aria-pressed={kind === "preferred"}
                    onClick={() => setKind("preferred")}
                  >
                    Proponer otra fecha
                  </button>
                </div>
              )}
              {kind === "exact" && slots.length ? (
                <>
                  <p className="notice">
                    Este horario se reserva al completar tus datos. Verás la
                    confirmación si sigue disponible.
                  </p>
                  <label className="field">
                    Horario disponible
                    <select
                      value={slot}
                      onChange={(e) => setSlot(e.target.value)}
                    >
                      {slots.map((s) => (
                        <option key={s} value={s}>
                          {formatDay(s.slice(0, 10))} · {s.slice(11)}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              ) : (
                <>
                  <div className="notice">
                    Propón una fecha. Tu solicitud quedará pendiente hasta que
                    el consultorio confirme el horario.
                  </div>
                  <div className="form-grid">
                    <label className="field">
                      Fecha preferida
                      <input
                        name="requested-day"
                        required
                        type="date"
                        min={today()}
                        max={lastDay()}
                        value={day}
                        onChange={(e) => setDay(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Horario preferido
                      <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                      >
                        {periods.map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}
      {step === 2 && (
        <>
          <div className="booking-review">
            <strong>{selected}</strong>
            <span>
              {kind === "exact"
                ? `${formatDay(slot.slice(0, 10))} · ${slot.slice(11)}`
                : `${formatDay(day)} · ${period}`}
            </span>
            <span>
              {kind === "exact"
                ? "Horario disponible · se confirma al reservar"
                : "Preferencia · pendiente de confirmación del consultorio"}
            </span>
            <button
              className="text-btn"
              type="button"
              onClick={() => setStep(0)}
            >
              Cambiar servicio
            </button>
          </div>
          <div className="form-grid">
            <label className="field">
              Nombre del paciente
              <input
                autoComplete="name"
                required
                maxLength={90}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field">
              Teléfono de contacto
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="10 dígitos"
                required
                maxLength={22}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
          </div>
          <label className="consent">
            <input
              required
              type="checkbox"
              checked={ok}
              onChange={(e) => setOk(e.target.checked)}
            />
            Acepto que Dental Mancera utilice estos datos para gestionar mi cita
            y contactarme.
          </label>
        </>
      )}
      {err && (
        <p role="alert" className="error">
          {err}
        </p>
      )}
      {offline && (
        <p className="notice">
          No se pudo cargar la agenda. Puedes contactar directamente al
          consultorio por{" "}
          <a href={whatsapp} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          .
        </p>
      )}
      <div className="booking-controls">
        {step > 0 && (
          <button
            className="text-btn"
            type="button"
            disabled={busy}
            onClick={() => {
              setErr("");
              setStep(step - 1);
            }}
          >
            Volver
          </button>
        )}
        <button className="btn primary submit" disabled={busy || loading}>
          <CalendarDays />
          {busy
            ? "Guardando…"
            : step < 2
              ? "Continuar"
              : kind === "exact"
                ? "Reservar este horario"
                : "Enviar solicitud de cita"}
        </button>
      </div>
    </form>
  );
}
