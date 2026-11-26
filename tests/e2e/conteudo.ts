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

interface Site {
  email: string;
  redes: { rede: string; url: string }[];
  sobre: string[];
}

export function site(): Site {
  const [dados] = JSON.parse(readFileSync(join(base, "site.json"), "utf8")) as Site[];
  return dados!;
}

export function emailDoSite(): string {
  return site().email;
}
