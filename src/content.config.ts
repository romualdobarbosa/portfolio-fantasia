import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { defineCollection } from "astro:content";
import type { Loader } from "astro/loaders";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { loadEnv } from "vite";

// process.env não enxerga o .env aqui; loadEnv lê os dois.
const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");
const base = env.CONTEUDO_DIR || "conteudo-demo";
const indexavel = env.NOINDEX === "false";

const frase = z.string().min(20).max(280);

interface Projeto {
  ordem: number;
  textoConfirmado: boolean;
  capa: string;
  imagens: { src: string }[];
}

// O schema valida cada projeto sozinho. Estas regras olham o conjunto.
function validarProjetos(projetos: { id: string; data: Projeto; filePath?: string }[]): void {
  const erros: string[] = [];

  // image() só confere o arquivo quando alguma página usa a imagem; aqui a
  // falta derruba o build mesmo antes disso.
  for (const { id, data, filePath } of projetos) {
    if (!filePath) continue;
    const pasta = dirname(resolve(filePath));
    for (const src of [data.capa, ...data.imagens.map((i) => i.src)]) {
      if (!existsSync(resolve(pasta, src))) erros.push(`${id}: a imagem ${src} não existe`);
    }
  }

  const porOrdem = new Map<number, string[]>();
  for (const { id, data } of projetos) {
    porOrdem.set(data.ordem, [...(porOrdem.get(data.ordem) ?? []), id]);
  }
  for (const [ordem, ids] of porOrdem) {
    if (ids.length > 1) erros.push(`a ordem ${ordem} se repete em: ${ids.join(", ")}`);
  }

  if (indexavel) {
    const aConfirmar = projetos.filter((p) => !p.data.textoConfirmado).map((p) => p.id);
    if (aConfirmar.length > 0) {
      erros.push(
        `NOINDEX=false, mas estes projetos têm textoConfirmado: false: ${aConfirmar.join(", ")}`,
      );
    }
  }

  if (erros.length > 0) {
    throw new Error(`Conteúdo inválido em ${base}/projetos:\n- ${erros.join("\n- ")}`);
  }
}

function projetosLoader(): Loader {
  const loader = glob({ pattern: "*/index.md", base: `./${base}/projetos` });
  return {
    name: "projetos",
    load: async (contexto) => {
      await loader.load(contexto);
      validarProjetos(
        contexto.store.values().map(({ id, data, filePath }) => ({
          id,
          data: data as unknown as Projeto,
          ...(filePath ? { filePath } : {}),
        })),
      );
    },
  };
}

const projetos = defineCollection({
  loader: projetosLoader(),
  schema: ({ image }) =>
    z.object({
      marca: z.string(),
      produto: z.string(),
      ordem: z.number().int().positive(),
      ano: z.number().int().optional(),
      capa: image(),
      capaAlt: z.string().min(5),
      desafio: frase,
      solucao: frase,
      imagens: z.array(z.object({ src: image(), alt: z.string().min(5) })).min(1),
      credito: z.string().optional(), // agência ou colaboradores
      textoConfirmado: z.boolean().default(false),
    }),
});

const site = defineCollection({
  loader: file(`./${base}/site.json`),
  schema: z.object({
    nome: z.string(),
    apelido: z.string(),
    email: z.email(),
    redes: z.array(z.object({ rede: z.string(), url: z.url() })),
    sobre: z.array(frase).min(1).max(3),
  }),
});

export const collections = { projetos, site };
