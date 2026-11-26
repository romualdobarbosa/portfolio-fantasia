import { linhasSvg, quebrarLinhas } from "../cartaz";
import type { Site } from "../tipos";
import estandarte from "./estandarte.svg?raw";

// Cores repetidas de tokens.css (paleta Urucum): campo urucum, nome em azul-tinta.
export function cartaz(site: Site): string {
  // Cabem uns 10 caracteres por linha a 88 px na metade direita; nome longo desce para 64 px.
  let [linhas, tamanho] = [quebrarLinhas(site.nome, 10), 88];
  if (linhas.length > 3) [linhas, tamanho] = [quebrarLinhas(site.nome, 14), 64];
  const arte = estandarte.replace("<svg ", '<svg x="70" y="15" width="462" height="600" ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#d4521f"/>
  ${arte}
  ${linhasSvg(linhas, 600, 315, tamanho, 'fill="#1d2542" font-family="sans-serif" font-weight="800"')}
</svg>`;
}
