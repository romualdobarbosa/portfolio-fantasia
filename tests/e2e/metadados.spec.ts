import { expect, test, type Page } from "@playwright/test";
import { slugsEmOrdem } from "./conteudo";

const paginas = ["/", `/projetos/${slugsEmOrdem()[0]}/`, "/sobre/"];
const indexavel = process.env.NOINDEX === "false";

const meta = (page: Page, propriedade: string) =>
  page.locator(`meta[property="${propriedade}"]`).getAttribute("content");

for (const pagina of paginas) {
  test(`metadados e prévia de link em ${pagina}`, async ({ page, request }) => {
    await page.goto(pagina);
    await expect(page).toHaveTitle(/\S/);
    expect(await page.locator('meta[name="description"]').getAttribute("content")).toMatch(/\S/);
    expect(await meta(page, "og:title")).toMatch(/\S/);
    expect(await meta(page, "og:description")).toMatch(/\S/);

    const imagem = (await meta(page, "og:image"))!;
    expect(imagem).toMatch(/^https?:\/\//);
    // O endereço absoluto aponta para o domínio do deploy; aqui baixa pelo caminho.
    const resposta = await request.get(new URL(imagem).pathname);
    expect(resposta.ok()).toBe(true);
    expect(resposta.headers()["content-type"]).toMatch(/^image\//);

    const robots = page.locator('meta[name="robots"]');
    if (indexavel) await expect(robots).toHaveCount(0);
    else await expect(robots).toHaveAttribute("content", /noindex/);
  });
}

test("página de projeto usa a capa como imagem da prévia", async ({ page }) => {
  await page.goto(paginas[1]!);
  expect(await meta(page, "og:image")).toMatch(/\/_astro\/capa\./);
});

test("404 dentro da moldura, com menu e volta ao grid", async ({ page }) => {
  const resposta = await page.goto("/nao-existe/");
  expect(resposta?.status()).toBe(404);
  await expect(page.locator("[data-404] h1")).toBeVisible();
  await expect(page.locator("[data-menu] a")).toHaveCount(2);
  await page.locator("[data-404] [data-voltar]").click();
  await expect(page).toHaveURL(/\/#projetos$/);
  await expect(page.locator("[data-grid]")).toBeVisible();
});
