import { readdirSync, readFileSync } from "node:fs"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { FRAMEWORKS, instantScrolling } from "./fixtures"

const docsDir = new URL("../../src/docs/components/", import.meta.url)

const HEROES = readdirSync(docsDir)
  .filter((file) => file.endsWith(".astro"))
  .filter((file) =>
    readFileSync(new URL(file, docsDir), "utf-8").includes("heroAnatomy"),
  )
  .map((file) => file.replace(/\.astro$/, ""))
  .toSorted()

if (HEROES.length === 0) throw new Error("no heroAnatomy pages found")

const WIDTHS = [390, 920, 1280]
const MIN_GAP = 24
const PHONE_FRAMEWORK = "astro"

for (const framework of FRAMEWORKS) {
  for (const slug of HEROES) {
    test(`${framework}/${slug} anatomy fits its layout`, async ({
      browserName,
      page,
    }) => {
      test.slow(browserName === "webkit", "WebKit lays out these pages slowly")
      test.slow(
        slug === "carousel",
        "the carousel page's 18 carousels lay out their scroll markers and buttons in about 1.2 s per resize in Chromium, 3.5 s of the 4.2 s the three widths take",
      )
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.route(
        (url) => url.hostname !== "localhost",
        (route) => route.abort(),
      )
      await instantScrolling(page)
      await page.goto(`/${framework}/components/${slug}/`)
      await page.evaluate(() => document.fonts.ready)

      for (const width of WIDTHS) {
        await page.setViewportSize({ height: 900, width })
        const layout = await page.evaluate(() => {
          const box = (selector: string) =>
            document
              .querySelector(`.anatomy-diagram ${selector}`)!
              .getBoundingClientRect()
          const stage = box(".stage")
          const subject = box(".subject")
          const legend = box(".legend")
          return {
            gap: legend.left - subject.right,
            overflow: document.documentElement.scrollWidth > window.innerWidth,
            sideBySide: legend.top < subject.bottom,
            withinStage:
              subject.left >= stage.left - 1 &&
              subject.right <= stage.right + 1,
          }
        })

        expect.soft(layout.overflow, `page scrolls at ${width}px`).toBe(false)
        expect
          .soft(layout.withinStage, `subject leaves the stage at ${width}px`)
          .toBe(true)
        if (layout.sideBySide) {
          expect
            .soft(
              layout.gap,
              `subject is too close to the legend at ${width}px`,
            )
            .toBeGreaterThanOrEqual(MIN_GAP)
        }

        const hero = page.locator(".component-hero .anatomy-diagram")
        const parts = await hero.locator(".part").count()
        if (
          framework === PHONE_FRAMEWORK &&
          width === 390 &&
          parts > 1 &&
          (await page.evaluate(() => CSS.supports("anchor-name: --a")))
        ) {
          const shown = () =>
            hero
              .locator(".part")
              .evaluateAll((items) =>
                items.flatMap((item, index) =>
                  getComputedStyle(item.querySelector(".ui-text > p")!)
                    .opacity === "1"
                    ? [index]
                    : [],
                ),
              )
          await expect
            .poll(shown, "the first part shows on a phone")
            .toEqual([0])
          const drawn = await hero
            .locator(".frame")
            .evaluateAll((frames) =>
              frames.findLastIndex(
                (frame) => getComputedStyle(frame).display !== "none",
              ),
            )
          expect(drawn, "a part has a frame on a phone").toBeGreaterThan(0)
          await hero.locator(".marker").nth(drawn).click()
          await expect
            .poll(shown, "a dot shows only its part on a phone")
            .toEqual([drawn])
          const gaps = await hero
            .locator(".part")
            .nth(drawn)
            .evaluate((part) => {
              const box = (selector: string) =>
                part.querySelector(selector)!.getBoundingClientRect()
              const middle = ({ bottom, top }: DOMRect) => (bottom + top) / 2
              const line = box(".leader > :nth-child(2)")
              return [
                line.top - middle(box(".frame")),
                line.bottom - middle(box("code")),
                box(".leader > :nth-child(3)").right - box(".frame").left,
              ].map(Math.abs)
            })
          expect
            .soft(
              Math.max(...gaps),
              "a line joins the part and its text on a phone",
            )
            .toBeLessThan(3)
        }
      }

      const diagrams = await page.evaluate(() =>
        [...document.querySelectorAll(".anatomy-diagram")].map((diagram) => {
          const sheet = diagram.querySelector("style")!.sheet!
          const elements = [...diagram.querySelectorAll(".subject *")]
          const anchorNames = () =>
            elements.map((element) =>
              getComputedStyle(element)
                .getPropertyValue("anchor-name")
                .split(/,\s*/)
                .filter((name) => name !== "none"),
            )
          const named = anchorNames()
          sheet.disabled = true
          const own = anchorNames()
          sheet.disabled = false
          const names = new Set(named.flat())
          const unsupported = new Set(
            [
              ...(diagram.querySelector("style")!.textContent ?? "").matchAll(
                /([^{}\n]+::[^{}\n]+)\{\s*anchor-name:\s*([^;}]+)/g,
              ),
            ]
              .filter(
                ([, selector]) => !CSS.supports(`selector(${selector.trim()})`),
              )
              .flatMap(([, , value]) =>
                value.split(/,\s*/).map((name) => name.trim()),
              ),
          )
          for (const rule of sheet.cssRules) {
            if (!(rule instanceof CSSStyleRule)) continue
            const [originating, pseudo] = rule.selectorText.split("::")
            if (pseudo && document.querySelector(originating)) {
              for (const name of rule.style
                .getPropertyValue("anchor-name")
                .split(/,\s*/)) {
                names.add(name)
              }
            }
          }
          return {
            legendOverflow: getComputedStyle(diagram.querySelector(".legend")!)
              .overflow,
            lost: elements.flatMap((element, index) =>
              own[index]
                .filter((name) => !named[index].includes(name))
                .map(
                  (name) =>
                    `${[element.localName, ...element.classList].join(".")}: ${name}`,
                ),
            ),
            unmatched: [
              ...diagram.querySelectorAll<HTMLElement>(".legend .part"),
            ]
              .filter((part) => {
                const name = part.style.getPropertyValue("--part").trim()
                return !names.has(name) && !unsupported.has(name)
              })
              .map((part) => part.querySelector("code")!.textContent),
          }
        }),
      )
      expect(diagrams.length).toBeGreaterThan(0)
      for (const { legendOverflow, lost, unmatched } of diagrams) {
        expect
          .soft(legendOverflow, "WebKit clips frames and lines to the legend")
          .toBe("visible")
        expect.soft(unmatched, "parts that match nothing").toEqual([])
        expect
          .soft(
            lost,
            "anchor names the anatomy overrides; add them to anchorName",
          )
          .toEqual([])
      }

      if (framework !== "html" || browserName !== "chromium") return

      await page.setViewportSize({ height: 900, width: 1280 })
      const { violations } = await new AxeBuilder({ page })
        .include(".anatomy-diagram")
        .analyze()
      expect(
        violations.map((violation) => ({
          help: violation.help,
          id: violation.id,
          targets: violation.nodes.map((node) => node.target.join(" ")),
        })),
      ).toEqual([])
    })
  }
}
