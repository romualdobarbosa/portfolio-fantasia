import { expect, test, type Page } from "@playwright/test";

// A CSP sai em <meta> com hash de cada script e estilo. Se algum hash ficar
// de fora (script novo, estilo inline sem passar pelo Astro), o navegador
// bloqueia em silêncio: a página carrega, mas sem a parte bloqueada.
async function violacoes(page: Page, caminho: string) {
  await page.goto(caminho);
  await page.evaluate(() => document.fonts.ready);
  // Deixa a abertura correr: confete e cortejo criam elementos com style.
  await page.waitForTimeout(500);
  return page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const lista: string[] = [];
    (window as unknown as { __csp: string[] }).__csp = lista;
    document.addEventListener("securitypolicyviolation", (e) => lista.push(`${e.effectiveDirective} ${e.blockedURI}`));
  });
});

test("toda página tem CSP e nada é bloqueado por ela", async ({ page }) => {
  await page.goto("/");
  const projeto = await page.locator("[data-grid] [data-card]").first().getAttribute("href");
  for (const caminho of ["/", "/sobre/", projeto!, "/nao-existe"]) {
    const bloqueios = await violacoes(page, caminho);
    expect(await page.locator('meta[http-equiv="content-security-policy"]').count(), caminho).toBe(1);
    expect(bloqueios, caminho).toEqual([]);
  }
});

test("com movimento reduzido, nada é bloqueado também", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await violacoes(page, "/")).toEqual([]);
});
