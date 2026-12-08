import {
  fallbackChain,
  scanStylesheet,
  varOf,
} from "../../packages/opui/bin/stylesheet.mjs"
import {
  parseTokenName,
  propertyType,
  tokenName,
  tokenType,
} from "./token-names.ts"
import { TOKEN_SECTIONS } from "./sections.ts"
import type {
  TokenEntry,
  TokenOverride,
  TokenPromise,
  TokenSection,
  TokenTier,
} from "./spec.ts"
import { parseThemeTokens } from "./theme-css.ts"

type TokenKind =
  | "declared"
  | "local"
  | "opt-in"
  | "optional"
  | "palette"
  | "switch"

export type SpecToken = {
  chain: string[]
  description: string
  effect?: string
  example?: string
  fallback?: string
  kind: TokenKind
  line?: string
  name: string
  options?: string[]
  override?: TokenOverride
  perComponent?: true
  presence?: true
  promise?: TokenPromise
  read?: string
  section: string
  sizeStep?: string
  tier: TokenTier
  tierReason?: string
  type?: string
  unit?: "em"
  unscaled?: string
  unset?: string
}

export const inTheme = (token: SpecToken) =>
  token.kind !== "local" && token.kind !== "palette"

export type CatalogToken = SpecToken & {
  dark?: string
  moreContrast?: string
  optional?: true
  value: string
}

