import { fileFacts, VENDOR } from "../tokens/format.ts"
import { oklchToHex } from "./color-utils.ts"

export type TokenFacts = {
  fallback?: string
  group: string
  kind: string
  perComponent?: boolean
  presence?: boolean
  type?: string
}

export type TokenProbe = { fallback?: string; name: string; type?: string }

export type TokenReading = { computed: string; css: string; set: boolean }

export type TokenReadings = Record<string, Record<string, TokenReading>>

export const TOKEN_MODES = [
  { contrast: "normal", name: "light", scheme: "light", sets: [] },
  { contrast: "normal", name: "dark", scheme: "dark", sets: ["dark"] },
  {
    contrast: "more",
    name: "light-more-contrast",
    scheme: "light",
    sets: ["light-more-contrast"],
  },
  {
    contrast: "more",
    name: "dark-more-contrast",
    scheme: "dark",
    sets: ["dark", "dark-more-contrast"],
  },
] as const

export const OMISSION_REASONS = {
  keyword:
    "Resolves to a keyword the format has no value for, like none, auto, currentColor or a linear() easing.",
  list: "Holds more than one value, like a padding shorthand.",
  "opt-in": "An opt-in token the theme doesn't set.",
  "per-component":
    "Unset in the theme, so each component falls back to a value of its own.",
  percentage:
    "A percentage of the element's size, which the dimension type doesn't take.",
  presence:
    "Setting it changes what a component draws, and the theme doesn't set it.",
  relative:
    "Depends on the element or the viewport: em, ex, ch, lh, viewport or container units, or env().",
  switch: "A switch, a keyword that turns a behavior on or off.",
  unresolved: "The browser computes no value for it.",
  untyped: "No design token type fits it.",
} as const

export type OmissionReason = keyof typeof OMISSION_REASONS

export const exportDescription = (
  theme: string,
  browser: string,
  changes = false,
) =>
  `The opui tokens ${changes ? `${theme} sets,` : `of ${theme}`} with the values ${browser} computes for them at a 16px root font size: lengths in px, durations in ms and colors in OKLCH with an sRGB hex fallback. It holds values, not how the tokens refer to each other. The base set is light mode at normal contrast, and the mode modifier adds the tokens dark mode and more contrast change.`

type Color = {
  alpha: number
  colorSpace: "oklch"
  components: [number, number, number | "none"]
  hex: string
}

type Shadow = {
  blur: Dimension
  color: Color
  inset?: true
  offsetX: Dimension
  offsetY: Dimension
  spread: Dimension
}

type Dimension = { unit: "px"; value: number }

type DtcgValue =
  | Color
  | Dimension
  | Shadow[]
  | number
  | number[]
  | string
  | string[]
  | { unit: "ms"; value: number }

export type DtcgToken = {
  $deprecated?: string
  $description?: string
  $type: string
  $value: DtcgValue
}

const round = (value: number, digits: number) => {
  const rounded = Math.round(value * 10 ** digits) / 10 ** digits
  return rounded === 0 ? 0 : rounded
}

const NUMBER = String.raw`-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`

const topLevel = (text: string, separator: string) => {
  const parts: string[] = []
  let depth = 0
  let start = 0
  let quote = ""
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
    } else if (char === '"' || char === "'") quote = char
    else if (char === "(") depth++
    else if (char === ")") depth--
    else if (depth === 0 && char === separator) {
      parts.push(text.slice(start, index).trim())
      start = index + 1
    }
  }
  parts.push(text.slice(start).trim())
  return parts.filter((part) => part !== "")
}

const OKLCH = new RegExp(
  String.raw`^oklch\((${NUMBER}|none) (${NUMBER}|none) (${NUMBER}|none)(?: / (${NUMBER}|none))?\)$`,
)

const component = (value: string) => (value === "none" ? 0 : Number(value))

const dtcgColor = (computed: string): Color | undefined => {
  const match = OKLCH.exec(computed.trim())
  if (!match) return undefined
  const [, l, c, h, a] = match
  const L = round(Math.min(1, Math.max(0, component(l))), 4)
  const C = round(Math.max(0, component(c)), 4)
  const hue = round(((component(h) % 360) + 360) % 360, 2) % 360
  const H = h === "none" || C === 0 ? "none" : hue
  const alpha = a === undefined ? 1 : round(component(a), 4)
  return {
    alpha,
    colorSpace: "oklch",
    components: [L, C, H],
    hex: oklchToHex(L, C, H === "none" ? 0 : H),
  }
}

const PX = new RegExp(String.raw`^(${NUMBER})px$`)

