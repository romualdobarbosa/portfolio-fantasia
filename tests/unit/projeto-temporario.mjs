// Cópia mínima do projeto num diretório temporário, com cache de conteúdo
// próprio, para os testes não dependerem nem sujarem o estado do repo.
import { cpSync, mkdirSync, mkdtempSync, readdirSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const raiz = resolve(import.meta.dirname, "../..");
export const astro = join(raiz, "node_modules/astro/bin/astro.mjs");

/** O conteúdo de demonstração vai para `teste/` (use CONTEUDO_DIR=teste). */
export function novoProjeto() {
  const dir = mkdtempSync(join(tmpdir(), "conteudo-"));
  for (const item of ["src", "public", "astro.config.mjs", "tsconfig.json", "package.json"]) {
    cpSync(join(raiz, item), join(dir, item), { recursive: true });
  }
  // node_modules próprio, com cada pacote apontando para o do repo: o Astro
  // guarda o cache de conteúdo em node_modules/.astro e não pode tocar no do repo.
  mkdirSync(join(dir, "node_modules"));
  for (const pacote of readdirSync(join(raiz, "node_modules"))) {
    if (pacote === ".astro") continue;
    symlinkSync(join(raiz, "node_modules", pacote), join(dir, "node_modules", pacote));
  }
  cpSync(join(raiz, "conteudo-demo"), join(dir, "teste"), { recursive: true });
  return dir;
}
