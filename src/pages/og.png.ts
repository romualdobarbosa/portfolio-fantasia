// Cartaz da prévia de link da home, desenhado pela fantasia ativa com o nome
// do conteúdo. Gerado no build, nunca guardado no repositório.
import type { APIRoute } from "astro";
import { getEntry } from "astro:content";
import sharp from "sharp";
import { fantasia } from "../fantasias/ativa";

export const GET: APIRoute = async () => {
  const site = (await getEntry("site", "site"))!.data;
  const png = await sharp(Buffer.from(fantasia.cartaz(site))).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
