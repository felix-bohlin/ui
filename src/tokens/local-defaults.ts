import {
  calls,
  fallbackChain,
  scanStylesheet,
  tidy,
} from "../../packages/opui/bin/stylesheet.mjs"

type Declaration = ReturnType<typeof scanStylesheet>["declarations"][number]

type Context = { file: string; rules: string[] }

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

const LOCAL_READ = /^var\(\s*(--_[\w-]+)/

const encloses = (outer: string[], inner: string[]) =>
  outer.length <= inner.length &&
  outer.every((rule, index) => inner[index] === rule)

const splitTop = (text: string) => {
  const parts = [""]
  let depth = 0
  for (const char of text) {
    if (char === "(") depth++
    if (char === ")") depth--
    if (char === "," && depth === 0) parts.push("")
    else parts[parts.length - 1] += char
  }
  return parts.map((part) => part.trim())
}

const elementsOf = (rule: string) =>
  splitTop(rule).flatMap((selector) => {
    if (!selector.startsWith(":where(")) return [selector]
    let depth = 0
    for (let index = 6; index < selector.length; index++) {
      if (selector[index] === "(") depth++
      else if (selector[index] === ")" && --depth === 0) {
        return index === selector.length - 1
          ? splitTop(selector.slice(7, -1))
          : [selector]
      }
    }
    return [selector]
  })

const CLASSES = /^(?:\.[\w-]+)+$/

const sameElement = (a: string, b: string) => {
  if (a === b) return true
  const [classes, other] = CLASSES.test(a) ? [a, b] : [b, a]
  if (!CLASSES.test(classes) || /[\s>+~]/.test(other)) return false
  const has = new Set(other.match(/\.[\w-]+/g))
  return (classes.match(/\.[\w-]+/g) ?? []).every((name) => has.has(name))
}

const selectorsOf = (rules: string[]) =>
  rules.filter((rule) => !/^@(?:layer|scope)\b/.test(rule))

const rootOf = (rules: string[]) => elementsOf(selectorsOf(rules)[0] ?? "")

export const localResolver = (sheets: { css: string; file: string }[]) => {
  const scanned = sheets.flatMap(({ css, file }) =>
    COMPONENT_SHEET.test(file)
      ? [
          {
            declarations: scanStylesheet(css).declarations.filter(
              ({ property }) => property.startsWith("--_"),
            ),
            file,
          },
        ]
      : [],
  )
  const find = (local: string, { file, rules }: Context) => {
    const own = scanned
      .find((sheet) => sheet.file === file)
      ?.declarations.filter(
        (declaration) =>
          declaration.property === local && encloses(declaration.rules, rules),
      )
      .toSorted((a, b) => a.rules.length - b.rules.length)
      .at(-1)
    if (own) return { file, rules: own.rules, value: own.value }
    const root = rootOf(rules)
    const shared = scanned.flatMap((sheet) =>
      sheet.declarations
        .filter(
          (declaration) =>
            declaration.property === local &&
            selectorsOf(declaration.rules).length === 1 &&
            unconditional(declaration) &&
            rootOf(declaration.rules).some((element) =>
              root.some((other) => sameElement(element, other)),
            ),
        )
        .map((declaration) => ({
          file: sheet.file,
          rules: declaration.rules,
          value: declaration.value,
        })),
    )
    return new Set(shared.map(({ value }) => tidy(value))).size === 1
      ? shared[0]
      : undefined
  }
  const fill = (
    value: string,
    context: Context,
    given: Record<string, string>,
    used = new Set<string>(),
    depth = 0,
  ): { missing: string } | { text: string } => {
    let text = tidy(value)
    for (
      let call = calls(text, ["var"]).find((found) =>
        LOCAL_READ.test(found.call),
      );
      call;
    ) {
      const local = call.call.match(LOCAL_READ)![1]
      if (local in given) used.add(local)
      const found =
        local in given
          ? { ...context, value: given[local] }
          : find(local, context)
      if (!found || depth > 20) return { missing: local }
      const inner = fill(found.value, found, given, used, depth + 1)
      if ("missing" in inner) return inner
      text = tidy(
        text.slice(0, call.start) +
          inner.text +
          text.slice(call.start + call.call.length),
      )
      call = calls(text, ["var"]).find((found) => LOCAL_READ.test(found.call))
    }
    return { text }
  }
  return {
    declares: (local: string, value: string) =>
      scanned.some((sheet) =>
        sheet.declarations.some(
          (declaration) =>
            declaration.property === local &&
            tidy(declaration.value) === tidy(value),
        ),
      ),
    fill,
  }
}
