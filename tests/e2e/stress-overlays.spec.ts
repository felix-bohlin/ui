import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import { failsIn } from "../expectations"
import { openFixture } from "./fixtures"
import {
  SCENARIOS,
  id,
  isOpen,
  needsSelect,
  problems,
  run,
} from "./stress-overlays"

for (const { failingIn, name, steps, stillOpen = [], top } of SCENARIOS) {
  test(`${name} is on top and inside the viewport`, async ({
    browserName,
    page,
  }) => {
    failsIn(browserName, failingIn)
    test.skip(
      browserName !== "chromium" && steps.some((step) => "container" in step),
      "needs scrollIntoView({ container })",
    )
    await openFixture(page, "html", "stress/overlays")
    await needsSelect(page, steps)
    for (const step of steps) await run(page, step)
    await expect.poll(() => problems(page, top), name).toEqual([])
    for (const overlay of stillOpen)
      expect(await isOpen(page, id(overlay)), `${overlay} stays open`).toBe(
        true,
      )
  })
}

test("a menu in a right-to-left part of the page opens from its trigger's right edge", async ({
  browserName,
  page,
}) => {
  failsIn(browserName, "FIREFOX_SELF_RTL")
  await openFixture(page, "html", "stress/overlays")
  await run(page, { open: "rtl-menu" })
  const edges = () =>
    page.evaluate(() => {
      const menu = document
        .getElementById("stress-overlays-rtl-menu")!
        .getBoundingClientRect()
      const trigger = document
        .querySelector('[commandfor="stress-overlays-rtl-menu"]')!
        .getBoundingClientRect()
      return Math.round(menu.right - trigger.right)
    })
  await expect.poll(edges).toBe(0)
})

for (const theme of ["default", "bootstrap", "shadcn"]) {
  for (const [side, width] of [
    ["beside", 900],
    ["below", 280],
  ] as const) {
    test(`a submenu ${side} its menu keeps the gap between the menu and its trigger in ${theme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ height: 800, width })
      await openFixture(page, "html", "menu")
      if (theme !== "default")
        await page.addStyleTag({
          content: readFileSync(`packages/opui/themes/${theme}.css`, "utf8"),
        })
      const example = page.locator('[data-example="Submenu"]')
      const trigger = example.locator('[command="toggle-popover"]').first()
      const menu = example.locator("menu.ui-menu").first()
      const submenu = menu.locator("menu.ui-menu")
      const item = menu.locator(':scope > li > [command="toggle-popover"]')
      await trigger.evaluate((element: HTMLElement) => {
        element.style.cssText = "inset: 2rem auto auto 2rem; position: fixed"
        element.click()
      })
      await expect(menu).toBeVisible()
      await item.evaluate((element: HTMLElement) => element.click())
      const gaps = async () => {
        const [button, parent, child] = await Promise.all(
          [trigger, menu, submenu].map((locator) => locator.boundingBox()),
        )
        return {
          submenu: Math.round(
            side === "beside"
              ? child!.x - parent!.x - parent!.width
              : child!.y - parent!.y - parent!.height,
          ),
          trigger: Math.round(parent!.y - button!.y - button!.height),
        }
      }
      await expect.poll(gaps).toEqual({ submenu: 4, trigger: 4 })
    })
  }
}
