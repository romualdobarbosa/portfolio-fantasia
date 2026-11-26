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
//   --historico  todo o histórico (git log -p --all) e os e-mails de autor e committer

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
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
    checarArquivo(caminho, readFileSync(completo));
  }
} else if (modo === "stage") {
  const arquivos = listar(["diff", "--cached", "-z", "--name-only", "--diff-filter=ACMR"]);
  for (const caminho of arquivos) {
    checarArquivo(caminho, git(["show", `:${caminho}`]));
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
  }
}

if (achados.length > 0) {
  console.error(`Privacidade: ${achados.length} achado(s).`);
  for (const a of achados) console.error(`  ${a}`);
  if (termos.length === 0) console.error("(sem conteudo/privacidade.txt: só a checagem de e-mail rodou)");
  process.exit(1);
}

const escopo = { arvore: "arquivos", stage: "stage", historico: "histórico" }[modo];
const lista = termos.length > 0 ? "com a lista privada" : "sem a lista privada, só e-mails";
console.log(`Privacidade: nada encontrado (${escopo}, ${lista}).`);
