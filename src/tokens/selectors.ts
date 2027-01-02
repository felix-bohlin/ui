import {
  calls,
  ruleSelectors,
  scanStylesheet,
  subjectClasses,
} from "../../packages/opui/bin/stylesheet.mjs"

const THEME_SCOPES = ["ui-contrast-more", "ui-scope"]

const sortedLists = (found: Map<string, Set<string>>) =>
  new Map(
    [...found]
      .map(([name, values]) => [name, [...values].toSorted()] as const)
      .toSorted(([a], [b]) => a.localeCompare(b)),
  )

const add = (found: Map<string, Set<string>>, name: string, value: string) =>
  found.set(name, new Set([...(found.get(name) ?? []), value]))

export const tokenScopes = (sheets: string[]) => {
  const found = new Map<string, Set<string>>()
  for (const css of sheets) {
    for (const { property, rules, scope } of scanStylesheet(css).declarations) {
      if (!property.startsWith("--ui-") || scope.contrast) continue
      for (const selector of ruleSelectors(rules)) {
        for (const name of subjectClasses(selector)) {
          if (THEME_SCOPES.includes(name)) add(found, property, `.${name}`)
        }
      }
    }
  }
  return sortedLists(found)
}

const rootSelectors = (rules: string[]) => {
  const index = rules.findIndex(
    (rule) => rule !== "" && (!rule.startsWith("@") || /^@scope\b/.test(rule)),
  )
  return index === -1 ? [] : ruleSelectors(rules.slice(0, index + 1))
}

const selfTests = (sheets: string[], switches: Set<string>) => {
  const found: { classes: string[]; token: string }[] = []
  for (const css of sheets) {
    for (const { rules, value } of scanStylesheet(css).declarations) {
      const tested = calls(value, ["style"])
        .map(({ call }) => call.match(/^style\(\s*(--[\w-]+)/)?.[1])
        .filter((token) => token !== undefined && switches.has(token))
      for (const token of new Set(tested)) {
        for (const selector of ruleSelectors(rules)) {
          found.push({ classes: subjectClasses(selector), token: token! })
        }
      }
    }
  }
  return found
}

export const switchQueries = (sheets: string[], switches: Set<string>) => {
  const found = new Map<string, Set<string>>()
  const self = selfTests(sheets, switches)
  for (const css of sheets) {
    for (const { rules, scope } of scanStylesheet(css).declarations) {
      const tested = scope.styles
        .map(({ token }) => token)
        .filter((token) => switches.has(token))
      if (tested.length === 0) continue
      const subjects = ruleSelectors(rules).map(subjectClasses)
      for (const root of rootSelectors(rules).map(subjectClasses)) {
        if (root.length === 0) continue
        if (
          !subjects.some((classes) =>
            root.every((name) => classes.includes(name)),
          )
        ) {
          continue
        }
        for (const token of tested) {
          if (
            self.some(
              (test) =>
                test.token === token &&
                root.every((name) => test.classes.includes(name)),
            )
          ) {
            continue
          }
          add(found, token, root.map((name) => `.${name}`).join(""))
        }
      }
    }
  }
  return sortedLists(found)
}
