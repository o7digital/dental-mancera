import { test, expect, type Page } from "@playwright/test";

async function noOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
}

async function next(page: Page) {
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
}

async function preferredDate(page: Page) {
  if (
    await page
      .getByRole("button", { name: "Proponer otra fecha", exact: true })
      .count()
  ) {
    await page
      .getByRole("button", { name: "Proponer otra fecha", exact: true })
      .click();
  }
  const field = page.getByLabel("Fecha preferida", { exact: true });
  const day = await field.getAttribute("min");
  await field.fill(day!);
  await page
    .getByRole("combobox", { name: "Horario preferido", exact: true })
    .selectOption("Por la tarde");
  return day;
}

test("design fourni, photos et polices à cinq largeurs, menu, FAQ et filtres", async ({
  page,
}, info) => {
  const widths =
    info.project.name === "desktop" ? [1440, 1024, 768] : [390, 360];
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  for (const width of widths) {
    await page.setViewportSize({ width, height: width > 600 ? 1000 : 844 });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Una sonrisa.Muchas razonespara cuidarla.",
    );
    await expect(page.locator(".dm-care-card")).toHaveCount(3);
    for (const img of await page.locator(".dm-site img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          img.evaluate(
            (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
          ),
        )
        .toBe(true);
    }
    expect(
      await page.evaluate(
        () =>
          document.fonts.check("16px DM") &&
          document.fonts.check("16px Instrument"),
      ),
    ).toBe(true);
    await noOverflow(page);
    const footer = page.getByRole("link", {
      name: "Acceso al consultorio",
      exact: true,
    });
    await footer.scrollIntoViewIfNeeded();
    if (width <= 600) {
      await expect(page.locator(".dm-mobile-cta")).toBeVisible();
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      const linkBox = await footer.boundingBox();
      const barBox = await page.locator(".dm-mobile-cta").boundingBox();
      expect(linkBox!.y + linkBox!.height).toBeLessThanOrEqual(barBox!.y);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: `outputs/design-${width}.png`,
      fullPage: true,
    });
  }
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
    await expect(
      page.getByRole("navigation", { name: "Navegación principal" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-menu")).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Abrir menú", exact: true }),
    ).toBeFocused();
  }
  await page
    .getByText("¿Mi cita queda confirmada al solicitarla?", { exact: true })
    .click();
  await expect(page.locator("details[open]")).toContainText("pendiente");
  await expect(page.locator("details[open]")).toContainText(
    "horario publicado",
  );
  await expect(page.locator(".dm-site")).not.toContainText("demostración");
  await page.getByRole("button", { name: /ESTÉTICA Y ARMONÍA/ }).click();
  await expect(page.locator("dialog .service-row")).toHaveCount(6);
  await page.getByRole("button", { name: "Todos", exact: true }).click();
  await expect(page.locator("dialog .service-row")).toHaveCount(29);
  await page
    .getByRole("textbox", { name: "Buscar un servicio", exact: true })
    .fill("zzzzzzz");
  await expect(page.getByRole("dialog")).toContainText(
    "No encontramos ese servicio",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("étapes de réservation, retour, validations et erreur réseau sans faux succès", async ({
  page,
}) => {
  await page.goto("/#agendar");
  await page
    .getByRole("combobox", { name: "Servicio", exact: true })
    .selectOption("Limpieza dental (profilaxis)");
  await next(page);
  const day = await preferredDate(page);
  const date = page.getByLabel("Fecha preferida", { exact: true });
  await date.fill("2000-01-01");
  await next(page);
  await expect(date).toBeVisible();
  expect(
    await date.evaluate((el: HTMLInputElement) => el.validity.rangeUnderflow),
  ).toBe(true);
  await date.fill(day!);
  await next(page);
  await page
    .getByLabel("Nombre del paciente", { exact: true })
    .fill("Paciente ficticio validación");
  await page.getByLabel("Teléfono de contacto", { exact: true }).fill("123");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Enviar solicitud de cita", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "10 a 15 dígitos",
  );
  await page.getByRole("button", { name: "Volver", exact: true }).click();
  await expect(page.getByLabel("Fecha preferida", { exact: true })).toHaveValue(
    day!,
  );
  await expect(
    page.getByRole("combobox", { name: "Horario preferido", exact: true }),
  ).toHaveValue("Por la tarde");
  await next(page);
  await expect(
    page.getByLabel("Nombre del paciente", { exact: true }),
  ).toHaveValue("Paciente ficticio validación");
  await page
    .getByRole("button", { name: "Cambiar servicio", exact: true })
    .click();
  await page
    .getByRole("combobox", { name: "Servicio", exact: true })
    .selectOption("Primera consulta");
  await next(page);
  await next(page);
  await expect(page.locator(".booking-review")).toContainText(
    "Primera consulta",
  );
  await page
    .getByLabel("Teléfono de contacto", { exact: true })
    .fill("5550000999");
  let submissions = 0;
  await page.route("**/api/agenda", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    submissions++;
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        error: "La agenda no está disponible en este momento.",
      }),
    });
  });
  await page
    .getByRole("button", { name: "Enviar solicitud de cita", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Guardando…", exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "La agenda no está disponible",
  );
  await expect(
    page.getByRole("heading", { name: "Cita confirmada", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByLabel("Tu código privado", { exact: true }),
  ).toHaveCount(0);
  expect(submissions).toBe(1);
  await noOverflow(page);
});
