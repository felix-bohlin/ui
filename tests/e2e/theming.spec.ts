import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { tokenData } from "../../packages/opui/bin/token-file.mjs"
import { THEMES, computed, needs, openFixture, resolveColor } from "./fixtures"

const SWITCHES = [
  ...tokenData(JSON.parse(readFileSync("packages/opui/tokens.json", "utf8"))),
]
  .filter(([, facts]) => facts.kind === "switch")
  .map(([name, facts]) => ({
    name,
    unset: facts.fallback?.[0] ?? facts.value,
  }))

const example = (page: Page, name: string) =>
  page.locator(`[data-example="${name}"]`)

test.beforeEach(async ({ page }) => {
  await openFixture(page, "html", "stress/theming")
})

test("a .ui-dark subtree renders dark", async ({ page }) => {
  const scope = example(page, "DarkSubtree").locator(".scope")
  const card = scope.locator(".ui-card")
  const reference = example(page, "Default").locator(".ui-card")

  expect(await computed(scope, "color-scheme")).toBe("dark")
  expect(await computed(scope, "background-color")).toBe(
    await resolveColor(scope, "var(--ui-surface)", "dark"),
  )
  expect(await computed(scope, "background-color")).not.toBe(
    await resolveColor(scope, "var(--ui-surface)", "light"),
  )
  expect(await computed(card, "background-color")).not.toBe(
    await computed(reference, "background-color"),
  )
})

test("a .ui-light subtree renders light", async ({ page }) => {
  const scope = example(page, "LightSubtree").locator(".scope")

  expect(await computed(scope, "color-scheme")).toBe("light")
  expect(await computed(scope, "background-color")).toBe(
    await resolveColor(scope, "var(--ui-surface)", "light"),
  )
  expect(await computed(scope, "background-color")).not.toBe(
    await resolveColor(scope, "var(--ui-surface)", "dark"),
  )
})

test("--ui-font-scale multiplies text and heading sizes, not control heights, and a .ui-scope sets its own", async ({
  page,
}) => {
  const button = example(page, "Default").locator(".ui-button.ui-primary")
  const scoped = example(page, "Palette")
    .locator(".scope")
    .locator(".ui-button.ui-primary")
  const sizes = async () => ({
    body: await computed(page.locator("body"), "font-size"),
    button: await computed(button, "font-size"),
    height: await computed(button, "min-block-size"),
    scoped: await computed(scoped, "font-size"),
  })
  const before = await sizes()
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--ui-font-scale", "1.5"),
  )
  const times = (size: string, factor: number) =>
    `${parseFloat(size) * factor}px`
  expect(await sizes()).toEqual({
    body: times(before.body, 1.5),
    button: times(before.button, 1.5),
    height: before.height,
    scoped: times(before.scoped, 1.5),
  })
  await example(page, "Palette")
    .locator(".scope")
    .evaluate((element: HTMLElement) =>
      element.style.setProperty("--ui-font-scale", "2"),
    )
  expect(await computed(scoped, "font-size")).toBe(times(before.scoped, 2))
  expect(await computed(button, "font-size")).toBe(times(before.button, 1.5))
})

test("a .ui-scope subtree re-derives its colors, accent, caret and text colors included", async ({
  page,
}) => {
  const scope = example(page, "Palette").locator(".scope")
  const button = scope.locator(".ui-button.ui-primary")
  const reference = example(page, "Default").locator(".ui-button.ui-primary")

  expect(await computed(button, "background-color")).toMatch(/ 120\)$/)
  expect(await computed(button, "background-color")).not.toBe(
    await computed(reference, "background-color"),
  )
  expect(await resolveColor(scope, "var(--ui-primary)")).toMatch(/ 120\)$/)
  for (const [property, token] of [
    ["accent-color", "--ui-primary"],
    ["caret-color", "--ui-primary"],
    ["color", "--ui-text"],
  ]) {
    expect(await computed(scope, property)).toBe(
      await resolveColor(scope, `var(${token})`),
    )
  }
  expect(await computed(scope, "accent-color")).not.toBe(
    await computed(example(page, "Default"), "accent-color"),
  )
})

