import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { instantScrolling, stubExternalHosts } from "./fixtures"

const playground = (page: Page) => page.locator(".button-playground")
const subject = (page: Page) => page.locator(".magnifier .playground-subject")
const radio = (page: Page, group: string, name: string) =>
  playground(page)
    .getByRole("group", { exact: true, name: group })
    .getByRole("radio", { exact: true, name })

const open = async (page: Page, framework = "react") => {
  await page.goto(`/${framework}/components/button/`)
  await expect(playground(page)).toHaveAttribute("data-ready")
  await page.evaluate(() => document.fonts.ready)
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await instantScrolling(page)
  await stubExternalHosts(page)
})

test("the controls change the button and its code", async ({ page }) => {
  await open(page)
  await radio(page, "Variant", "Outlined").check()
  await radio(page, "Color", "Critical").check()
  await radio(page, "Size", "Large").check()
  await radio(page, "Icon", "Only").check()
  await playground(page).getByRole("switch", { name: "Round" }).check()
  await playground(page).getByLabel("Label", { exact: true }).fill("Keep")
  await expect(subject(page)).toHaveClass(
    /^ui-button ui-critical ui-round ui-large ui-outlined /,
  )
  await expect(subject(page)).toHaveAccessibleName("Keep")
  await expect(page.locator(".dimensions")).toHaveText("48 × 48")
  await playground(page).getByRole("button", { name: "Show code" }).click()
  await expect(playground(page).locator(".snippet")).toContainText(
    'aria-label="Keep"',
  )
  await playground(page).getByRole("button", { name: "Reset" }).click()
  await expect(subject(page)).toHaveClass(/^ui-button ui-primary ui-filled /)
  await expect(subject(page)).toHaveText("Save")
})

test("the arrow keys move through a choice", async ({ page }) => {
  await open(page)
  await radio(page, "Size", "Medium").focus()
  await page.keyboard.press("ArrowRight")
  await expect(subject(page)).toHaveClass(/ui-large/)
})

test("the code starts folded, in the framework of the page", async ({
  page,
}) => {
  await open(page, "vue")
  const code = playground(page).locator(".snippet")
  await expect(code).toBeHidden()
  await playground(page).getByRole("button", { name: "Show code" }).click()
  await expect(code).toBeVisible()
  await expect(code).toContainText("opui-css/vue")
  await playground(page).getByRole("radio", { name: "Svelte" }).check()
  await expect(code).toContainText("opui-css/svelte")
  await playground(page).getByRole("button", { name: "Hide code" }).click()
  await expect(code).toBeHidden()
})

test("a combination picked from all of them is shown on its own", async ({
  page,
}) => {
  await open(page)
  const all = playground(page).getByRole("button", {
    name: "Show every variant and color",
  })
  await all.click()
  await expect(playground(page).locator(".cell")).toHaveCount(12)
  await expect(subject(page)).toBeHidden()
  await playground(page)
    .getByRole("button", { name: "Save, tonal, critical" })
    .click()
  await expect(subject(page)).toHaveClass(/^ui-button ui-critical ui-tonal /)
  await expect(radio(page, "Variant", "Tonal")).toBeChecked()
  await expect(all).toBeFocused()
})

test("the color scheme button changes only the stage", async ({ page }) => {
  await open(page)
  const schemes = () =>
    playground(page).evaluate((element) =>
      [element, element.querySelector(".stage")!].map(
        (node) => getComputedStyle(node).colorScheme,
      ),
    )
  const [before] = await schemes()
  await playground(page)
    .getByRole("button", { name: "Preview in the other color scheme" })
    .click()
  await expect
    .poll(schemes)
    .toEqual([before, before === "dark" ? "light" : "dark"])
})

for (const width of [320, 390, 920, 1280]) {
  test(`fits a page ${width} wide without axe violations`, async ({ page }) => {
    await page.setViewportSize({ height: 844, width })
    await open(page)
    const violations = async () => {
      const found = []
      for (const colorScheme of ["dark", "light"] as const) {
        await page.emulateMedia({ colorScheme })
        const { violations } = await new AxeBuilder({ page })
          .include(".button-playground")
          .analyze()
        found.push(
          ...violations.map(({ id, nodes }) => ({
            colorScheme,
            id,
            targets: nodes.map(({ target }) => target.join(" ")),
          })),
        )
      }
      return found
    }
    await playground(page).getByRole("button", { name: "Show code" }).click()
    const overflow = () =>
      playground(page).evaluate((element) =>
        [element, ...element.querySelectorAll(".layout, .frameworks, .every")]
          .filter((node) => node.scrollWidth > node.clientWidth)
          .map((node) => node.className),
      )
    expect(await overflow()).toEqual([])
    expect(await violations()).toEqual([])
    await playground(page)
      .getByRole("button", { name: "Show every variant and color" })
      .click()
    expect(await overflow()).toEqual([])
    expect(await violations()).toEqual([])
  })
}
