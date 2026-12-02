import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { generate, stylesheets } from "../../scripts/build-tokens.mjs"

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
