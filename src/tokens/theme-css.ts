import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"

type ThemeToken = {
  dark?: string
  example?: boolean
  line: number
  moreContrast?: string
  name: string
  optional?: boolean
  value: string
}

export type ThemeSection = {
  note?: string
  title: string
  tokens: ThemeToken[]
}

const HEADER = /^\s*\/\*\s*([^-.\s][^.]*?)(?:\s+-\s+(.*?))?\s*\*\/\s*$/
const OPTIONAL = /^\s*\/\*\s*(Example:\s*)?(--[\w-]+):\s*(.*?);?\s*\*\/\s*$/
const THEME_SCOPE = /\bhtml\b/

type Line = { line: number } & (
  | {
      kind: "declaration"
      contrast: boolean
      dark: boolean
      end: number
      name: string
      start: number
      value: string
    }
  | { kind: "header"; note?: string; title: string }
  | { example: boolean; kind: "optional"; name: string; value: string }
)

const themeLines = (css: string): Line[] => {
  const lines = css.split("\n")
  const { comments, declarations } = scanStylesheet(css)
  const commented = comments
    .filter((comment, index) => comments[index - 1]?.line !== comment.line)
    .flatMap(({ line, rules }): Line[] => {
      const text = lines[line - 1]
      const optional = text.match(OPTIONAL)
      if (optional) {
        return rules.some((rule) => THEME_SCOPE.test(rule))
          ? [
              {
                example: optional[1] !== undefined,
                kind: "optional",
                line,
                name: optional[2],
                value: optional[3].trim(),
              },
            ]
          : []
      }
      const header = text.match(HEADER)
      return header
        ? [{ kind: "header", line, note: header[2], title: header[1] }]
        : []
    })
  const declared = declarations
    .filter(
      ({ property, rules, scope }) =>
        property.startsWith("--") &&
        !property.startsWith("--_") &&
        scope.supportsNot.length === 0 &&
        !scope.print &&
        // The right-to-left swap of a token, not another value of it.
        !scope.rtl &&
        (scope.contrast || rules.some((rule) => THEME_SCOPE.test(rule))),
    )
    .map(({ end, line, property, scope, start, value }): Line => ({
      contrast: scope.contrast,
      dark: scope.dark,
      end,
      kind: "declaration",
      line,
      name: property,
      start,
      value,
    }))
  return [...commented, ...declared].toSorted((a, b) => a.line - b.line)
}

export const parseThemeTokens = (css: string): ThemeSection[] => {
  const sections: ThemeSection[] = []
  const tokens = new Map<string, ThemeToken>()
  let section: ThemeSection | undefined
  for (const line of themeLines(css)) {
    if (line.kind === "header") {
      section = sections.find((candidate) => candidate.title === line.title)
      if (!section) {
        section = { note: line.note, title: line.title, tokens: [] }
        sections.push(section)
      }
      continue
    }
    if (!section) continue
    const existing = tokens.get(line.name)
    if (line.kind === "optional") {
      if (existing) continue
      const token = {
        ...(line.example && { example: true }),
        line: line.line,
        name: line.name,
        optional: true,
        value: line.value,
      }
      tokens.set(line.name, token)
      section.tokens.push(token)
      continue
    }
    if (line.contrast) {
      if (existing && !existing.moreContrast) existing.moreContrast = line.value
      continue
    }
    if (existing?.optional && !line.dark) {
      existing.example = undefined
      existing.optional = undefined
      existing.value = line.value
      continue
    }
    if (existing) {
      if (line.dark) existing.dark = line.value
      continue
    }
    if (line.dark) continue
    const token = { line: line.line, name: line.name, value: line.value }
    tokens.set(line.name, token)
    section.tokens.push(token)
  }
  return sections
}

export const setThemeToken = (css: string, name: string, value: string) => {
  for (const line of themeLines(css)) {
    if (
      line.kind !== "declaration" ||
      line.contrast ||
      line.dark ||
      line.name !== name
    )
      continue
    return `${css.slice(0, line.start)}${name}: ${value}${css.slice(line.end)}`
  }
  throw new Error(`${name} is not declared in theme.base.css`)
}
