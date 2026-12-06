import {
  calls,
  isRootSelector,
  ruleSelectors,
  scanStylesheet,
  subjectClasses,
} from "../../packages/opui/bin/stylesheet.mjs"
import type { CatalogToken } from "./catalog.ts"
import { localResolver } from "./local-defaults.ts"

type Sheet = { css: string; file: string }

const namesIn = (value: string) =>
  calls(value, ["style", "var"]).flatMap(
    ({ call }) => call.match(/^(?:style|var)\(\s*(--[\w-]+)/)?.slice(1) ?? [],
  )

const lineAt = (css: string, offset: number) =>
  css.slice(0, offset).split("\n").length

const testsToken = (rule: string, token: string) =>
  rule.startsWith("@") && namesIn(rule).includes(token)

const INHERITED = "var(--ui-text)"

const inherited = (text: string) =>
  text.replaceAll(/\bcurrentcolor\b/gi, INHERITED)

const componentDefaults = (sheets: Sheet[]) => {
  const { fill } = localResolver(sheets)
  const roots = sheets.flatMap(({ css }) =>
    scanStylesheet(css).declarations.filter(
      ({ property, rules, scope }) =>
        property.startsWith("--_") &&
        rules.filter((rule) => !rule.startsWith("@layer")).length === 1 &&
        !scope.contrast &&
        !scope.dark &&
        scope.styles.length === 0,
    ),
  )
  const onSubject = (local: string, rules: string[]) => {
    const subject = new Set(ruleSelectors(rules).flatMap(subjectClasses))
    const values = new Set(
      roots
        .filter(
          ({ property, rules: own }) =>
            property === local &&
            ruleSelectors(own)
              .flatMap(subjectClasses)
              .some((name) => subject.has(name)),
        )
        .map(({ value }) => value),
    )
    return values.size === 1 ? [...values][0] : undefined
  }
  const found = new Map<string, Set<string>>()
  const add = (token: string, text: string) =>
    found.set(
      token,
      new Set([
        ...(found.get(token) ?? []),
        ...namesIn(inherited(text)).filter((name) => name !== token),
      ]),
    )
  const filled = (text: string, file: string, rules: string[]) => {
    const result = fill(text, { file, rules }, {})
    return "text" in result ? result.text : text
  }
  for (const { css, file } of sheets) {
    const { declarations, reads } = scanStylesheet(css)
    for (const read of reads) {
      if (!read.token.startsWith("--ui-")) continue
      const around = declarations
        .filter(
          (declaration) =>
            declaration.line <= read.line &&
            lineAt(css, declaration.end) >= read.line,
        )
        .at(-1)
      if (read.kind === "var" && read.fallback !== undefined) {
        add(read.token, filled(read.fallback, file, around?.rules ?? []))
        continue
      }
      if (!around || !namesIn(around.value).includes(read.token)) continue
      if (read.kind === "style" || /\bif\(/.test(around.value)) {
        add(read.token, filled(around.value, file, around.rules))
        continue
      }
      const outside = around.rules.filter(
        (rule) => !testsToken(rule, read.token),
      )
      if (around.property.startsWith("--_")) {
        const text = filled(`var(${around.property})`, file, outside)
        add(read.token, text)
        const placed = namesIn(text).includes(around.property)
          ? onSubject(around.property, outside)
          : undefined
        if (placed) add(read.token, placed)
        if (
          namesIn(text).every((name) => name === read.token) &&
          declarations.some(
            ({ property, value }) =>
              property === "color" && namesIn(value).includes(around.property),
          )
        ) {
          add(read.token, INHERITED)
        }
        continue
      }
      const before = declarations
        .filter(
          (declaration) =>
            declaration.property === around.property &&
            !namesIn(declaration.value).includes(read.token) &&
            declaration.rules.length <= outside.length &&
            declaration.rules.every((rule, index) => outside[index] === rule),
        )
        .at(-1)
      if (before) add(read.token, filled(before.value, file, before.rules))
      else if (around.property === "color") add(read.token, INHERITED)
    }
  }
  return found
}

export const contrastTokens = ({
  sheets,
  themes,
  tokens,
}: {
  sheets: Sheet[]
  themes: string[]
  tokens: CatalogToken[]
}) => {
  const changed = new Set<string>()
  const reads = new Map<string, Set<string>>()
  const add = (name: string, names: string[]) =>
    reads.set(name, new Set([...(reads.get(name) ?? []), ...names]))
  for (const css of themes) {
    for (const { property, rules, scope, value } of scanStylesheet(css)
      .declarations) {
      if (!property.startsWith("--") || scope.print) continue
      if (scope.contrast) changed.add(property)
      else if (ruleSelectors(rules).some(isRootSelector)) {
        add(property, namesIn(value))
      }
    }
  }
  const declared = new Set(reads.keys())
  const defaults = componentDefaults(sheets)
  for (const { fallback, name, perComponent } of tokens) {
    if (declared.has(name)) continue
    const chain = fallback === undefined ? [] : namesIn(inherited(fallback))
    add(name, chain)
    if (
      fallback === undefined ||
      perComponent ||
      chain.some((link) => link.startsWith("--_"))
    ) {
      add(name, [...(defaults.get(name) ?? [])])
    }
  }
  const follows = new Map<string, boolean>()
  const reaches = (name: string, seen: Set<string>): boolean => {
    if (changed.has(name)) return true
    if (follows.has(name)) return follows.get(name)!
    if (seen.has(name)) return false
    const next = new Set([...seen, name])
    const result = [...(reads.get(name) ?? [])].some((read) =>
      reaches(read, next),
    )
    follows.set(name, result)
    return result
  }
  return new Set(
    tokens
      .filter((token) => reaches(token.name, new Set()))
      .map((token) => token.name),
  )
}