const SIZE_STEPS = ["x-small", "small", "large", "x-large"]
const PALETTE_STEP = /^--ui-(color|gray)-(\d+)$/
const LIGHTNESS = /^oklch\(\s*from var\(--ui-palette-source\)\s+([\d.]+%)/

const paletteSteps = (css: string) =>
  scanStylesheet(css).declarations.flatMap(({ property, value }) => {
    const [, family, step] = property.match(PALETTE_STEP) ?? []
    return family
      ? [
          {
            family,
            lightness: value.match(LIGHTNESS)?.[1],
            name: property,
            step: Number(step),
            value,
          },
        ]
      : []
  })

const firstLink = (value: string) => {
  const read = varOf(value)
  return read ? `var(${read.token})` : value
}

const sentence = (text: string) => (text.endsWith(".") ? text : `${text}.`)

const describe = (description: TokenEntry["description"], chain: string[]) => {
  if (typeof description === "string") return description
  const { effect, note, unset, what } = description
  const links = chain.map((link) => `\`${link}\``).join(", then ")
  const value = effect === undefined ? links : `${links}: ${effect}`
  return [sentence(`${what}. When unset, ${unset ?? value}`), note]
    .filter(Boolean)
    .join(" ")
}

type Resolved = {
  entry: TokenEntry
  name: string
  section: TokenSection
  sizeStep?: string
  type?: string
}

const entriesOf = (section: TokenSection, palette: string): Resolved[] => {
  if ("source" in section) {
    return paletteSteps(palette).map((step) => ({
      entry: { description: section.describe(step) },
      name: step.name,
      section,
      type: tokenType(step.name),
    }))
  }
  if (Array.isArray(section.tokens)) {
    return section.tokens.map((entry) => {
      const name =
        entry.override && "name" in entry.override
          ? entry.override.name
          : tokenName(section.key, entry)
      return {
        entry,
        name,
        section,
        sizeStep: entry.step,
        type: propertyType(entry),
      }
    })
  }
  return Object.entries(section.tokens).map(([name, entry]) => {
    const step = parseTokenName(name)?.step
    return {
      entry,
      name,
      section,
      sizeStep: step && SIZE_STEPS.includes(step) ? step : undefined,
      type: tokenType(name),
    }
  })
}

export const specTokens = (
  palette = "",
  sections: TokenSection[] = TOKEN_SECTIONS,
): SpecToken[] => {
  const resolved = sections.flatMap((section) => entriesOf(section, palette))
  const byName = new Map(resolved.map((token) => [token.name, token]))
  if (byName.size !== resolved.length) {
    const names = resolved.map(({ name }) => name)
    const twice = names.filter((name, index) => names.indexOf(name) !== index)
    throw new Error(`the token spec lists ${twice.join(", ")} twice`)
  }
  const target = (name: string, extended: string, seen: string[]) => {
    const found = byName.get(extended)
    if (!found) {
      throw new Error(`${name} extends ${extended}, which no token spec lists`)
    }
    const chain = [...seen, name, extended]
    if (chain.indexOf(extended) < chain.length - 1) {
      throw new Error(
        `${chain[0]} extends ${chain.slice(1).join(", which extends ")}: break the loop`,
      )
    }
    return found.entry
  }
  const cssFallback = (
    name: string,
    seen: string[] = [],
  ): string | undefined => {
    const { entry } = byName.get(name)!
    if (entry.kind !== "optional" || "perComponent" in entry) return undefined
    if (entry.read !== undefined) return entry.read
    if ("fallback" in entry) return entry.fallback
    target(name, entry.extends, seen)
    const rest = cssFallback(entry.extends, [...seen, name])
    return `var(${entry.extends}${rest === undefined ? "" : `, ${rest}`})`
  }
  const themeFallback = (
    name: string,
    seen: string[] = [],
  ): string | undefined => {
    const { entry } = byName.get(name)!
    if (entry.kind === "switch") return entry.fallback
    if (entry.kind !== "optional" || "perComponent" in entry) return undefined
    if ("fallback" in entry) return entry.fallback
    target(name, entry.extends, seen)
    const rest = themeFallback(entry.extends, [...seen, name])
    return `var(${entry.extends}${rest === undefined ? "" : `, ${rest}`})`
  }
  return resolved.map(({ entry, name, section, sizeStep, type }) => {
    const fallback = themeFallback(name)
    const read = cssFallback(name)
    const example = "example" in entry ? entry.example : undefined
    const kind = "source" in section ? "palette" : (entry.kind ?? "declared")
    const line =
      kind === "local"
        ? undefined
        : (example ??
          (fallback === undefined ? undefined : firstLink(fallback)))
    const chain = fallback === undefined ? [] : fallbackChain(fallback)
    const { description } = entry
    return {
      chain,
      description: describe(description, chain),
      ...(typeof description !== "string" &&
        description.effect !== undefined && { effect: description.effect }),
      ...(example !== undefined && { example }),
      ...(fallback !== undefined && { fallback }),
      kind,
      ...(line !== undefined && { line }),
      name,
      ...("options" in entry && { options: entry.options }),
      ...(entry.override && { override: entry.override }),
      ...("perComponent" in entry && { perComponent: true }),
      ...("presence" in entry && entry.presence && { presence: true }),
      ...(entry.promise && { promise: entry.promise }),
      ...(read !== undefined && { read: `var(${name}, ${read})` }),
      section: section.key,
      ...(sizeStep && { sizeStep }),
      tier: entry.tier ?? section.tier,
      ...(entry.tierReason && { tierReason: entry.tierReason }),
      type:
        entry.override && "type" in entry.override ? entry.override.type : type,
      ...(typeof description !== "string" &&
        description.unset !== undefined && { unset: description.unset }),
      ...(entry.unit && { unit: entry.unit }),
      ...(entry.unscaled && { unscaled: entry.unscaled }),
    }
  })
}

export const tokenCatalog = ({
  palette,
  sections = TOKEN_SECTIONS,
  theme,
}: {
  palette: string
  sections?: TokenSection[]
  theme: string
}): CatalogToken[] => {
  const declared = new Map(
    parseThemeTokens(theme)
      .flatMap((section) => section.tokens)
      .map((token) => [token.name, token]),
  )
  const steps = new Map(
    paletteSteps(palette).map((step) => [step.name, step.value]),
  )
  return specTokens(palette, sections).map((token) => {
    const found = declared.get(token.name)
    if (token.kind === "palette") {
      return { ...token, value: steps.get(token.name) ?? "" }
    }
    if (token.kind === "local") {
      return { ...token, optional: true, value: token.example ?? "" }
    }
    return {
      ...token,
      ...(found?.dark && { dark: found.dark }),
      ...(found?.moreContrast && { moreContrast: found.moreContrast }),
      ...(found?.optional && { optional: true }),
      value: found?.value ?? "",
    }
  })
}
