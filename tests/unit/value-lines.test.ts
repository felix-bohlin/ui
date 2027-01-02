import { expect, test } from "vitest"
import { separator, valueLines } from "../../src/utils/value-lines"

const text = (value: string) =>
  valueLines(value).map(({ depth, text }) => `${"  ".repeat(depth)}${text}`)

test("keeps a short value on one line", () => {
  expect(valueLines("var(--ui-color-9)")).toEqual([
    { depth: 0, text: "var(--ui-color-9)" },
  ])
})

test("sets each color of a light-dark() on its own lines", () => {
  expect(
    text(`light-dark(
      oklch(from var(--ui-color-9) min(l, var(--_ui-accent-max-lightness)) c h),
      oklch( from var(--ui-color-7) max(l, var(--_ui-palette-accent-min-lightness)) c h )
    )`),
  ).toEqual([
    "light-dark(",
    "  oklch(",
    "    from var(--ui-color-9)",
    "    min(l, var(--_ui-accent-max-lightness))",
    "    c h",
    "  ),",
    "  oklch(",
    "    from var(--ui-color-7)",
    "    max(l, var(--_ui-palette-accent-min-lightness))",
    "    c h",
    "  )",
    ")",
  ])
})

test("breaks a list at its commas", () => {
  expect(
    text(
      "0 1px 2px oklch(from var(--ui-shadow-source) l c h), 0 4px 8px oklch(from var(--ui-shadow-source) l c h)",
    ),
  ).toEqual([
    "0 1px 2px",
    "oklch(from var(--ui-shadow-source) l c h),",
    "0 4px 8px",
    "oklch(from var(--ui-shadow-source) l c h)",
  ])
})

test("reads two calls side by side as words, not one call", () => {
  expect(text("var(--ui-space-scale-large) * var(--ui-space-1-large)")).toEqual(
    ["var(--ui-space-scale-large) *", "var(--ui-space-1-large)"],
  )
})

test("joins the lines into the value without the spaces inside calls", () => {
  const lines = valueLines(`light-dark(
    oklch(from var(--ui-color-9) min(l, var(--_ui-accent-max-lightness)) c h),
    var(--ui-color-7)
  )`)
  expect(
    lines.map((line, index) => separator(lines, index) + line.text).join(""),
  ).toBe(
    "light-dark(oklch(from var(--ui-color-9) min(l, var(--_ui-accent-max-lightness)) c h), var(--ui-color-7))",
  )
})
