// Regras de importação da spec. Não abre navegador: lê os fontes.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { expect, test } from "@playwright/test";

const raiz = process.cwd();

function arquivos(pasta: string): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
    const caminho = join(pasta, e.name);
    if (e.isDirectory()) return arquivos(caminho);
    return /\.(astro|ts|tsx|js|mjs|css)$/.test(e.name) ? [caminho] : [];
  });
}

// import x from "a", import "a", export { x } from "a", import("a"), @import "a"
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+(?:url\()?)["']([^"']+)["']/g;

/** Caminhos importados por um arquivo, relativos à raiz do projeto. */
function importsDe(arquivo: string): string[] {
  const texto = readFileSync(arquivo, "utf8");
  return [...texto.matchAll(IMPORT)]
    .map((m) => m[1]!)
    .filter((alvo) => alvo.startsWith("."))
    .map((alvo) => relative(raiz, resolve(dirname(arquivo), alvo)));
}

function violacoes(pasta: string, proibidos: string[]): string[] {
  return arquivos(join(raiz, pasta)).flatMap((arquivo) =>
    importsDe(arquivo)
      .filter((alvo) => proibidos.some((p) => alvo === p || alvo.startsWith(`${p}/`)))
      .map((alvo) => `${relative(raiz, arquivo)} importa ${alvo}`),
  );
}

test("src/components não importa de src/fantasias", () => {
  expect(violacoes("src/components", ["src/fantasias"])).toEqual([]);
});

test("nada em src importa de conteudo ou conteudo-demo", () => {
  expect(violacoes("src", ["conteudo", "conteudo-demo"])).toEqual([]);
});

test("o detector acha um import proibido", () => {
  const arquivo = join(raiz, "src/components/X.astro");
  const falso = `import Menu from "../fantasias/bloco/Menu.astro";\nimport "../../conteudo-demo/site.json";`;
  const alvos = [...falso.matchAll(IMPORT)].map((m) => relative(raiz, resolve(dirname(arquivo), m[1]!)));
  expect(alvos).toEqual(["src/fantasias/bloco/Menu.astro", "conteudo-demo/site.json"]);
});
