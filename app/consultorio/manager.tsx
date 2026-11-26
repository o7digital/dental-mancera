"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import { agenda, message } from "../ui/shared";
import {
  formatDay,
  today,
  lastDay,
  type Agenda,
  type Appointment,
  statusText,
} from "@/lib/dental";
export default function Manager() {
  const [data, setData] = useState<Agenda>({ slots: [], appointments: [] }),
    [err, setErr] = useState(""),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [ready, setReady] = useState(false);
  const [pick, setPick] = useState<Record<string, string>>({}),
    [cancel, setCancel] = useState(""),
    [filter, setFilter] = useState("pending");
  const refreshVersion = useRef(0);
  async function refresh() {
    const version = ++refreshVersion.current;
    const latest = await agenda(undefined, true);
    if (version !== refreshVersion.current) return;
    setData(latest);
    setReady(true);
  }
  useEffect(() => {
    refresh().catch((e) => setErr(message(e)));
    return () => { refreshVersion.current++; };
  }, []);
  async function mutate(body: Record<string, unknown>, success: string) {
    setBusy(true);
    setErr("");
    setNote("");
    try {
      await agenda(body);
      await refresh();
      setNote(success);
      setCancel("");
    } catch (e) {
      setErr(message(e));
    } finally {
      setBusy(false);
    }
  }
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = new FormData(e.currentTarget);
    mutate(
      { action: "open", slot: input.get("slot-day") + "T" + input.get("slot-hour") },
      "Horario publicado.",
    );
  }
  const view = data.appointments.filter(
    (a) => filter === "all" || filter === a.status,
  );
  const renderSlot = (s: string) =>
    formatDay(s.slice(0, 10)) + " · " + s.slice(11);
  return (
    <>
      <p>
        Publica los horarios que puedes atender. Cada espacio corresponde a una
        cita de 30 minutos, en hora de Ciudad de México.
      </p>
      {err && (
        <p role="alert" className="error">
          {err}
        </p>
      )}
      {note && (
        <p role="status" className="notice">
          {note}
        </p>
      )}
      <section className="admin-panel">
        <h2>Horarios disponibles</h2>
        <form className="admin-row" onSubmit={add}>
          <label className="field">
            Fecha
            <input
              name="slot-day"
              type="date"
              required
              min={today()}
              max={lastDay()}
            />
          </label>
          <label className="field">
            Hora de inicio
            <select name="slot-hour" defaultValue="10:00">
              {Array.from(
                { length: 48 },
                (_, i) =>
                  String(Math.floor(i / 2)).padStart(2, "0") +
                  ":" +
                  (i % 2 ? "30" : "00"),
              ).map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
          </label>
          <button className="btn primary" disabled={busy || !ready}>
            Publicar horario
          </button>
        </form>
        <div className="catalog-group">
          {data.slots.map((s) => (
            <div className="service-row" key={s}>
              <span>{renderSlot(s)}</span>
              <button
                className="text-btn"
                disabled={busy}
                onClick={() =>
                  mutate({ action: "close", slot: s }, "Horario retirado.")
                }
              >
                Retirar horario
              </button>
            </div>
          ))}
          {ready && !data.slots.length && (
            <p className="hint">Todavía no hay horarios publicados.</p>
          )}
        </div>
      </section>
      <section className="admin-panel">
        <h2>Citas y solicitudes</h2>
        <div className="chips">
          {[
            ["pending", "Pendientes"],
            ["confirmed", "Confirmadas"],
            ["cancelled", "Canceladas"],
            ["all", "Todas"],
          ].map(([v, l]) => (
            <button
              key={v}
              aria-pressed={v === filter}
              onClick={() => setFilter(v)}
            >
              {l}
            </button>
          ))}
          <button onClick={() => refresh().catch((e) => setErr(message(e)))}>
            Actualizar
          </button>
        </div>
        {!ready && !err && <p>Cargando agenda…</p>}
        {ready && !view.length && <p>No hay citas en esta vista.</p>}
        {view.map((a: Appointment) => (
          <article className="admin-item" key={a.ref}>
            <h3>
              {a.name} · {a.service}
            </h3>
            <p>
              {statusText[a.status]} · {a.ref}
            </p>
            <p>
              {formatDay(a.day)} · {a.slot ? a.slot.slice(11) : a.period}
            </p>
            <div className="action-row">
              <a
                className="inline-link"
                href={"tel:+" + (a.phone?.length === 10 ? "52" : "") + a.phone}
              >
                {a.phone}
              </a>
              <a
                className="inline-link"
                rel="noreferrer"
                target="_blank"
                href={
                  "https://wa.me/" +
                  (a.phone?.length === 10 ? "52" : "") +
                  a.phone
                }
              >
                Contactar por WhatsApp
              </a>
            </div>
            {a.status === "pending" &&
              (data.slots.length ? (
                <div className="admin-row">
                  <select
                    aria-label={"Horario para " + a.ref}
                    value={pick[a.ref] || ""}
                    onChange={(e) =>
                      setPick({ ...pick, [a.ref]: e.target.value })
                    }
                  >
                    <option value="">Selecciona un horario</option>
                    {data.slots.map((s) => (
                      <option key={s} value={s}>
                        {renderSlot(s)}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn primary"
                    disabled={!pick[a.ref] || busy}
                    onClick={() =>
                      mutate(
                        { action: "confirm", slot: pick[a.ref], ref: a.ref },
                        "Cita confirmada. El paciente puede consultar su folio.",
                      )
                    }
                  >
                    Confirmar cita
                  </button>
                </div>
              ) : (
                <p className="hint">
                  Publica un horario arriba para confirmar esta solicitud.
                </p>
              ))}
            {a.status !== "cancelled" && (
              <div className="admin-row">
                {cancel === a.ref ? (
                  <>
                    <span>¿Cancelar esta cita?</span>
                    <button className="text-btn" onClick={() => setCancel("")}>
                      Conservar
                    </button>
                    <button
                      className="text-btn danger"
                      disabled={busy}
                      onClick={() =>
                        mutate(
                          { action: "decline", ref: a.ref },
                          "Cita cancelada.",
                        )
                      }
                    >
                      Sí, cancelar
                    </button>
                  </>
                ) : (
                  <button
                    className="text-btn danger"
                    onClick={() => setCancel(a.ref)}
                  >
                    Cancelar cita
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </section>
    </>
  );
}
