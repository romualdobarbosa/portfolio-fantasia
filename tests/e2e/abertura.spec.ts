import { expect, test, type Page } from "@playwright/test";

// Só a Bloco tem animação; a lisa passa pelos mesmos testes sem ela.
const animada = async (page: Page) => (await page.locator("html").getAttribute("data-fantasia")) === "bloco";

// Estado da abertura num instante só: marcada como vista, sem confete, nome
// visível e toda animação com fim já terminada (há pelo menos uma).
const retrato = (page: Page) =>
  page.evaluate(() => {
    const finitas = document
      .getAnimations()
      .filter((a) => a.timeline instanceof DocumentTimeline)
      .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
    return {
      vista: "aberturaVista" in document.documentElement.dataset,
      confete: document.querySelectorAll("[data-confete] span").length,
      opacidade: getComputedStyle(document.querySelector("[data-abertura] h1")!).opacity,
      entrada: finitas.length > 0 && finitas.every((a) => a.playState === "finished"),
    };
  });

test.describe("abertura com movimento", () => {
  test("a entrada termina em até 3 s; depois, só a ginga do cortejo", async ({ page }) => {
    await page.goto("/");
    // As presas ao scroll (franja, rodapé) não correm no relógio: ficam de fora.
    const animacoes = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.timeline instanceof DocumentTimeline)
        .map((a) => ({
          nome: (a as CSSAnimation).animationName ?? "",
          fim: Number(a.effect?.getComputedTiming().endTime ?? 0),
        })),
    );
    if (await animada(page)) expect(animacoes.length).toBeGreaterThan(0);
    for (const { nome, fim } of animacoes) {
      // A ginga e a flutuação do cortejo são as únicas sem fim (decoração,
      // no compositor). Todo o resto, a entrada, acaba em até 3 s.
      if (fim === Infinity) expect(["ginga", "flutua"]).toContain(nome);
      else expect(fim).toBeLessThanOrEqual(3000);
    }
  });

  test("o cortejo para de gingar quando a abertura sai da tela", async ({ page }) => {
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem cortejo");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    // Página curta (demonstração no desktop): a abertura não sai inteira da
    // tela, então o cortejo segue à vista e deve continuar gingando.
    const fundo = await page.locator("[data-abertura]").evaluate((el) => el.getBoundingClientRect().bottom);
    test.skip(fundo > 0, "a página é curta demais para a abertura sair da tela");
    await expect(page.locator("[data-abertura]")).toHaveAttribute("data-fora", "");
    const estados = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => ["ginga", "flutua"].includes((a as CSSAnimation).animationName))
        .map((a) => a.playState),
    );
    for (const estado of estados) expect(estado).toBe("paused");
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

  test("na segunda vez na sessão, a abertura já chega pronta", async ({ page }) => {
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem abertura animada");
    await page.goto("/");
    // Retrato do instante, sem esperar: uma asserção que repete passaria
    // também com a abertura animando de novo, só que mais devagar.
    expect(await retrato(page)).toEqual({ vista: true, confete: 0, opacidade: "1", entrada: true });
  });

  test("ao voltar de um projeto, a abertura já está pronta", async ({ page }) => {
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem abertura animada");
    await page.waitForFunction(() =>
      document
        .getAnimations()
        .every((a) => a.effect?.getComputedTiming().endTime === Infinity || a.playState === "finished"),
    );
    const card = page.locator("[data-grid] [data-card]").first();
    await card.scrollIntoViewIfNeeded();
    await Promise.all([page.waitForURL(/\/projetos\//), card.click()]);
    await page.goBack();
    expect(await retrato(page)).toEqual({ vista: true, confete: 0, opacidade: "1", entrada: true });
  });

  test("o nome cabe no papel do estandarte sem partir palavra", async ({ page }) => {
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem o nome no estandarte");
    await page.evaluate(() => document.fonts.ready);
    const medida = await page.locator("[data-abertura] h1").evaluate((h1) => {
      const partidas: string[] = [];
      for (const no of h1.querySelectorAll("span")) {
        const texto = no.firstChild;
        if (!texto || texto.nodeType !== Node.TEXT_NODE) continue;
        const conteudo = texto.textContent ?? "";
        for (const m of conteudo.matchAll(/\S+/g)) {
          const r = document.createRange();
          r.setStart(texto, m.index);
          r.setEnd(texto, m.index + m[0].length);
          if (r.getClientRects().length > 1) partidas.push(m[0]);
        }
      }
      return {
        partidas,
        sobraAltura: h1.scrollHeight - h1.clientHeight,
        sobraLargura: h1.scrollWidth - h1.clientWidth,
      };
    });
    expect(medida.partidas).toEqual([]);
    expect(medida.sobraAltura).toBeLessThanOrEqual(0);
    expect(medida.sobraLargura).toBeLessThanOrEqual(0);
  });

  test("a abertura não passa da altura da tela", async ({ page }) => {
    await page.goto("/");
    const altura = await page.locator("[data-abertura]").evaluate((el) => el.getBoundingClientRect().height);
    expect(altura).toBeLessThanOrEqual(page.viewportSize()!.height);
  });
});

test.describe("pano do estandarte", () => {
  // Um clip-path que sobra no tecido depois da entrada tira a franja do
  // compositor: ela passa a ser pintada no main thread a cada quadro.
  test("depois de desenrolar, o tecido fica sem clip-path", async ({ page }) => {
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem o estandarte");
    const tecido = page.locator("[data-abertura] .estandarte-tecido");
    await tecido.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    expect(await tecido.evaluate((el) => getComputedStyle(el).clipPath)).toBe("none");
  });
});

test.describe("abertura com sessionStorage bloqueado", () => {
  // Navegação privada e alguns bloqueadores fazem sessionStorage lançar erro.
  test("a abertura anima normalmente e a página não quebra", async ({ page }) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, "sessionStorage", {
        get() {
          throw new DOMException("bloqueado", "SecurityError");
        },
      });
    });
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem abertura animada");
    expect(await page.evaluate(() => "aberturaVista" in document.documentElement.dataset)).toBe(false);
    await expect(page.locator("[data-confete] span").first()).toBeAttached();
    await expect(page.locator("[data-abertura] h1")).toHaveCSS("opacity", "1");
    expect(erros).toEqual([]);
  });
});

