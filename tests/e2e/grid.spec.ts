import { expect, test } from "@playwright/test";
import { slugsEmOrdem } from "./conteudo";

const slugs = slugsEmOrdem();

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("grid segue a ordem do conteúdo", async ({ page }) => {
  const cards = page.locator("[data-grid] a[data-card]");
  await expect(cards).toHaveCount(slugs.length);
  const hrefs = await cards.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs).toEqual(slugs.map((s) => `/projetos/${s}/`));
});

test("cada card mostra marca, produto e capa, e leva à página certa", async ({ page }) => {
  for (const slug of slugs) {
    await page.goto("/");
    const card = page.locator(`[data-grid] a[href="/projetos/${slug}/"]`);
    await expect(card.locator('[data-campo="marca"]')).not.toBeEmpty();
    await expect(card.locator('[data-campo="produto"]')).not.toBeEmpty();
    expect((await card.locator("img").getAttribute("alt"))?.length).toBeGreaterThan(4);
    await card.click();
    await expect(page).toHaveURL(new RegExp(`/projetos/${slug}/$`));
    await expect(page.locator("h1")).not.toBeEmpty();
  }
});

test("imagens abaixo da dobra carregam sob demanda", async ({ page }) => {
  const altura = page.viewportSize()!.height;
  for (const img of await page.locator("[data-grid] img").all()) {
    const topo = await img.evaluate((el) => el.getBoundingClientRect().top);
    if (topo > altura) await expect(img).toHaveAttribute("loading", "lazy");
  }
});

test("teclado alcança todos os cards com foco visível", async ({ page }) => {
  const alcancados: string[] = [];
  for (let i = 0; i < 30 && alcancados.length < slugs.length; i++) {
    await page.keyboard.press("Tab");
    const foco = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el?.matches("[data-card]")) return null;
      const estilo = getComputedStyle(el);
      return { href: el.getAttribute("href"), contorno: estilo.outlineStyle, largura: estilo.outlineWidth };
    });
    if (foco) {
      expect(foco.contorno).not.toBe("none");
      expect(parseFloat(foco.largura)).toBeGreaterThanOrEqual(2);
      alcancados.push(foco.href!);
    }
  }
  expect(alcancados).toEqual(slugs.map((s) => `/projetos/${s}/`));
});

test("uma coluna no celular, três no desktop", async ({ page }, info) => {
  const xs = await page
    .locator("[data-grid] a[data-card]")
    .evaluateAll((els) => [...new Set(els.map((el) => Math.round(el.getBoundingClientRect().left)))]);
  expect(xs.length).toBe(info.project.name === "celular" ? 1 : Math.min(3, slugs.length));
});
