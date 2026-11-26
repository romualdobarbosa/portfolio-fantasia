// Lighthouse CI com os orçamentos da spec, em perfil de celular (o padrão do
// Lighthouse), sobre o dist/ já construído. Em JS, e não JSON, para achar a
// página de projeto no build: o slug muda entre demonstração e conteúdo real.
const { readdirSync } = require("node:fs");

const [projeto] = readdirSync("dist/projetos").sort();

const mediana = { aggregationMethod: "median" };

module.exports = {
  ci: {
    collect: {
      staticDistDir: "./dist",
      url: ["/", `/projetos/${projeto}/`, "/sobre/"],
      numberOfRuns: 3,
      settings: { chromeFlags: "--headless=new --no-sandbox" },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9, ...mediana }],
        "categories:accessibility": ["error", { minScore: 0.95, ...mediana }],
        "categories:best-practices": ["error", { minScore: 0.95, ...mediana }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500, ...mediana }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1, ...mediana }],
        "total-blocking-time": ["error", { maxNumericValue: 200, ...mediana }],
      },
    },
    // Relatórios só em disco (.lighthouseci/, fora do git). Nunca enviados
    // para lugar público, porque no CI privado o conteúdo é real.
    upload: { target: "filesystem", outputDir: ".lighthouseci" },
  },
};
