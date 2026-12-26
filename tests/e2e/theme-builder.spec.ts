import { readdirSync, readFileSync } from "node:fs"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"
import { checkTheme } from "../../packages/opui/bin/check-theme.mjs"
import { iconTokensOf } from "../../src/utils/theme-icons"
import { resolveDocument } from "../dtcg-resolver"
import { axeNodes, instantScrolling, settle } from "./fixtures"

const PRESETS =
  readdirSync(new URL("../../packages/opui/themes/", import.meta.url)).filter(
    (file) => file.endsWith(".css"),
  ).length + 1

const open = async (page: Page, width = 1440) => {
  await instantScrolling(page)
  await page.setViewportSize({ height: 900, width })
  await page.goto("/theme-builder/")
  await expect(page.locator("[data-contrast-text]")).not.toHaveText(
    "Checking contrast",
  )
}

const changes = (page: Page) => page.locator("[data-change-count]")

const toast = (page: Page) =>
  page.locator("#builder-toaster li:not([inert]) .ui-content > p")

const room = (page: Page, id: string) => page.locator(`[data-room="${id}"]`)

const group = (page: Page, id: string) => page.locator(`[data-group="${id}"]`)

const opened = async (drawer: Locator) => {
  await expect(drawer).toHaveAttribute("open")
  await settle(drawer)
}

const closed = async (drawer: Locator) => {
  await expect(drawer).not.toHaveAttribute("open")
  await settle(drawer)
}

const saved = (page: Page) => page.locator("#builder-saved")

const openSaved = async (page: Page) => {
  await page.locator("[data-saved]").click()
  await opened(saved(page))
}

const lockIds = async (page: Page) =>
  [
    ...(await (await page.request.get("/theme-builder/")).text()).matchAll(
      /data-lock="([^"]+)"/g,
    ),
  ].map(([, id]) => id)

test("opens on Start with the preset cards and no changes", async ({
  page,
}) => {
  await open(page)
  await expect(room(page, "start")).toHaveAttribute("aria-current", "true")
  await expect(group(page, "start")).toBeVisible()
  await expect(group(page, "brand")).toBeHidden()
  await expect(
    page.locator('[data-presets] input[name="builder-preset"]'),
  ).toHaveCount(PRESETS)
  await expect(
    page.locator('[data-presets] input[name="builder-preset"]:checked'),
  ).toHaveValue("")
  await expect(changes(page)).toHaveText("No changes")
  await expect(page.locator("[data-contrast-text]")).toHaveText(
    /^All \d+ contrast checks pass$/,
  )
})

test("the rail switches rooms and remembers the last one", async ({ page }) => {
  await open(page)
  await room(page, "typography").click()
  await expect(group(page, "typography")).toBeVisible()
  await expect(group(page, "start")).toBeHidden()
  await expect(room(page, "typography")).toHaveAttribute("aria-current", "true")
  await expect(group(page, "typography").locator("h3")).toBeFocused()
  await page.reload()
  await expect(group(page, "typography")).toBeVisible()
  await expect(group(page, "start")).toBeHidden()
})

test("search lists matching settings from every room", async ({ page }) => {
  await open(page)
  const search = page.locator('input[name="builder-search"]')
  await search.fill("radius")
  await expect(page.locator("[data-search-summary]")).toContainText(
    'settings match "radius"',
  )
  await expect(page.locator('[data-control="chip-radius"]')).toBeVisible()
  await expect(page.locator('[data-control="font-body"]')).toBeHidden()
  await expect(page.locator("[data-presets]")).toBeHidden()
  await search.fill("zzzz")
  await expect(page.locator("[data-search-summary]")).toHaveText(
    'No settings match "zzzz".',
  )
  await search.press("Escape")
  await expect(page.locator("[data-search-summary]")).toBeHidden()
  await expect(group(page, "start")).toBeVisible()
  await expect(page.locator("[data-presets]")).toBeVisible()
})

test("a preset card switches the starting point", async ({ page }) => {
  await open(page)
  await page.locator(".preset-card", { hasText: "Material" }).click()
  await expect(page.locator("[data-preset-name]")).toHaveText("Material")
  await expect(toast(page)).toHaveText("Starting from Material.")
  await expect(
    page.locator('[data-presets] input[name="builder-preset"]:checked'),
  ).toHaveValue("material")
  await page.locator('[data-mood="minimal"]').click()
  await expect(toast(page)).toHaveText("Minimal applied.")
  await page.locator(".preset-card", { hasText: "Bootstrap" }).click()
  await expect(toast(page)).toHaveText(
    "Starting from Bootstrap. Your changes are kept.",
  )
})

