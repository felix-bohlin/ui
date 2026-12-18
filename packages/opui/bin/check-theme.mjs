// @ts-check
import { readFileSync } from "node:fs"
import { scanStylesheet } from "./stylesheet.mjs"
import { THEME_RULES, exceptionProblems } from "./theme-rules.mjs"
import { tokenData } from "./token-file.mjs"

/**
 * @typedef {import("./theme-rules.mjs").Exceptions} Exceptions
 * @typedef {import("./theme-rules.mjs").Problem} Problem
 * @typedef {import("./token-file.mjs").TokenData} TokenData
 */

/** @type {TokenData | undefined} */
let packageData

/** @type {string[] | undefined} */
let libraryLayers

/** @type {Map<string, import("./stylesheet.mjs").Stylesheet>} */
const bases = new Map()

/** @type {WeakMap<object, TokenData>} */
const parsed = new WeakMap()

/**
 * @param {object} [tokens]
 * @returns {TokenData}
 */
const dataOf = (tokens) => {
  if (!tokens) {
    packageData ??= tokenData(
      JSON.parse(
        readFileSync(new URL("../tokens.json", import.meta.url), "utf8"),
      ),
    )
    return packageData
  }
  if (!parsed.has(tokens)) parsed.set(tokens, tokenData(tokens))
  return /** @type {TokenData} */ (parsed.get(tokens))
}

/** @param {string} css */
const layered = (css) => {
  libraryLayers ??= scanStylesheet(
    readFileSync(new URL("../css/layers.css", import.meta.url), "utf8"),
  ).layers
  const sheet = scanStylesheet(css)
  return { ...sheet, layers: [...new Set([...libraryLayers, ...sheet.layers])] }
}

/** @param {string} css */
const baseOf = (css) => {
  if (!bases.has(css)) {
    bases.clear()
    bases.set(css, layered(css))
  }
  return bases.get(css)
}

/**
 * @param {string} css
 * @param {{ base?: string, exceptions?: Exceptions, tokens?: object }} [options]
 * @returns {{ excepted: (Problem & { reason: string })[], problems: Problem[], tokens: number }}
 */
export const checkTheme = (css, { base, exceptions = {}, tokens } = {}) => {
  const invalid = exceptionProblems(exceptions)
  if (invalid.length > 0) throw new TypeError(invalid.join("\n"))
  const data = dataOf(tokens)
  const sheet = layered(css)
  const options = { base: base === undefined ? undefined : baseOf(base) }
  const found = THEME_RULES.flatMap((check) =>
    check(sheet, data, options),
  ).toSorted(
    (a, b) =>
      a.line - b.line ||
      a.rule.localeCompare(b.rule) ||
      a.token.localeCompare(b.token),
  )
  /** @param {Problem} problem */
  const reasonOf = ({ rule, token }) => exceptions[rule]?.[token]
  return {
    excepted: found.flatMap((problem) => {
      const reason = reasonOf(problem)
      return reason === undefined ? [] : [{ ...problem, reason }]
    }),
    problems: found.filter((problem) => reasonOf(problem) === undefined),
    tokens: sheet.declarations.filter(({ property }) =>
      property.startsWith("--ui-"),
    ).length,
  }
}
