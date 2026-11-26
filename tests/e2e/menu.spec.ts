import { expect, test } from "@playwright/test";
import { emailDoSite, slugsEmOrdem } from "./conteudo";

// O Sobre entra na lista na tarefa 7.
const paginas = ["/", `/projetos/${slugsEmOrdem()[0]}/`];

for (const pagina of paginas) {
  test.describe(`menu em ${pagina}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(pagina);
    });

    test("tem Projetos, Sobre e o e-mail do site", async ({ page }) => {
      const links = page.locator("[data-menu] a");
      await expect(links).toHaveCount(3);
      await expect(links.nth(0)).toHaveAttribute("href", /^\/(#projetos)?$/);
      await expect(links.nth(1)).toHaveAttribute("href", "/sobre/");
      await expect(page.locator("[data-menu] [data-email]")).toHaveAttribute(
        "href",
        `mailto:${emailDoSite()}`,
      );
    });

    test("continua visível depois de rolar até o fim, sem cobrir o rodapé", async ({ page }) => {
      const menu = page.locator("[data-menu]");
      await expect(menu).toBeInViewport({ ratio: 1 });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(menu).toBeInViewport({ ratio: 1 });
      for (const link of await menu.locator("a").all()) await expect(link).toBeVisible();

      const ultimo = page.locator("[data-rodape] a").last();
      await expect(ultimo).toBeInViewport();
      const [m, r] = await Promise.all([menu.boundingBox(), ultimo.boundingBox()]);
      const sobrepoe =
        m!.x < r!.x + r!.width && r!.x < m!.x + m!.width && m!.y < r!.y + r!.height && r!.y < m!.y + m!.height;
      expect(sobrepoe).toBe(false);
    });

    test("teclado alcança os três itens com foco visível", async ({ page }) => {
      const alcancados: string[] = [];
      for (let i = 0; i < 6 && alcancados.length < 3; i++) {
        await page.keyboard.press("Tab");
        const foco = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el?.closest("[data-menu]")) return null;
          const estilo = getComputedStyle(el);
          return { href: el.getAttribute("href")!, contorno: estilo.outlineStyle, largura: estilo.outlineWidth };
        });
        if (foco) {
          expect(foco.contorno).not.toBe("none");
          expect(parseFloat(foco.largura)).toBeGreaterThanOrEqual(2);
          alcancados.push(foco.href);
        }
      }
      expect(alcancados).toHaveLength(3);
    });
  });
}
