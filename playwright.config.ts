import { defineConfig, devices } from "@playwright/test"

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE

const chromium = {
  ...devices["Desktop Chrome"],
  launchOptions: executablePath ? { executablePath } : {},
}

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixels: 100,
      scale: "css",
      threshold: 0.05,
    },
  },
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  globalSetup: "./tests/e2e/global-setup.ts",
  projects: [
    {
      name: "light",
      use: { ...chromium, colorScheme: "light" },
    },
    {
      name: "dark",
      testMatch: /(a11y|themes|visual)\.spec\.ts/,
      use: { ...chromium, colorScheme: "dark" },
    },
    {
      name: "firefox",
      retries: 1,
      testIgnore: /\/(a11y|icons|themes|token-export|visual)\.spec\.ts$/,
      use: {
        ...devices["Desktop Firefox"],
        actionTimeout: 10_000,
        colorScheme: "light",
      },
    },
    {
      name: "webkit",
      retries: 1,
      testIgnore: /\/(a11y|icons|themes|token-export|visual)\.spec\.ts$/,
      timeout: 60_000,
      use: {
        ...devices["Desktop Safari"],
        actionTimeout: 10_000,
        colorScheme: "light",
      },
    },
  ],
  reporter: process.env.CI
    ? [
        ["github"],
        ["html", { open: "never" }],
        ["json", { outputFile: "test-results/report.json" }],
      ]
    : "list",
  retries: 0,
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  testDir: "tests/e2e",
  use: {
    baseURL: "http://localhost:4322",
    proxy: { bypass: "localhost,127.0.0.1", server: "http://127.0.0.1:9" },
    trace: process.env.CI ? "on-first-retry" : "retain-on-failure",
  },
  webServer: {
    command: process.env.E2E_PREBUILT
      ? "pnpm test:e2e:preview"
      : "pnpm test:e2e:serve",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    url: "http://localhost:4322/html/test/button/",
  },
  workers: process.env.CI ? "100%" : undefined,
})
