// @ts-check
import { readFileSync } from "node:fs"
import { scanStylesheet } from "./stylesheet.mjs"
import { THEME_RULES, exceptionProblems, tokenData } from "./theme-rules.mjs"

/**
 * @typedef {import("./theme-rules.mjs").Exceptions} Exceptions
 * @typedef {import("./theme-rules.mjs").Problem} Problem
 * @typedef {import("./theme-rules.mjs").TokenData} TokenData
 */

/** @type {TokenData | undefined} */
let packageData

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

/**
 * @param {string} css
 * @param {{ exceptions?: Exceptions, tokens?: object }} [options]
 * @returns {{ excepted: (Problem & { reason: string })[], problems: Problem[], tokens: number }}
 */
export const checkTheme = (css, { exceptions = {}, tokens } = {}) => {
  const invalid = exceptionProblems(exceptions)
  if (invalid.length > 0) throw new TypeError(invalid.join("\n"))
  const data = dataOf(tokens)
  const sheet = scanStylesheet(css)
  const found = THEME_RULES.flatMap((check) => check(sheet, data)).toSorted(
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
