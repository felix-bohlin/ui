import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"
import { lens } from "../../src/prototypes/liquid-glass/lens"

const THEME = "packages/opui/themes/liquid-glass.css"

const filter = (value: string) => value.slice(0, value.indexOf("#lens"))

const EXPECTED = [
  {
    gated: true,
    property: "--ui-backdrop-filter-control",
    value: filter(lens({ bezel: 0.25, radius: "capsule", scale: 24 })),
  },
  {
    gated: true,
    property: "--ui-backdrop-filter-overlay",
    value: filter(lens({ bezel: 20, radius: 28, scale: 64 })),
  },
]

const lensed = (css: string) =>
  scanStylesheet(css)
    .declarations.filter(({ value }) => value.includes("url("))
    .map(({ property, scope, value }) => ({
      gated: scope.supportsNot.length > 0,
      property,
      value: filter(value),
    }))

describe("the liquid glass theme", () => {
  test("sets the lens of src/prototypes/liquid-glass/lens.ts, only behind its engine gate", () => {
    expect(
      lensed(readFileSync(THEME, "utf8")),
      `paste the output of lens() from src/prototypes/liquid-glass/lens.ts into ${THEME}`,
    ).toEqual(EXPECTED)
  })

  test("flags a lens that drifts from lens.ts or loses its gate", () => {
    const gate = (css: string) =>
      `@supports not ((hanging-punctuation: first) or (-moz-appearance: none)) {\n${css}\n}`
    const control = (value: string) =>
      `:where(html) {\n  --ui-backdrop-filter-control: ${value} blur(1px);\n  --ui-backdrop-filter-overlay: ${lens({ bezel: 20, radius: 28, scale: 64 })} blur(0.5rem);\n}`
    expect(
      lensed(
        gate(control(lens({ bezel: 0.25, radius: "capsule", scale: 24 }))),
      ),
    ).toEqual(EXPECTED)
    for (const css of [
      gate(control(lens({ bezel: 0.3, radius: "capsule", scale: 24 }))),
      control(lens({ bezel: 0.25, radius: "capsule", scale: 24 })),
    ]) {
      expect(lensed(css)).not.toEqual(EXPECTED)
    }
  })
})
