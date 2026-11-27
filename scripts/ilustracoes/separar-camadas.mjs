// Separa cada SVG de stencil (grupos "claro" e "escuro", saídos do
// VectorCraft) em dois arquivos de uma camada só, usados como máscara CSS:
// a cor vem dos tokens da fantasia, não do arquivo.
//   node scripts/ilustracoes/separar-camadas.mjs <pasta-origem> <pasta-destino>
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const [origem, destino] = process.argv.slice(2);
if (!origem || !destino) {
  console.error("uso: separar-camadas.mjs <origem> <destino>");
  process.exit(1);
}
mkdirSync(destino, { recursive: true });

for (const arquivo of readdirSync(origem).filter((f) => f.endsWith(".svg"))) {
  const svg = readFileSync(join(origem, arquivo), "utf8");
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) throw new Error(`${arquivo}: sem viewBox`);
  for (const camada of ["claro", "escuro"]) {
    const grupo = svg.match(new RegExp(`<g id="${camada}"[^>]*>([\\s\\S]*?)</g>`))?.[1];
    if (!grupo) throw new Error(`${arquivo}: sem grupo ${camada}`);
    // Mantém os elementos como vieram (juntar tudo num path só abriria furo
    // onde caminhos de sentidos opostos se sobrepõem); tira cor e ids.
    const formas = grupo
      .replace(/\s(fill|id|data-name|class)="[^"]*"/g, "")
      .replace(/>\s+</g, "><")
      .trim();
    const saida = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${formas}</svg>\n`;
    writeFileSync(join(destino, `${basename(arquivo, ".svg")}-${camada}.svg`), saida);
  }
}
