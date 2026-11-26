// Utilitários para os cartazes de prévia de link. O SVG vira PNG pelo sharp,
// que não quebra linha sozinho: a quebra é feita aqui.

export function escaparXml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Quebra o texto em linhas de até `limite` caracteres, sem cortar palavras. */
export function quebrarLinhas(texto: string, limite: number): string[] {
  const linhas: string[] = [];
  for (const palavra of texto.split(/\s+/).filter(Boolean)) {
    const atual = linhas.at(-1);
    if (atual !== undefined && `${atual} ${palavra}`.length <= limite) linhas[linhas.length - 1] = `${atual} ${palavra}`;
    else linhas.push(palavra);
  }
  return linhas;
}

/** Linhas de texto centradas verticalmente em torno de `centroY`. */
export function linhasSvg(linhas: string[], x: number, centroY: number, tamanho: number, atributos: string): string {
  const altura = tamanho * 1.1;
  const inicio = centroY - ((linhas.length - 1) * altura) / 2 + tamanho * 0.35;
  return linhas
    .map((l, i) => `<text x="${x}" y="${inicio + i * altura}" font-size="${tamanho}" ${atributos}>${escaparXml(l)}</text>`)
    .join("");
}
