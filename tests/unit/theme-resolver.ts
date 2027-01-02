import { readFileSync } from "node:fs"
import { libraryDefaults } from "../../src/utils/theme-builder-controls"
import type { Resolver } from "../../src/utils/theme-control-state"

export const defaults = libraryDefaults(
  readFileSync("packages/opui/css/theme.base.css", "utf8"),
)

export const BRAND = "oklch(0.65 0.19 252)"

export const resolverFor = (
  colors: Record<string, string | { dark: string; light: string }> = {},
  px: Record<string, number> = {},
): Resolver => ({
  colors: (expressions) =>
    expressions.map((expression) => {
      if (expression.includes("--ui-surface)")) {
        return { dark: "color(srgb 0.1 0.1 0.1)", light: "color(srgb 1 1 1)" }
      }
      const token = expression.match(/--ui-[\w-]+/)?.[0] ?? ""
      const color = colors[token] ?? BRAND
      return typeof color === "string" ? { dark: color, light: color } : color
    }),
  defaults,
  px: (css) => px[css.match(/--ui-[\w-]+/)?.[0] ?? ""] ?? null,
})
