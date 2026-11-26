// Lê do diretório de conteúdo só o que os testes precisam para saber a
// ordem dos projetos, sem depender de nenhum texto específico.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const base = process.env.CONTEUDO_DIR || "conteudo-demo";

export function slugsEmOrdem(): string[] {
  const pasta = join(base, "projetos");
  return readdirSync(pasta)
    .map((slug) => {
      const md = readFileSync(join(pasta, slug, "index.md"), "utf8");
      const ordem = Number(/^ordem:\s*(\d+)/m.exec(md)?.[1]);
      return { slug, ordem };
    })
    .sort((a, b) => a.ordem - b.ordem)
    .map((p) => p.slug);
}

export function emailDoSite(): string {
  const [site] = JSON.parse(readFileSync(join(base, "site.json"), "utf8")) as { email: string }[];
  return site!.email;
}
