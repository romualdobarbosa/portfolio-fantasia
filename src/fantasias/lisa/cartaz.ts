import { linhasSvg, quebrarLinhas } from "../cartaz";
import type { Site } from "../tipos";

export function cartaz(site: Site): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#fafafa"/>
  ${linhasSvg(quebrarLinhas(site.nome, 22), 80, 315, 72, 'fill="#111" font-family="sans-serif"')}
</svg>`;
}
