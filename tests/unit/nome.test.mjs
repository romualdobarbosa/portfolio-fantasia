// O nome no estandarte nunca parte palavra e nunca passa do miolo de papel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { tamanhoNome } from "../../src/fantasias/bloco/nome.ts";

test("nome curto fica no tamanho cheio", () => {
  assert.deepEqual(tamanhoNome("Fusca", "Ana"), { bloco: 4.3, pessoa: 9.5 });
});

test("palavra que não cabe a 9.5cqi faz o nome diminuir", () => {
  // "Exemplo" a 9.5cqi ocupa 43,9cqi, mais que os 40cqi do papel.
  assert.ok(tamanhoNome("Fusca", "Designer de Exemplo").pessoa < 9.5);
});

test("nome comprido diminui mais que nome médio", () => {
  const medio = tamanhoNome("Fusca", "Cristovão Guimarães").pessoa;
  const longo = tamanhoNome("Fusca", "Maria Eduarda Albuquerque Wanderley").pessoa;
  assert.ok(longo < medio);
});

test("apelido comprido diminui só a linha do bloco", () => {
  const { bloco, pessoa } = tamanhoNome("Maracatu Atômico", "João");
  assert.ok(bloco < 4.3);
  assert.equal(pessoa, 9.5);
});
