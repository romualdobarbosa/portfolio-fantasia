// Os testes ponta a ponta rodam sobre o build. Este garante que o astro dev
// também sobe limpo e serve as páginas, que é o primeiro passo de quem clona
// o repo. Roda sem cache: com cache, o dev serve páginas mesmo com o
// content.config quebrado, e o erro só aparece no log.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { astro, novoProjeto } from "./projeto-temporario.mjs";

const porta = 4391;
const url = (caminho) => `http://localhost:${porta}${caminho}`;

test("astro dev sobe sem erro e serve as páginas", async () => {
  const dir = novoProjeto();
  const dev = spawn(process.execPath, [astro, "dev", "--port", String(porta), "--ignore-lock"], {
    cwd: dir,
    env: { ...process.env, CONTEUDO_DIR: "teste" },
  });
  let saida = "";
  dev.stdout.on("data", (d) => (saida += d));
  dev.stderr.on("data", (d) => (saida += d));
  try {
    for (let i = 0; ; i++) {
      try {
        await fetch(url("/"));
        break;
      } catch {
        if (i > 60) assert.fail(`astro dev não subiu:\n${saida}`);
        await new Promise((r) => setTimeout(r, 500));
      }
    }
    for (const caminho of ["/", "/sobre/", "/projetos/cajuina-serena/", "/og.png"]) {
      const resposta = await fetch(url(caminho));
      assert.equal(resposta.status, 200, `${caminho} respondeu ${resposta.status}\n${saida}`);
    }
    assert.doesNotMatch(saida, /"level":"error"|\[ERROR\]|Content config not loaded/, saida);
  } finally {
    dev.kill();
    await new Promise((r) => dev.once("exit", r));
    rmSync(dir, { recursive: true, force: true });
  }
});