for (const theme of THEMES) {
  test(`a severity class keeps its palette on a .ui-scope or .ui-contrast-more element (${theme})`, async ({
    page,
  }) => {
    if (theme !== "default") {
      await openFixture(page, "html", "stress/theming", `?theme=${theme}`)
    }
    const severities = ["critical", "info", "neutral", "success", "warning"]
    const scopes = ["ui-contrast-more", "ui-scope"]
    await page.evaluate(
      ([severities, scopes]) => {
        for (const scope of scopes) {
          for (const severity of severities) {
            const parent = document.createElement("div")
            parent.className = scope
            parent.innerHTML = `<span class="ui-chip ui-${severity}" data-severity="child"></span><span class="${scope} ui-chip ui-${severity}" data-severity="same"></span>`
            parent.dataset.severityScope = `${scope} ${severity}`
            document.body.append(parent)
          }
        }
      },
      [severities, scopes],
    )
    for (const scope of scopes) {
      for (const severity of severities) {
        const parent = page.locator(
          `[data-severity-scope="${scope} ${severity}"]`,
        )
        for (const token of [
          "--ui-color-9",
          "--ui-palette-accent",
          "--ui-palette-tonal-subtle",
        ]) {
          const color = `var(${token}, transparent)`
          const child = await resolveColor(
            parent.locator('[data-severity="child"]'),
            color,
          )
          expect(child).not.toBe("rgba(0, 0, 0, 0)")
          expect(
            await resolveColor(parent.locator('[data-severity="same"]'), color),
            `${token} on .${scope}.ui-${severity}`,
          ).toBe(child)
        }
      }
    }
  })
}

test(".ui-motion-off removes transitions", async ({ page }) => {
  const button = example(page, "MotionOff").locator(".ui-button")
  const reference = example(page, "Default").locator(".ui-button").first()

  expect(await computed(reference, "transition-duration")).not.toMatch(/^0s/)
  for (const duration of (await computed(button, "transition-duration")).split(
    ", ",
  )) {
    expect(duration).toBe("0s")
  }
})

test("prefers-reduced-motion sets --ui-motion to 0", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  expect(await computed(page.locator("html"), "--ui-motion")).toBe("0")
  await page.emulateMedia({ reducedMotion: "no-preference" })
  expect(await computed(page.locator("html"), "--ui-motion")).toBe("1")
})

test("the page's smooth scrolling follows --ui-motion", async ({ page }) => {
  const html = page.locator("html")
  await html.evaluate((element) =>
    element.style.removeProperty("scroll-behavior"),
  )
  expect(await computed(html, "scroll-behavior")).toBe("smooth")

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect.poll(() => computed(html, "scroll-behavior")).toBe("auto")
  await html.evaluate((element) => element.classList.add("ui-motion-on"))
  expect(await computed(html, "scroll-behavior")).toBe("smooth")

  await html.evaluate((element) => element.classList.remove("ui-motion-on"))
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await html.evaluate((element) => element.classList.add("ui-motion-off"))
  expect(await computed(html, "scroll-behavior")).toBe("auto")

  await needs(page, "if()", () =>
    CSS.supports("scroll-behavior", "if(else: auto)"),
  )
  await html.evaluate((element) => {
    element.classList.remove("ui-motion-off")
    element.style.setProperty("--ui-motion", "0")
  })
  expect(await computed(html, "scroll-behavior")).toBe("auto")
})

test("a switch set to a value outside its options computes to what unset means, and changes nothing", async ({
  page,
}) => {
  expect(SWITCHES.map(({ name }) => name).toSorted()).toEqual([
    "--ui-button-edge",
    "--ui-button-focus",
    "--ui-button-hover",
    "--ui-choice-checked",
    "--ui-contrast",
    "--ui-control-disabled",
    "--ui-link-focus",
    "--ui-toggle-button-checked",
  ])
  await page.evaluate(() => {
    const extra = document.createElement("div")
    extra.innerHTML = `<p><a class="ui-link" href="#switches">Read the switches</a></p><hr class="ui-divider" /><button class="ui-button" type="button" disabled>Save</button><label class="ui-checkbox"><input type="checkbox" checked /><span>Remember me</span></label><label class="ui-radio"><input type="radio" checked /><span>Weekly</span></label>`
    document.body.append(extra)
  })
  const results = await page.evaluate(
    (names) => {
      const root = document.documentElement
      const styles = [
        ...document.querySelectorAll(
          ".ui-button, .ui-checkbox, .ui-checkbox input, .ui-chip, .ui-divider, .ui-field, .ui-link, .ui-radio, .ui-radio input, .ui-toggle-button",
        ),
      ].flatMap((element) =>
        [null, "::after", "::before"].map((pseudo) => ({
          label: `${element.localName}.${[...element.classList].join(".")}${pseudo ?? ""}`,
          pseudo,
          style: getComputedStyle(element, pseudo),
        })),
      )
      const ungenerated = ({ pseudo, style }: (typeof styles)[number]) =>
        pseudo !== null && style.content === "none"
      const targets = styles.filter((target) => !ungenerated(target))
      const hidden = styles.filter(ungenerated)
      const read = (style: CSSStyleDeclaration, properties: Iterable<string>) =>
        new Map(
          [...properties].map((property) => [
            property,
            style.getPropertyValue(property),
          ]),
        )
      const before = targets.map(({ style }) => read(style, style))
      return names.map((name) => {
        root.style.setProperty(name, "bogus")
        const value = getComputedStyle(root).getPropertyValue(name)
        const bogus = targets.map(({ style }, index) =>
          read(style, new Set([...before[index].keys(), ...style])),
        )
        const generated = hidden
          .filter(({ style }) => style.content !== "none")
          .map(
            ({ label, style }) => `${label} content: none -> ${style.content}`,
          )
        root.style.removeProperty(name)
        const changes = bogus.flatMap((values, index) => {
          const { label, style } = targets[index]
          const unset = before[index]
          for (const property of values.keys()) {
            if (!unset.has(property)) {
              unset.set(property, style.getPropertyValue(property))
            }
          }
          return [...values]
            .filter(([property, text]) => text !== unset.get(property))
            .map(
              ([property, text]) =>
                `${label} ${property}: ${unset.get(property)} -> ${text}`,
            )
        })
        return { changes: [...generated, ...changes], name, value }
      })
    },
    SWITCHES.map(({ name }) => name),
  )
  for (const { name, unset } of SWITCHES) {
    const result = results.find((entry) => entry.name === name)
    expect(result?.value, name).toBe(unset)
    expect(result?.changes, name).toEqual([])
  }
})

