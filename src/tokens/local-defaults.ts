import {
  fallbackChain,
  scanStylesheet,
} from "../../packages/opui/bin/stylesheet.mjs"

type Declaration = ReturnType<typeof scanStylesheet>["declarations"][number]

const COMPONENT_SHEET = /^packages\/opui\/css\/components\/([\w-]+)\.css$/
const CONDITION = /^(?:@|&(?::(?!:)|\.|\[))/

const unconditional = ({ scope }: Declaration) =>
  !scope.contrast &&
  !scope.dark &&
  !scope.print &&
  !scope.rtl &&
  scope.styles.length === 0 &&
  scope.supportsNot.length === 0

const negation = (rule: string) => {
  const inner = rule.match(/^&:where\((.*)\)$/)?.[1] ?? rule.slice(1)
  if (!rule.startsWith("&") || !inner.startsWith(":not(")) return false
  let depth = 0
  for (let index = 4; index < inner.length; index++) {
    if (inner[index] === "(") depth++
    else if (inner[index] === ")" && --depth === 0) {
      return index === inner.length - 1 && !inner.includes(":has(")
    }
  }
  return false
}

const rulesOf = ({ rules }: Declaration) =>
  rules.filter((rule) => !rule.startsWith("@layer"))

const overrides = (first: Declaration, later: Declaration) => {
  const outer = rulesOf(first)
  const inner = rulesOf(later)
  return (
    inner.length < outer.length ||
    (inner.length === outer.length + 1 &&
      outer.every((rule, index) => inner[index] === rule) &&
      negation(inner.at(-1) ?? ""))
  )
}

export const localDefaults = (sheets: { css: string; file: string }[]) =>
  Object.fromEntries(
    sheets
      .flatMap(({ css, file }) => {
        const stylesheet = file.match(COMPONENT_SHEET)?.[1]
        if (!stylesheet) return []
        const declarations = Map.groupBy(
          scanStylesheet(css).declarations.filter(({ property }) =>
            property.startsWith("--_"),
          ),
          ({ property }) => property,
        )
        const defaults = [...declarations]
          .flatMap(([property, [first, ...later]]) =>
            unconditional(first) &&
            !rulesOf(first)
              .slice(1)
              .some((rule) => CONDITION.test(rule)) &&
            !later.some((declaration) => overrides(first, declaration))
              ? [[property, fallbackChain(first.value)] as const]
              : [],
          )
          .toSorted(([a], [b]) => (a < b ? -1 : 1))
        return defaults.length > 0
          ? [[stylesheet, Object.fromEntries(defaults)] as const]
          : []
      })
      .toSorted(([a], [b]) => (a < b ? -1 : 1)),
  )
