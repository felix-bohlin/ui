import { expect, test } from "@playwright/test"
import { openFixture, settle } from "./fixtures"

const APPLIES: Record<string, string[]> = {
  chromium: ["not (position-visibility: anchor-visible)"],
  firefox: [
    "not (appearance: base-select)",
    "not (corner-shape: squircle)",
    "not (inline-size: if(else: 0px))",
    "not (min-block-size: calc-size(fit-content, size))",
    "not (position-visibility: anchor-visible)",
    "not (row-rule: none)",
    "not selector(: interest-source)",
  ],
  webkit: [
    "(-webkit-nbsp-mode: space) and (not (-webkit-touch-callout: none))",
    "not (min-block-size: calc-size(fit-content, size))",
    "not (row-rule: none)",
    "not selector(: interest-source)",
  ],
}

test.beforeEach(async ({ page }) => {
  await openFixture(page, "html", "avatar")
})

test("the compat layer loads by default and applies only the expected fallbacks", async ({
  browserName,
  page,
}) => {
  const conditions = await page.evaluate(() => {
    const found = new Set<string>()
    const walk = (rules: CSSRuleList, compat: boolean) => {
      for (const rule of rules) {
        const inside =
          compat ||
          (rule instanceof CSSLayerBlockRule &&
            rule.name === "components.compat")
        if (inside && rule instanceof CSSSupportsRule) {
          found.add(rule.conditionText)
        }
        if ("cssRules" in rule) walk((rule as CSSGroupingRule).cssRules, inside)
      }
    }
    for (const sheet of document.styleSheets) walk(sheet.cssRules, false)
    return [...found].toSorted()
  })
  expect(conditions.length).toBeGreaterThan(0)
  const applies = await page.evaluate(
    (list) => list.filter((condition) => CSS.supports(condition)),
    conditions,
  )
  expect(
    applies.map((condition) => condition.replace(/\s*:\s*/g, ": ")),
  ).toEqual(APPLIES[browserName])
})

for (const [component, example] of [
  ["anchor", "ProfileCard"],
  ["copy", "Basics"],
  ["tooltip", "Basics"],
] as const) {
  test(`a ${component} popover hides with its trigger, through anchors-visible without anchor-visible`, async ({
    page,
  }) => {
    await openFixture(page, "html", component)
    const { singular, visibility } = await page
      .locator(`[data-example="${example}"] .ui-floating[popover]`)
      .first()
      .evaluate((element) => ({
        singular: CSS.supports("position-visibility", "anchor-visible"),
        visibility: getComputedStyle(element).getPropertyValue(
          "position-visibility",
        ),
      }))
    expect(visibility).toBe(singular ? "anchor-visible" : "anchors-visible")
  })
}

for (const typedAttr of [true, false]) {
  test(`a rating meter is as many stars wide as its max, without --_max${typedAttr ? "" : ", through the compat layer where typed attr() is missing"}`, async ({
    page,
  }) => {
    await openFixture(page, "html", "rating")
    if (!typedAttr) {
      const swapped = await page.evaluate(() => {
        const fallbacks: string[] = []
        let removed = 0
        const walk = (group: CSSGroupingRule | CSSStyleSheet) => {
          for (let index = group.cssRules.length - 1; index >= 0; index--) {
            const rule = group.cssRules[index]
            if (
              rule instanceof CSSSupportsRule &&
              rule.conditionText.includes("attr(max")
            ) {
              if (rule.conditionText.startsWith("not")) {
                fallbacks.push(...[...rule.cssRules].map((it) => it.cssText))
              } else if (rule.cssText.includes("--_size")) {
                group.deleteRule(index)
                removed++
              }
            } else if ("cssRules" in rule) walk(rule as CSSGroupingRule)
          }
        }
        for (const sheet of document.styleSheets) walk(sheet)
        const style = document.createElement("style")
        style.textContent = `@layer components.compat { ${fallbacks.join(" ")} }`
        document.head.append(style)
        return { fallbacks: fallbacks.length, removed }
      })
      expect(swapped).toEqual({ fallbacks: 9, removed: 1 })
    }
    const stars = await page
      .locator('[data-example="Basics"] meter')
      .first()
      .evaluate((meter: HTMLMeterElement) => {
        meter.style.removeProperty("--_max")
        const width = () => meter.getBoundingClientRect().width
        meter.removeAttribute("max")
        const star = width() / 5
        return Array.from({ length: 11 }, (_, index) => {
          meter.setAttribute("max", String(index + 1))
          return Math.round((width() / star) * 100) / 100
        })
      })
    expect(stars).toEqual([
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      typedAttr &&
      (await page.evaluate(() =>
        CSS.supports("inline-size: calc(attr(max type(<number>), 5) * 1px)"),
      ))
        ? 11
        : 5,
    ])
  })
}