test("the Corners control selects None for a preset whose radius is 0px", async ({
  page,
}) => {
  await open(page)
  await page.locator(".preset-card", { hasText: "GOV.UK" }).click()
  await expect(page.locator("[data-preset-name]")).toHaveText("GOV.UK")
  await room(page, "corners").click()
  await expect(
    page
      .locator('[data-control="corners"]')
      .getByRole("radio", { checked: true }),
  ).toHaveAccessibleName("None")
})

test("each preset card keeps its own theme after a preset is picked", async ({
  page,
}) => {
  await open(page)
  const looks = () =>
    page.locator(".preset-card .ui-button.ui-filled").evaluateAll((buttons) =>
      buttons.map((button) => {
        const style = getComputedStyle(button)
        return `${style.borderRadius} ${style.fontFamily}`
      }),
    )
  const before = await looks()
  expect(new Set(before).size).toBe(PRESETS)
  await page.locator(".preset-card", { hasText: "Shadcn" }).click()
  await expect(page.locator("[data-preset-name]")).toHaveText("Shadcn")
  expect(await looks()).toEqual(before)
})

test("the buttons of a preset with its own control radius follow the corners on request", async ({
  page,
}) => {
  await open(page)
  const button = page
    .locator('[data-tab="components"] .ui-button.ui-filled:not(.ui-small)')
    .first()
  const shape = page.locator('[data-control="button-shape"]')
  await page.locator(".preset-card", { hasText: "Shadcn" }).click()
  await expect(button).toHaveCSS("border-radius", "8px")
  await room(page, "corners").click()
  await expect(shape.getByRole("radio", { checked: true })).toHaveCount(0)
  await shape.getByText("Follow corners", { exact: true }).click()
  await expect(button).toHaveCSS("border-radius", "14px")
  await room(page, "start").click()
  await page.locator('[data-mood="corporate"]').click()
  await expect(button).toHaveCSS("border-radius", "4px")
})

test("Reset clears the changes and keeps the preset", async ({ page }) => {
  await open(page)
  await page.locator(".preset-card", { hasText: "Material" }).click()
  await page.locator('[data-mood="minimal"]').click()
  await expect(changes(page)).not.toHaveText("No changes")
  await page.locator("[data-reset-all]").click()
  await expect(changes(page)).toHaveText("No changes")
  await expect(page.locator("[data-preset-name]")).toHaveText("Material")
  await expect(
    page.locator('[data-presets] input[name="builder-preset"]:checked'),
  ).toHaveValue("material")
})

