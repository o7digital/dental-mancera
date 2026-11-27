import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";

const service = "Limpieza dental (profilaxis)";
const key = () => randomBytes(16).toString("hex");
const clinicHeaders = () => ({
  Authorization: "Basic " + Buffer.from(`consultorio:${process.env.E2E_CLINIC_PASSWORD || "dental-mancera-local-test-password"}`).toString("base64"),
});

function futureDay(offset: number) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(Date.now() + offset * 86_400_000));
}

async function post(context: BrowserContext, data: Record<string, unknown>) {
  return context.request.post("/api/agenda", { data });
}

async function signIn(page: Page) {
  await page.goto("/consultorio");
  await expect(page.getByRole("button", { name: "Publicar horario", exact: true })).toBeVisible();
}

async function publish(page: Page, slot: string) {
  await page.getByLabel("Fecha", { exact: true }).fill(slot.slice(0, 10));
  await page.getByRole("combobox", { name: "Hora de inicio", exact: true }).selectOption(slot.slice(11));
  if ((page.viewportSize()?.width || 1440) <= 730) {
    const dateField = await page.getByLabel("Fecha", { exact: true }).boundingBox();
    expect(dateField?.width).toBeGreaterThanOrEqual(200);
  }
  const response = page.waitForResponse((result) => result.url().endsWith("/api/agenda") && result.request().method() === "POST");
  await page.getByRole("button", { name: "Publicar horario", exact: true }).click();
  expect((await response).status()).toBe(200);
  await expect(page.getByRole("status")).toHaveText("Horario publicado.");
}

async function patientDetails(page: Page, name: string, phone: string) {
  await page.getByLabel("Nombre del paciente", { exact: true }).fill(name);
  await page.getByLabel("Teléfono de contacto", { exact: true }).fill(phone);
  await page.getByRole("checkbox").check();
}

async function cancel(page: Page) {
  await page.getByRole("button", { name: "Cancelar mi cita", exact: true }).click();
  await page.getByRole("button", { name: "Sí, cancelar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Cita cancelada", exact: true })).toBeVisible();
}

async function noOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    width: window.innerWidth,
    document: document.documentElement.scrollWidth,
    dialogs: [...document.querySelectorAll("dialog[open]")].map((dialog) => ({
      width: dialog.clientWidth, content: dialog.scrollWidth,
    })),
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.width);
  for (const dialog of dimensions.dialogs) {
    expect(dialog.content).toBeLessThanOrEqual(dialog.width + 1);
  }
}