const dimension = (computed: string): Dimension | undefined => {
  const match = PX.exec(computed.trim())
  return match ? { unit: "px", value: round(Number(match[1]), 3) } : undefined
}

const CUBIC_BEZIER = new RegExp(
  String.raw`^cubic-bezier\((${NUMBER}), (${NUMBER}), (${NUMBER}), (${NUMBER})\)$`,
)

const EASINGS: Record<string, number[]> = {
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
  "ease-out": [0, 0, 0.58, 1],
  linear: [0, 0, 1, 1],
}

const STROKE_STYLES = [
  "dashed",
  "dotted",
  "double",
  "groove",
  "inset",
  "outset",
  "ridge",
  "solid",
]

const unquote = (family: string) =>
  /^["']/.test(family)
    ? family.slice(1, -1).replace(/\\(.)/g, "$1")
    : family.replace(/\s+/g, " ")

const shadowLayer = (layer: string): Shadow | undefined => {
  const parts = topLevel(layer, " ")
  const color = dtcgColor(parts.find((part) => part.startsWith("oklch(")) ?? "")
  const lengths = parts
    .filter((part) => !part.startsWith("oklch(") && part !== "inset")
    .map(dimension)
  if (!color || lengths.length !== 4 || lengths.some((length) => !length)) {
    return undefined
  }
  const [offsetX, offsetY, blur, spread] = lengths as Dimension[]
  return {
    blur,
    color,
    ...(parts.includes("inset") && { inset: true }),
    offsetX,
    offsetY,
    spread,
  }
}

const ZERO: Dimension = { unit: "px", value: 0 }

const NO_SHADOW: Shadow = {
  blur: ZERO,
  color: dtcgColor("oklch(0 0 none / 0)")!,
  offsetX: ZERO,
  offsetY: ZERO,
  spread: ZERO,
}

type Converted = { value: DtcgValue } | { reason: OmissionReason }

const converted = (value: DtcgValue | undefined): Converted =>
  value === undefined ? { reason: "unresolved" } : { value }

export const dtcgValue = (type: string, computed: string): Converted => {
  const text = computed.trim()
  if (type === "color") return converted(dtcgColor(text))
  if (type === "dimension") return converted(dimension(text))
  if (type === "number") {
    const match = new RegExp(`^(${NUMBER})(%?)$`).exec(text)
    return converted(
      match
        ? round(Number(match[1]) / (match[2] === "%" ? 100 : 1), 4)
        : undefined,
    )
  }
  if (type === "duration") {
    const match = new RegExp(String.raw`^(${NUMBER})(ms|s)$`).exec(text)
    return converted(
      match
        ? {
            unit: "ms",
            value: round(Number(match[1]) * (match[2] === "s" ? 1000 : 1), 3),
          }
        : undefined,
    )
  }
  if (type === "fontWeight") {
    const weight = Number(text)
    return converted(
      text !== "" && weight >= 1 && weight <= 1000 ? weight : undefined,
    )
  }
  if (type === "fontFamily") {
    const families = topLevel(text, ",").map(unquote)
    return converted(families.length > 0 ? families : undefined)
  }
  if (type === "strokeStyle") {
    return STROKE_STYLES.includes(text)
      ? { value: text }
      : { reason: "keyword" }
  }
  if (type === "cubicBezier") {
    if (topLevel(text, ",").length > 1) return { reason: "list" }
    if (text in EASINGS) return { value: EASINGS[text] }
    const match = CUBIC_BEZIER.exec(text)
    return match
      ? { value: match.slice(1).map((value) => round(Number(value), 4)) }
      : { reason: "keyword" }
  }
  if (type === "shadow") {
    if (text === "none") return { value: [NO_SHADOW] }
    const layers = topLevel(text, ",").map(shadowLayer)
    return converted(
      layers.length > 0 && layers.every(Boolean)
        ? (layers as Shadow[])
        : undefined,
    )
  }
  return { reason: "untyped" }
}

const RELATIVE =
  /(?:\d|\.)(?:cap|ch|em|ex|ic|lh|rcap|rch|rex|ric|rlh|[dls]?v(?:b|h|i|max|min|w)|cq(?:b|h|i|max|min|w))(?![\w-])|\benv\(/i

const LENGTHY = ["dimension", "duration", "number", "shadow"]

const valueReason = (
  type: string,
  { computed, css }: TokenReading,
): Converted => {
  const text = css.replace(/\s+/g, " ").trim()
  if (LENGTHY.includes(type) && RELATIVE.test(text)) {
    return { reason: "relative" }
  }
  if (computed !== "") return dtcgValue(type, computed)
  if (/^[a-z-]+$/i.test(text) || /\bcurrentcolor\b/i.test(text)) {
    return { reason: "keyword" }
  }
  if (["dimension", "number"].includes(type) && /\d%/.test(text)) {
    return { reason: "percentage" }
  }
  if (topLevel(text, " ").length > 1 || topLevel(text, ",").length > 1) {
    return { reason: "list" }
  }
  return { reason: "unresolved" }
}

const VAR = /var\(\s*(--[\w-]+)\s*\)/g

export const tokenProbes = (facts: Record<string, TokenFacts>) => {
  const byName = new Map(Object.entries(facts))
  const fallbackOf = (name: string) => {
    const token = byName.get(name)
    return token?.kind === "optional" && !token.perComponent
      ? token.fallback
      : undefined
  }
  const expand = (css: string, seen: Set<string>): string =>
    css.replace(VAR, (read, name: string) => {
      const fallback = fallbackOf(name)
      return fallback === undefined || seen.has(name)
        ? read
        : `var(${name}, ${expand(fallback, new Set([...seen, name]))})`
    })
  return [...byName].map(([name, token]): TokenProbe => {
    const fallback = fallbackOf(name)
    return {
      ...(fallback !== undefined && {
        fallback: expand(fallback, new Set([name])),
      }),
      name,
      ...(token.type && { type: token.type }),
    }
  })
}

const pathOf = (name: string) => name.replace(/^--/, "")

const BARE_READ = /^var\(\s*(--[\w-]+)\s*\)$/

const perComponent = (
  facts: Record<string, TokenFacts>,
  name: string,
  seen: string[] = [],
): boolean => {
  const token = facts[name]
  if (!token) return name.startsWith("--_")
  if (token.perComponent) return true
  if (token.kind !== "optional" || token.fallback === undefined) return false
  if (token.fallback.startsWith("var(--_")) return true
  const read = BARE_READ.exec(token.fallback)?.[1]
  return (
    read !== undefined &&
    ![...seen, name].includes(read) &&
    perComponent(facts, read, [...seen, name])
  )
}

const tokenReason = (
  facts: Record<string, TokenFacts>,
  name: string,
  readings: TokenReading[],
): OmissionReason | undefined => {
  const token = facts[name]
  if (token.kind === "switch") return "switch"
  if (!token.type) return "untyped"
  if (readings.some((reading) => !reading.set)) {
    if (token.kind === "opt-in") return "opt-in"
    if (token.presence) return "presence"
    if (perComponent(facts, name)) return "per-component"
  }
  for (const reading of readings) {
    const result = valueReason(token.type, reading)
    if ("reason" in result) return result.reason
  }
  return undefined
}

export const modeTokens = (
  facts: Record<string, TokenFacts>,
  readings: TokenReadings,
  descriptions: Record<string, string> = {},
  only?: ReadonlySet<string>,
) => {
  const omitted: Partial<Record<OmissionReason, string[]>> = {}
  const modes = Object.fromEntries(
    TOKEN_MODES.map((mode) => [mode.name, new Map<string, DtcgToken>()]),
  )
  for (const [name, token] of Object.entries(facts)) {
    if (only && !only.has(name)) continue
    const perMode = TOKEN_MODES.map((mode) => {
      const reading = readings[mode.name]?.[name]
      if (!reading) throw new Error(`${name} has no reading in ${mode.name}`)
      return reading
    })
    const reason = tokenReason(facts, name, perMode)
    if (reason) {
      ;(omitted[reason] ??= []).push(name)
      continue
    }
    TOKEN_MODES.forEach((mode, index) => {
      const result = valueReason(token.type!, perMode[index])
      if ("value" in result) {
        modes[mode.name].set(pathOf(name), {
          ...(descriptions[name] !== undefined && {
            $description: descriptions[name],
          }),
          $type: token.type!,
          $value: result.value,
        })
      }
    })
  }
  return {
    modes,
    omitted: Object.fromEntries(
      Object.entries(omitted)
        .toSorted(([a], [b]) => (a < b ? -1 : 1))
        .map(([reason, names]) => [reason, names.toSorted()]),
    ) as Partial<Record<OmissionReason, string[]>>,
  }
}

const same = (a: DtcgToken | undefined, b: DtcgToken) =>
  JSON.stringify(a) === JSON.stringify(b)

const SET_DESCRIPTIONS: Record<string, string> = {
  base: "Every token in light mode at normal contrast.",
  dark: "The tokens dark mode changes.",
  "dark-more-contrast":
    "The tokens more contrast changes in dark mode, on top of the dark set.",
  "light-more-contrast": "The tokens more contrast changes in light mode.",
}

type DeprecatedName = { note: string; to: string }

const withDeprecated = (
  facts: Record<string, TokenFacts>,
  exported: Map<string, DtcgToken>,
  deprecated: Record<string, DeprecatedName>,
) =>
  new Map(
    [...exported].flatMap(([path, token]) => [
      [path, token] as const,
      ...Object.entries(deprecated)
        .filter(([, { to }]) => pathOf(to) === path && facts[to])
        .toSorted(([a], [b]) => a.localeCompare(b))
        .map(
          ([from, { note, to }]) =>
            [
              pathOf(from),
              {
                $deprecated: note,
                $type: facts[to].type!,
                $value: `{${path}}`,
              },
            ] satisfies [string, DtcgToken],
        ),
    ]),
  )

export const resolverDocument = ({
  deprecated = {},
  description,
  descriptions,
  facts,
  name,
  only,
  readings,
  version,
}: {
  deprecated?: Record<string, DeprecatedName>
  description: string
  descriptions?: Record<string, string>
  facts: Record<string, TokenFacts>
  name: string
  only?: ReadonlySet<string>
  readings: TokenReadings
  version: string
}) => {
  const { modes, omitted } = modeTokens(facts, readings, descriptions, only)
  const sets = new Map<string, Map<string, DtcgToken>>([
    ["base", withDeprecated(facts, modes.light, deprecated)],
  ])
  for (const mode of TOKEN_MODES.slice(1)) {
    const own = mode.sets.at(-1)!
    const parent = new Map(modes.light)
    for (const set of mode.sets.slice(0, -1)) {
      for (const [path, token] of sets.get(set)!) parent.set(path, token)
    }
    sets.set(
      own,
      new Map(
        [...modes[mode.name]].filter(
          ([path, token]) => !same(parent.get(path), token),
        ),
      ),
    )
  }
  return {
    $schema: "https://www.designtokens.org/schemas/2025.10/resolver.json",
    description,
    modifiers: {
      mode: {
        contexts: Object.fromEntries(
          TOKEN_MODES.map((mode) => [
            mode.name,
            mode.sets.map((set) => ({ $ref: `#/sets/${set}` })),
          ]),
        ),
        default: "light",
        description:
          "The color scheme and contrast: light, dark, light-more-contrast or dark-more-contrast.",
      },
    },
    name,
    resolutionOrder: [{ $ref: "#/sets/base" }, { $ref: "#/modifiers/mode" }],
    sets: Object.fromEntries(
      [...sets].map(([set, tokens]) => [
        set,
        {
          ...(set === "base" && {
            $extensions: {
              [VENDOR]: {
                ...fileFacts(version),
                omitted: Object.fromEntries(
                  Object.entries(omitted).map(([reason, names]) => [
                    reason,
                    {
                      description: OMISSION_REASONS[reason as OmissionReason],
                      tokens: names,
                    },
                  ]),
                ),
              },
            },
          }),
          description:
            set === "base" && only
              ? "The tokens the theme sets, in light mode at normal contrast."
              : SET_DESCRIPTIONS[set],
          sources: [Object.fromEntries(tokens)],
        },
      ]),
    ),
    version: "2025.10",
  }
}

const isReference = (value: unknown) =>
  typeof value === "object" && value !== null && "$ref" in value

const isInline = (value: unknown) =>
  typeof value !== "object" ||
  value === null ||
  (Array.isArray(value)
    ? value.every(isReference)
    : Object.keys(value).length === 0 ||
      "$value" in value ||
      isReference(value))

const inline = (value: unknown): string => {
  if (typeof value !== "object" || value === null) return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(inline).join(", ")}]`
  const entries = Object.entries(value)
  return entries.length === 0
    ? "{}"
    : `{ ${entries.map(([key, item]) => `${JSON.stringify(key)}: ${inline(item)}`).join(", ")} }`
}

const write = (value: unknown, indent: string): string => {
  if (isInline(value)) return inline(value)
  const inner = `${indent}  `
  if (Array.isArray(value)) {
    return `[\n${value.map((item) => `${inner}${write(item, inner)}`).join(",\n")}\n${indent}]`
  }
  return `{\n${Object.entries(value as object)
    .map(
      ([key, item]) => `${inner}${JSON.stringify(key)}: ${write(item, inner)}`,
    )
    .join(",\n")}\n${indent}}`
}

export const formatTokens = (value: object) => `${write(value, "")}\n`