test("a mood applies a bundle of changes that Undo or a second press takes back", async ({
  page,
}) => {
  test.setTimeout(60_000)
  await open(page)
  await expect(page.locator('[data-mood="playful"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  )
  await page.locator('[data-mood="playful"]').click()
  await expect(toast(page)).toHaveText("Playful applied.")
  await expect(page.locator('[data-mood="playful"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(page.locator('[data-mood="minimal"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  )
  await expect(changes(page)).not.toHaveText("No changes")
  await expect(page.locator('[data-room-count="corners"]')).toBeVisible()
  await expect(
    page.locator('[data-control="corners"] .builder-control-origin'),
  ).toHaveText("Changed")
  await page
    .locator("#builder-toaster li:not([inert])")
    .getByRole("button", { name: "Undo" })
    .click()
  await expect(toast(page)).toHaveText("Undone.")
  await expect(changes(page)).toHaveText("No changes")
  await expect(page.locator('[data-mood="playful"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  )
  await expect(page.locator("[data-redo-history]")).toBeFocused()
  await page.locator('[data-mood="playful"]').click()
  await expect(toast(page)).toHaveText("Playful applied.")
  await page.locator('[data-mood="playful"]').click()
  await expect(toast(page)).toHaveText("Playful removed.")
  await expect(page.locator('[data-mood="playful"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  )
  await expect(changes(page)).toHaveText("No changes")
})

test("shuffle skips locked rooms", async ({ page }) => {
  await open(page)
  await room(page, "status").click()
  await expect(page.locator('[data-lock="status"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  )
  await page.locator('[data-lock="status"]').click()
  await expect(page.locator('[data-lock="status"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.locator("[data-shuffle]").click()
  await expect(toast(page)).toHaveText("Shuffled the unlocked settings.")
  await expect(changes(page)).not.toHaveText("No changes")
  await expect(page.locator('[data-room-count="status"]')).toBeHidden()
})

test("shuffle changes nothing when every room is locked", async ({ page }) => {
  const locks = await lockIds(page)
  expect(locks).toContain("status")
  await page.addInitScript(
    (ids) => localStorage.setItem("opui-builder-locks", JSON.stringify(ids)),
    locks,
  )
  await open(page)
  await expect(page.locator('[data-lock][aria-pressed="true"]')).toHaveCount(
    locks.length,
  )
  await page.locator("[data-shuffle]").click()
  await expect(toast(page)).toHaveText("Shuffled the unlocked settings.")
  await expect(changes(page)).toHaveText("No changes")
})

test("locks survive a reload", async ({ page }) => {
  await open(page)
  await room(page, "status").click()
  await page.locator('[data-lock="status"]').click()
  await expect(page.locator('[data-lock="status"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.reload()
  await expect(page.locator('[data-lock="status"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(page.locator('[data-lock][aria-pressed="true"]')).toHaveCount(1)
})

test("the contrast drawer links a check to its setting", async ({ page }) => {
  await open(page)
  await page.locator("[data-contrast]").click()
  const drawer = page.locator("#builder-contrast")
  await expect(drawer).toHaveAttribute("open")
  await expect(drawer.locator("[data-summary='success']")).toContainText(
    "checks pass",
  )
  expect(
    await drawer.evaluate((dialog) => {
      dialog.scrollTop = 50
      return [
        dialog.scrollTop,
        getComputedStyle(dialog).overflowY,
        getComputedStyle(document.documentElement).overflow,
      ]
    }),
  ).toEqual([0, "clip", "clip"])
  await drawer.locator('[data-go="critical"]').click()
  await expect(drawer).not.toHaveAttribute("open")
  await expect(group(page, "status")).toBeVisible()
  await expect(
    page.locator('[data-control="critical"] .oklch-trigger').first(),
  ).toBeFocused()
})

test("the export drawer holds the CSS", async ({ page }) => {
  await open(page)
  await page.locator('[data-mood="minimal"]').click()
  await page.getByRole("button", { name: "Export CSS" }).click()
  const drawer = page.locator("#builder-export")
  await expect(drawer).toHaveAttribute("open")
  await expect(drawer.locator("[data-css]")).toContainText(
    "@layer theme.custom",
  )
  await expect(drawer.locator("[data-css]")).toContainText("--ui-radius: 0;")
  await expect(drawer.locator("[data-exceptions-download]")).toBeHidden()
  await expect(drawer.locator("[data-exceptions-note]")).toBeHidden()
  await drawer.locator("[data-css-copy]").click()
  await expect(drawer.locator("[data-css-status]")).toHaveText(
    /Copied theme\.css\.|Could not copy\./,
  )
})

test("the export drawer writes the exceptions for the pinned colors the contrast report measured passing", async ({
  page,
}) => {
  await open(page)
  const paste = page.locator('input[name="builder-paste"]')
  await paste.fill(`@layer theme.custom {
    :where(html, .ui-scope, .ui-contrast-more) {
      --ui-button-on-accent: oklch(1 0 0);
      --ui-field-border-color: light-dark(oklch(0.5 0 0), oklch(0.7 0 0));
      --ui-text: light-dark(oklch(0.3 0 0), oklch(0.9 0 0));
      --ui-text-subtle: light-dark(oklch(0.8 0 0), oklch(0.4 0 0));
    }
  }`)
  await paste.dispatchEvent("change")
  await expect(toast(page)).toHaveText(
    "Loaded Default with 4 tokens from the CSS.",
  )
  await page.locator("[data-contrast]").click()
  const report = page.locator("#builder-contrast")
  await opened(report)
  await expect(report.locator("[data-summary='warning']")).toBeVisible()
  const lowest = async (token: string) =>
    Math.min(
      ...(
        await report
          .locator("tbody")
          .filter({
            has: page.locator(
              ".preview-contrast-group .preview-contrast-token",
              { hasText: new RegExp(`^${token}$`) },
            ),
          })
          .locator(".preview-contrast-value")
          .allTextContents()
      ).map(Number),
    )
  const ratios = {
    "--ui-field-border-color": await lowest("--ui-field-border-color"),
    "--ui-text": await lowest("--ui-text"),
    "--ui-text-subtle": await lowest("--ui-text-subtle"),
  }
  expect(ratios["--ui-field-border-color"]).toBeGreaterThanOrEqual(3)
  expect(ratios["--ui-text"]).toBeGreaterThanOrEqual(4.5)
  expect(ratios["--ui-text-subtle"]).toBeLessThan(4.5)
  await page.keyboard.press("Escape")
  await closed(report)

  await page.getByRole("button", { name: "Export CSS" }).click()
  const drawer = page.locator("#builder-export")
  await opened(drawer)
  await expect(drawer.locator("[data-exceptions-note]")).toBeVisible()
  const [cssFile] = await Promise.all([
    page.waitForEvent("download"),
    drawer.locator("[data-css-download]").click(),
  ])
  const [exceptionsFile] = await Promise.all([
    page.waitForEvent("download"),
    drawer.locator("[data-exceptions-download]").click(),
  ])
  expect(exceptionsFile.suggestedFilename()).toBe("theme-exceptions.json")
  await expect(drawer.locator("[data-css-status]")).toHaveText(
    "Downloaded theme-exceptions.json, the pinned colors that pass in light, dark and more contrast.",
  )
  const css = readFileSync(await cssFile.path(), "utf8")
  const exceptions = JSON.parse(
    readFileSync(await exceptionsFile.path(), "utf8"),
  )
  const reason = (ratio: number) =>
    `${Math.floor(ratio * 10) / 10}:1 or more against --ui-surface, measured in the Theme builder`
  expect(exceptions).toEqual({
    "unmeasured-contrast": {
      "--ui-field-border-color": reason(ratios["--ui-field-border-color"]),
      "--ui-text": reason(ratios["--ui-text"]),
    },
  })
  const warned = (found: { rule: string; token: string }[]) =>
    found
      .filter(({ rule }) => rule === "unmeasured-contrast")
      .map(({ token }) => token)
      .toSorted()
  expect(warned(checkTheme(css).problems)).toEqual([
    "--ui-button-on-accent",
    "--ui-field-border-color",
    "--ui-text",
    "--ui-text-subtle",
  ])
  const { excepted, problems } = checkTheme(css, { exceptions })
  expect(warned(problems)).toEqual([
    "--ui-button-on-accent",
    "--ui-text-subtle",
  ])
  expect(warned(excepted)).toEqual(["--ui-field-border-color", "--ui-text"])
})

const split = (page: Page) => page.locator("[data-split]")

const centerOf = async (target: Locator) => {
  const box = (await target.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

const drag = async (page: Page, target: Locator, by: [number, number]) => {
  const { x, y } = await centerOf(target)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + by[0] / 2, y + by[1] / 2, { steps: 4 })
  await page.mouse.move(x + by[0], y + by[1], { steps: 4 })
}

test("the showcase splits between light and dark, and follows the Light, Both and Dark buttons", async ({
  page,
}) => {
  await open(page)
  const view = (value: string) =>
    page.locator(`input[data-view][value="${value}"]`)
  await expect(split(page)).toHaveAttribute("aria-valuetext", "50% light")
  await split(page).press("ArrowRight")
  await expect(split(page)).toHaveAttribute("aria-valuetext", "60% light")
  await split(page).press("End")
  await expect(split(page)).toHaveAttribute("aria-valuetext", "Light")
  await expect(view("light")).toBeChecked()
  await expect(page.locator('[data-pane="dark"]')).toHaveAttribute("inert")
  await page.locator('label:has(input[data-view][value="both"])').click()
  await expect(split(page)).toHaveAttribute("aria-valuetext", "60% light")
  await expect(page.locator('[data-pane="dark"]')).not.toHaveAttribute("inert")
  await settle(page.locator("[data-showcase]"))
  const canvas = (await page.locator("[data-showcase]").boundingBox())!
  await drag(page, split(page), [
    canvas.x + 4 - (await centerOf(split(page))).x,
    0,
  ])
  await page.mouse.up()
  await expect(split(page)).toHaveAttribute("aria-valuetext", "Dark")
  await expect(view("dark")).toBeChecked()
})

test("on a phone the preview stays in view above the settings", async ({
  page,
}) => {
  await open(page, 390)
  const builder = page.locator(".theme-builder")
  const handle = page.locator("[data-tray-handle]")
  const tray = page.locator(".builder-tray")
  const canvas = page.locator("[data-showcase]")
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(canvas).toBeVisible()
  await expect(group(page, "start")).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight,
    ),
  ).toBe(true)

  await handle.click()
  await expect(builder).toHaveAttribute("data-tray", "full")
  await expect(handle).toHaveAttribute("aria-expanded", "true")
  await expect(page.locator('input[name="builder-search"]')).toBeVisible()
  await handle.click()
  await expect(builder).toHaveAttribute("data-tray", "half")

  await room(page, "corners").click()
  await expect(group(page, "corners")).toBeVisible()
  await room(page, "corners").click()
  await expect(builder).toHaveAttribute("data-tray", "closed")
  await expect(tray).toHaveAttribute("inert")
  await expect(page.locator(".preview-tabs")).toBeVisible()
  await room(page, "depth").click()
  await expect(builder).toHaveAttribute("data-tray", "half")
  await expect(group(page, "depth")).toBeVisible()
  await settle(tray)

  await drag(page, handle, [0, 890 - (await centerOf(handle)).y])
  await page.mouse.up()
  await expect(builder).toHaveAttribute("data-tray", "closed")
})

test("a row that scrolls fades at each edge with more to scroll", async ({
  page,
}) => {
  await open(page, 402)
  test.skip(
    !(await page.evaluate(() =>
      CSS.supports("animation-timeline", "scroll()"),
    )),
    "This browser has no scroll-driven animations",
  )
  const shelf = page.locator(".builder-shelf").first()
  const tabs = page.locator(".preview-tabs")
  const fades = (row: Locator) =>
    row.evaluate((element) => {
      const style = getComputedStyle(element)
      return ["start", "end"].map(
        (edge) =>
          parseFloat(style.getPropertyValue(`--builder-fade-${edge}`)) > 0,
      )
    })
  const scrollTo = (row: Locator, left: number) =>
    row.evaluate((element, x) => element.scrollTo(x, 0), left)

  await expect.poll(() => fades(shelf)).toEqual([false, true])
  expect(
    await shelf.evaluate((element) => {
      const edge = element.getBoundingClientRect().right
      return [...element.children].some((card) => {
        const { left, right } = card.getBoundingClientRect()
        return left < edge - 16 && right > edge
      })
    }),
  ).toBe(true)
  await scrollTo(shelf, 120)
  await expect.poll(() => fades(shelf)).toEqual([true, true])
  await scrollTo(shelf, 9999)
  await expect.poll(() => fades(shelf)).toEqual([true, false])

  await page.setViewportSize({ height: 900, width: 1000 })
  await expect.poll(() => fades(shelf)).toEqual([false, false])
  await expect.poll(() => fades(tabs)).toEqual([false, true])
  await scrollTo(tabs, 9999)
  await expect.poll(() => fades(tabs)).toEqual([true, false])
  await page.setViewportSize({ height: 900, width: 1600 })
  await expect.poll(() => fades(tabs)).toEqual([false, false])
})

test("on a phone the menu button opens the site menu", async ({ page }) => {
  await open(page, 390)
  await page.locator(".builder-menu").click()
  await expect(page.locator("#mobile-menu-drawer")).toHaveAttribute("open")
})

test("dragging the color pad previews the color and sets it on release", async ({
  page,
}) => {
  await open(page)
  await room(page, "brand").click()
  const area = page.locator("[data-pad-area]")
  const button = page
    .locator('[data-pane="light"] .ui-button.ui-primary.ui-filled')
    .first()
  const fill = () =>
    button.evaluate((element) => getComputedStyle(element).backgroundColor)
  const before = await fill()
  await drag(page, area, [-120, 10])
  await expect.poll(fill).not.toBe(before)
  await expect(changes(page)).toHaveText("2 changes")
  const rested = await fill()
  const box = (await area.boundingBox())!
  await page.mouse.move(box.x + 10, box.y + box.height / 2)
  await expect.poll(fill).not.toBe(rested)
  await page.mouse.up()
  await expect(changes(page)).toHaveText("2 changes")
  await expect(page.locator('[data-pane="light"]')).not.toHaveAttribute(
    "style",
    /--ui-/,
  )
  await page.locator("[data-undo-history]").click()
  await expect(changes(page)).toHaveText("No changes")
})

test("the arrow keys turn the hue of the color pad", async ({ page }) => {
  await open(page)
  await room(page, "brand").click()
  const area = page.locator("[data-pad-area]")
  const hue = Number(await area.getAttribute("aria-valuenow"))
  await area.press("ArrowRight")
  await expect(area).toHaveAttribute("aria-valuenow", `${hue + 2}`)
  await expect(
    page.locator('[data-control="brand"] [data-caption]').first(),
  ).toContainText(` ${hue + 2})`)
})

test("From a photo in the Color room opens the file picker", async ({
  page,
}) => {
  await open(page)
  await room(page, "brand").click()
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    group(page, "brand").getByRole("button", { name: "From a photo" }).click(),
  ])
  expect(chooser.isMultiple()).toBe(false)
})

test("a font pair sets both fonts, and a second press takes them back", async ({
  page,
}) => {
  await page.route("**/fontsource/css/**", (route) =>
    route.fulfill({ body: "", contentType: "text/css" }),
  )
  await open(page)
  await room(page, "typography").click()
  const pair = page.locator('[data-font-pair="magazine"]')
  await pair.click()
  await expect(toast(page)).toHaveText("Magazine fonts applied.")
  await expect(pair).toHaveAttribute("aria-pressed", "true")
  await expect(
    page.locator('[data-control="font-heading"] select'),
  ).toHaveValue("Playfair Display")
  await pair.click()
  await expect(toast(page)).toHaveText("Magazine fonts removed.")
  await expect(changes(page)).toHaveText("No changes")
})

test("the exact roundness slider sets a radius between the steps", async ({
  page,
}) => {
  await open(page)
  await room(page, "corners").click()
  await page.locator("input[data-corner-size]").fill("0.8125")
  await expect
    .poll(() =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement)
          .getPropertyValue("--ui-radius")
          .trim(),
      ),
    )
    .toBe("0.8125rem")
  await expect(
    page
      .locator('[data-control="corners"]')
      .getByRole("radio", { checked: true }),
  ).toHaveCount(0)
})

test("has no axe violations, with the drawers open too", async ({ page }) => {
  test.setTimeout(90_000)
  await open(page)
  const check = async (label: string) => {
    const { violations } = await new AxeBuilder({ page })
      .exclude("iframe")
      .analyze()
    expect(axeNodes(violations), label).toEqual([])
  }
  await check("start")
  await page.locator("[data-contrast]").click()
  await check("contrast drawer")
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Export CSS" }).click()
  await check("export drawer")
})

test("has no axe violations on a phone", async ({ page }) => {
  await open(page, 390)
  await room(page, "brand").click()
  const { violations } = await new AxeBuilder({ page })
    .include(".builder-toolbar")
    .include("[data-showcase]")
    .include("[data-tray-handle]")
    .include('[data-group="brand"]')
    .include(".builder-rail")
    .analyze()
  expect(axeNodes(violations)).toEqual([])
})

test("pasting a color, a theme.css or an image sets the theme", async ({
  page,
}) => {
  await open(page)
  const paste = page.locator('input[name="builder-paste"]')
  await paste.fill("#ff6600")
  await paste.dispatchEvent("change")
  await expect(toast(page)).toContainText("Brand color set to oklch(")
  await expect(changes(page)).toHaveText("2 changes")
  await paste.fill("nothing useful")
  await paste.dispatchEvent("change")
  await expect(toast(page)).toHaveText(
    "Nothing to use there. Paste a color, a theme.css or an image.",
  )
  await paste.fill(`@layer theme.custom {
    :where(html, .ui-scope, .ui-contrast-more) {
      --ui-radius: 1rem;
      --ui-density: 0.875;
    }
  }`)
  await paste.dispatchEvent("change")
  await expect(toast(page)).toHaveText(
    "Loaded Default with 2 tokens from the CSS.",
  )
  await expect(
    page.locator('[data-control="corners"] .builder-control-origin'),
  ).toHaveText("Changed")
  await page.evaluate(() => {
    const box = document.createElement("div")
    box.id = "swatch"
    box.style.cssText =
      "position: fixed; inset: 0; z-index: 99999; background: rgb(30, 90, 220)"
    document.body.append(box)
  })
  const png = await page.screenshot({
    clip: { height: 32, width: 32, x: 0, y: 0 },
  })
  await page.evaluate(() => document.getElementById("swatch")?.remove())
  await page
    .locator("[data-paste-file]")
    .setInputFiles({ buffer: png, mimeType: "image/png", name: "blue.png" })
  await expect(toast(page)).toContainText("from the image.")
  await expect(
    page.locator('[data-control="brand"] [data-caption]').first(),
  ).toContainText(/ 2[5-7]\d/)
})

test("undo and redo walk the history, also from the keyboard", async ({
  page,
}) => {
  await open(page)
  await expect(page.locator("[data-undo-history]")).toBeDisabled()
  await page.locator('[data-mood="corporate"]').press("Enter")
  await expect(toast(page)).toHaveText("Corporate applied.")
  await page.locator('[data-mood="playful"]').press("Enter")
  await expect(toast(page)).toHaveText("Playful applied.")
  await page.locator("[data-undo-history]").click()
  await expect(toast(page)).toHaveText("Undone.")
  await expect(page.locator('[data-mood="corporate"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.locator("[data-redo-history]").click()
  await expect(toast(page)).toHaveText("Redone.")
  await expect(page.locator('[data-mood="playful"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.locator(".builder-title").click()
  await page.keyboard.press("Control+z")
  await expect(toast(page)).toHaveText("Undone.")
  await page.keyboard.press("Control+z")
  await expect(changes(page)).toHaveText("No changes")
  await expect(page.locator("[data-redo-history]")).toBeEnabled()
})

test("a saved theme loads and compares", async ({ page }) => {
  test.setTimeout(60_000)
  await open(page)
  await page.locator('[data-mood="minimal"]').click()
  await expect(changes(page)).not.toHaveText("No changes")
  const drawer = saved(page)
  await openSaved(page)
  await drawer.locator('input[name="snapshot-name"]').fill("Mono")
  await drawer.locator("[data-save-form] button[type=submit]").click()
  await expect(drawer.locator("[data-saved-status]")).toHaveText("Saved Mono.")
  await expect(drawer.locator("[data-snapshots] li")).toHaveCount(1)
  await drawer.locator("[data-snapshots] [data-compare]").click()
  await closed(drawer)
  await expect(
    page.locator('input[name="preview-tab"][value="compare"]'),
  ).toBeChecked()
  await expect(page.locator("#preview-compare-other")).toHaveText("Mono")
  await expect(page.locator("#preview-compare-yours")).toHaveText("Yours")
  await page.locator("[data-reset-all]").click()
  await expect(changes(page)).toHaveText("No changes")
  await openSaved(page)
  await drawer.locator("[data-snapshots] [data-load]").click()
  await closed(drawer)
  await expect(toast(page)).toHaveText("Loaded Mono.")
  await expect(page.locator('[data-mood="minimal"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
})

test("a gallery theme loads and a saved theme deletes", async ({ page }) => {
  await page.addInitScript(
    (snapshots) =>
      localStorage.setItem("opui-builder-snapshots", JSON.stringify(snapshots)),
    [
      {
        id: "mono",
        name: "Mono",
        saved: Date.UTC(2026, 10, 2),
        theme: { preset: null, tokens: { "--ui-radius": "0" } },
      },
    ],
  )
  await open(page)
  const drawer = saved(page)
  await openSaved(page)
  await expect(drawer.locator("[data-snapshots] li")).toHaveCount(1)
  await expect(drawer.locator("[data-snapshots] [data-name]")).toHaveText(
    "Mono",
  )
  await drawer.locator('[data-gallery="paper"] [data-gallery-use]').click()
  await closed(drawer)
  await expect(toast(page)).toHaveText("Using Paper from the gallery.")
  await expect(changes(page)).not.toHaveText("No changes")
  await openSaved(page)
  await drawer.locator("[data-snapshots] [data-delete]").click()
  await expect(drawer.locator("[data-snapshots] li")).toHaveCount(0)
  await expect(drawer.locator("[data-snapshots-empty]")).toBeVisible()
})

test("the States tab shows forced states and Show me spotlights the canvas", async ({
  page,
}) => {
  await open(page)
  await page.locator(".preview-tabs label", { hasText: "States" }).click()
  await expect(
    page.locator('[data-tab="states"] button[disabled]').first(),
  ).toBeVisible()
  await expect(
    page.locator('[data-tab="states"] [aria-invalid="true"]').first(),
  ).toBeAttached()
  await room(page, "corners").click()
  await page.locator('[data-control="corners"] [data-spot]').click()
  await expect(
    page.locator('input[name="preview-tab"][value="components"]'),
  ).toBeChecked()
  await expect(page.locator(".is-spotlit").first()).toBeVisible()
  await expect(page.locator(".is-spotlit")).toHaveCount(0, { timeout: 5000 })
})

test("the All tokens room resolves every token and takes a value", async ({
  page,
}) => {
  await open(page)
  await room(page, "tokens").click()
  await expect(group(page, "tokens")).toBeVisible()
  await expect(
    page.locator('[data-token="--ui-radius"] [data-light] [data-text]'),
  ).toHaveText("8px")
  await expect(
    page.locator('[data-token="--ui-primary"] [data-dark] [data-text]'),
  ).toContainText("oklch(")
  const field = page.locator('input[name="token-ui-space-8"]')
  await field.fill("9rem")
  await field.dispatchEvent("change")
  await expect(changes(page)).toHaveText("1 change")
  await expect(page.locator('[data-room-count="tokens"]')).toHaveText("1")
  await field.fill("url(evil)")
  await field.dispatchEvent("change")
  await expect(toast(page)).toContainText(
    "is not a value --ui-space-8 can take",
  )
  await expect(field).toHaveValue("9rem")
  await page.locator('input[name="builder-search"]').fill("space-5")
  await expect(page.locator("[data-search-summary]")).toHaveText(
    '2 settings match "space-5".',
  )
  await expect(page.locator("[data-token]:visible")).toHaveCount(2)
  await expect(page.locator('[data-token="--ui-space-5"]')).toBeVisible()
  await expect(
    page.locator('[data-token="--ui-field-group-gap"]'),
  ).toBeVisible()
})

test("the site loads the first web font of a stack past a font it doesn't ship, and none after a generic family", async ({
  page,
}) => {
  await page.route("**/fontsource/css/**", (route) =>
    route.fulfill({ body: "", contentType: "text/css" }),
  )
  await open(page)
  await page.evaluate(() => {
    window.themeUtils.applyThemeCss(null, "", {
      "--ui-font-family-body": 'GTAArtDeco, "Crimson Pro", serif',
      "--ui-font-family-heading": "system-ui, Lora, sans-serif",
    })
  })
  await expect(
    page.locator('link[href*="fontsource/css/crimson-pro"]'),
  ).toHaveCount(4)
  await expect(page.locator('link[href*="fontsource/css/lora"]')).toHaveCount(0)
})

test("a web font loads on the site and the export imports it", async ({
  page,
}) => {
  await page.route("**/fontsource/css/**", (route) =>
    route.fulfill({ body: "", contentType: "text/css" }),
  )
  await open(page)
  await room(page, "typography").click()
  await page.locator('[data-control="font-body"] select').selectOption("Lora")
  await expect(page.locator('link[href*="fontsource/css/lora"]')).toHaveCount(4)
  await page.getByRole("button", { name: "Export CSS" }).click()
  await expect(page.locator("#builder-export [data-css]")).toContainText(
    '@import url("https://cdn.jsdelivr.net/fontsource/css/lora@latest/400.css");',
  )
  await expect(page.locator("#builder-export [data-font-text]")).toContainText(
    "loads Lora from the Fontsource CDN",
  )
  const drawer = page.locator("#builder-export")
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    drawer.locator("[data-json-download]").click(),
  ])
  expect(download.suggestedFilename()).toBe("theme.resolver.json")
  await expect(drawer.locator("[data-css-status]")).toHaveText(
    "Downloaded theme.resolver.json, the tokens theme.css sets in light, dark and more contrast.",
  )
  const changed = JSON.parse(readFileSync(await download.path(), "utf8"))
  const modes = ["light", "dark", "light-more-contrast", "dark-more-contrast"]
  const familyOf = (tokens: Map<string, { $value?: unknown }>, path: string) =>
    ((tokens.get(path)?.$value ?? []) as string[])[0]
  const css = (await drawer.locator("[data-css]").textContent()) ?? ""
  const declared = new Set(
    [
      ...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/--(ui-[\w-]+)\s*:/g),
    ].map(([, path]) => path),
  )
  const paths = Object.keys(changed.sets.base.sources[0])
  expect(paths).toContain("ui-font-family-body")
  expect(paths.filter((path) => !declared.has(path))).toEqual([])
  for (const mode of modes) {
    const tokens = resolveDocument(changed, { mode })
    expect(familyOf(tokens, "ui-font-family-body"), mode).toBe("Lora")
    expect(tokens.has("ui-radius"), mode).toBe(false)
  }
})

test("the Icons setting swaps the icon set, links it by name and credits it in the export", async ({
  page,
}) => {
  await open(page)
  await room(page, "typography").click()
  const select = page.locator('[data-control="icons"] select')
  await expect(select).toHaveValue("fluent")
  await select.selectOption("lucide")
  await expect(select).toHaveValue("lucide")
  await expect(changes(page)).toHaveText("1 change")
  await expect
    .poll(() =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement)
          .getPropertyValue("--ui-icon-close")
          .trim(),
      ),
    )
    .toBe(iconTokensOf("lucide")!["--ui-icon-close"])
  await page.getByRole("button", { name: "Export CSS" }).click()
  await expect(page.locator("#builder-export [data-css]")).toContainText(
    "Icons: Lucide",
  )
  await expect(page.locator("#builder-export [data-css]")).toContainText(
    "Components: lucide-react (React), @lucide/solid (Solid), @lucide/svelte (Svelte), @lucide/vue (Vue).",
  )

  const link = Buffer.from(
    JSON.stringify({ icons: "tabler", preset: null, tokens: {} }),
  ).toString("base64url")
  await page.goto(`/theme-builder/?theme=${link}`)
  await page.locator("[data-share-use]").click()
  await room(page, "density").click()
  await expect(select).toHaveValue("tabler")
})