test("catalogue, demande, confirmation du cabinet, suivi privé et annulation", async ({ page, browser, baseURL }, info) => {
  const slot = `${futureDay(info.project.name === "mobile" ? 3 : 1)}T10:00`;
  const name = `Paciente ficticio Codex ${info.project.name} ${randomBytes(3).toString("hex")}`;
  const staff = await browser.newContext({ baseURL, viewport: page.viewportSize(), extraHTTPHeaders: clinicHeaders() });
  const freshPatient = await browser.newContext({ baseURL, viewport: page.viewportSize() });
  const admin = await staff.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  admin.on("pageerror", (error) => errors.push(error.message));
  let secret = "";
  try {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Una sonrisa");
    await noOverflow(page);
    await page.screenshot({ path: `outputs/home-${info.project.name}.png`, fullPage: true });
    if (info.project.name === "mobile") {
      await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
      await expect(page.getByRole("navigation", { name: "Navegación principal" })).toBeVisible();
      await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Nuestros cuidados", exact: true }).click();
      await expect(page.locator("#mobile-menu")).toBeHidden();
    }
    await expect(page.getByRole("link", { name: "Hablemos", exact: true })).toHaveAttribute("href", "https://wa.me/525535844156");
    await expect(page.getByRole("link", { name: "Cómo llegar", exact: true })).toHaveAttribute("href", /maps\.app\.goo\.gl\//);
    await page.getByRole("button", { name: "Ver todos los servicios", exact: true }).click();
    await expect(page.locator("dialog .service-row")).toHaveCount(29);
    await page.getByRole("textbox", { name: "Buscar un servicio", exact: true }).fill("limpieza");
    await expect(page.locator("dialog .service-row")).toHaveCount(1);
    await page.getByRole("button", { name: `Agendar ${service}`, exact: true }).click();
    await expect(page.getByRole("combobox", { name: "Servicio", exact: true })).toHaveValue(service);
    await expect(page.getByRole("status")).toHaveCount(0);
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    if (await page.getByRole("button", { name: "Proponer otra fecha", exact: true }).count()) {
      await page.getByRole("button", { name: "Proponer otra fecha", exact: true }).click();
    }
    await page.getByLabel("Fecha preferida", { exact: true }).fill(slot.slice(0, 10));
    await page.getByRole("combobox", { name: "Horario preferido", exact: true }).selectOption("Por la mañana");
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await patientDetails(page, name, "5550000101");
    await noOverflow(page);
    await page.screenshot({ path: `outputs/booking-${info.project.name}.png` });
    await page.getByRole("button", { name: "Enviar solicitud de cita", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Pendiente de confirmación", exact: true })).toBeVisible();
    secret = await page.getByLabel("Tu código privado", { exact: true }).inputValue();
    expect(secret).toMatch(/^[a-f0-9]{32}$/);

    await signIn(admin);
    await publish(admin, slot);
    const row = admin.locator(".admin-item").filter({ hasText: name });
    await expect(row).toContainText(service);
    await row.getByRole("combobox").selectOption(slot);
    await row.getByRole("button", { name: "Confirmar cita", exact: true }).click();
    await expect(admin.getByRole("status")).toContainText("Cita confirmada.");
    await admin.getByRole("button", { name: "Confirmadas", exact: true }).click();
    await expect(row).toContainText("Cita confirmada");
    await noOverflow(admin);
    await admin.screenshot({ path: `outputs/consultorio-${info.project.name}.png`, fullPage: true });

    const tracking = await freshPatient.newPage();
    tracking.on("pageerror", (error) => errors.push(error.message));
    await tracking.goto(`/#cita=${secret}`);
    await expect(tracking.getByRole("heading", { name: "Cita confirmada", exact: true })).toBeVisible();
    await expect(tracking.locator(".summary")).toContainText("10:00");
    await expect(tracking.locator(".summary")).toContainText(service);
    await tracking.screenshot({ path: `outputs/confirmed-${info.project.name}.png` });
    const lookup = await post(freshPatient, { action: "lookup", key: secret });
    expect(lookup.status()).toBe(200);
    const receipt = (await lookup.json()).appointment;
    expect(receipt).toMatchObject({ day: slot.slice(0, 10), slot, status: "confirmed" });
    for (const field of ["name", "phone", "secret", "created"]) expect(receipt).not.toHaveProperty(field);
    await cancel(tracking);
    expect((await (await freshPatient.request.get("/api/agenda")).json()).slots).toContain(slot);
    await admin.getByRole("button", { name: "Actualizar", exact: true }).click();
    await admin.getByRole("button", { name: "Canceladas", exact: true }).click();
    await expect(row).toContainText("Cita cancelada");
    expect(errors).toEqual([]);
  } finally {
    if (secret) await post(staff, { action: "cancel", key: secret });
    await post(staff, { action: "close", slot });
    await staff.close();
    await freshPatient.close();
  }
});

test("deux patients réservent simultanément : une seule confirmation", async ({ browser, baseURL }, info) => {
  const slot = `${futureDay(info.project.name === "mobile" ? 4 : 2)}T11:30`;
  const staff = await browser.newContext({ baseURL, extraHTTPHeaders: clinicHeaders() });
  const admin = await staff.newPage();
  const patients = await Promise.all([0, 1].map(() => browser.newContext({ baseURL, viewport: info.project.use.viewport })));
  const secrets: string[] = [];
  try {
    await signIn(admin);
    await publish(admin, slot);
    const pages = await Promise.all(patients.map((context) => context.newPage()));
    await Promise.all(pages.map(async (page, index) => {
      await page.goto("/#agendar");
      await page.getByRole("button", { name: "Continuar", exact: true }).click();
      await page.getByRole("combobox", { name: "Horario disponible", exact: true }).selectOption(slot);
      await page.getByRole("button", { name: "Continuar", exact: true }).click();
      await patientDetails(page, `Paciente ficticio concurrencia ${info.project.name} ${index}`, `555000020${index}`);
    }));
    const responses = pages.map((page) => page.waitForResponse((response) => response.url().endsWith("/api/agenda") && response.request().method() === "POST"));
    await Promise.all(pages.map((page) => page.getByRole("button", { name: "Reservar este horario", exact: true }).click()));
    const results = await Promise.all(responses);
    const statuses = results.map((result) => result.status());
    expect([...statuses].sort()).toEqual([201, 409]);
    const winner = statuses.indexOf(201);
    const loser = statuses.indexOf(409);
    await expect(pages[winner].getByRole("heading", { name: "Cita confirmada", exact: true })).toBeVisible();
    const secret = await pages[winner].getByLabel("Tu código privado", { exact: true }).inputValue();
    secrets.push(secret);
    await expect(pages[loser].getByRole("dialog").getByRole("alert")).toContainText("No se pudo apartar la cita");
    const agenda = await (await staff.request.get("/api/agenda?staff=1")).json();
    expect(agenda.appointments.filter((a: { slot: string; status: string }) => a.slot === slot && a.status === "confirmed")).toHaveLength(1);
    expect(agenda.slots).not.toContain(slot);
    await cancel(pages[winner]);
    expect((await (await patients[loser].request.get("/api/agenda")).json()).slots).toContain(slot);
    // Le même créneau peut être réservé à nouveau après l'annulation.
    const replacementKey = key();
    secrets.push(replacementKey);
    const replacement = await post(patients[loser], {
      action: "book", key: replacementKey, slot, service,
      name: "Paciente ficticio segunda reserva", phone: "5550000203", consent: true,
    });
    expect(replacement.status()).toBe(201);
    expect((await replacement.json()).appointment.status).toBe("confirmed");
  } finally {
    for (const secret of secrets) await post(staff, { action: "cancel", key: secret });
    await post(staff, { action: "close", slot });
    await Promise.all(patients.map((context) => context.close()));
    await staff.close();
  }
});

test("deux confirmations du cabinet ne peuvent occuper le même créneau", async ({ browser, context, baseURL }, info) => {
  const slot = `${futureDay(info.project.name === "mobile" ? 7 : 6)}T14:00`;
  const staff = await browser.newContext({ baseURL, extraHTTPHeaders: clinicHeaders() });
  const secrets = [key(), key()];
  try {
    expect((await post(staff, { action: "open", slot })).status()).toBe(200);
    const refs = await Promise.all(secrets.map(async (secret, index) => {
      const response = await post(context, {
        action: "book", key: secret, service, day: slot.slice(0, 10),
        period: "Sin preferencia", name: `Paciente ficticio confirmacion ${index}`,
        phone: `555000040${index}`, consent: true,
      });
      expect(response.status()).toBe(201);
      return (await response.json()).appointment.ref;
    }));
    const results = await Promise.all(refs.map((ref) => post(staff, { action: "confirm", slot, ref })));
    expect(results.map((response) => response.status()).sort()).toEqual([200, 409]);
    const agenda = await (await staff.request.get("/api/agenda?staff=1")).json();
    expect(agenda.appointments.filter((a: { slot: string; status: string }) => a.slot === slot && a.status === "confirmed")).toHaveLength(1);
  } finally {
    for (const secret of secrets) await post(context, { action: "cancel", key: secret });
    await post(staff, { action: "close", slot });
    await staff.close();
  }
});

test("code privé incorrect et accès anonyme au cabinet refusés", async ({ page, context }, info) => {
  const clinic = await page.goto("/consultorio");
  expect(clinic?.status()).toBe(401);
  await expect(page.locator("body")).toContainText("Acceso exclusivo del consultorio.");
  await expect(page.getByRole("button", { name: "Publicar horario", exact: true })).toHaveCount(0);
  expect((await context.request.get("/api/agenda?staff=1")).status()).toBe(403);
  const slot = `${futureDay(5)}T12:00`;
  for (const action of ["open", "close", "confirm", "decline"]) {
    expect((await post(context, { action, slot, ref: "DM-FICTICIO" })).status()).toBe(403);
  }
  const forged = await context.request.get("/api/agenda?staff=1", { headers: {
    "oai-authenticated-user-id": "local_seedy", "oai-authenticated-user-email": "seedy@sites.test",
  } });
  expect(forged.status()).toBe(403);
  await page.goto(`/#cita=${"0".repeat(32)}`);
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText("No encontramos una cita con ese código.");
  await page.getByLabel("Código de consulta", { exact: true }).fill("invalido");
  await page.getByRole("dialog").getByRole("button", { name: "Consultar mi cita", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText("El código de consulta no es válido.");
  await noOverflow(page);
  await page.screenshot({ path: `outputs/invalid-code-${info.project.name}.png` });
});
