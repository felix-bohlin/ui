import { scanStylesheet, tidy } from "../../packages/opui/bin/stylesheet.mjs"
import { srgbToOklch, formatOklch } from "./color-utils"
import { EXAMPLE_THEMES } from "./example-themes"
import { isSafeToken, type Theme, type ThemeTokens } from "./theme"
import builderTokens from "./theme-builder-tokens.json" with { type: "json" }

export type Paste =
  | { colors: string[]; kind: "colors" }
  | { darkLeftOut?: string[]; kind: "css"; theme: Theme }
  | { kind: "none" }

const COLOR =
  /#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\((?:[^()]|\([^()]*\))*\)/gi

const SHORT_HEX = /^#([\da-f])([\da-f])([\da-f])([\da-f])?$/i

const expandHex = (hex: string) => {
  const short = hex.match(SHORT_HEX)
  if (!short) return hex
  const [, r, g, b, a] = short
  return `#${r}${r}${g}${g}${b}${b}${a ? `${a}${a}` : ""}`
}

const TYPES: Record<string, { group: string; type?: string }> = builderTokens

const sideOf = (value: string, side: 0 | 1) => {
  const inner = tidy(value).match(/^light-dark\(([\s\S]*)\)$/i)?.[1]
  if (inner === undefined) return value
  let depth = 0
  for (const [index, char] of [...inner].entries()) {
    if (char === "(") depth++
    else if (char === ")") depth--
    else if (char === "," && depth === 0) {
      return (
        side === 0 ? inner.slice(0, index) : inner.slice(index + 1)
      ).trim()
    }
  }
  return value
}

const tokensIn = (css: string) => {
  const tokens: ThemeTokens = {}
  const dark: ThemeTokens = {}
  for (const { property, scope, value } of scanStylesheet(css).declarations) {
    if (
      scope.contrast ||
      scope.print ||
      scope.rtl ||
      scope.styles.length > 0 ||
      scope.supportsNot.length > 0 ||
      !isSafeToken(property, value)
    ) {
      continue
    }
    if (scope.dark) dark[property] = value
    else tokens[property] = value
  }
  const darkLeftOut: string[] = []
  for (const [property, value] of Object.entries(dark)) {
    const light = tokens[property]
    if (light === undefined || TYPES[property]?.type !== "color") {
      if (tidy(value) !== tidy(light ?? "")) darkLeftOut.push(property)
      continue
    }
    tokens[property] = `light-dark(${sideOf(light, 0)}, ${sideOf(value, 1)})`
  }
  return { darkLeftOut: darkLeftOut.toSorted(), tokens }
}

export const parsePaste = (text: string): Paste => {
  const trimmed = text.trim()
  if (trimmed === "") return { kind: "none" }
  if (/--ui-[a-z\d-]+\s*:/.test(trimmed)) {
    const preset = EXAMPLE_THEMES.find((theme) =>
      trimmed.includes(theme.css.trim()),
    )
    const custom = preset ? trimmed.replace(preset.css.trim(), "") : trimmed
    const { darkLeftOut, tokens } = tokensIn(custom)
    return {
      ...(darkLeftOut.length > 0 && { darkLeftOut }),
      kind: "css",
      theme: { preset: preset?.name ?? null, tokens },
    }
  }
  const colors = [...new Set(trimmed.match(COLOR) ?? [])].map(expandHex)
  return colors.length > 0 ? { colors, kind: "colors" } : { kind: "none" }
}

export const imageColor = (data: Uint8ClampedArray | number[], step = 1) => {
  const buckets = new Map<
    number,
    {
      count: number
      l: number
      c: number
      weight: number
      x: number
      y: number
    }
  >()
  for (let index = 0; index + 3 < data.length; index += 4 * step) {
    const alpha = data[index + 3] / 255
    if (alpha < 0.5) continue
    const { C, H, L } = srgbToOklch(
      data[index] / 255,
      data[index + 1] / 255,
      data[index + 2] / 255,
    )
    if (C < 0.04 || L < 0.2 || L > 0.9) continue
    const bucket = Math.floor(H / 20)
    const weight = C * alpha
    const entry = buckets.get(bucket) ?? {
      count: 0,
      l: 0,
      c: 0,
      weight: 0,
      x: 0,
      y: 0,
    }
    entry.count++
    entry.weight += weight
    entry.l += L * weight
    entry.c += C * weight
    entry.x += Math.cos((H * Math.PI) / 180) * weight
    entry.y += Math.sin((H * Math.PI) / 180) * weight
    buckets.set(bucket, entry)
  }
  const best = [...buckets.values()].toSorted((a, b) => b.weight - a.weight)[0]
  if (!best) return null
  const hue = (Math.atan2(best.y, best.x) * 180) / Math.PI
  return formatOklch({
    C: Math.min(0.2, Math.max(0.1, best.c / best.weight)),
    H: ((hue % 360) + 360) % 360,
    L: Math.min(0.68, Math.max(0.5, best.l / best.weight)),
  })
}
