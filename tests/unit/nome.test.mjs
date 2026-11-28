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

test("acento, espaço extra e nome vazio não mudam a conta", () => {
  assert.deepEqual(tamanhoNome("Fusca", "Ângela Conceição"), tamanhoNome("Fusca", "Angela Conceicao"));
  assert.deepEqual(tamanhoNome("Fusca", "  Ana   Maria  "), tamanhoNome("Fusca", "Ana Maria"));
  assert.deepEqual(tamanhoNome("Fusca", ""), { bloco: 4.3, pessoa: 9.5 });
});

test("espaço não separável segura as palavras juntas, como no navegador", () => {
  const separado = tamanhoNome("Fusca", "Ana Maria").pessoa;
  const junto = tamanhoNome("Fusca", "Ana\u00a0Maria").pessoa;
  assert.ok(junto < separado);
});

test("hífen deixa quebrar: o nome hifenizado cabe, a palavra única não", () => {
  assert.equal(tamanhoNome("Fusca", "Albuquerque-Wanderley").pessoa, 4.75);
  assert.throws(() => tamanhoNome("Fusca", "AlbuquerqueWanderley"), /não cabe/);
});

test("o tamanho fica sempre entre 4 e 9.5, em passos de 0.25", () => {
  for (const nome of [
    "A",
    "Ana-Maria Souza",
    "Maria Eduarda Albuquerque Wanderley de Holanda Cavalcanti",
    "Cristovão",
  ]) {
    const { pessoa } = tamanhoNome("Fusca", nome);
    assert.ok(pessoa >= 4 && pessoa <= 9.5, nome);
    assert.equal(pessoa % 0.25, 0, nome);
  }
});

test("palavra que não cabe nem no menor tamanho para o build", () => {
  assert.throws(() => tamanhoNome("Fusca", "Wwwwwwwwwwwwwwwwwwwwwwwwww"), /não cabe/);
});

test("apelido comprido demais para o build em vez de ficar ilegível", () => {
  assert.throws(() => tamanhoNome("Wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww", "Ana"), /comprido demais/);
});
