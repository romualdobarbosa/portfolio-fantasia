import type { CollectionEntry } from "astro:content";

/** Dados do site.json que a fantasia recebe. A fantasia nunca lê conteúdo direto. */
export type Site = CollectionEntry<"site">["data"];

// Componentes .astro chegam ao TypeScript como funções de props.
type Componente<P> = (props: P) => unknown;

/** O que toda fantasia entrega. Trocar de fantasia é trocar este objeto em ativa.ts. */
export interface Fantasia {
  nome: string;
  /** Tokens, menu e rodapé em volta da página. */
  Moldura: Componente<{ site: Site }>;
  /** Primeira seção da home. */
  Abertura: Componente<{ site: Site }>;
}
