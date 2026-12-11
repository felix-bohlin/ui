import { tidy } from "../../../packages/opui/bin/stylesheet.mjs"
import { both } from "../../../packages/opui/bin/theme-rules.mjs"
import type { DtcgToken } from "../../utils/dtcg-tokens.ts"
import type { CatalogToken } from "../catalog.ts"
import { TOKEN_FORMAT, VENDOR } from "../../../packages/opui/bin/token-file.mjs"
import { tokenPath } from "../tokens-json.ts"

export const EXPORT = "packages/opui/tokens/default.resolver.json"

const LITERAL = /^(-?\d*\.?\d+)(px|rem)?$/

const literalValue = (value: string, type: string) => {
  const [, number, unit] = LITERAL.exec(tidy(value)) ?? []
  if (number === undefined) return undefined
  if (type === "number") return unit === undefined ? Number(number) : undefined
  if (type !== "dimension" || (unit === undefined && Number(number) !== 0)) {
    return undefined
  }
  return { unit: "px", value: Number(number) * (unit === "rem" ? 16 : 1) }
}

const sameValue = (a: unknown, b: unknown) =>
  typeof a === "number" && typeof b === "number"
    ? Math.abs(a - b) < 0.001
    : JSON.stringify(a) === JSON.stringify(b)

export const exportProblems = (
  tokens: CatalogToken[],
  exported: ReturnType<typeof exportedTokens>,
  version: string,
) => {
  if (!exported) return []
  const stale: string[] = []
  if (exported.version !== version || exported.format !== TOKEN_FORMAT) {
    stale.push(
      `it holds version ${exported.version} at format ${exported.format}, not ${version} at format ${TOKEN_FORMAT}`,
    )
  }
  const themed = tokens.filter((token) => token.kind !== "local")
  const paths = new Map(themed.map((token) => [tokenPath(token.name), token]))
  const names = new Set(themed.map((token) => token.name))
  const missing = themed.filter(
    (token) =>
      !exported.values.has(tokenPath(token.name)) &&
      !exported.omitted.has(token.name),
  )
  if (missing.length > 0) {
    stale.push(
      `it neither exports nor leaves out ${missing.map(({ name }) => name).join(", ")}`,
    )
  }
  const unknown = [
    ...[...exported.values]
      .filter(([path, token]) => !paths.has(path) && !token.$deprecated)
      .map(([path]) => path),
    ...[...exported.omitted].filter((name) => !names.has(name)),
  ]
  if (unknown.length > 0) {
    stale.push(`it lists ${unknown.join(", ")}, which no token is`)
  }
  const changed = [...exported.values].flatMap(([path, { $type, $value }]) => {
    const token = paths.get(path)
    if (!token) return []
    if (token.type !== $type) return [`${token.name} (a ${$type})`]
    const literal = token.optional
      ? undefined
      : literalValue(token.value, $type)
    return literal !== undefined && !sameValue(literal, $value)
      ? [`${token.name} (${JSON.stringify($value)})`]
      : []
  })
  if (changed.length > 0) {
    stale.push(`it gives another type or value to ${changed.join(", ")}`)
  }
  return stale.length > 0
    ? [
        `${EXPORT} is stale: ${stale.join("; ")}. Run pnpm build-token-export, which exports the themes again and writes tokens.json from them`,
      ]
    : []
}

export const exportDescriptionProblems = (
  tokens: CatalogToken[],
  exports: { file: string; resolver: unknown }[],
) => {
  const descriptions = new Map(
    tokens.map((token) => [tokenPath(token.name), token.description]),
  )
  return exports.flatMap(({ file, resolver }) => {
    const stale = [...(exportedTokens(resolver)?.values ?? [])]
      .filter(
        ([path, token]) =>
          descriptions.has(path) &&
          token.$description !== descriptions.get(path),
      )
      .map(([path]) => `--${path}`)
      .toSorted()
    return stale.length > 0
      ? [
          `${file} is stale: it describes ${both(stale)} in other words than the token catalog. Run pnpm build-token-export, which exports the themes again with the catalog's descriptions`,
        ]
      : []
  })
}

export const exportedTokens = (resolver: unknown) => {
  if (!resolver) return undefined
  const { sets } = resolver as {
    sets: {
      base: {
        $extensions: Record<
          string,
          {
            format: number
            omitted: Record<string, { tokens: string[] }>
            version: string
          }
        >
        sources: Record<string, DtcgToken>[]
      }
    }
  }
  const { format, omitted, version } = sets.base.$extensions[VENDOR]
  return {
    format,
    omitted: new Set(Object.values(omitted).flatMap(({ tokens }) => tokens)),
    values: new Map(Object.entries(sets.base.sources[0])),
    version,
  }
}