test("a textarea is as tall as its rows, through the compat layer where typed attr() is missing", async ({
  page,
}) => {
  await openFixture(page, "html", "textarea")
  const heights = () =>
    page
      .locator('[data-example="Basics"] textarea')
      .first()
      .evaluate((textarea: HTMLTextAreaElement) =>
        Array.from({ length: 10 }, (_, index) => {
          textarea.setAttribute("rows", String(index + 1))
          return textarea.getBoundingClientRect().height
        }),
      )
  const typed = await heights()
  const swapped = await page.evaluate(() => {
    const fallbacks: string[] = []
    let removed = 0
    const walk = (group: CSSGroupingRule | CSSStyleSheet) => {
      for (let index = group.cssRules.length - 1; index >= 0; index--) {
        const rule = group.cssRules[index]
        if (
          rule instanceof CSSSupportsRule &&
          rule.conditionText.includes("attr(rows")
        ) {
          if (rule.conditionText.startsWith("not")) {
            fallbacks.push(...[...rule.cssRules].map((it) => it.cssText))
          } else {
            group.deleteRule(index)
            removed++
          }
        } else if ("cssRules" in rule) walk(rule as CSSGroupingRule)
      }
    }
    for (const sheet of document.styleSheets) walk(sheet)
    const style = document.createElement("style")
    style.textContent = `@layer components.compat { ${fallbacks.join(" ")} }`
    document.head.append(style)
    return { fallbacks: fallbacks.length, removed }
  })
  expect(swapped).toEqual({ fallbacks: 9, removed: 1 })
  expect(new Set(typed).size).toBe(10)
  expect(await heights()).toEqual(typed)
})

test("a squircle avatar is a rounded square without corner-shape", async ({
  page,
}) => {
  const { circle, squircle, supported } = await page.evaluate(() => {
    const example = document.querySelector('[data-example="Shapes"]')!
    const probe = document.createElement("div")
    probe.className = "ui-avatar"
    example.append(probe)
    return {
      circle: getComputedStyle(probe).borderStartStartRadius,
      squircle: getComputedStyle(example.querySelector(".ui-squircle")!)
        .borderStartStartRadius,
      supported: CSS.supports("(corner-shape: squircle)"),
    }
  })
  expect(squircle === circle).toBe(supported)
})

for (const [room, side] of [
  [60, "above"],
  [160, "below"],
] as const) {
  test(`a submenu with ${room}px under its item on a narrow screen opens ${side} it at full height`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: 660, width: 393 })
    await openFixture(page, "html", "menu")
    const example = page.locator('[data-example="Submenu"]')
    const menu = example.locator("menu.ui-menu").first()
    const submenu = menu.locator("menu.ui-menu")
    const item = menu.locator(':scope > li > [command="toggle-popover"]')
    await example.evaluate((element, space) => {
      const trigger = element.querySelector<HTMLElement>("button")!
      const root = document.getElementById(trigger.getAttribute("commandfor")!)!
      trigger.style.cssText = "inset: 0 auto auto 2rem; position: fixed"
      trigger.click()
      const { bottom } = root
        .querySelector(':scope > li > [command="toggle-popover"]')!
        .getBoundingClientRect()
      trigger.style.insetBlockStart = `${innerHeight - space - bottom}px`
    }, room)
    await settle(menu)
    await item.evaluate((element: HTMLElement) => element.click())
    await settle(submenu)
    const placement = await submenu.evaluate((element) => {
      const { bottom, top } = element.getBoundingClientRect()
      const trigger = document
        .querySelector(
          `[commandfor="${element.id}"][command="toggle-popover"]`,
        )!
        .getBoundingClientRect()
      return {
        hidden: element.scrollHeight - element.clientHeight,
        inView: top >= 0 && bottom <= innerHeight,
        side:
          bottom <= trigger.top
            ? "above"
            : top >= trigger.bottom
              ? "below"
              : "over",
      }
    })
    expect(placement).toEqual({ hidden: 0, inView: true, side })
  })
}