test("a heading keeps the rich text flow gap above it when its token is 0px, also after a block without a margin, and takes the token's space after another heading", async ({
  page,
}) => {
  const gaps = await page.evaluate(() => {
    const article = document.createElement("article")
    article.className = "ui-rich-text"
    article.style.setProperty(
      "--ui-rich-text-heading-margin-block-start",
      "0px",
    )
    article.innerHTML = `<p>Paint dries overnight.</p><div class="ui-card">Order summary</div><h2>Delivery</h2><p>Ships in two days.</p><h3>Returns</h3><h4>Exchanges</h4>`
    document.body.append(article)
    const children = [...article.children]
    const [, card, afterCard, paragraph, afterParagraph, afterHeading] =
      children.map((element) => element.getBoundingClientRect())
    const flow = getComputedStyle(article).getPropertyValue("--_flow-gap")
    const headingEnd = getComputedStyle(children[4]!).marginBlockEnd
    article.remove()
    return {
      afterCard: afterCard!.top - card!.bottom,
      afterHeading: afterHeading!.top - afterParagraph!.bottom,
      afterParagraph: afterParagraph!.top - paragraph!.bottom,
      flow: parseFloat(flow),
      headingEnd: parseFloat(headingEnd),
    }
  })
  expect(gaps.flow).toBeGreaterThan(0)
  expect(gaps.afterCard).toBeCloseTo(gaps.flow, 0)
  expect(gaps.afterParagraph).toBeCloseTo(gaps.flow, 0)
  expect(gaps.headingEnd).toBeLessThan(gaps.flow)
  expect(gaps.afterHeading).toBeCloseTo(gaps.headingEnd, 0)
})

test("a toggle group keeps the color of a nearly gray hex --ui-surface", async ({
  page,
}) => {
  await openFixture(page, "html", "toggle")
  const group = page.locator(".ui-toggle-group").first()
  const pixel = await group.evaluate((element) => {
    element.style.setProperty("--ui-surface", "#f5ede4")
    const context = new OffscreenCanvas(1, 1).getContext("2d")!
    context.fillStyle = getComputedStyle(element).backgroundColor
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data]
  })
  expect(pixel).toEqual([245, 237, 228, 255])
})

for (const density of [0.6, 0.8, 1]) {
  test(`a badge centers its text at --ui-density ${density}`, async ({
    page,
  }) => {
    await openFixture(page, "html", "badge")
    const offset = await page
      .locator('[data-example="Basics"] .ui-indicator')
      .first()
      .evaluate((element, value) => {
        element
          .closest<HTMLElement>(".ui-badge")!
          .style.setProperty("--ui-density", String(value))
        const text = element.querySelector("[aria-hidden]")!
        const middle = ({ height, top }: DOMRect) => top + height / 2
        return (
          middle(text.getBoundingClientRect()) -
          middle(element.getBoundingClientRect())
        )
      }, density)
    expect(Math.abs(offset)).toBeLessThan(0.1)
  })
}
