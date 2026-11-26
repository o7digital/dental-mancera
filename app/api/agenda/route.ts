import { env } from "cloudflare:workers";
import {
  services,
  periods,
  validDay,
  validSlot,
  today,
  lastDay,
  type Appointment,
} from "@/lib/dental";
export const dynamic = "force-dynamic";
const publicFields = "ref,service,day,period,slot,status";
const db = () => {
  if (!env.DB) throw Error("database");
  return env.DB;
};
const reply = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
const fail = (error: string, status = 400) => reply({ error }, status);
function staff(req: Request) {
  const admin = (env as Cloudflare.Env & { CLINIC_ADMIN_EMAIL?: string })
    .CLINIC_ADMIN_EMAIL;
  return (
    !!admin &&
    !!req.headers.get("oai-authenticated-user-id") &&
    req.headers.get("oai-authenticated-user-email")?.toLowerCase() ===
      admin.toLowerCase()
  );
}
async function listSlots() {
  const result = await db()
    .prepare(
      "SELECT slot FROM slots WHERE slot >= ? AND NOT EXISTS (SELECT 1 FROM appointments a WHERE a.slot=slots.slot AND a.status='confirmed') ORDER BY slot",
    )
    .bind(today())
    .all<{ slot: string }>();
  return result.results.map((row) => row.slot).filter(validSlot);
}
export async function GET(req: Request) {
  try {
    if (new URL(req.url).searchParams.has("staff")) {
      if (!staff(req)) return fail("Acceso exclusivo del consultorio.", 403);
      const slots = await listSlots();
      const result = await db()
        .prepare(
          "SELECT " +
            publicFields +
            ",name,phone FROM appointments WHERE day >= ? OR status='pending' ORDER BY day,created",
        )
        .bind(today())
        .all<Appointment>();
      return reply({ slots, appointments: result.results });
    }
    return reply({ slots: await listSlots() });
  } catch {
    return fail("La agenda no está disponible en este momento.", 503);
  }
}
async function digest(value: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
export async function POST(req: Request) {
  const origin = req.headers.get("Origin");
  if (origin && new URL(req.url).host !== new URL(origin).host)
    return fail("Origen no permitido.", 403);
  if (!req.headers.get("content-type")?.includes("application/json"))
    return fail("Formato no válido.", 415);
  const raw = await req.text();
  if (raw.length > 3500) return fail("Solicitud demasiado larga.", 413);
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return fail("Solicitud no válida.");
  }
  if (!data || typeof data !== "object") return fail("Solicitud no válida.");
  const { action, slot, ref } = data;
  try {
    if (["open", "close", "confirm", "decline"].includes(action)) {
      if (!staff(req)) return fail("Acceso exclusivo del consultorio.", 403);
      if (action !== "decline" && !validSlot(slot))
        return fail("Elige un horario futuro, en hora o media hora.");
      if (action === "open")
        await db()
          .prepare("INSERT OR IGNORE INTO slots(slot) VALUES (?)")
          .bind(slot)
          .run();
      if (action === "close")
        await db()
          .prepare(
            "DELETE FROM slots WHERE slot=? AND NOT EXISTS (SELECT 1 FROM appointments WHERE slot=? AND status='confirmed')",
          )
          .bind(slot, slot)
          .run();
      if (action === "confirm") {
        const update = await db()
          .prepare(
            "UPDATE appointments SET status='confirmed', day=?, slot=? WHERE ref=? AND status='pending' AND EXISTS (SELECT 1 FROM slots WHERE slot=?) AND NOT EXISTS (SELECT 1 FROM appointments WHERE slot=? AND status='confirmed')",
          )
          .bind(slot.slice(0, 10), slot, ref, slot, slot)
          .run();
        if (!update.meta.changes)
          return fail("La solicitud o el horario ya cambió.", 409);
      }
      if (action === "decline") {
        const update = await db()
          .prepare(
            "UPDATE appointments SET status='cancelled' WHERE ref=? AND status IN ('pending','confirmed')",
          )
          .bind(ref)
          .run();
        if (!update.meta.changes) return fail("La cita ya cambió.", 409);
      }
      return reply({ ok: true });
    }
    if (typeof data.key !== "string" || !/^[a-f0-9]{32}$/.test(data.key))
      return fail("El código de consulta no es válido.");
    const secret = await digest(data.key);
    const find = () =>
      db()
        .prepare("SELECT " + publicFields + " FROM appointments WHERE secret=?")
        .bind(secret)
        .first<Appointment>();
    if (action === "lookup" || action === "cancel") {
      if (action === "cancel")
        await db()
          .prepare(
            "UPDATE appointments SET status='cancelled' WHERE secret=? AND status IN ('pending','confirmed')",
          )
          .bind(secret)
          .run();
      const appointment = await find();
      return appointment
        ? reply({ appointment })
        : fail("No encontramos una cita con ese código.", 404);
    }
    if (action !== "book") return fail("Operación no válida.");
    const existing = await find();
    if (existing) return reply({ appointment: existing });
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const phone =
      typeof data.phone === "string" ? data.phone.replace(/[^0-9]/g, "") : "";
    if (
      !name ||
      name.length > 90 ||
      !/^\d{10,15}$/.test(phone) ||
      !services.includes(data.service) ||
      data.consent !== true
    )
      return fail("Revisa tu nombre, teléfono, servicio y consentimiento.");
    const exact = typeof slot === "string" && slot.length > 0;
    const day = exact ? slot.slice(0, 10) : data.day;
    if (!validDay(day))
      return fail("Elige una fecha entre " + today() + " y " + lastDay() + ".");
    if (
      (exact && !validSlot(slot)) ||
      (!exact && !periods.includes(data.period))
    )
      return fail("Selecciona un horario válido.");
    const refCode = "DM-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const status = exact ? "confirmed" : "pending";
    const statement =
      "INSERT OR IGNORE INTO appointments (ref,secret,name,phone,service,day,period,slot,status,created) SELECT ?,?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM appointments WHERE phone=? AND day>=? AND status IN ('pending','confirmed'))<5" +
      (exact
        ? " AND EXISTS (SELECT 1 FROM slots WHERE slot=?) AND NOT EXISTS (SELECT 1 FROM appointments WHERE slot=? AND status='confirmed')"
        : "");
    const args = [
      refCode,
      secret,
      name,
      phone,
      data.service,
      day,
      exact ? "" : data.period,
      exact ? slot : null,
      status,
      new Date().toISOString(),
      phone,
      today(),
    ];
    if (exact) args.push(slot, slot);
    await db()
      .prepare(statement)
      .bind(...args)
      .run();
    const appointment = await find();
    if (!appointment)
      return fail(
        "No se pudo apartar la cita. Actualiza los horarios o contacta al consultorio por WhatsApp.",
        409,
      );
    return reply({ appointment }, 201);
  } catch {
    return fail(
      "No se pudo actualizar la agenda. Intenta de nuevo o escríbenos por WhatsApp.",
      503,
    );
  }
}
