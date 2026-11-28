import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const raiz = resolve(import.meta.dirname, "../..");
const script = join(raiz, "scripts/checar-privacidade.mjs");
const TERMO = "Zebulon Quixabá";
// Montado em tempo de execução para o próprio teste não ter e-mail literal.
const proibido = (usuario) => `${usuario}@` + "pessoal.test";

function git(dir, ...args) {
  return execFileSync("git", args, { cwd: dir, encoding: "utf8" });
}

function novoRepo({ lista = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "privacidade-"));
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.name", "Teste");
  git(dir, "config", "user.email", "123+teste@users.noreply.github.com");
  git(dir, "config", "commit.gpgsign", "false");
  writeFileSync(join(dir, ".gitignore"), "conteudo/\n");
  if (lista) {
    mkdirSync(join(dir, "conteudo"));
    writeFileSync(join(dir, "conteudo/privacidade.txt"), `# termos proibidos\n\n${TERMO}\n`);
  }
  return dir;
}

function varrer(dir, ...args) {
  const r = spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" });
  return { codigo: r.status, saida: r.stdout + r.stderr };
}

function comRepo(opcoes, corpo) {
  const dir = novoRepo(opcoes);
  try {
    corpo(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("repo limpo passa", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "ok.md"), "nada pessoal aqui\n");
    assert.equal(varrer(dir).codigo, 0);
  });
});

test("termo da lista falha com arquivo e linha, sem imprimir o termo", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "doc.md"), "linha um\nfeito por zebulon quixaba\n");
    const { codigo, saida } = varrer(dir);
    assert.equal(codigo, 1);
    assert.match(saida, /doc\.md:2/);
    assert.doesNotMatch(saida, /zebulon/i);
  });
});

test("termo só conta como palavra inteira", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "conteudo/privacidade.txt"), "Quixa\n");
    writeFileSync(join(dir, "a.md"), "Quixabeira, aquixaz e sha512-k7Quixa9==\n");
    assert.equal(varrer(dir).codigo, 0);
    writeFileSync(join(dir, "b.md"), "feito na Quixá.\n");
    assert.equal(varrer(dir).codigo, 1);
  });
});

test("termo no nome do arquivo também falha", () => {
  comRepo({}, (dir) => {
    mkdirSync(join(dir, "zebulon-quixaba"));
    writeFileSync(join(dir, "zebulon-quixaba/a.md"), "x\n");
    writeFileSync(join(dir, "conteudo/privacidade.txt"), "zebulon-quixaba\n");
    const { codigo, saida } = varrer(dir);
    assert.equal(codigo, 1);
    assert.match(saida, /nome do arquivo/);
    assert.doesNotMatch(saida, /zebulon/i);
  });
});

test("e-mail fora da lista permitida falha sem imprimir o e-mail", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "a.md"), `fale com ${proibido("fulano.real")}\n`);
    const { codigo, saida } = varrer(dir);
    assert.equal(codigo, 1);
    assert.match(saida, /a\.md:1/);
    assert.doesNotMatch(saida, /fulano|pessoal/);
  });
});

test("e-mails permitidos passam", () => {
  comRepo({}, (dir) => {
    writeFileSync(
      join(dir, "a.md"),
      [
        "123+alguem@users.noreply.github.com",
        "contato@example.com",
        "estudio@demo.example.org",
        "Co-Authored-By: Claude <noreply@anthropic.com>",
        "pacote @astrojs/check e astro@7.4.13",
      ].join("\n"),
    );
    const { codigo, saida } = varrer(dir);
    assert.equal(codigo, 0, saida);
  });
});

test("package-lock.json fica fora da checagem de e-mail, mas não da lista privada", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "package-lock.json"), `{"deprecated": "contate ${proibido("mantenedor")}"}\n`);
    git(dir, "add", "-A");
    git(dir, "commit", "-q", "-m", "lockfile");
    assert.equal(varrer(dir).codigo, 0);
    assert.equal(varrer(dir, "--historico").codigo, 0);
    // O mesmo e-mail em outro arquivo continua barrado.
    writeFileSync(join(dir, "a.md"), `${proibido("mantenedor")}\n`);
    assert.equal(varrer(dir).codigo, 1);
    rmSync(join(dir, "a.md"));
    writeFileSync(join(dir, "package-lock.json"), `{"autor": "${TERMO}"}\n`);
    assert.equal(varrer(dir).codigo, 1);
  });
});

