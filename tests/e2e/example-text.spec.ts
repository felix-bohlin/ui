import { expect, test, type Page } from "@playwright/test"
import { expectation, expectStill, failsWhere } from "../expectations"
import { COMPONENTS, FRAMEWORKS, openFixture, type Framework } from "./fixtures"

const texts = async (page: Page, framework: Framework, component: string) => {
  await openFixture(page, framework, component)
  await page.evaluate(async () => {
    await new Promise((resolve) => setTimeout(resolve))
    for (const details of document.querySelectorAll<HTMLDetailsElement>(
      "[data-example] details",
    )) {
      details.open = true
    }
    for (const dialog of document.querySelectorAll<HTMLDialogElement>(
      "[data-example] dialog",
    )) {
      if (!dialog.open) dialog.show()
    }
    for (const popover of document.querySelectorAll<HTMLElement>(
      "[data-example] [popover]",
    )) {
      popover.popover = "manual"
      if (!popover.matches(":popover-open")) popover.showPopover()
    }
  })
  await page.waitForFunction(() =>
    [
      ...document.querySelectorAll<HTMLDetailsElement>(
        "[data-example] details[open]",
      ),
    ].every(
      (details) =>
        getComputedStyle(details, "::details-content").contentVisibility !==
        "hidden",
    ),
  )
  const examples = page.locator("[data-example]")
  const result = new Map<string, { aria: string; text: string }>()
  for (const example of await examples.all()) {
    result.set((await example.getAttribute("data-example"))!, {
      aria: await example.ariaSnapshot(),
      text: await example.evaluate(
        (element) => (element as HTMLElement).innerText,
      ),
    })
  }
  return result
}

const OTHERS = FRAMEWORKS.filter((name) => name !== "astro")

const SPLIT_BY_FRAMEWORK = ["menu"]

const comparisons = COMPONENTS.flatMap((component) =>
  SPLIT_BY_FRAMEWORK.includes(component)
    ? OTHERS.map((framework) => ({
        component,
        frameworks: [framework],
        scope: `astro and ${framework}`,
      }))
    : [{ component, frameworks: OTHERS, scope: "every framework" }],
)

for (const { component, frameworks, scope } of comparisons) {
  test(`${component} examples read the same in ${scope}`, async ({
    browserName,
    page,
  }) => {
    failsWhere({
      check: "example-text",
      engine: browserName,
      example: component,
    })
    test.setTimeout(120_000)
    const astro = await texts(page, "astro", component)
    expect(astro.size).toBeGreaterThan(0)
    for (const framework of frameworks) {
      for (const [name, actual] of await texts(page, framework, component)) {
        const expected = astro.get(name)
        if (!expected) continue
        const key = `${framework}/${component}/${name}`
        const same =
          actual.text === expected.text && actual.aria === expected.aria
        const where = {
          check: "example-text",
          example: name,
          framework,
        } as const
        const known = expectation(where)
        if (known) {
          expectStill(expect, !same, known, where)
          continue
        }
        expect
          .soft(actual.text, `${key} innerText differs from astro`)
          .toBe(expected.text)
        expect
          .soft(actual.aria, `${key} accessibility tree differs from astro`)
          .toBe(expected.aria)
      }
    }
  })
}
