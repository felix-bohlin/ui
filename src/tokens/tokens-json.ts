import { varOf } from "../../packages/opui/bin/stylesheet.mjs"
import {
  nameScale,
  parseTokenName,
  sizeFamily,
} from "../component-api/token-names.ts"
import type { DtcgToken } from "../utils/dtcg-tokens.ts"
import type { CatalogToken } from "./catalog.ts"
import { deprecationNote, type DeprecatedToken } from "./deprecated.ts"
import { fileFacts, VENDOR } from "./format.ts"

const SCALE_PRIMITIVES = ["--ui-density", "--ui-space-scale"]
const EXTENT = /-(gap|inset|margin|padding|size|space)(-|$)/
const ABSOLUTE_LENGTH = /(?<![\w.]|\w-)(\d*\.?\d+)(?:px|rem)\b/g

export const tokenPath = (group: string, name: string) =>
  `${group}.${name.replace(/^--/, "")}`

const absoluteLength = (value: string) =>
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

const linkOf = (token: CatalogToken) => {
  if (token.kind === "optional") {
    const [first] = token.chain
    return first?.startsWith("--") ? first : undefined
  }
  const read = varOf(token.value)
  return read?.fallback === undefined ? read?.token : undefined
}

const tokenValues = (
  tokens: CatalogToken[],
  paths: Map<string, string>,
  exported: Map<string, DtcgToken>,
) => {
  const byName = new Map(tokens.map((token) => [token.name, token]))
  const values = new Map<string, DtcgToken["$value"]>()
  const valueOf = (
    token: CatalogToken,
    seen: string[],
  ): DtcgToken["$value"] | undefined => {
    if (values.has(token.name)) return values.get(token.name)
    const own = exported.get(paths.get(token.name) ?? "")
    if (!own || own.$type !== token.type || seen.includes(token.name)) {
      return undefined
    }
    const target = byName.get(linkOf(token) ?? "")
    const value =
      target &&
      target.type === token.type &&
      paths.has(target.name) &&
      valueOf(target, [...seen, token.name]) !== undefined
        ? `{${paths.get(target.name)}}`
        : own.$value
    values.set(token.name, value)
    return value
  }
  for (const token of tokens) valueOf(token, [])
  return values
}

const renamedEntry = (from: string, to: string) =>
  [
    from.replace(/^--/, ""),
    {
      $deprecated: `Renamed to ${to}`,
      $extensions: {
        [VENDOR]: { cssVar: from, renamedTo: to, status: "renamed" },
      },
    },
  ] as const

const deprecatedEntry = (
  from: string,
  deprecation: DeprecatedToken,
  token: CatalogToken,
  alias: string | undefined,
) =>
  [
    from.replace(/^--/, ""),
    {
      $deprecated: deprecationNote(deprecation),
      $extensions: {
        [VENDOR]: {
          cssVar: from,
          removeIn: deprecation.removeIn,
          renamedTo: deprecation.to,
          since: deprecation.since,
          status: "deprecated",
        },
      },
      ...(token.type && { $type: token.type }),
      ...(alias !== undefined && { $value: `{${alias}}` }),
    },
  ] as const

export const tokensJson = (
  sections: { key: string; tokens: CatalogToken[] }[],
  {
    deprecated = {},
    derived = {},
    exported = new Map(),
    renamed = {},
    version,
  }: {
    deprecated?: Record<string, DeprecatedToken>
    derived?: {
      followsContrast?: Set<string>
      queriedBy?: Map<string, string[]>
      scopes?: Map<string, string[]>
    }
    exported?: Map<string, DtcgToken>
    renamed?: Record<string, string>
    version: string
  },
) => {
  const groups = sections.filter((section) => section.tokens.length > 0)
  const tokens = groups.flatMap((section) => section.tokens)
  const scaled = scaledTokens(tokens.filter((token) => token.kind !== "local"))
  const sizes = sizesOf(tokens)
  const paths = new Map(
    groups.flatMap((section) =>
      section.tokens.map((token) => [
        token.name,
        tokenPath(section.key, token.name),
      ]),
    ),
  )
  const values = tokenValues(tokens, paths, exported)
  return {
    $extensions: { [VENDOR]: fileFacts(version) },
    ...Object.fromEntries(
      groups.map((section) => [
        section.key,
        Object.fromEntries(
          section.tokens.flatMap((token) => {
            const { type } = token
            const modes = {
              ...(token.dark && { dark: token.dark }),
              ...(token.moreContrast &&
                token.moreContrast !== token.value && {
                  "more-contrast": token.moreContrast,
                }),
            }
            const renames = [
              ...Object.entries(renamed)
                .filter(([, to]) => to === token.name)
                .map(([from]) => renamedEntry(from, token.name)),
              ...Object.entries(deprecated)
                .filter(([, { to }]) => to === token.name)
                .map(([from, deprecation]) =>
                  deprecatedEntry(
                    from,
                    deprecation,
                    token,
                    values.has(token.name) ? paths.get(token.name) : undefined,
                  ),
                ),
            ].toSorted(([a], [b]) => a.localeCompare(b))
            return [
              [
                token.name.replace(/^--/, ""),
                {
                  $description: token.description,
                  $extensions: {
                    [VENDOR]: {
                      ...(!token.optional && { css: token.value }),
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
                      ...(token.perComponent && { perComponent: true }),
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
                  ...(values.has(token.name) && {
                    $value: values.get(token.name),
                  }),
                },
              ] as const,
              ...renames,
            ]
          }),
        ),
      ]),
    ),
  }
}
