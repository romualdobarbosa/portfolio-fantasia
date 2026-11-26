import { getCollection } from "astro:content";
import type { Artes, Fantasia } from "./tipos";

/**
 * Junta as artes pessoais que a fantasia declara com os arquivos do conteúdo.
 * Falha, e com ela o build, se faltar alguma. Ver docs/decisoes/0001.
 */
export async function carregarArtes(fantasia: Fantasia): Promise<Artes> {
  const disponiveis = new Map((await getCollection("artes")).map((a) => [a.id, a.data.src]));
  const caminho = (arquivo: string) => `${fantasia.nome}/${arquivo}`;
  const faltando = fantasia.artes.filter((a) => !disponiveis.has(caminho(a.arquivo)));
  if (faltando.length > 0) {
    throw new Error(
      `A fantasia ${fantasia.nome} exige artes pessoais que não estão no conteúdo:\n- ` +
        faltando.map((a) => `${a.id}: falta fantasias/${caminho(a.arquivo)}`).join("\n- "),
    );
  }
  return Object.fromEntries(
    fantasia.artes.map((a) => [a.id, { src: disponiveis.get(caminho(a.arquivo))!, alt: a.alt }]),
  );
}
