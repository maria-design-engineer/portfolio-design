import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3002/";

export default defineConfig({
  testDir: ".",
  outputDir: "../test-results/artifacts",
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: baseURL.endsWith("/") ? baseURL : `${baseURL}/`,
    browserName: "chromium",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});
