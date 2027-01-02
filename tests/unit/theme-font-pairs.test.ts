import { expect, test } from "vitest"
import { FONTS } from "../../src/utils/theme-builder-controls"
import { FONT_PAIRS, fontStackOf } from "../../src/utils/theme-font-pairs"
import { fontRemix } from "../../src/utils/theme-remix"

test("every pair names fonts the builder offers", () => {
  const labels = FONTS.map((font) => font.label)
  for (const { body, heading, id } of FONT_PAIRS) {
    expect(labels, id).toContain(body)
    expect(labels, id).toContain(heading)
  }
  expect(new Set(FONT_PAIRS.map(({ id }) => id)).size).toBe(FONT_PAIRS.length)
})

test("a pair of two fonts sets both, and one font lets headings follow the body", () => {
  const [body, heading] = fontRemix({ body: "Lora", heading: "EB Garamond" })
  expect(body.tokens["--ui-font-family-body"]).toBe(fontStackOf("Lora"))
  expect(heading.tokens["--ui-font-family-heading"]).toBe(
    fontStackOf("EB Garamond"),
  )
  const [, same] = fontRemix({ body: "Lora", heading: "Lora" })
  expect(same.tokens["--ui-font-family-heading"]).not.toBe(fontStackOf("Lora"))
})
