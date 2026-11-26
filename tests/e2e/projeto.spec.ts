import { expect, test } from "@playwright/test";
import { slugsEmOrdem } from "./conteudo";

const slugs = slugsEmOrdem();

for (const [i, slug] of slugs.entries()) {
  test.describe(`projeto ${slug}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/projetos/${slug}/`);
    });

    test("mostra marca, produto, desafio, solução e imagens com alt", async ({ page }) => {
      for (const campo of ["marca", "produto", "desafio", "solucao"]) {
        await expect(page.locator(`[data-campo="${campo}"]`)).not.toBeEmpty();
      }
      await expect(page.locator("h1")).toHaveCount(1);
      const imagens = page.locator("[data-galeria] img");
      expect(await imagens.count()).toBeGreaterThan(0);
      for (const img of await imagens.all()) {
        expect((await img.getAttribute("alt"))?.length).toBeGreaterThan(4);
      }
    });

    test("imagem ocupa a largura até o tamanho original e nunca é ampliada", async ({ page }) => {
      const galeria = page.locator("[data-galeria]");
      const largura = await galeria.evaluate((el) => el.clientWidth);
      for (const img of await galeria.locator("img").all()) {
        await img.scrollIntoViewIfNeeded();
        const original = Number(await img.getAttribute("width"));
        const exibida = await img.evaluate((el) => el.getBoundingClientRect().width);
        expect(exibida).toBeCloseTo(Math.min(original, largura), 0);
      }
    });

    test("próximo projeto segue a ordem em ciclo e há link para o grid", async ({ page }) => {
      const proximo = slugs[(i + 1) % slugs.length];
      await expect(page.locator("[data-proximo]")).toHaveAttribute("href", `/projetos/${proximo}/`);
      await expect(page.locator("[data-voltar]")).toHaveAttribute("href", /^\/(#.*)?$/);
    });
  });
}
