// @ts-check

/**
 * @typedef {{ against: string[], ratio: number }} ContrastPromise
 * @typedef {{ css?: string, fallback?: string[], followsContrast?: boolean, kind?: string, modes?: Record<string, string>, options?: string[], perComponent?: boolean, presence?: boolean, promise?: ContrastPromise, queriedBy?: string[], removeIn?: string, renamedTo?: string, scaledBy?: string, scopes?: string[], since?: string, status?: string, type?: string, unit?: string, value?: string }} TokenFacts
 * @typedef {Map<string, TokenFacts>} TokenData
 * @typedef {Record<string, unknown>} Json
 */

export const VENDOR = "dev.opui"

export const TOKEN_FORMAT = 1

/**
 * @param {unknown} value
 * @returns {value is Json}
 */
export const isObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/**
 * @param {unknown} value
 * @returns {(Json & { cssVar: string }) | undefined}
 */
export const factsOf = (value) => {
  const extensions = isObject(value) ? value.$extensions : undefined
  const facts = isObject(extensions) ? extensions[VENDOR] : undefined
  return isObject(facts) && typeof facts.cssVar === "string"
    ? /** @type {Json & { cssVar: string }} */ (facts)
    : undefined
}

/**
 * @param {Json} facts
 * @param {unknown} $value
 * @param {Map<string, string>} paths
 * @returns {string | undefined}
 */
const cssValue = (facts, $value, paths) => {
  if (typeof facts.css === "string") return facts.css
  const alias =
    typeof $value === "string" ? $value.match(/^\{(.+)\}$/)?.[1] : undefined
  const target = alias === undefined ? undefined : paths.get(alias)
  return target === undefined ? undefined : `var(${target})`
}

/**
 * @param {unknown} tokens
 * @returns {TokenData}
 */
export const tokenData = (tokens) => {
  /** @type {TokenData} */
  const data = new Map()
  /** @param {unknown} value */
  const entries = (value) =>
    isObject(value)
      ? Object.entries(value).filter(([key]) => !key.startsWith("$"))
      : []
  /**
   * @param {unknown} group
   * @param {string[]} path
   * @returns {{ facts: Json & { cssVar: string }, path: string, token: Json }[]}
   */
  const found = (group, path) =>
    entries(group).flatMap(([key, token]) => {
      const facts = factsOf(token)
      return facts && isObject(token)
        ? [{ facts, path: [...path, key].join("."), token }]
        : found(token, [...path, key])
    })
  const groups = found(tokens, [])
  const paths = new Map(groups.map(({ facts, path }) => [path, facts.cssVar]))
  for (const { facts, token } of groups) {
    const value = cssValue(facts, token.$value, paths)
    data.set(facts.cssVar, {
      ...facts,
      ...(typeof token.$type === "string" && { type: token.$type }),
      ...(value !== undefined && { value }),
    })
  }
  return data
}
