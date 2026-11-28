// Tamanho do nome no miolo de papel do estandarte, calculado no build.
// O miolo tem 40cqi de largura e 34cqi de altura (40% x 26,5% do estandarte,
// que é 600 x 780). A maior palavra precisa caber inteira numa linha, e o
// bloco todo precisa caber em altura, senão sobe por cima do Fusca desenhado.

// Avanço de cada letra da Shrikhand, em em (medido no navegador).
// prettier-ignore
const LARGURAS: Record<string, number> = {
  a: 0.66, b: 0.69, c: 0.55, d: 0.65, e: 0.56, f: 0.42, g: 0.64, h: 0.71, i: 0.38,
  j: 0.34, k: 0.7, l: 0.37, m: 1.05, n: 0.72, o: 0.66, p: 0.7, q: 0.68, r: 0.58,
  s: 0.6, t: 0.43, u: 0.69, v: 0.6, w: 0.93, x: 0.61, y: 0.62, z: 0.67,
  A: 0.7, B: 0.76, C: 0.69, D: 0.77, E: 0.67, F: 0.63, G: 0.76, H: 0.84, I: 0.41,
  J: 0.59, K: 0.8, L: 0.66, M: 1.04, N: 0.73, O: 0.73, P: 0.69, Q: 0.73, R: 0.76,
  S: 0.7, T: 0.76, U: 0.79, V: 0.73, W: 1.14, X: 0.81, Y: 0.79, Z: 0.74, " ": 0.2,
};
// Letra fora da tabela (pontuação, outro alfabeto) conta como uma das largas.
const DESCONHECIDA = 0.85;

const LARGURA = 40 * 0.95; // cqi, com folga pro desenho das letras
const ALTURA = 34 * 0.95;
const ENTRELINHA = 1.05;
export const VAO = 1.5; // cqi entre "Bloco do ..." e o nome
const PESSOA_MAX = 9.5;
const PESSOA_MIN = 4;
const BLOCO_MAX = 4.3;
const BLOCO_MIN = 2.5; // abaixo disso "Bloco do ..." fica ilegível no celular

function largura(texto: string): number {
  let total = 0;
  for (const letra of texto.normalize("NFD").replace(/\p{M}/gu, "")) total += LARGURAS[letra] ?? DESCONHECIDA;
  return total;
}

// Quantas linhas o texto ocupa quebrando só entre palavras (e depois de
// hífen, como o navegador), ou Infinity se algum pedaço não cabe sozinho.
// Só espaço comum quebra: o espaço não separável (U+00A0) segura as palavras
// juntas no navegador, então aqui elas também contam como uma só.
function linhas(texto: string, tamanho: number): number {
  const espaco = LARGURAS[" "] * tamanho;
  let n = 1;
  let atual = 0;
  for (const palavra of texto.trim().split(/[ \t\n\r]+|(?<=-)/)) {
    const w = largura(palavra) * tamanho;
    if (w > LARGURA) return Infinity;
    if (atual === 0) atual = w;
    else if (atual + espaco + w <= LARGURA) atual += espaco + w;
    else {
      n++;
      atual = w;
    }
  }
  return n;
}

export interface TamanhoNome {
  bloco: number;
  pessoa: number;
}

export function tamanhoNome(apelido: string, nome: string): TamanhoNome {
  // "Bloco do X" quebra no máximo em duas linhas: "Bloco" e "do X".
  const frase = `Bloco do ${apelido}`;
  const bloco = Math.min(BLOCO_MAX, LARGURA / Math.max(largura("Bloco"), largura(`do ${apelido}`)));
  if (bloco < BLOCO_MIN) throw new Error(`O apelido "${apelido}" é comprido demais para o estandarte.`);
  const linhasBloco = largura(frase) * bloco <= LARGURA ? 1 : 2;
  const sobra = ALTURA - linhasBloco * bloco * ENTRELINHA - VAO;

  for (let pessoa = PESSOA_MAX; pessoa >= PESSOA_MIN; pessoa -= 0.25) {
    if (linhas(nome, pessoa) * pessoa * ENTRELINHA <= sobra) return { bloco: arredonda(bloco), pessoa };
  }
  // Nem no menor tamanho cabe: melhor parar o build que partir uma palavra.
  throw new Error(`O nome "${nome}" não cabe no estandarte sem partir palavra.`);
}

function arredonda(n: number): number {
  return Math.floor(n * 100) / 100;
}
