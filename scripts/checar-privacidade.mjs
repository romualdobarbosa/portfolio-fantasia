#!/usr/bin/env node
// Varredura de privacidade do repositório público.
//
// Falha (código 1) ao achar:
//   - termo de conteudo/privacidade.txt, quando o arquivo existir (só local;
//     um termo por linha, # para comentário, sem diferença de maiúscula nem acento);
//   - endereço de e-mail fora da lista permitida: noreply do GitHub,
//     noreply@anthropic.com (coautoria nos commits) e domínios reservados
//     para exemplo (example.com, .org, .net), usados no conteudo-demo.
//     O package-lock.json fica fora da checagem de e-mail: é gerado e traz
//     e-mails de mantenedores de pacotes (em avisos de "deprecated"). A lista
//     privada continua valendo para ele. O mesmo vale para as licenças OFL
//     das fontes (fontes/OFL-*.txt): a licença exige o aviso de copyright
//     intacto, e ele pode trazer o e-mail público do autor da fonte.
//
// Nunca imprime o que achou, só onde, para não vazar no log do CI.
//
// Modos:
//   (padrão)     arquivos rastreados e não ignorados da cópia de trabalho
//   --stage      conteúdo que está no stage (usado pelo hook de pre-commit)
//   --historico  todo o histórico (git log -p --all), os e-mails de autor e
//                committer e os arquivos binários de qualquer commit (usado
//                pelo hook de pre-push)
//   --mensagem <arquivo>
//                mensagem de commit (usado pelo hook de commit-msg)

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const EMAILS_PERMITIDOS = [
  /@users\.noreply\.github\.com$/i,
  /^noreply@anthropic\.com$/i,
  /@(?:[a-z0-9-]+\.)*example\.(?:com|org|net)$/i,
];

const SEM_CHECAGEM_DE_EMAIL = new Set(["package-lock.json"]);
const LICENCA_DE_FONTE = /(?:^|\/)fontes\/OFL-[^/]+\.txt$/;

function semChecagemDeEmail(caminho) {
  return SEM_CHECAGEM_DE_EMAIL.has(caminho) || LICENCA_DE_FONTE.test(caminho);
}

const modo = process.argv.includes("--historico")
  ? "historico"
  : process.argv.includes("--stage")
    ? "stage"
    : process.argv.includes("--mensagem")
      ? "mensagem"
      : "arvore";

function git(args) {
  return execFileSync("git", args, { encoding: "buffer", maxBuffer: 1024 * 1024 * 1024 });
}

const raiz = git(["rev-parse", "--show-toplevel"]).toString("utf8").trim();

