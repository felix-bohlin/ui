// @ts-check

/**
 * @typedef {{ file: string, line: number, message: string, rule?: string, severity?: string, token?: string, url?: string }} Reported
 */

export const FORMATS = ["compact", "full", "json"]

const GROUPED = [
  "contrast-revert",
  "every-scope",
  "inherited-revert",
  "restated-fallback",
  "unmeasured-contrast",
]

/** @param {Reported} problem */
const explanationOf = ({ file, line, message, rule }) =>
  rule && GROUPED.includes(rule) && !/ measures \d/.test(message)
    ? [
        file,
        rule,
        message
          .replace(/^(--[\w-]+): .*? (is a literal|repeats)/, "$1: $2")
          .replaceAll(/--ui-[\w-]+/g, "token")
          .replaceAll(/token(?:, token)*(?: and token)?/g, "token")
          .replaceAll(/\d+(?:\.\d+)?/g, "0"),
      ].join("\n")
    : [file, line, message].join("\n")

/** @param {Reported} problem */
const fullLine = ({ file, line, message, rule, severity }) =>
  `${file}:${line}: ${severity === "warning" ? "warning: " : ""}${message}${rule ? ` [${rule}]` : ""}`

/**
 * @param {Reported[]} problems
 * @param {string} format
 * @returns {string[]}
 */
export const problemLines = (problems, format) =>
  format === "full"
    ? problems.map(fullLine)
    : [...Map.groupBy(problems, explanationOf).values()].flatMap(
        ([first, ...rest]) => [
          fullLine(first),
          ...(rest.length > 0
            ? [
                `  The same goes for ${rest.map(({ line, token }) => `${token} (line ${line})`).join(", ")}`,
              ]
            : []),
        ],
      )
