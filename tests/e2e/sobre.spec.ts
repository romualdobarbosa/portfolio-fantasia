import { expect, test } from "@playwright/test";
import { site } from "./conteudo";

const { email, redes, sobre } = site();

test.beforeEach(async ({ page }) => {
  await page.goto("/sobre/");
});

test("mostra foto, as frases do site e os contatos", async ({ page }) => {
  const foto = page.locator("[data-sobre] img[data-foto]");
  await expect(foto).toBeVisible();
  expect((await foto.getAttribute("alt"))?.length).toBeGreaterThan(4);

  await expect(page.locator("[data-frase]")).toHaveCount(sobre.length);

  const contatos = page.locator("[data-contatos] a");
  await expect(contatos.first()).toHaveAttribute("href", `mailto:${email}`);
  for (const { url } of redes) await expect(page.locator(`[data-contatos] a[href="${url}"]`)).toHaveCount(1);
});

test("na fantasia Bloco, o boneco vem em destaque e maior que a foto", async ({ page }) => {
  test.skip((await page.locator("html").getAttribute("data-fantasia")) !== "bloco", "só na Bloco");
  const boneco = page.locator("[data-boneco] img");
  await expect(boneco).toBeVisible();
  expect((await boneco.getAttribute("alt"))?.length).toBeGreaterThan(4);
  const [b, f] = await Promise.all([boneco.boundingBox(), page.locator("img[data-foto]").boundingBox()]);
  expect(b!.width * b!.height).toBeGreaterThan(f!.width * f!.height);
});