test("licenças OFL das fontes ficam fora da checagem de e-mail, mas não da lista privada", () => {
  comRepo({}, (dir) => {
    mkdirSync(join(dir, "src/fantasias/bloco/fontes"), { recursive: true });
    const ofl = join(dir, "src/fantasias/bloco/fontes/OFL-Exemplo.txt");
    writeFileSync(ofl, `Copyright (c) 2015 Autor da Fonte (${proibido("autor")})\n`);
    git(dir, "add", "-A");
    git(dir, "commit", "-q", "-m", "fonte");
    assert.equal(varrer(dir).codigo, 0);
    assert.equal(varrer(dir, "--historico").codigo, 0);
    // Fora de uma pasta fontes/, ou com outro nome, continua barrado.
    writeFileSync(join(dir, "OFL-Solto.txt"), `${proibido("autor")}\n`);
    assert.equal(varrer(dir).codigo, 1);
    rmSync(join(dir, "OFL-Solto.txt"));
    writeFileSync(ofl, `Copyright ${TERMO}\n`);
    assert.equal(varrer(dir).codigo, 1);
  });
});

test("sem a lista privada roda só a checagem de e-mail", () => {
  comRepo({ lista: false }, (dir) => {
    writeFileSync(join(dir, "a.md"), `${TERMO}\n`);
    assert.equal(varrer(dir).codigo, 0);
    writeFileSync(join(dir, "b.md"), `${proibido("x")}\n`);
    assert.equal(varrer(dir).codigo, 1);
  });
});

test("arquivos ignorados pelo git não entram", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "conteudo/real.md"), `${TERMO} ${proibido("x")}\n`);
    assert.equal(varrer(dir).codigo, 0);
  });
});

test("--stage varre o conteúdo no stage, não a cópia de trabalho", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "a.md"), `${TERMO}\n`);
    git(dir, "add", "a.md");
    writeFileSync(join(dir, "a.md"), "limpo\n");
    writeFileSync(join(dir, "fora-do-stage.md"), `${proibido("x")}\n`);
    const { codigo, saida } = varrer(dir, "--stage");
    assert.equal(codigo, 1);
    assert.match(saida, /a\.md:1/);
    assert.doesNotMatch(saida, /fora-do-stage/);
  });
});

test("--historico acha termo removido e e-mail de autor", () => {
  comRepo({}, (dir) => {
    writeFileSync(join(dir, "a.md"), `${TERMO}\n`);
    git(dir, "add", "a.md");
    git(dir, "commit", "-q", "--no-verify", "-m", "primeiro");
    writeFileSync(join(dir, "a.md"), "limpo\n");
    git(dir, "commit", "-q", "--no-verify", "-am", "segundo");
    assert.equal(varrer(dir).codigo, 0);
    const hist = varrer(dir, "--historico");
    assert.equal(hist.codigo, 1);
    assert.doesNotMatch(hist.saida, /zebulon/i);

    comRepo({ lista: false }, (outro) => {
      writeFileSync(join(outro, "a.md"), "ok\n");
      git(outro, "add", "a.md");
      git(outro, "-c", `user.email=${proibido("pessoa")}`, "commit", "-q", "--no-verify", "-m", "x");
      const r = varrer(outro, "--historico");
      assert.equal(r.codigo, 1);
      assert.doesNotMatch(r.saida, /pessoa/);
    });
  });
});

