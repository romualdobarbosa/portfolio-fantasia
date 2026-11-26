// Variáveis de ambiente do build, lidas de .env ou do processo.
// process.env não enxerga o .env em tempo de config; loadEnv lê os dois.
import { loadEnv } from "vite";

const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

/** Diretório do conteúdo. Sem variável, a demonstração. */
export const conteudoDir = env.CONTEUDO_DIR || "conteudo-demo";

/** O site só é indexável com NOINDEX=false explícito. */
export const indexavel = env.NOINDEX === "false";

