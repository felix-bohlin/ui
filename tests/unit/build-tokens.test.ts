import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { generate, stylesheets } from "../../scripts/build-tokens.mjs"
import { specTokens } from "../../src/tokens/catalog"

test("theme.css and the stylesheets follow the token spec", () => {
  const sheets = stylesheets()
  expect(sheets).toContain("packages/opui/css/components/drawer.css")
  expect(sheets).toContain("packages/opui/css/compat/drawer.css")
  expect(sheets).toContain("packages/opui/core/normalize.css")
  const { outputs, problems } = generate({
    read: (file: string) => readFileSync(file, "utf8"),
    sheets,
  })
  expect(problems).toEqual([])
  for (const [file, code] of outputs) {
    expect(
      readFileSync(file, "utf8"),
      `${file} is stale: run pnpm build-tokens`,
    ).toBe(code)
  }
})

test("every token has a design token type, unless the format has none for it", () => {
  expect(
    specTokens(readFileSync("packages/opui/core/palette.css", "utf8"))
      .filter((token) => !token.type && token.kind !== "local")
      .map((token) => token.name)
      .toSorted(),
  ).toEqual([
    "--ui-button-active-translate",
    "--ui-button-edge",
    "--ui-button-focus",
    "--ui-button-hover",
    "--ui-button-hover-translate",
    "--ui-choice-checked",
    "--ui-color-scheme",
    "--ui-contrast",
    "--ui-control-disabled",
    "--ui-ease-move",
    "--ui-icon-check",
    "--ui-icon-clear",
    "--ui-icon-close",
    "--ui-icon-critical",
    "--ui-icon-decrease",
    "--ui-icon-expand",
    "--ui-icon-hide",
    "--ui-icon-increase",
    "--ui-icon-info",
    "--ui-icon-invalid",
    "--ui-icon-next",
    "--ui-icon-rating",
    "--ui-icon-rating-empty",
    "--ui-icon-show",
    "--ui-icon-sort",
    "--ui-icon-success",
    "--ui-icon-warning",
    "--ui-link-focus",
    "--ui-surface-image",
    "--ui-surface-raised-image",
    "--ui-table-caption-text-align",
  ])
})