test("hook de pre-commit bloqueia commit com achado", () => {
  comRepo({}, (dir) => {
    mkdirSync(join(dir, "scripts"));
    cpSync(script, join(dir, "scripts/checar-privacidade.mjs"));
    cpSync(join(raiz, ".githooks"), join(dir, ".githooks"), { recursive: true });
    git(dir, "config", "core.hooksPath", ".githooks");

    writeFileSync(join(dir, "a.md"), `${proibido("x")}\n`);
    git(dir, "add", "a.md");
    const bloqueado = spawnSync("git", ["commit", "-q", "-m", "x"], { cwd: dir, encoding: "utf8" });
    assert.notEqual(bloqueado.status, 0);

    writeFileSync(join(dir, "a.md"), "limpo\n");
    git(dir, "add", "-A");
    const liberado = spawnSync("git", ["commit", "-q", "-m", "x"], { cwd: dir, encoding: "utf8" });
    assert.equal(liberado.status, 0, liberado.stderr);
  });
});

test("--historico acha termo em binário já apagado", () => {
  comRepo({}, (dir) => {
    writeFileSync(
      join(dir, "foto.png"),
      Buffer.concat([Buffer.from([0x89, 0, 1, 2]), Buffer.from(`autor: ${TERMO}`, "latin1")]),
    );
    git(dir, "add", "foto.png");
    git(dir, "commit", "-q", "--no-verify", "-m", "foto");
    git(dir, "rm", "-q", "foto.png");
    git(dir, "commit", "-q", "--no-verify", "-m", "sem foto");
    assert.equal(varrer(dir).codigo, 0);
    const hist = varrer(dir, "--historico");
    assert.equal(hist.codigo, 1);
    assert.match(hist.saida, /binário foto\.png/);
    assert.doesNotMatch(hist.saida, /zebulon/i);
  });
});

test("--mensagem acha termo na mensagem e ignora comentários do git", () => {
  comRepo({}, (dir) => {
    const msg = join(dir, "MSG");
    writeFileSync(msg, `Ajuste do rodapé\n\n# ${TERMO} em comentário não conta\n`);
    assert.equal(varrer(dir, "--mensagem", msg).codigo, 0);
    writeFileSync(msg, `Ajuste pedido por ${TERMO}\n`);
    const r = varrer(dir, "--mensagem", msg);
    assert.equal(r.codigo, 1);
    assert.match(r.saida, /mensagem de commit:1/);
    assert.doesNotMatch(r.saida, /zebulon/i);
  });
});

test("hooks de commit-msg e pre-push bloqueiam mensagem com achado", () => {
  comRepo({}, (dir) => {
    mkdirSync(join(dir, "scripts"));
    cpSync(script, join(dir, "scripts/checar-privacidade.mjs"));
    cpSync(join(raiz, ".githooks"), join(dir, ".githooks"), { recursive: true });
    git(dir, "config", "core.hooksPath", ".githooks");
    writeFileSync(join(dir, "a.md"), "limpo\n");
    git(dir, "add", "-A");

    const bloqueado = spawnSync("git", ["commit", "-q", "-m", `feito para ${TERMO}`], { cwd: dir, encoding: "utf8" });
    assert.notEqual(bloqueado.status, 0);
    const liberado = spawnSync("git", ["commit", "-q", "-m", "ok"], { cwd: dir, encoding: "utf8" });
    assert.equal(liberado.status, 0, liberado.stderr);

    // Um commit que passou por fora dos hooks é barrado no push.
    git(dir, "commit", "-q", "--no-verify", "--allow-empty", "-m", `de novo ${TERMO}`);
    const remoto = mkdtempSync(join(tmpdir(), "remoto-"));
    try {
      git(remoto, "init", "-q", "--bare");
      git(dir, "remote", "add", "origin", remoto);
      const push = spawnSync("git", ["push", "-q", "origin", "main"], { cwd: dir, encoding: "utf8" });
      assert.notEqual(push.status, 0);
      assert.doesNotMatch(push.stderr, /zebulon/i);
    } finally {
      rmSync(remoto, { recursive: true, force: true });
    }
  });
});

test("repositório aninhado (worktree) não quebra a varredura", () => {
  comRepo({}, (dir) => {
    mkdirSync(join(dir, "aninhado"));
    git(join(dir, "aninhado"), "init", "-q");
    writeFileSync(join(dir, "aninhado/a.md"), "x\n");
    const { codigo, saida } = varrer(dir);
    assert.equal(codigo, 0, saida);
  });
});
