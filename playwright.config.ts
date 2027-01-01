import { defineConfig } from "@playwright/test";

// Runs against the static export, so run `npm run build` first.
export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: "http://localhost:4173",
    viewport: { width: 375, height: 667 },
    hasTouch: true,
    isMobile: true,
  },
});
