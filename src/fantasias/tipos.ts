import type { ImageMetadata } from "astro";
import type { CollectionEntry } from "astro:content";

/** Dados do site.json que a fantasia recebe. A fantasia nunca lê conteúdo direto. */
export type Site = CollectionEntry<"site">["data"];

/**
 * Arte que retrata o designer. A fantasia só declara; o arquivo mora no
 * conteúdo, em fantasias/<nome da fantasia>/<arquivo>. Ver docs/decisoes/0001.
 */
export interface ArtePessoal {
  id: string;
  arquivo: string;
  alt: string;
}

/** Artes pessoais já carregadas do conteúdo, pelo id declarado. */
export type Artes = Record<string, { src: ImageMetadata; alt: string }>;

// Componentes .astro chegam ao TypeScript como funções de props.
type Componente<P> = (props: P) => unknown;

/** O que toda fantasia entrega. Trocar de fantasia é trocar este objeto em ativa.ts. */
export interface Fantasia {
  nome: string;
  artes: ArtePessoal[];
  /** Tokens, menu e rodapé em volta da página. */
  Moldura: Componente<{ site: Site }>;
  /** Primeira seção da home. */
  Abertura: Componente<{ site: Site }>;
  Sobre: Componente<{ site: Site; artes: Artes }>;
  /** Enfeite opcional da página 404, ao lado do aviso. */
  Perdido?: Componente<Record<string, never>>;
  /** Cartaz da prévia de link (Open Graph): SVG de 1200x630, virado PNG no build. */
  cartaz: (site: Site) => string;
}
