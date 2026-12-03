import { varOf } from "../../packages/opui/bin/stylesheet.mjs"
import {
  nameScale,
  parseTokenName,
  sizeFamily,
} from "../component-api/token-names.ts"
import type { CatalogToken } from "./catalog.ts"

const NUMBER = /^-?\d*\.?\d+$/
const LENGTH = /^(-?\d*\.?\d+)(px|rem)$/
const SCALE_PRIMITIVES = ["--ui-density", "--ui-space-scale"]
const EXTENT = /-(gap|inset|margin|padding|size|space)(-|$)/
const ABSOLUTE_LENGTH = /(?<![\w.]|\w-)(\d*\.?\d+)(?:px|rem)\b/g

export const absoluteLength = (value: string) =>
  [...value.matchAll(ABSOLUTE_LENGTH)].some(
    ([, number]) => Number(number) !== 0,
  )

export const readsScale = (value: string, scaled: Map<string, string>) =>
  SCALE_PRIMITIVES.find((primitive) => value.includes(`var(${primitive})`)) ??
  [...scaled].find(([name]) => value.includes(`var(${name})`))?.[1]

export const scaledTokens = (
  tokens: { name: string; unscaled?: string; value: string }[],
) => {
  const scaled = new Map<string, string>()
  const scalable = tokens.filter((token) => token.unscaled === undefined)
  let grew = true
  while (grew) {
    grew = false
    for (const token of scalable) {
      if (scaled.has(token.name) || !EXTENT.test(token.name)) continue
      const primitive = readsScale(token.value, scaled)
      if (primitive) {
        scaled.set(token.name, primitive)
        grew = true
      }
    }
  }
  for (const token of scalable) {
    const primitive = nameScale(token.name)
    if (scaled.has(token.name) || !primitive || absoluteLength(token.value)) {
      continue
    }
    scaled.set(token.name, primitive)
  }
  return scaled
}

const tokenValue = (
  value: string,
  type: string | undefined,
  paths: Map<string, string>,
) => {
  if (type === "number" && NUMBER.test(value)) return Number(value)
  const length = type === "dimension" ? value.match(LENGTH) : null
  if (length) return { unit: length[2], value: Number(length[1]) }
  const alias = varOf(value)
  if (alias && alias.fallback === undefined && paths.has(alias.token))
    return `{${paths.get(alias.token)}}`
  return value
}

const sizesOf = (tokens: CatalogToken[]) => {
  const names = new Set(tokens.map((token) => token.name))
  const sizes = new Map<string, Record<string, string>>()
  for (const token of tokens) {
    if (!token.sizeStep) continue
    const [base, ...steps] = sizeFamily(token.name) ?? []
    if (!names.has(base) || sizes.has(base)) continue
    sizes.set(
      base,
      Object.fromEntries(
        steps
          .filter((step) => names.has(step))
          .map((step) => [parseTokenName(step)?.step, step]),
      ),
    )
  }
  return sizes
}

const aliasesOf = (tokens: CatalogToken[], paths: Map<string, string>) => {
  const byName = new Map(tokens.map((token) => [token.name, token]))
  const aliases = new Map<string, string>()
  const aliasOf = (token: CatalogToken, seen: string[]): string | undefined => {
    if (aliases.has(token.name)) return aliases.get(token.name)
    if (
      token.kind !== "optional" ||
      token.perComponent ||
      token.presence ||
      !token.optional ||
      token.fallback === undefined ||
      token.type === undefined ||
      seen.includes(token.name)
    ) {
      return undefined
    }
    const target = byName.get(varOf(token.fallback)?.token ?? "")
    if (!target || target.type !== token.type || !paths.has(target.name)) {
      return undefined
    }
    if (target.optional && !aliasOf(target, [...seen, token.name])) {
      return undefined
    }
    aliases.set(token.name, `{${paths.get(target.name)}}`)
    return aliases.get(token.name)
  }
  for (const token of tokens) aliasOf(token, [])
  return aliases
}

export const tokensJson = (
  sections: { key: string; tokens: CatalogToken[] }[],
  renamed: Record<string, string> = {},
  derived: {
    followsContrast?: Set<string>
    queriedBy?: Map<string, string[]>
    scopes?: Map<string, string[]>
  } = {},
) => {
  const groups = sections.filter((section) => section.tokens.length > 0)
  const tokens = groups.flatMap((section) => section.tokens)
  const scaled = scaledTokens(tokens.filter((token) => token.kind !== "local"))
  const sizes = sizesOf(tokens)
  const paths = new Map(
    groups.flatMap((section) =>
      section.tokens.map((token) => [
        token.name,
        `${section.key}.${token.name.replace(/^--/, "")}`,
      ]),
    ),
  )
  const aliases = aliasesOf(tokens, paths)
  return Object.fromEntries(
    groups.map((section) => [
      section.key,
      Object.fromEntries(
        section.tokens.flatMap((token) => {
          const { type } = token
          const value = tokenValue(token.value, type, paths)
          const modes = {
            ...(token.dark && { dark: token.dark }),
            ...(token.moreContrast &&
              token.moreContrast !== token.value && {
                "more-contrast": token.moreContrast,
              }),
          }
          const renames = Object.entries(renamed)
            .filter(([, to]) => to === token.name)
            .map(
              ([from]) =>
                [
                  from.replace(/^--/, ""),
                  {
                    $deprecated: `Renamed to ${token.name}`,
                    $extensions: {
                      opui: {
                        cssVar: from,
                        kind: "renamed",
                        renamedTo: token.name,
                      },
                    },
                  },
                ] as const,
            )
          return [
            [
              token.name.replace(/^--/, ""),
              {
                $description: token.description,
                $extensions: {
                  opui: {
                    ...(!token.optional &&
                      value !== token.value && { css: token.value }),
                    cssVar: token.name,
                    ...(token.example !== undefined && {
                      example: token.example,
                    }),
                    ...(token.chain.length > 0 && { fallback: token.chain }),
                    ...(derived.followsContrast?.has(token.name) && {
                      followsContrast: true,
                    }),
                    kind: token.kind,
                    ...(Object.keys(modes).length > 0 && { modes }),
                    ...(token.options && { options: token.options }),
                    ...(token.presence && { presence: true }),
                    ...(token.promise && { promise: token.promise }),
                    ...(derived.queriedBy?.has(token.name) && {
                      queriedBy: derived.queriedBy.get(token.name),
                    }),
                    ...(scaled.has(token.name) && {
                      scaledBy: scaled.get(token.name),
                    }),
                    ...(derived.scopes?.has(token.name) && {
                      scopes: derived.scopes.get(token.name),
                    }),
                    ...(sizes.has(token.name) && {
                      sizes: sizes.get(token.name),
                    }),
                    tier: token.tier,
                    ...(token.unit && { unit: token.unit }),
                  },
                },
                ...(type && { $type: type }),
                ...(!token.optional && { $value: value }),
                ...(aliases.has(token.name) && {
                  $value: aliases.get(token.name),
                }),
              },
            ] as const,
            ...renames,
          ]
        }),
      ),
    ]),
  )
}
