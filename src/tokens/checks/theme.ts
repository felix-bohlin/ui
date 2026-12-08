import { scanStylesheet, tidy } from "../../../packages/opui/bin/stylesheet.mjs"
import { inTheme, type CatalogToken, type SpecToken } from "../catalog.ts"
import { sectionFile } from "../sections.ts"
import type { TokenSection } from "../spec.ts"
import { parseThemeTokens } from "../theme-css.ts"

const THEME = "packages/opui/css/theme.base.css"

const optionalLine = (token: SpecToken) => token.line !== undefined

export const themeCssProblems = (
  theme: string,
  tokens: SpecToken[],
  sections: TokenSection[],
) => {
  const problems: string[] = []
  const byName = new Map(tokens.map((token) => [token.name, token]))
  const parsed = parseThemeTokens(theme)
  const keyOf = new Map(sections.map(({ key, title }) => [title, key]))
  for (const { key, title } of sections) {
    if (parsed.some((section) => section.title === title)) continue
    for (const token of tokens) {
      if (token.section !== key || !inTheme(token)) continue
      problems.push(
        `${sectionFile(key)} lists ${token.name}, which theme.base.css neither declares nor lists under "${title}"`,
      )
    }
  }
  for (const { title, tokens: lines } of parsed) {
    const key = keyOf.get(title)
    if (!key && lines.length === 0) continue
    if (!key) {
      problems.push(
        `${THEME} has the section "${title}", which no spec module in src/tokens/sections/ has as its title: add one and list it in src/tokens/sections.ts. Its key names the group in tokens.json, so it never changes once released`,
      )
      continue
    }
    const listed = tokens.filter(
      (token) => token.section === key && inTheme(token),
    )
    for (const line of lines) {
      const at = `${THEME}:${line.line}`
      const token = byName.get(line.name)
      if (!token) {
        problems.push(
          `${at} ${line.optional ? "lists" : "declares"} ${line.name}, which no entry in ${sectionFile(key)} lists: add one`,
        )
        continue
      }
      if (token.section !== key) {
        problems.push(
          `${at} ${line.name} sits under "${title}", but ${sectionFile(token.section)} lists it: move the line or the entry`,
        )
        continue
      }
      if (!inTheme(token)) {
        problems.push(
          `${at} ${line.name} is a ${token.kind} token in its spec, which theme.base.css neither declares nor lists`,
        )
        continue
      }
      if (line.optional && !optionalLine(token)) {
        problems.push(
          `${at} lists ${line.name} as optional, but its spec says a theme always has it: declare it, or give its entry a fallback or an example`,
        )
      } else if (!line.optional && optionalLine(token)) {
        problems.push(
          `${at} declares ${line.name}, but its spec says a theme leaves it unset: make the line a comment, or drop the entry's fallback and example`,
        )
      } else if (line.optional && tidy(line.value) !== tidy(token.line!)) {
        problems.push(
          `${at} lists ${line.name}: ${line.value}, but its spec gives ${token.line}: the line holds the first link of its fallback, or the entry's example`,
        )
      } else if (line.optional && !line.example && token.example) {
        problems.push(
          `${at} lists ${line.name}: ${line.value} as if an unset theme got it, but it is the entry's example: write /* Example: ${line.name}: ${line.value}; */`,
        )
      } else if (line.example && !token.example) {
        problems.push(
          `${at} marks ${line.name}: ${line.value} as an example, but it is what an unset theme gets, the first link of its fallback: drop "Example:"`,
        )
      }
    }
    const order = lines
      .map((line) => line.name)
      .filter((name) => byName.get(name)?.section === key)
    const expected = listed
      .map((token) => token.name)
      .filter((name) => order.includes(name))
    const moved = order.findIndex((name, index) => expected[index] !== name)
    if (moved >= 0) {
      problems.push(
        `${sectionFile(key)} lists ${expected[moved]} where theme.base.css has ${order[moved]}: list the entries in theme.base.css order`,
      )
    }
    for (const token of listed) {
      if (!order.includes(token.name)) {
        problems.push(
          `${sectionFile(key)} lists ${token.name}, which theme.base.css neither declares nor lists under "${title}"`,
        )
      }
    }
  }
  return problems
}

export const registrationProblems = (theme: string, tokens: CatalogToken[]) => {
  const switches = new Map(
    tokens
      .filter((token) => token.kind === "switch")
      .map((token) => [token.name, token]),
  )
  const problems: string[] = []
  const registered = new Set<string>()
  const { blocks, declarations } = scanStylesheet(theme)
  for (const { line, rules } of blocks) {
    const name = rules.at(-1)?.match(/^@property\s+(--[\w-]+)$/)?.[1]
    if (name === undefined) continue
    const at = `${THEME}:${line}`
    const token = switches.get(name)
    if (!token) {
      if (name.startsWith("--ui-")) {
        problems.push(
          `${at} registers ${name}, which is no switch in src/tokens/sections/: remove the @property rule, or make the entry a switch`,
        )
      }
      continue
    }
    registered.add(name)
    const descriptors = new Map(
      declarations
        .filter(
          (declaration) =>
            declaration.rules.length === rules.length &&
            declaration.rules.every((rule, index) => rule === rules[index]),
        )
        .map(({ property, value }) => [property, value]),
    )
    const syntax = `"${token.options?.join(" | ")}"`
    const wanted = [
      [
        "syntax",
        syntax,
        `its spec lists the options ${token.options?.join(", ")}, so a value outside them computes to what unset means`,
      ],
      [
        "inherits",
        "true",
        "the value a page or a .ui-scope sets reaches the components inside it",
      ],
      [
        "initial-value",
        token.value,
        "it is what a theme that leaves the switch unset gets",
      ],
    ]
    for (const [descriptor, value, why] of wanted) {
      const found = descriptors.get(descriptor)
      if (found === value) continue
      problems.push(
        `${at} registers ${name} with ${found === undefined ? `no ${descriptor}` : `${descriptor}: ${found}`}: write ${descriptor}: ${value}, since ${why}`,
      )
    }
  }
  for (const [name, token] of switches) {
    if (registered.has(name)) continue
    problems.push(
      `${THEME} has no @property rule for the switch ${name}: register it with syntax: "${token.options?.join(" | ")}", inherits: true and initial-value: ${token.value}, so a value outside its options computes to what unset means`,
    )
  }
  return problems
}
