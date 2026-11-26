import { query } from "@/db";
import { isClinicStaff } from "@/lib/clinic-auth";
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
  return isClinicStaff(req.headers);
}
async function listSlots() {
  const result = await query<{ slot: string }>(
    "SELECT slot FROM slots WHERE slot >= $1 AND NOT EXISTS (SELECT 1 FROM appointments a WHERE a.slot=slots.slot AND a.status='confirmed') ORDER BY slot",
    [today()],
  );
  return result.map((row) => row.slot).filter(validSlot);
}
export async function GET(req: Request) {
  try {
    if (new URL(req.url).searchParams.has("staff")) {
      if (!staff(req)) return fail("Acceso exclusivo del consultorio.", 403);
      const slots = await listSlots();
      const result = await query<Appointment>(
          "SELECT " +
            publicFields +
            ",name,phone FROM appointments WHERE day >= $1 OR status='pending' ORDER BY day,created",
          [today()],
        );
      return reply({ slots, appointments: result });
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
  try {
    if (origin && new URL(req.url).origin !== new URL(origin).origin)
      return fail("Origen no permitido.", 403);
  } catch {
    return fail("Origen no permitido.", 403);
  }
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
        await query("INSERT INTO slots(slot) VALUES ($1) ON CONFLICT DO NOTHING", [slot]);
      if (action === "close")
        await query(
          "DELETE FROM slots WHERE slot=$1 AND NOT EXISTS (SELECT 1 FROM appointments WHERE slot=$1 AND status='confirmed')",
          [slot],
        );
      if (action === "confirm") {
        const update = await query(
          "UPDATE appointments SET status='confirmed', day=$1, slot=$2 WHERE ref=$3 AND status='pending' AND EXISTS (SELECT 1 FROM slots WHERE slot=$2) AND NOT EXISTS (SELECT 1 FROM appointments WHERE slot=$2 AND status='confirmed') RETURNING ref",
          [slot.slice(0, 10), slot, ref],
        );
        if (!update.length)
          return fail("La solicitud o el horario ya cambió.", 409);
      }
      if (action === "decline") {
        const update = await query(
          "UPDATE appointments SET status='cancelled' WHERE ref=$1 AND status IN ('pending','confirmed') RETURNING ref",
          [ref],
        );
        if (!update.length) return fail("La cita ya cambió.", 409);
      }
      return reply({ ok: true });
    }
    if (typeof data.key !== "string" || !/^[a-f0-9]{32}$/.test(data.key))
      return fail("El código de consulta no es válido.");
    const secret = await digest(data.key);
    const find = async () => (await query<Appointment>(
      "SELECT " + publicFields + " FROM appointments WHERE secret=$1", [secret],
    ))[0];
    if (action === "lookup" || action === "cancel") {
      if (action === "cancel")
        await query(
          "UPDATE appointments SET status='cancelled' WHERE secret=$1 AND status IN ('pending','confirmed')",
          [secret],
        );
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
      "INSERT INTO appointments (ref,secret,name,phone,service,day,period,slot,status,created) SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10 WHERE (SELECT count(*) FROM appointments WHERE phone=$11 AND day>=$12 AND status IN ('pending','confirmed'))<5" +
      (exact
        ? " AND EXISTS (SELECT 1 FROM slots WHERE slot=$13) AND NOT EXISTS (SELECT 1 FROM appointments WHERE slot=$13 AND status='confirmed')"
        : "") + " ON CONFLICT DO NOTHING";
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
    if (exact) args.push(slot);
    await query(statement, args);
    const appointment = await find();
    if (!appointment)
      return fail(
        "No se pudo apartar la cita. Actualiza los horarios o contacta al consultorio por WhatsApp.",
        409,
      );
    return reply({ appointment }, 201);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "23505")
      return fail("La solicitud o el horario ya cambió.", 409);
    return fail(
      "No se pudo actualizar la agenda. Intenta de nuevo o escríbenos por WhatsApp.",
      503,
    );
  }
}
