import { chromium, type FullConfig } from "@playwright/test"
import { playwrightBrowsers } from "../expectations"

export default async (config: FullConfig) => {
  const { version, versions } = playwrightBrowsers()
  const launches = new Map(
    config.projects
      .filter((project) => project.use.defaultBrowserType === "chromium")
      .map((project) => project.use.launchOptions ?? {})
      .map((options) => [JSON.stringify(options), options]),
  )
  for (const options of launches.values()) {
    const browser = await chromium.launch(options).catch(() => undefined)
    if (!browser) continue
    const running = browser.version()
    await browser.close()
    if (running !== versions.chromium) {
      console.warn(
        `The Chromium projects run Chromium ${running}, while Playwright ${version} and CI run ${versions.chromium}: screenshots and engine behavior can differ from CI. ${options.executablePath ? `Unset PLAYWRIGHT_CHROMIUM_EXECUTABLE (${options.executablePath})` : "Run `pnpm exec playwright install chromium`"} to run Playwright's own.`,
      )
    }
  }
}
