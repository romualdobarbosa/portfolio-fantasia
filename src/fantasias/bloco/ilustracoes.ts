// Ilustrações em stencil de duas camadas (claro embaixo, escuro por cima),
// separadas por scripts/ilustracoes/separar-camadas.mjs. Cada camada vira
// máscara CSS pintada pelos tokens, então a cor não fica no arquivo.

const urls = import.meta.glob<string>("./ilustracoes/*.svg", {
  query: "?url",
  import: "default",
  eager: true,
});
const brutos = import.meta.glob<string>("./ilustracoes/*-claro.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

export interface Ilustracao {
  /** Proporção do viewBox, pronta para aspect-ratio. */
  proporcao: string;
  claro: string;
  escuro: string;
}

export function ilustracao(nome: string): Ilustracao {
  const bruto = brutos[`./ilustracoes/${nome}-claro.svg`];
  const viewBox = bruto?.match(/viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"/);
  const claro = urls[`./ilustracoes/${nome}-claro.svg`];
  const escuro = urls[`./ilustracoes/${nome}-escuro.svg`];
  if (!viewBox || !claro || !escuro) throw new Error(`Ilustração ${nome} incompleta`);
  return { proporcao: `${viewBox[1]} / ${viewBox[2]}`, claro, escuro };
}
