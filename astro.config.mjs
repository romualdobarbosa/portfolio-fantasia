// @ts-check
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

// O domínio real nunca entra no repositório: vem de SITE_URL no deploy.
const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

// https://astro.build/config
export default defineConfig({
  site: env.SITE_URL || "http://localhost:4321",
  // Nenhuma página tem bloco de código, e o Shiki usa style inline, que a CSP
  // bloquearia.
  markdown: { syntaxHighlight: false },
  security: {
    // CSP em <meta>, com hash de cada script e <style> que o Astro gera.
    // O que meta não aceita (frame-ancestors) vai em public/_headers.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
      // Atributos style="" levam números calculados no build (nome.ts,
      // atrasos do cortejo), nunca dado de visitante.
      styleDirective: { resources: [{ resource: "'unsafe-inline'", kind: "attribute" }] },
    },
  },
});
