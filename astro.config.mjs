// @ts-check
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

// O domínio real nunca entra no repositório: vem de SITE_URL no deploy.
const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

// https://astro.build/config
export default defineConfig({
  site: env.SITE_URL || "http://localhost:4321",
});
