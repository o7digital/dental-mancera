export const maps = "https://maps.app.goo.gl/oQUJU6i9Vs1CRa4B9?g_st=ic";
export const whatsapp = "https://wa.me/525535844156";
export const doctoralia = "https://www.doctoralia.com.mx/perfil/nelly-mancera";

export const categories = [
  {
    id: "consulta",
    title: "Consulta y prevención",
    image: "consulta",
    color: "blue",
    detail: "Revisión, limpieza y cuidado diario.",
    items: [
      ["Primera consulta", "Desde $50"],
      ["Consulta de seguimiento", "Desde $50"],
      ["Consulta en línea", ""],
      ["Higiene bucodental", ""],
      ["Limpieza dental (profilaxis)", "$500"],
      ["Prevención en salud bucal", ""],
    ],
  },
  {
    id: "restauracion",
    title: "Restauración dental",
    image: "restauracion",
    color: "mint",
    detail: "Opciones para reparar y conservar dientes.",
    items: [
      ["Resinas dentales", ""],
      ["Reconstrucción dental", ""],
      ["Coronas estéticas", ""],
      ["Endopostes de fibra de vidrio", ""],
      ["Tratamiento de conductos", ""],
      ["Endodoncia", ""],
      ["Pulpectomía y pulpotomía", ""],
    ],
  },
  {
    id: "ortodoncia",
    title: "Ortodoncia",
    image: "ortodoncia",
    color: "lilac",
    detail: "Alineación de los dientes y mordida.",
    items: [
      ["Ortodoncia convencional", ""],
      ["Brackets de cerámica", "Desde $2,000"],
      ["Guardas gnatológicas", ""],
    ],
  },
  {
    id: "estetica",
    title: "Estética dental",
    image: "estetica",
    color: "peach",
    detail: "Color y forma de tu sonrisa.",
    items: [
      ["Blanqueamiento dental", "Desde $1,500"],
      ["Carillas de porcelana", "Desde $2,000"],
      ["Diseño de sonrisa", ""],
    ],
  },
  {
    id: "encias",
    title: "Cuidado de encías",
    image: "",
    color: "mint",
    detail: "Valoración y tratamiento de las encías.",
    items: [
      ["Curetaje", ""],
      ["Gingivectomía", ""],
      ["Gingivoplastia", ""],
    ],
  },
  {
    id: "cirugia",
    title: "Cirugía e implantes",
    image: "",
    color: "peach",
    detail: "Extracciones y opciones para reponer piezas.",
    items: [
      ["Extracción dental (exodoncia)", "Desde $500"],
      ["Extracción de cordal incluido", ""],
      ["Extracción de muelas del juicio", ""],
      ["Extracción de otras piezas dentarias", ""],
      ["Frenectomía lingual o labial", ""],
      ["Desbridamiento y drenaje de absceso", ""],
      ["Implante dental", ""],
    ],
  },
];
export const services = categories.flatMap((group) =>
  group.items.map((item) => item[0]),
);
export const periods = ["Sin preferencia", "Por la mañana", "Por la tarde"];
export function dateISO(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value;
  return [part("year"), part("month"), part("day")].join("-");
}
export const today = () => dateISO(new Date());
export const lastDay = () => dateISO(new Date(Date.now() + 90 * 86400000));
export function formatDay(day: string) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(day + "T12:00:00Z"));
}
export function validDay(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(value) ||
    value < today() ||
    value > lastDay()
  )
    return false;
  const date = new Date(value + "T12:00:00Z");
  return !isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
export function validSlot(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):(?:00|30)$/.test(value) ||
    !validDay(value.slice(0, 10))
  )
    return false;
  const now = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Mexico_City",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
  return value > today() + "T" + now;
}
export type Appointment = {
  ref: string;
  name?: string;
  phone?: string;
  service: string;
  day: string;
  period: string;
  slot: string | null;
  status: "pending" | "confirmed" | "cancelled";
};
export const statusText = {
  pending: "Pendiente de confirmación",
  confirmed: "Cita confirmada",
  cancelled: "Cita cancelada",
};
export type Agenda = { slots: string[]; appointments: Appointment[] };
