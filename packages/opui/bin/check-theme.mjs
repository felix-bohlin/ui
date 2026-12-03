import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const CSS_WIDE = ["inherit", "initial", "revert", "revert-layer", "unset"]

const withoutComments = (css) =>
  css.replaceAll(/\/\*[\s\S]*?\*\//g, (comment) =>
    comment.replaceAll(/[^\n]/g, " "),
  )

const declarations = (css) => {
  const text = withoutComments(css)
  const found = []
  let line = 1
  let start = 0
  let startLine = 1
  let depth = 0
  let quote = ""
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (char === "\n") line++
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
      continue
    }
    if (char === '"' || char === "'") quote = char
    else if (char === "(") depth++
    else if (char === ")") depth = Math.max(0, depth - 1)
    else if (depth === 0 && (char === ";" || char === "{" || char === "}")) {
      const segment = text.slice(start, index)
      const match = char !== "{" && segment.match(/^(\s*)(--[\w-]+)\s*:/)
      if (match) {
        found.push({
          line: startLine + (match[1].match(/\n/g)?.length ?? 0),
          name: match[2],
          value: segment
            .slice(match[0].length)
            .replace(/!\s*important\s*$/i, "")
            .replaceAll(/\s+/g, " ")
            .trim(),
        })
      }
      start = index + 1
      startLine = line
    }
  }
  return found
}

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
  const css = stylesheets.map(withoutComments).join("\n")
  const reads = new Set(
    [...css.matchAll(/var\(\s*(--ui-[\w-]+)/g)].map(([, name]) => name),
  )
  const queried = new Map()
  const open = new Set()
  for (const [, name, value] of css.matchAll(
    /style\(\s*(--ui-[\w-]+)\s*(?::\s*([^)]*?))?\s*\)/g,
  )) {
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
  const set = declarations(css).filter(({ name }) => name.startsWith("--ui-"))
  return {
    problems: set.flatMap((declaration) => {
      const message = problemOf(declaration, rules)
      return message ? [{ line: declaration.line, message }] : []
    }),
    tokens: set.length,
  }
}