test.describe("abertura no celular deitado", () => {
  // Em paisagem a tela é baixa e o cortejo aparece dos lados: o nome ainda
  // tem que caber no papel e a abertura, na tela.
  test.use({ viewport: { width: 844, height: 390 } });

  test("o nome cabe no papel e a abertura cabe na tela", async ({ page }, info) => {
    test.skip(info.project.name !== "celular", "paisagem é coisa de celular");
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem o estandarte");
    await page.evaluate(() => document.fonts.ready);
    const altura = await page.locator("[data-abertura]").evaluate((el) => el.getBoundingClientRect().height);
    expect(altura).toBeLessThanOrEqual(390);
    const sobra = await page
      .locator("[data-abertura] h1")
      .evaluate((h1) => [h1.scrollHeight - h1.clientHeight, h1.scrollWidth - h1.clientWidth]);
    expect(sobra).toEqual([0, 0]);
    expect(await page.locator("[data-abertura] .f-figura").count()).toBeGreaterThan(0);
  });
});

test.describe("ginga do cortejo", () => {
  test("parte de um extremo e volta a ele, com o mesmo ângulo dos dois lados", async ({ page }) => {
    await page.goto("/");
    test.skip(!(await animada(page)), "só a Bloco tem cortejo");
    const quadros = await page.evaluate(() => {
      const ginga = document.getAnimations().find((a) => (a as CSSAnimation).animationName === "ginga")!;
      return (ginga.effect as KeyframeEffect).getKeyframes().map((k) => String(k.rotate));
    });
    expect(quadros[0]).toBe(quadros.at(-1));
    // Começa no extremo negativo, parado, e o outro extremo é o espelho dele.
    const graus = quadros.map((q) => parseFloat(q));
    expect(graus[0]).toBeLessThan(0);
    expect(Math.max(...graus)).toBeCloseTo(-graus[0]);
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

  // Os enfeites do Sobre (capa e disco) e da 404 (jangada) também param.
  for (const caminho of ["/sobre/", "/nao-existe"]) {
    test(`nada se mexe em ${caminho}`, async ({ page }) => {
      await page.goto(caminho);
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    });
  }
});
