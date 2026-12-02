import { readdirSync, readFileSync } from "node:fs"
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

export const themeRules = ({ stylesheets, tokens }) => {
  const found = stylesheets
    .flatMap((css) => scanStylesheet(css).reads)
    .filter(({ token }) => token.startsWith("--ui-"))
  const reads = new Set(
    found.filter(({ kind }) => kind === "var").map(({ token }) => token),
  )
  const queried = new Map()
  const open = new Set()
  for (const read of found) {
    if (read.kind !== "style") continue
    const { token: name, value } = read
    if (value === undefined || value.includes("(")) open.add(name)
    else queried.set(name, [...(queried.get(name) ?? []), value])
  }
  const documented = new Map(
    Object.values(tokens)
      .flatMap((group) => Object.values(group))
      .map((token) => {
        const opui = token.$extensions?.opui ?? {}
        return [
          opui.cssVar,
          [
            opui.example,
            opui.css,
            typeof token.$value === "string" ? token.$value : undefined,
            ...Object.values(opui.modes ?? {}),
          ].filter((value) => typeof value === "string"),
        ]
      })
      .filter(([name]) => name),
  )
  return {
    modes: new Map(
      [...queried]
        .filter(([name]) => !reads.has(name) && !open.has(name))
        .map(([name, values]) => [
          name,
          [...new Set([...values, ...(documented.get(name) ?? [])])].toSorted(),
        ])
        .toSorted(([a], [b]) => a.localeCompare(b)),
    ),
    names: new Set([
      ...documented.keys(),
      ...reads,
      ...queried.keys(),
      ...open,
    ]),
  }
}

const stylesheetsIn = (folder) =>
  readdirSync(folder, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".css"))
    .toSorted()
    .map((file) => readFileSync(path.join(folder, file), "utf8"))

let packageRules

export const packageThemeRules = () => {
  if (!packageRules) {
    const packageDir = fileURLToPath(new URL("..", import.meta.url))
    packageRules = themeRules({
      stylesheets: ["core", "css"].flatMap((folder) =>
        stylesheetsIn(path.join(packageDir, folder)),
      ),
      tokens: JSON.parse(
        readFileSync(path.join(packageDir, "tokens.json"), "utf8"),
      ),
    })
  }
  return packageRules
}

const problemOf = ({ name, value }, { modes, names }) => {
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
