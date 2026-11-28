import { expect, test, type Page } from "@playwright/test";

// Enfeites da Bloco fora da abertura: rodapé, jangada da 404 e o hover dos
// cards. A lisa não tem nenhum deles e pula.
const bloco = async (page: Page) => (await page.locator("html").getAttribute("data-fantasia")) === "bloco";

test.describe("rodapé", () => {
  // Nomes de tamanhos bem diferentes: o grid tem que quebrar a linha do nome
  // em vez de deixar ele por cima do casario ou da ponte.
  for (const nome of [null, "Ana", "Maria Eduarda Albuquerque Wanderley de Holanda Cavalcanti"]) {
    test(`o nome não cobre o casario nem a ponte (${nome === null ? "nome do conteúdo" : `${nome.length} letras`})`, async ({
      page,
    }) => {
      await page.goto("/");
      test.skip(!(await bloco(page)), "só a Bloco tem palco no rodapé");
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const choques = await page.locator("[data-rodape]").evaluate((rodape, nome) => {
        const texto = rodape.querySelector<HTMLElement>(".nome")!;
        if (nome !== null) texto.textContent = nome;
        // Só a caixa das letras conta, não a da coluna inteira.
        const r = document.createRange();
        r.selectNodeContents(texto);
        const letras = [...r.getClientRects()];
        const resultado: string[] = [];
        for (const peca of [".casario", ".ponte"]) {
          const el = rodape.querySelector(peca);
          if (!el || getComputedStyle(el).display === "none") continue;
          const p = el.getBoundingClientRect();
          for (const l of letras) {
            const cruza = l.left < p.right && l.right > p.left && l.top < p.bottom && l.bottom > p.top;
            if (cruza) resultado.push(peca);
          }
        }
        return resultado;
      }, nome);
      expect(choques).toEqual([]);
    });
  }
});

test.describe("jangada da 404", () => {
  test("balança com movimento liberado", async ({ page }) => {
    await page.goto("/nao-existe");
    test.skip(!(await bloco(page)), "só a Bloco tem a jangada");
    const nomes = await page
      .locator(".perdido-jangada")
      .evaluate((el) => el.getAnimations().map((a) => [(a as CSSAnimation).animationName, a.playState]));
    expect(nomes).toEqual([["mar", "running"]]);
  });

  test("fica parada com movimento reduzido, mas aparece", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/nao-existe");
    test.skip(!(await bloco(page)), "só a Bloco tem a jangada");
    const jangada = page.locator(".perdido-jangada");
    await expect(jangada).toBeVisible();
    expect(await jangada.evaluate((el) => el.getAnimations().length)).toBe(0);
  });

  test("o balanço começa e termina no mesmo ponto, com amplitude igual dos dois lados", async ({ page }) => {
    await page.goto("/nao-existe");
    test.skip(!(await bloco(page)), "só a Bloco tem a jangada");
    const quadros = await page
      .locator(".perdido-jangada")
      .evaluate((el) => (el.getAnimations()[0].effect as KeyframeEffect).getKeyframes().map((k) => k.rotate));
    expect(quadros[0]).toBe(quadros.at(-1));
    const graus = quadros.map((q) => parseFloat(String(q)));
    expect(Math.max(...graus)).toBeCloseTo(-Math.min(...graus));
  });
});

test.describe("hover dos cards", () => {
  test("no toque, a capa não se mexe", async ({ page }, info) => {
    test.skip(info.project.name !== "celular", "só faz sentido com toque");
    await page.goto("/");
    const card = page.locator("[data-grid] [data-card]").first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    expect(await card.locator("img").evaluate((img) => getComputedStyle(img).translate)).toBe("none");
  });

  test("com mouse, a capa sobe um pouco", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "só faz sentido com mouse");
    await page.goto("/");
    const card = page.locator("[data-grid] [data-card]").first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await expect.poll(() => card.locator("img").evaluate((img) => getComputedStyle(img).translate)).toBe("0px -4px");
  });
});
