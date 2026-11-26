import { defineConfig } from "@playwright/test";

const porta = 4322;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${porta}` },
  projects: [
    { name: "celular", use: { browserName: "chromium", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
  ],
  // Sempre contra o build de produção, como na spec.
  webServer: {
    command: `npm run build && npm run preview -- --port ${porta} --ignore-lock`,
    url: `http://localhost:${porta}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
