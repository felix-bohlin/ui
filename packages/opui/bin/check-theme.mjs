import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { scanStylesheet } from "./stylesheet.mjs"

const CSS_WIDE = ["inherit", "initial", "revert", "revert-layer", "unset"]

const distance = (a, b) => {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    previous = current
  }
  return previous[b.length]
}

const nearest = (name, names) =>
  [...names]
    .map((candidate) => ({ candidate, steps: distance(name, candidate) }))
    .filter(({ steps }) => steps <= 3)
    .toSorted(
      (a, b) => a.steps - b.steps || a.candidate.localeCompare(b.candidate),
    )[0]?.candidate

const listed = (values) =>
  values.length > 1
    ? `${values.slice(0, -1).join(", ")} or ${values.at(-1)}`
    : values[0]

export const themeRules = ({ tokens }) => {
  const all = Object.values(tokens)
    .flatMap((group) => Object.values(group))
    .map((token) => token.$extensions?.opui ?? {})
    .filter((opui) => opui.cssVar)
  const entries = all.filter((opui) => opui.kind !== "renamed")
  return {
    modes: new Map(
      entries
        .filter((opui) => opui.options)
        .map((opui) => [opui.cssVar, opui.options.toSorted()])
        .toSorted(([a], [b]) => a.localeCompare(b)),
    ),
    names: new Set(entries.map((opui) => opui.cssVar)),
    renamed: new Map(
      all
        .filter((opui) => opui.kind === "renamed")
        .map((opui) => [opui.cssVar, opui.renamedTo])
        .toSorted(([a], [b]) => a.localeCompare(b)),
    ),
  }
}

let packageRules

export const packageThemeRules = () => {
  if (!packageRules) {
    const packageDir = fileURLToPath(new URL("..", import.meta.url))
    packageRules = themeRules({
      tokens: JSON.parse(
        readFileSync(path.join(packageDir, "tokens.json"), "utf8"),
      ),
    })
  }
  return packageRules
}

const problemOf = ({ name, value }, { modes, names, renamed = new Map() }) => {
  if (renamed.has(name)) {
    return `${name} is renamed to ${renamed.get(name)}: set that instead, since no stylesheet reads ${name} any more`
  }
  if (!names.has(name)) {
    const near = nearest(name, names)
    return `${name} is no opui token: theme.css neither declares it nor lists it as optional, and no stylesheet reads it, so setting it changes nothing.${near ? ` Did you mean ${near}?` : ""} A property your own CSS reads takes a prefix of its own, like --brand-, since --ui- names the library's tokens`
  }
  const values = modes.get(name)
  if (
    !values ||
    values.includes(value) ||
    CSS_WIDE.includes(value) ||
    value.includes("var(")
  ) {
    return undefined
  }
  return `${name}: ${value} matches no style query, so the components treat ${name} as unset. It takes ${listed(values)}, a CSS-wide keyword such as revert-layer, or a var() that holds one of them`
}

export const checkTheme = (css, rules = packageThemeRules()) => {
  const set = scanStylesheet(css)
    .declarations.filter(({ property }) => property.startsWith("--ui-"))
    .map(({ line, property, value }) => ({ line, name: property, value }))
  return {
    problems: set.flatMap((declaration) => {
      const message = problemOf(declaration, rules)
      return message ? [{ line: declaration.line, message }] : []
    }),
    tokens: set.length,
  }
}
