import { expect, test, type Page } from "@playwright/test";

// Só a Bloco tem animação; a lisa passa pelos mesmos testes sem ela.
const animada = async (page: Page) => (await page.locator("html").getAttribute("data-fantasia")) === "bloco";

test.describe("abertura com movimento", () => {
  test("todas as animações da página terminam em até 3 s", async ({ page }) => {
    await page.goto("/");
    const fins = await page.evaluate(() =>
      document.getAnimations().map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0)),
    );
    if (await animada(page)) expect(fins.length).toBeGreaterThan(0);
    for (const fim of fins) expect(fim).toBeLessThanOrEqual(3000);
  });

  test("um scroll durante a animação mostra o primeiro card", async ({ page }) => {
    await page.goto("/");
    // Ainda animando: o confete está caindo.
    if (await animada(page)) await expect(page.locator("[data-confete] span").first()).toBeAttached();
    const card = page.locator("[data-grid] [data-card]").first();
    const altura = page.viewportSize()!.height;
    // A abertura cobre a tela e o grid vem logo abaixo: o card começa a
    // menos de uma tela e meia do topo, ao alcance de um scroll.
    const topo = await card.evaluate((el) => el.getBoundingClientRect().top);
    expect(topo).toBeLessThanOrEqual(altura * 1.5);
    // E o scroll não está travado pela abertura (quando há o que rolar).
    const rolavel = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight);
    await page.mouse.move(10, 10);
    await page.mouse.wheel(0, Math.max(topo, 100));
    if (rolavel) await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expect(card).toBeInViewport();
  });

  test("a abertura não passa da altura da tela", async ({ page }) => {
    await page.goto("/");
    const altura = await page.locator("[data-abertura]").evaluate((el) => el.getBoundingClientRect().height);
    expect(altura).toBeLessThanOrEqual(page.viewportSize()!.height);
  });
});

test.describe("abertura com movimento reduzido", () => {
  test.use({ reducedMotion: "reduce" });

  test("estandarte parado e completo, sem confete", async ({ page }) => {
    await page.goto("/");
    const abertura = page.locator("[data-abertura]");
    await expect(abertura.locator("h1")).toBeVisible();
    await expect(abertura.locator("h1")).toHaveCSS("opacity", "1");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await expect(page.locator("[data-confete] span")).toHaveCount(0);
  });
});
