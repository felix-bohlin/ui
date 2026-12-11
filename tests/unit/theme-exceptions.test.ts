import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { checkTheme } from "../../packages/opui/bin/check-theme.mjs"
import { tokenData } from "../../packages/opui/bin/theme-rules.mjs"
import {
  promisePairs,
  type ContrastRow,
  type ContrastStatus,
} from "../../src/utils/contrast"
import { builderExceptions } from "../../src/utils/theme-exceptions"

const data = tokenData(
  JSON.parse(readFileSync("packages/opui/tokens.json", "utf8")),
)

const theme = (declarations: Record<string, string>) =>
  `@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n${Object.entries(
    declarations,
  )
    .map(([name, value]) => `    ${name}: ${value};`)
    .join("\n")}\n  }\n}`

const rowsOf = (
  measured: Record<string, (number | null)[] | "preset">,
  passing = [21, 21, 21, 21],
): ContrastRow[] =>
  promisePairs().map((pair) => {
    const values = measured[pair.token] ?? passing
    return {
      ...pair,
      results: [0, 1, 2, 3].map((mode) => {
        const value = values === "preset" ? 1.3 : values[mode]
        const status: ContrastStatus =
          values === "preset"
            ? "preset"
            : value !== null && value >= pair.ratio
              ? "pass"
              : "fail"
        return {
          back: null,
          fore: null,
          mode: { scheme: mode % 2 ? "dark" : "light" },
          status,
          value,
        }
      }),
    }
  })

describe("builderExceptions", () => {
  test("excepts a pinned color the report measured passing in all four modes, with the lowest ratio, floored", () => {
    expect(
      builderExceptions(
        theme({
          "--ui-field-border-color": "oklch(0.5 0 0)",
          "--ui-focus-ring-color": "oklch(0.4 0.1 250)",
          "--ui-primary-text":
            "light-dark(oklch(0.45 0.2 265), oklch(0.8 0.1 265))",
          "--ui-text": "light-dark(oklch(0.3 0 0), oklch(0.9 0 0))",
        }),
        rowsOf({
          "--ui-field-border-color": [3, 3.04, 3.5, 4],
          "--ui-focus-ring-color": [6.2, 5.48, 7, 8],
          "--ui-primary-text": [5.07, 6, 7, 8],
          "--ui-text": [9.3, 7.19, 12, 14],
        }),
      ),
    ).toEqual({
      "unmeasured-contrast": {
        "--ui-field-border-color":
          "3:1 or more against --ui-surface, measured in the Theme builder",
        "--ui-focus-ring-color":
          "5.4:1 or more against --ui-focus-border-color or --ui-surface, measured in the Theme builder",
        "--ui-primary-text":
          "5:1 or more against --ui-surface, --ui-surface-filled, --ui-surface-raised and --ui-surface-tonal, measured in the Theme builder",
        "--ui-text":
          "7.1:1 or more against --ui-surface, measured in the Theme builder",
      },
    })
  })

  test("leaves out a color that fails, keeps the preset's color or can't be measured in a mode, one the report doesn't measure and one that isn't pinned", () => {
    expect(
      builderExceptions(
        theme({
          "--ui-button-on-accent": "oklch(1 0 0)",
          "--ui-field-border-color": "oklch(0.8 0 0)",
          "--ui-focus-ring-color": "transparent",
          "--ui-text": "oklch(0.3 0 0)",
          "--ui-text-strong": "var(--ui-text)",
          "--ui-text-subtle": "oklch(0.6 0 0)",
        }),
        rowsOf({
          "--ui-field-border-color": "preset",
          "--ui-text": [9, 1.2, 9, 9],
          "--ui-text-subtle": [5, 5, null, 5],
        }),
      ),
    ).toEqual({ "unmeasured-contrast": {} })
    expect(
      builderExceptions(theme({ "--ui-text": "oklch(0.3 0 0)" }), []),
    ).toEqual({ "unmeasured-contrast": {} })
  })

  test("its entries are the unmeasured-contrast warnings the theme check prints for the tokens the report measures, so with them only the stand-ins and failing colors warn", () => {
    const promised = [...data]
      .filter(
        ([, facts]) =>
          facts.promise ||
          facts.fallback?.some((link) => data.get(link)?.promise),
      )
      .map(([name]) => name)
    const css = theme(
      Object.fromEntries(promised.map((name) => [name, "oklch(0.5 0 0)"])),
    )
    const measured = new Set(promisePairs().map(({ token }) => token))
    const warned = (exceptions = {}) =>
      checkTheme(css, { exceptions })
        .problems.filter(({ rule }) => rule === "unmeasured-contrast")
        .map(({ token }) => token)
    expect(promised.filter((name) => measured.has(name)).length).toBe(
      measured.size,
    )
    expect(
      Object.keys(builderExceptions(css, rowsOf({}))["unmeasured-contrast"]),
    ).toEqual(
      warned()
        .filter((token) => measured.has(token))
        .toSorted(),
    )
    expect(
      warned(
        builderExceptions(
          css,
          rowsOf({ "--ui-text": [9, 9, 2, 9], "--ui-on-primary": "preset" }),
        ),
      ),
    ).toEqual(
      warned().filter(
        (token) =>
          !measured.has(token) ||
          token === "--ui-on-primary" ||
          token === "--ui-text",
      ),
    )
  })
})
