#!/usr/bin/env node
// Imprime a mediana das execuções do Lighthouse CI por página, a partir dos
// relatórios em .lighthouseci/. Roda depois do lhci autorun, para que o log
// do CI mostre os números e não só "passou". Sem dependências.

import { readdirSync, readFileSync } from "node:fs";

const PASTA = ".lighthouseci";

const relatorios = readdirSync(PASTA)
  .filter((nome) => nome.startsWith("lhr-") && nome.endsWith(".json"))
  .map((nome) => JSON.parse(readFileSync(`${PASTA}/${nome}`, "utf8")));

if (relatorios.length === 0) {
  console.error(`Nenhum relatório em ${PASTA}/. Rode o lhci antes.`);
  process.exit(1);
}

function mediana(valores) {
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 ? ordenados[meio] : (ordenados[meio - 1] + ordenados[meio]) / 2;
}

const porPagina = new Map();
for (const r of relatorios) {
  const caminho = new URL(r.finalDisplayedUrl ?? r.finalUrl).pathname;
  if (!porPagina.has(caminho)) porPagina.set(caminho, []);
  porPagina.get(caminho).push(r);
}

const linhas = [...porPagina].map(([caminho, rs]) => {
  const nota = (id) => Math.round(mediana(rs.map((r) => r.categories[id].score)) * 100);
  const valor = (id) => mediana(rs.map((r) => r.audits[id].numericValue));
  return {
    página: caminho,
    desempenho: nota("performance"),
    acessibilidade: nota("accessibility"),
    "boas práticas": nota("best-practices"),
    "LCP (s)": (valor("largest-contentful-paint") / 1000).toFixed(2),
    CLS: valor("cumulative-layout-shift").toFixed(3),
    "TBT (ms)": Math.round(valor("total-blocking-time")),
  };
});

console.log(`Lighthouse, perfil de celular, mediana de ${relatorios.length / porPagina.size} execuções:`);
console.table(linhas);
