// O build é o teste do conteúdo: cada regra da spec precisa derrubar o
// `astro build` com uma mensagem que diga qual projeto está errado.
// Cada caso roda numa cópia mínima do projeto, para não sujar o .astro/ do repo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const raiz = resolve(import.meta.dirname, "../..");
const astro = join(raiz, "node_modules/astro/bin/astro.mjs");

function novoProjeto() {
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

function build(dir, env = {}) {
  const r = spawnSync(process.execPath, [astro, "build"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CONTEUDO_DIR: "teste", ...env },
  });
  return { codigo: r.status, saida: r.stdout + r.stderr };
}

function editar(dir, projeto, troca) {
  const caminho = join(dir, "teste/projetos", projeto, "index.md");
  writeFileSync(caminho, troca(readFileSync(caminho, "utf8")));
}

function comProjeto(corpo) {
  const dir = novoProjeto();
  try {
    corpo(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("conteúdo de demonstração passa", () => {
  comProjeto((dir) => {
    const { codigo, saida } = build(dir);
    assert.equal(codigo, 0, saida);
  });
});

test("outro diretório troca o conteúdo", () => {
  comProjeto((dir) => {
    rmSync(join(dir, "teste/projetos/varanda-redes"), { recursive: true });
    const { codigo, saida } = build(dir);
    assert.equal(codigo, 0, saida);
    const store = readFileSync(join(dir, "node_modules/.astro/data-store.json"), "utf8");
    assert.match(store, /cajuina-serena/);
    assert.doesNotMatch(store, /varanda-redes/);
  });
});

test("campo faltando derruba o build nomeando o projeto", () => {
  comProjeto((dir) => {
    editar(dir, "varanda-redes", (t) => t.replace(/^produto:.*\n/m, ""));
    const { codigo, saida } = build(dir);
    assert.notEqual(codigo, 0);
    assert.match(saida, /varanda-redes/);
    assert.match(saida, /produto/);
  });
});

test("texto acima de 280 caracteres derruba o build", () => {
  comProjeto((dir) => {
    editar(dir, "cajuina-serena", (t) => t.replace(/^desafio:.*$/m, `desafio: ${"a".repeat(281)}`));
    const { codigo, saida } = build(dir);
    assert.notEqual(codigo, 0);
    assert.match(saida, /cajuina-serena/);
    assert.match(saida, /desafio/);
  });
});

test("imagem inexistente derruba o build", () => {
  comProjeto((dir) => {
    rmSync(join(dir, "teste/projetos/livraria-mare-baixa/02.jpg"));
    const { codigo, saida } = build(dir);
    assert.notEqual(codigo, 0);
    assert.match(saida, /livraria-mare-baixa/);
    assert.match(saida, /02\.jpg/);
  });
});

test("ordem repetida derruba o build nomeando os dois projetos", () => {
  comProjeto((dir) => {
    editar(dir, "varanda-redes", (t) => t.replace(/^ordem: \d+$/m, "ordem: 1"));
    const { codigo, saida } = build(dir);
    assert.notEqual(codigo, 0);
    assert.match(saida, /ordem/);
    assert.match(saida, /cajuina-serena/);
    assert.match(saida, /varanda-redes/);
  });
});

test("texto a confirmar só derruba o build com NOINDEX=false", () => {
  comProjeto((dir) => {
    editar(dir, "varanda-redes", (t) => t.replace(/^textoConfirmado: true$/m, "textoConfirmado: false"));
    const comNoindex = build(dir);
    assert.equal(comNoindex.codigo, 0, comNoindex.saida);

    const indexavel = build(dir, { NOINDEX: "false" });
    assert.notEqual(indexavel.codigo, 0);
    assert.match(indexavel.saida, /varanda-redes/);
    assert.match(indexavel.saida, /textoConfirmado/);
  });
});

test("arte pessoal faltando derruba o build nomeando a arte e a fantasia", () => {
  comProjeto((dir) => {
    rmSync(join(dir, "teste/fantasias/bloco/boneco.png"));
    const { codigo, saida } = build(dir);
    assert.notEqual(codigo, 0);
    assert.match(saida, /fantasia bloco/);
    assert.match(saida, /boneco/);
  });
});

test("noindex sai do HTML só com NOINDEX=false", () => {
  comProjeto((dir) => {
    const robots = /<meta name="robots" content="noindex/;
    const padrao = build(dir);
    assert.equal(padrao.codigo, 0, padrao.saida);
    assert.match(readFileSync(join(dir, "dist/index.html"), "utf8"), robots);

    const indexavel = build(dir, { NOINDEX: "false" });
    assert.equal(indexavel.codigo, 0, indexavel.saida);
    assert.doesNotMatch(readFileSync(join(dir, "dist/index.html"), "utf8"), robots);
  });
});