function normalizar(texto) {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function lerTermos() {
  const caminho = join(raiz, "conteudo/privacidade.txt");
  if (!existsSync(caminho)) return [];
  return readFileSync(caminho, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map(normalizar)
    .map(
      // Só palavra inteira: um termo curto não pode bater dentro de um hash ou de outra palavra.
      (t) => new RegExp(`(?<![\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u"),
    );
}

function temTermo(texto) {
  const norm = normalizar(texto);
  return termos.some((re) => re.test(norm));
}

const termos = lerTermos();
const achados = [];

function emailPermitido(email) {
  return EMAILS_PERMITIDOS.some((re) => re.test(email));
}

// Devolve o motivo do achado na linha, ou null.
function checarLinha(linha, caminhoReal = "") {
  if (temTermo(linha)) return "termo da lista privada";
  if (semChecagemDeEmail(caminhoReal)) return null;
  for (const [email] of linha.matchAll(EMAIL)) {
    if (!emailPermitido(email)) return "e-mail fora da lista permitida";
  }
  return null;
}

function ehBinario(buf) {
  return buf.subarray(0, 8000).includes(0);
}

// Troca por *** cada pedaço do caminho que contém termo, para o caminho
// poder ser impresso sem revelar o termo.
function mascarar(caminho) {
  return caminho
    .split("/")
    .map((parte) => (temTermo(parte) ? "***" : parte))
    .join("/");
}

function checarArquivo(caminhoReal, buf) {
  const caminho = mascarar(caminhoReal);
  if (temTermo(caminhoReal)) {
    achados.push(`${caminho}: termo da lista privada no nome do arquivo`);
  }

  if (ehBinario(buf)) {
    if (temTermo(buf.toString("latin1"))) {
      achados.push(`${caminho}: termo da lista privada em arquivo binário`);
    }
    return;
  }

  buf
    .toString("utf8")
    .split("\n")
    .forEach((linha, i) => {
      const motivo = checarLinha(linha, caminhoReal);
      if (motivo) achados.push(`${caminho}:${i + 1}: ${motivo}`);
    });
}

function listar(args) {
  return git(args).toString("utf8").split("\0").filter(Boolean);
}

if (modo === "arvore") {
  const arquivos = listar(["ls-files", "-z", "--cached", "--others", "--exclude-standard"]);
  for (const caminho of new Set(arquivos)) {
    const completo = join(raiz, caminho);
    if (!existsSync(completo)) continue; // apagado na cópia de trabalho
    // Repositório aninhado (uma worktree, por exemplo) aparece como pasta e
    // não entra no commit deste.
    if (!statSync(completo).isFile()) continue;
    checarArquivo(caminho, readFileSync(completo));
  }
} else if (modo === "stage") {
  const arquivos = listar(["diff", "--cached", "-z", "--name-only", "--diff-filter=ACMR"]);
  for (const caminho of arquivos) {
    checarArquivo(caminho, git(["show", `:${caminho}`]));
  }
} else if (modo === "mensagem") {
  const arquivo = process.argv[process.argv.indexOf("--mensagem") + 1];
  const linhas = readFileSync(arquivo, "utf8").split("\n");
  for (const [i, linha] of linhas.entries()) {
    // Com commit -v, o diff vem depois da tesoura e já passou pelo pre-commit.
    if (/^# -+ >8 -+$/.test(linha)) break;
    if (linha.startsWith("#")) continue;
    const motivo = checarLinha(linha);
    if (motivo) achados.push(`mensagem de commit:${i + 1}: ${motivo}`);
  }
} else {
  const temCommit = (() => {
    try {
      git(["rev-parse", "--verify", "-q", "HEAD"]);
      return true;
    } catch {
      return false;
    }
  })();
  if (temCommit) {
    const log = git(["log", "--all", "-p", "--format=commit %H%n%an <%ae>%n%cn <%ce>%n%B"])
      .toString("utf8")
      .split("\n");
    let commit = "?";
    let arquivo = "";
    let arquivoReal = "";
    for (const linha of log) {
      if (linha.startsWith("commit ")) {
        commit = linha.slice(7, 19);
        arquivo = arquivoReal = "";
        continue;
      }
      if (linha.startsWith("diff --git ")) arquivo = arquivoReal = "";
      if (linha.startsWith("+++ b/")) {
        arquivoReal = linha.slice(6);
        arquivo = mascarar(arquivoReal);
      }
      const motivo = checarLinha(linha, arquivoReal);
      if (motivo) achados.push(`commit ${commit}${arquivo ? ` ${arquivo}` : ""}: ${motivo}`);
    }
    // O git log -p só diz "Binary files differ": os binários de todo o
    // histórico, inclusive os já apagados, são lidos direto do banco do git.
    const objetos = new Map();
    for (const linha of git(["rev-list", "--objects", "--all"]).toString("utf8").split("\n")) {
      const [sha, ...caminho] = linha.split(" ");
      if (sha && caminho.length > 0 && !objetos.has(sha)) objetos.set(sha, caminho.join(" "));
    }
    const lote = execFileSync("git", ["cat-file", "--batch"], {
      input: [...objetos.keys()].join("\n") + "\n",
      maxBuffer: 1024 * 1024 * 1024,
    });
    let pos = 0;
    while (pos < lote.length) {
      const fim = lote.indexOf(0x0a, pos);
      const [sha, tipo, tamanho] = lote.subarray(pos, fim).toString("utf8").split(" ");
      const conteudo = lote.subarray(fim + 1, fim + 1 + Number(tamanho));
      pos = fim + 1 + Number(tamanho) + 1;
      if (tipo !== "blob" || !ehBinario(conteudo)) continue;
      if (temTermo(conteudo.toString("latin1"))) {
        achados.push(`binário ${mascarar(objetos.get(sha))} (${sha.slice(0, 12)}): termo da lista privada`);
      }
    }
  }
}

if (achados.length > 0) {
  console.error(`Privacidade: ${achados.length} achado(s).`);
  for (const a of achados) console.error(`  ${a}`);
  if (termos.length === 0) console.error("(sem conteudo/privacidade.txt: só a checagem de e-mail rodou)");
  process.exit(1);
}

const escopo = { arvore: "arquivos", stage: "stage", historico: "histórico", mensagem: "mensagem" }[modo];
const lista = termos.length > 0 ? "com a lista privada" : "sem a lista privada, só e-mails";
console.log(`Privacidade: nada encontrado (${escopo}, ${lista}).`);
