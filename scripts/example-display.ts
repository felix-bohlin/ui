import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import postcss, { type AtRule, type ChildNode } from "postcss"
import type { HtmlElement, HtmlNode, HtmlText } from "./html-tokens.ts"

type Layout = { inner: string; outer: string }

type Compound = Simple[]

export type Steps = { combinator?: string; compound: Compound }[]

type Nested = {
  argument: Steps[]
  name: "has" | "is" | "not" | "where"
  type: "pseudo"
}

type Plain = { argument?: string; name: string; type: "pseudo" }

type Simple =
  | Nested
  | Plain
  | {
      flag?: string
      name: string
      operator?: string
      type: "attribute"
      value?: string
    }
  | { element: HtmlElement; type: "anchor" }
  | { name: string; type: "class" }
  | { name: string; type: "id" }
  | { name: string; type: "type" }

type Generated = { content?: string; display?: string; position?: string }

type Side = "after" | "before"

type CssRule = { rank: number; selector: Steps[]; text: string } & (
  | {
      display?: string
      generated?: undefined
      pseudo?: undefined
      whiteSpace?: string
    }
  | {
      display?: undefined
      generated: Generated
      pseudo: Side
      whiteSpace?: undefined
    }
)

type Mark = "break" | "generated" | undefined

type Box = Layout & {
  after: Mark
  before: Mark
  shown: Layout
  whiteSpace: string
}

type TextAtom = {
  items?: boolean
  kind: "text"
  node: HtmlText
  text: string
  verbatim: boolean
}

type Atom = TextAtom | { kind: "atomic" | "break" }

type Winner = { key: number[]; value: string }

type Declared<Property extends string> = Partial<Record<Property, Winner>>

const root = fileURLToPath(new URL("..", import.meta.url))
const componentCssDir = join(root, "packages/opui/css/components")
const coreCssDir = join(root, "packages/opui/css")
const layersFile = join(root, "packages/opui/css/layers.css")

const CORE_CSS = ["normalize.css", "utils.css"]

const EXAMPLE_LAYOUT_CSS = join(root, "src/styles/example-layout.css")

export const UA_CSS = `
area, base, datalist, head, link, meta, noembed, noframes, param, rp, script, style, template, title { display: none }
address, article, aside, blockquote, center, details, dialog, dir, div, dl, dd, dt, fieldset, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hgroup, hr, legend, listing, main, menu, nav, ol, optgroup, option, p, plaintext, pre, search, section, ul, xmp { display: block }
li, summary { display: list-item }
table { display: table }
caption { display: table-caption }
colgroup { display: table-column-group }
col { display: table-column }
thead { display: table-header-group }
tbody { display: table-row-group }
tfoot { display: table-footer-group }
tr { display: table-row }
td, th { display: table-cell }
button, input, marquee, meter, progress, select, textarea { display: inline-block }
ruby { display: ruby }
rt { display: ruby-text }
slot { display: contents }
[hidden]:not([hidden="until-found" i]), dialog:not([open]), [popover]:not(:popover-open):not(dialog[open]) { display: none }
listing, plaintext, pre, xmp { white-space: pre }
textarea { white-space: pre-wrap }
q::before { content: open-quote }
q::after { content: close-quote }
`

export const REPLACED = new Map([
  ["audio", "flow"],
  ["canvas", "flow"],
  ["embed", "flow"],
  ["iframe", "flow"],
  ["img", "flow"],
  ["input", "flow"],
  ["object", "flow"],
  ["select", "items"],
  ["svg", "svg"],
  ["textarea", "flow"],
  ["video", "flow"],
])

const SVG_TEXT_ROOTS = new Set(["desc", "foreignObject", "text", "title"])
const SVG_TEXT_INLINES = new Set(["a", "textPath", "tspan"])
export const SVG_NAMESPACE = "http://www.w3.org/2000/svg"

const OUTER = { block: "block", inline: "inline" }

export const parseDisplay = (value: string) => {
  const keywords = value.trim().toLowerCase().split(/\s+/).join(" ")
  const table: Record<string, [outer: string, inner: string]> = {
    block: ["block", "flow"],
    "block flex": ["block", "flex"],
    "block flow": ["block", "flow"],
    "block flow-root": ["block", "flow"],
    "block grid": ["block", "grid"],
    "block table": ["block", "table"],
    contents: ["contents", "inline"],
    flex: ["block", "flex"],
    "flow-root": ["block", "flow"],
    grid: ["block", "grid"],
    inline: ["inline", "inline"],
    "inline flex": ["atomic", "flex"],
    "inline flow": ["inline", "inline"],
    "inline flow-root": ["atomic", "flow"],
    "inline grid": ["atomic", "grid"],
    "inline table": ["atomic", "table"],
    "inline-block": ["atomic", "flow"],
    "inline-flex": ["atomic", "flex"],
    "inline-grid": ["atomic", "grid"],
    "inline-table": ["atomic", "table"],
    "list-item": ["block", "flow"],
    none: ["none", "flow"],
    ruby: ["inline", "inline"],
    "ruby-text": ["inline", "inline"],
    table: ["block", "table"],
    "table-caption": ["block", "flow"],
    "table-cell": ["block", "flow"],
    "table-column": ["block", "table"],
    "table-column-group": ["block", "table"],
    "table-footer-group": ["block", "table"],
    "table-header-group": ["block", "table"],
    "table-row": ["block", "table"],
    "table-row-group": ["block", "table"],
  }
  if (!table[keywords]) {
    throw new Error(
      `display: ${value}, which the display model in scripts/example-display.ts doesn't know`,
    )
  }
  const [outer, inner] = table[keywords]
  return { inner, outer }
}

export const preserves = (whiteSpace: string) =>
  /^(pre|pre-wrap|pre-line|break-spaces|preserve)/.test(whiteSpace)

const balanced = (text: string, open: number) => {
  let depth = 0
  for (let index = open; index < text.length; index++) {
    if (text[index] === "(") depth++
    if (text[index] === ")" && --depth === 0) {
      return text.slice(open + 1, index)
    }
  }
  throw new Error(`unbalanced parentheses in ${text}`)
}

const PSEUDO_ELEMENT = /::|:(after|before|first-letter|first-line|marker)\b/

const GENERATED = /^(.*?)::?(after|before)$/s

const GENERATED_PROPERTIES = ["content", "display", "position"] as const

const PROPERTIES = ["content", "display", "position", "white-space"]

const nest = (selectors: string[], parents: string[] | undefined) =>
  parents === undefined
    ? selectors
    : selectors.map((selector) =>
        selector.includes("&")
          ? selector.replaceAll("&", `:is(${parents.join(", ")})`)
          : `:is(${parents.join(", ")}) ${selector}`,
      )

const layerOrder = () => {
  const statement = postcss
    .parse(readFileSync(layersFile, "utf8"))
    .nodes.find(
      (node): node is AtRule => node.type === "atrule" && node.name === "layer",
    )
  if (!statement) throw new Error(`${layersFile} declares no layers`)
  return statement.params.split(",").map((name) => name.trim())
}

const COMBINATORS = new Set([" ", ">", "+", "~"])

export const splitTopLevel = (text: string, separator: string) => {
  const parts = []
  let depth = 0
  let quote = ""
  let start = 0
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (quote) {
      if (character === "\\") index++
      else if (character === quote) quote = ""
    } else if (character === '"' || character === "'") quote = character
    else if (character === "(" || character === "[") depth++
    else if (character === ")" || character === "]") depth--
    else if (character === separator && depth === 0) {
      parts.push(text.slice(start, index))
      start = index + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

const IDENTIFIER = /^-?(?:[\w-]|\\.)+/

const FUNCTIONAL_PSEUDOS = new Set([
  "has",
  "is",
  "not",
  "nth-child",
  "nth-last-child",
  "nth-of-type",
  "where",
])

const parseCompound = (text: string) => {
  const simples: Compound = []
  let rest = text
  const take = (pattern: RegExp) => {
    const match = pattern.exec(rest)
    if (!match)
      throw new Error(`the selector ${text} has a part the matcher can't read`)
    rest = rest.slice(match[0].length)
    return match[0]
  }
  if (rest.startsWith("*")) {
    rest = rest.slice(1)
  } else if (IDENTIFIER.test(rest)) {
    simples.push({ name: take(IDENTIFIER).toLowerCase(), type: "type" })
  }
  while (rest) {
    const sigil = rest[0]
    rest = rest.slice(1)
    if (sigil === ".") simples.push({ name: take(IDENTIFIER), type: "class" })
    else if (sigil === "#") simples.push({ name: take(IDENTIFIER), type: "id" })
    else if (sigil === "[") {
      let depth = 1
      let quote = ""
      let index = 0
      for (; index < rest.length && depth > 0; index++) {
        const character = rest[index]
        if (quote) {
          if (character === quote) quote = ""
        } else if (character === '"' || character === "'") quote = character
        else if (character === "]") depth--
      }
      const inside = rest.slice(0, index - 1).trim()
      rest = rest.slice(index)
      const match =
        /^([\w:-]+)\s*(?:([~|^$*]?=)\s*("[^"]*"|'[^']*'|[^\s\]]+)\s*([is])?)?$/.exec(
          inside,
        )
      if (!match)
        throw new Error(`the attribute selector [${inside}] can't be read`)
      const [, name, operator, raw, flag] = match
      simples.push({
        flag,
        name: name.toLowerCase(),
        operator,
        type: "attribute",
        value: raw?.replace(/^(["'])(.*)\1$/, "$2"),
      })
    } else if (sigil === ":") {
      const name = take(/^[\w-]+/).toLowerCase()
      let argument: string | undefined
      if (rest.startsWith("(")) {
        argument = balanced(rest, 0)
        rest = rest.slice(argument.length + 2)
      }
      if (argument === undefined && FUNCTIONAL_PSEUDOS.has(name)) {
        throw new Error(`the selector ${text} has :${name} without parentheses`)
      }
      simples.push(
        name === "has"
          ? {
              argument: splitTopLevel(argument ?? "", ",").map((part) =>
                parseComplex(part, true),
              ),
              name,
              type: "pseudo",
            }
          : name === "is" || name === "not" || name === "where"
            ? {
                argument: parseSelectorList(argument ?? ""),
                name,
                type: "pseudo",
              }
            : { argument, name, type: "pseudo" },
      )
    } else {
      throw new Error(`the selector ${text} has a part the matcher can't read`)
    }
  }
  return simples
}

const parseComplex = (text: string, relative = false): Steps => {
  const steps: Steps = []
  let compound = ""
  let combinator: string | undefined = relative ? " " : undefined
  let depth = 0
  let quote = ""
  const push = () => {
    if (!compound) return
    steps.push({ combinator, compound: parseCompound(compound) })
    compound = ""
    combinator = undefined
  }
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (quote) {
      compound += character
      if (character === quote) quote = ""
      continue
    }
    if (character === '"' || character === "'") quote = character
    if (character === "(" || character === "[") depth++
    if (character === ")" || character === "]") depth--
    if (depth === 0 && (COMBINATORS.has(character) || /\s/.test(character))) {
      push()
      const symbol = /\s/.test(character) ? " " : character
      if (combinator === undefined || combinator === " ") combinator = symbol
      continue
    }
    compound += character
  }
  push()
  if (!relative) steps[0].combinator = undefined
  return steps
}

export const parseSelectorList = (text: string): Steps[] =>
  splitTopLevel(text, ",").map((part) => parseComplex(part))

const ID = 1_000_000
const CLASS = 1_000
const TYPE = 1

const takesSelectors = (simple: Simple): simple is Nested =>
  simple.type === "pseudo" && Array.isArray(simple.argument)

const compoundSpecificity = (compound: readonly Simple[]): number =>
  compound.reduce((total, simple) => {
    if (simple.type === "id") return total + ID
    if (simple.type === "class" || simple.type === "attribute") {
      return total + CLASS
    }
    if (simple.type === "type") return total + TYPE
    if (simple.type !== "pseudo") return total
    if (simple.name === "where") return total
    if (takesSelectors(simple)) {
      return total + Math.max(0, ...simple.argument.map(specificityOf))
    }
    return total + CLASS
  }, 0)

export const specificityOf = (steps: Steps) =>
  steps.reduce(
    (total, { compound }) => total + compoundSpecificity(compound),
    0,
  )

const matchingSpecificity = (
  list: readonly Steps[],
  element: HtmlElement,
  tree: ElementTree,
) =>
  Math.max(
    -1,
    ...list
      .filter((steps) => matchesComplex(steps, element, tree))
      .map(specificityOf),
  )

const nth = (formula: string, position: number) => {
  const text = formula.replace(/\s+/g, "").toLowerCase()
  if (text === "odd") return position % 2 === 1
  if (text === "even") return position % 2 === 0
  const match = /^(?:([+-]?\d*)n)?([+-]?\d+)?$/.exec(text)
  if (!match) throw new Error(`the formula ${formula} can't be read`)
  const step =
    match[1] === undefined
      ? 0
      : match[1] === "" || match[1] === "+"
        ? 1
        : match[1] === "-"
          ? -1
          : Number(match[1])
  const offset = Number(match[2] ?? 0)
  if (step === 0) return position === offset
  return (position - offset) / step >= 0 && (position - offset) % step === 0
}

const attributeOf = (element: HtmlElement, name: string) =>
  element.attrs.find((attribute) => attribute.name.toLowerCase() === name)
    ?.value

const classesOf = (element: HtmlElement) =>
  (attributeOf(element, "class") ?? "").split(/[\t\n\f\r ]+/).filter(Boolean)

const STATIC_PSEUDOS: Record<string, () => boolean> = {
  active: () => false,
  defined: () => true,
  focus: () => false,
  "focus-visible": () => false,
  "focus-within": () => false,
  hover: () => false,
  indeterminate: () => false,
  "popover-open": () => false,
}

const matchesSimple = (
  simple: Exclude<Simple, { type: "anchor" }>,
  element: HtmlElement,
  tree: ElementTree,
): boolean => {
  if (simple.type === "type") return element.tag.toLowerCase() === simple.name
  if (simple.type === "class") return classesOf(element).includes(simple.name)
  if (simple.type === "id") return attributeOf(element, "id") === simple.name
  if (simple.type === "attribute") {
    let actual = attributeOf(element, simple.name)
    if (actual === undefined) return false
    if (!simple.operator) return true
    let expected = simple.value ?? ""
    if (simple.flag === "i") {
      actual = actual.toLowerCase()
      expected = expected.toLowerCase()
    }
    if (simple.operator === "=") return actual === expected
    if (simple.operator === "~=")
      return actual.split(/[\t\n\f\r ]+/).includes(expected)
    if (simple.operator === "|=")
      return actual === expected || actual.startsWith(`${expected}-`)
    if (simple.operator === "^=")
      return expected !== "" && actual.startsWith(expected)
    if (simple.operator === "$=")
      return expected !== "" && actual.endsWith(expected)
    return expected !== "" && actual.includes(expected)
  }
  if (takesSelectors(simple)) {
    const { argument, name } = simple
    if (name === "has") {
      return argument.some((relative) => hasMatch(relative, element, tree))
    }
    return matchesList(argument, element, tree) === (name !== "not")
  }
  const { argument = "", name } = simple
  if (name in STATIC_PSEUDOS) return STATIC_PSEUDOS[name]()
  const siblings = tree.siblings(element)
  const position = siblings.indexOf(element) + 1
  const ofType = siblings.filter((sibling) => sibling.tag === element.tag)
  const typePosition = ofType.indexOf(element) + 1
  if (name === "first-child") return position === 1
  if (name === "last-child") return position === siblings.length
  if (name === "only-child") return siblings.length === 1
  if (name === "nth-child") return nth(argument, position)
  if (name === "nth-last-child")
    return nth(argument, siblings.length - position + 1)
  if (name === "first-of-type") return typePosition === 1
  if (name === "last-of-type") return typePosition === ofType.length
  if (name === "only-of-type") return ofType.length === 1
  if (name === "nth-of-type") return nth(argument, typePosition)
  if (name === "empty") {
    return element.children.every(
      (child) =>
        child.type === "comment" ||
        (child.type === "text" && child.value === ""),
    )
  }
  if (name === "checked") {
    return (
      (element.tag === "input" &&
        attributeOf(element, "checked") !== undefined) ||
      (element.tag === "option" &&
        attributeOf(element, "selected") !== undefined)
    )
  }
  if (name === "disabled") return attributeOf(element, "disabled") !== undefined
  if (name === "required") {
    return (
      ["input", "select", "textarea"].includes(element.tag) &&
      attributeOf(element, "required") !== undefined
    )
  }
  if (name === "scope") return tree.parent(element) === undefined
  throw new Error(
    `the pseudo-class :${name}, which the matcher in scripts/example-display.ts doesn't know`,
  )
}

const matchesCompound = (
  compound: readonly Simple[],
  element: HtmlElement,
  tree: ElementTree,
) =>
  compound.every((simple) =>
    simple.type === "anchor"
      ? element === simple.element
      : matchesSimple(simple, element, tree),
  )

const matchesFrom = (
  steps: Steps,
  index: number,
  element: HtmlElement,
  tree: ElementTree,
): boolean => {
  if (!matchesCompound(steps[index].compound, element, tree)) return false
  if (index === 0) return true
  const { combinator } = steps[index]
  if (combinator === ">") {
    const parent = tree.parent(element)
    return !!parent && matchesFrom(steps, index - 1, parent, tree)
  }
  if (combinator === " ") {
    for (
      let parent = tree.parent(element);
      parent;
      parent = tree.parent(parent)
    ) {
      if (matchesFrom(steps, index - 1, parent, tree)) return true
    }
    return false
  }
  const siblings = tree.siblings(element)
  const position = siblings.indexOf(element)
  if (combinator === "+") {
    return (
      position > 0 &&
      matchesFrom(steps, index - 1, siblings[position - 1], tree)
    )
  }
  return siblings
    .slice(0, position)
    .some((sibling) => matchesFrom(steps, index - 1, sibling, tree))
}

const matchesComplex = (
  steps: Steps,
  element: HtmlElement,
  tree: ElementTree,
) => matchesFrom(steps, steps.length - 1, element, tree)

function matchesList(
  list: readonly Steps[],
  element: HtmlElement,
  tree: ElementTree,
) {
  return list.some((steps) => matchesComplex(steps, element, tree))
}

const hasMatch = (relative: Steps, element: HtmlElement, tree: ElementTree) => {
  const anchored: Steps = [
    { combinator: undefined, compound: [{ element, type: "anchor" }] },
    ...relative,
  ]
  const first = relative[0].combinator
  const candidates =
    first === ">" || first === " "
      ? tree.descendants(element)
      : tree
          .siblings(element)
          .slice(tree.siblings(element).indexOf(element) + 1)
  return candidates.some((candidate) =>
    matchesComplex(anchored, candidate, tree),
  )
}

type ElementTree = ReturnType<typeof treeOf>

const treeOf = (nodes: readonly HtmlNode[]) => {
  const parents = new Map<HtmlElement, HtmlElement | undefined>()
  const elements: HtmlElement[] = []
  const visit = (
    children: readonly HtmlNode[],
    parent: HtmlElement | undefined,
  ) => {
    for (const child of children) {
      if (child.type !== "element") continue
      parents.set(child, parent)
      elements.push(child)
      visit(child.children, child)
    }
  }
  visit(nodes, undefined)
  const childElements = (children: readonly HtmlNode[]) =>
    children.filter((child) => child.type === "element")
  return {
    descendants: (element: HtmlElement) =>
      elements.filter((candidate) => {
        for (
          let parent = parents.get(candidate);
          parent;
          parent = parents.get(parent)
        ) {
          if (parent === element) return true
        }
        return false
      }),
    elements,
    parent: (element: HtmlElement) => parents.get(element),
    siblings: (element: HtmlElement) =>
      childElements(parents.get(element)?.children ?? nodes),
  }
}

export const matches = (
  selector: string,
  element: HtmlElement,
  nodes: readonly HtmlNode[],
) => matchesList(parseSelectorList(selector), element, treeOf(nodes))

/** @param {string} css @param {{ conditions?: Map<string, boolean>, layered?: boolean, rank?: number }} [options] */
export const cssRules = (
  css: string,
  {
    conditions,
    layered = true,
    rank,
  }: {
    conditions?: Map<string, boolean>
    layered?: boolean
    rank?: number
  } = {},
) => {
  const layers = layerOrder()
  const rules: CssRule[] = []
  const visit = (
    container: { nodes?: readonly ChildNode[] },
    parents: string[] | undefined,
    layer: string | undefined,
  ) => {
    for (const node of container.nodes ?? []) {
      if (node.type === "atrule") {
        if (node.name === "layer") {
          if (!node.nodes) continue
          const name = layer ? `${layer}.${node.params}` : node.params
          visit(node, parents, name)
        } else if (node.name === "media" && /^print$/i.test(node.params)) {
          continue
        } else if (node.name === "supports") {
          node.walkDecls((decl) => {
            if (decl.prop === "display" || decl.prop === "white-space") {
              throw new Error(
                `@supports ${node.params} sets ${decl.prop}, which the display model in scripts/example-display.ts can't evaluate; it only follows content, which reads the same with or without the alternative text`,
              )
            }
          })
          visit(node, parents, layer)
        } else if (node.name === "scope") {
          const start = node.params.indexOf("(")
          const scope = balanced(node.params, start)
          const rest = node.params.slice(start + scope.length + 2)
          const to = /^\s*to\s*\(/.exec(rest)
          const limit = to ? balanced(rest, to[0].length - 1) : undefined
          const outside = limit
            ? `:where(:not(:is(${limit}), :is(${limit}) *))`
            : ""
          visit(
            {
              nodes: (node.nodes ?? []).map((child) =>
                child.type === "rule"
                  ? child.clone({
                      selectors: child.selectors.map(
                        (selector) =>
                          (selector.includes(":scope")
                            ? selector.replaceAll(":scope", `:where(${scope})`)
                            : `:where(${scope}) ${selector}`) + outside,
                      ),
                    })
                  : child,
              ),
            },
            parents,
            layer,
          )
        } else {
          let sets = false
          node.walkDecls((decl) => {
            if (
              decl.prop === "display" ||
              decl.prop === "white-space" ||
              (decl.prop === "content" &&
                !/^(none|normal|""|'')$/.test(decl.value.trim()))
            ) {
              sets = true
            }
          })
          if (!sets) continue
          const condition = `@${node.name} ${node.params}`
          if (!conditions) {
            throw new Error(
              `${condition} sets content, display or white-space, which the display model in scripts/example-display.ts doesn't evaluate`,
            )
          }
          if (!conditions.has(condition)) conditions.set(condition, false)
          if (!conditions.get(condition)) continue
          const children = node.nodes ?? []
          const own = children.filter((child) => child.type === "decl")
          visit(
            {
              nodes: [
                ...(own.length > 0
                  ? [postcss.rule({ nodes: own, selector: "&" })]
                  : []),
                ...children.filter((child) => child.type !== "decl"),
              ],
            },
            parents,
            layer,
          )
        }
        continue
      }
      if (node.type !== "rule") continue
      const selectors = nest(node.selectors, parents)
      const declarations = Object.fromEntries(
        node.nodes
          .filter((child) => child.type === "decl")
          .filter((child) => PROPERTIES.includes(child.prop))
          .map((child) => [child.prop, child.value]),
      )
      if (layer && layered && !layers.includes(layer)) {
        throw new Error(
          `the layer ${layer} isn't in packages/opui/css/layers.css`,
        )
      }
      const order =
        rank ??
        (layer && layered ? layers.indexOf(layer) + 1 : layers.length + 1)
      const own = selectors.filter((selector) => !PSEUDO_ELEMENT.test(selector))
      if (
        (declarations.display || declarations["white-space"]) &&
        own.length > 0
      ) {
        rules.push({
          display: declarations.display,
          rank: order,
          selector: parseSelectorList(own.join(", ")),
          text: own.join(", "),
          whiteSpace: declarations["white-space"],
        })
      }
      for (const pseudo of ["before", "after"] as const) {
        const bases = selectors
          .map((selector) => GENERATED.exec(selector))
          .filter((match) => match?.[2] === pseudo)
          .map((match) => match?.[1] || "*")
        if (
          bases.length > 0 &&
          (declarations.content ||
            declarations.display ||
            declarations.position)
        ) {
          rules.push({
            generated: {
              content: declarations.content,
              display: declarations.display,
              position: declarations.position,
            },
            pseudo,
            rank: order,
            selector: parseSelectorList(bases.join(", ")),
            text: `${bases.join(", ")} ::${pseudo}`,
          })
        }
      }
      visit(node, selectors, layer)
    }
  }
  visit(postcss.parse(css), undefined, undefined)
  return rules
}

let baseRules: CssRule[] | undefined
export const baseCssRules = () => {
  if (!baseRules) {
    const files = readdirSync(componentCssDir)
      .filter((file) => file.endsWith(".css"))
      .toSorted()
      .map((file) => readFileSync(join(componentCssDir, file), "utf8"))
    baseRules = [
      ...cssRules(UA_CSS, { rank: 0 }),
      ...CORE_CSS.flatMap((file) =>
        cssRules(readFileSync(join(coreCssDir, file), "utf8")),
      ),
      ...files.flatMap((css) => cssRules(css)),
      ...cssRules(readFileSync(EXAMPLE_LAYOUT_CSS, "utf8")),
    ]
  }
  return baseRules
}

const inlineStyle = (element: HtmlElement, property: string) => {
  const style = element.attrs.find(({ name }) => name === "style")?.value
  if (!style) return undefined
  const rule = postcss.parse(`a{${style}}`).first
  return rule?.type === "rule"
    ? rule.nodes
        .filter((node) => node.type === "decl")
        .findLast((node) => node.prop === property)?.value
    : undefined
}

const NO_BOX = /^(none|normal)$/

export const generatedAtom = (pseudo: Partial<Generated> | undefined) => {
  if (!pseudo?.content || NO_BOX.test(pseudo.content.trim())) return undefined
  if (/^(absolute|fixed)$/.test(pseudo.position?.trim() ?? "")) return undefined
  const { outer } = parseDisplay(pseudo.display ?? "inline")
  if (outer === "none") return undefined
  if (outer === "block") return "break"
  const text = pseudo.content.replace(/\/\s*("[^"]*"|'[^']*')\s*$/, "").trim()
  return /^(""|'')$/.test(text) ? undefined : "generated"
}

/** @param {any[]} nodes @param {string[]} [css] */
export const boxesOf = (
  nodes: readonly HtmlNode[],
  css: readonly string[] = [],
  conditions = new Map<string, boolean>(),
) => {
  const rules = [
    ...baseCssRules(),
    ...css.flatMap((text) => cssRules(text, { conditions, layered: false })),
  ].map((rule, order) => ({ ...rule, order }))
  const tree = treeOf(nodes)
  const declared = new Map<
    HtmlElement,
    Declared<"display" | "shown" | "whiteSpace">
  >()
  const generated = new Map<
    HtmlElement,
    Partial<Record<Side, Declared<keyof Generated>>>
  >()
  const beats = (key: readonly number[], other: readonly number[]) => {
    const index = key.findIndex((part, at) => part !== other[at])
    return index !== -1 && key[index] > other[index]
  }
  const declare = <Property extends string>(
    entry: Declared<Property>,
    property: Property,
    value: string | undefined,
    key: number[],
  ) => {
    const winner = entry[property]
    if (value && (!winner || beats(key, winner.key))) {
      entry[property] = { key, value }
    }
  }
  for (const rule of rules) {
    for (const element of tree.elements) {
      const specificity = matchingSpecificity(rule.selector, element, tree)
      if (specificity < 0) continue
      const key = [rule.rank, specificity, rule.order]
      if (rule.pseudo) {
        const pseudos = generated.get(element) ?? {}
        const pseudo = (pseudos[rule.pseudo] ??= {})
        for (const property of GENERATED_PROPERTIES) {
          declare(pseudo, property, rule.generated[property], key)
        }
        generated.set(element, pseudos)
        continue
      }
      const entry = declared.get(element) ?? {}
      declare(entry, "display", rule.display, key)
      if (rule.display?.trim() !== "none") {
        declare(entry, "shown", rule.display, key)
      }
      declare(entry, "whiteSpace", rule.whiteSpace, key)
      declared.set(element, entry)
    }
  }
  const valueOf = (entry: Winner | undefined) => entry?.value
  const boxes = new Map<HtmlElement, Box>()
  const visit = (children: readonly HtmlNode[], whiteSpace: string) => {
    for (const element of children) {
      if (element.type !== "element") continue
      const entry = declared.get(element) ?? {}
      const style = inlineStyle(element, "display")
      const display = style ?? valueOf(entry.display) ?? "inline"
      const shown =
        style && style.trim() !== "none" ? style : valueOf(entry.shown)
      const own =
        inlineStyle(element, "white-space") ??
        valueOf(entry.whiteSpace) ??
        whiteSpace
      const replacedInner = REPLACED.get(element.tag)
      let box = parseDisplay(display)
      let shownBox = parseDisplay(shown ?? "block")
      if (element.namespace === SVG_NAMESPACE && element.tag !== "svg") {
        box = SVG_TEXT_ROOTS.has(element.tag)
          ? { inner: "flow", outer: OUTER.block }
          : SVG_TEXT_INLINES.has(element.tag)
            ? { inner: "inline", outer: OUTER.inline }
            : { inner: "svg", outer: OUTER.block }
        shownBox = box
      } else if (replacedInner !== undefined) {
        const inner = replacedInner
        const replaced = (value: Layout) =>
          value.outer === "inline"
            ? { inner, outer: "atomic" }
            : { ...value, inner }
        if (box.outer !== "none" && box.outer !== "contents")
          box = replaced(box)
        shownBox = replaced(shownBox)
      }
      const pseudos = generated.get(element) ?? {}
      const pseudo = (name: Side) => {
        const { content, display, position } = pseudos[name] ?? {}
        return {
          content: valueOf(content),
          display: valueOf(display),
          position: valueOf(position),
        }
      }
      boxes.set(element, {
        ...box,
        after: generatedAtom(pseudo("after")),
        before: generatedAtom(pseudo("before")),
        shown: shownBox,
        whiteSpace: own,
      })
      visit(element.children, own)
    }
  }
  visit(nodes, "normal")
  return boxes
}

const isBlank = (text: string) => /^[\t\n\f\r ]*$/.test(text)

const BREAK: Atom = { kind: "break" }
const ATOMIC: Atom = { kind: "atomic" }

type RenderOptions = { css?: readonly string[]; root?: string }

type Rendered = { items: boolean; text: string; verbatim: boolean }

/** @param {any[]} nodes @param {{ css?: string[], root?: string }} [options] */
export const renderedText = (
  nodes: readonly HtmlNode[],
  options: RenderOptions = {},
) => {
  const conditions = new Map<string, boolean>()
  const rendered = renderedWith(nodes, options, conditions)
  const names = [...conditions.keys()]
  if (names.length > MAX_CONDITIONS) {
    throw new Error(
      `${names.length} conditional rules set content, display or white-space, and the display model in scripts/example-display.ts evaluates at most ${MAX_CONDITIONS}: ${names.join(", ")}`,
    )
  }
  for (let mask = 1; mask < 2 ** names.length; mask++) {
    const applied = names.filter((_, index) => mask & (2 ** index))
    const other = renderedWith(
      nodes,
      options,
      new Map(names.map((name) => [name, applied.includes(name)])),
    )
    for (const [node, { text }] of rendered) {
      if (other.get(node)?.text !== text) {
        throw new Error(
          `the whitespace of ${JSON.stringify(node.value)} renders as ${JSON.stringify(other.get(node)?.text)} when ${applied.join(" and ")} applies and as ${JSON.stringify(text)} when not, and the display model in scripts/example-display.ts keeps one answer: lay the text out the same in both, or remove the whitespace`,
        )
      }
    }
  }
  return rendered
}

const MAX_CONDITIONS = 6

const renderedWith = (
  nodes: readonly HtmlNode[],
  { css = [], root = "grid" }: RenderOptions,
  conditions: Map<string, boolean>,
) => {
  const boxes = boxesOf(nodes, css, conditions)
  const rendered = new Map<HtmlText, Rendered>()

  const settle = (atoms: readonly Atom[]) => {
    let space = true
    for (const atom of atoms) {
      if (atom.kind === "text") {
        if (atom.verbatim) {
          atom.text = atom.node.value
          space = atom.text === "" ? space : false
          continue
        }
        let text = ""
        for (const character of atom.node.value.replace(/[\t\n\f\r ]+/g, " ")) {
          if (character === " ") {
            if (!space) text += " "
            space = true
          } else {
            text += character
            space = false
          }
        }
        atom.text = text
      } else {
        space = atom.kind === "break"
      }
    }
    let end = true
    for (const atom of atoms.toReversed()) {
      if (atom.kind === "text") {
        if (!atom.verbatim) {
          while (end && atom.text.endsWith(" "))
            atom.text = atom.text.slice(0, -1)
        }
        if (atom.text !== "") end = false
        rendered.set(atom.node, {
          items: atom.items ?? false,
          text: atom.text,
          verbatim: atom.verbatim,
        })
      } else {
        end = atom.kind === "break"
      }
    }
  }

  const blockified = (box: Layout) =>
    box.inner === "inline" ? "flow" : box.inner

  const layout = (
    children: readonly HtmlNode[],
    inner: string,
    whiteSpace: string,
    owner?: Box,
  ) =>
    inner === "flow" || inner === "inline"
      ? flow(children, whiteSpace, owner)
      : items(children, whiteSpace)

  const hidden = (element: HtmlElement, box: Box) =>
    layout(element.children, blockified(box.shown), box.whiteSpace, box)

  const pseudo = (kind: Box["after"]) =>
    kind === "break" ? BREAK : kind === "generated" ? ATOMIC : undefined

  const flow = (
    children: readonly HtmlNode[],
    whiteSpace: string,
    owner?: Box,
  ) => {
    const atoms: Atom[] = []
    const push = (atom: Atom | undefined) => {
      if (atom) atoms.push(atom)
    }
    const collect = (nodes: readonly HtmlNode[], inherited: string) => {
      for (const node of nodes) {
        if (node.type === "comment") continue
        if (node.type === "text") {
          atoms.push({
            kind: "text",
            node,
            text: "",
            verbatim: preserves(inherited),
          })
          continue
        }
        const box = boxes.get(node)!
        if (box.outer === "none") {
          hidden(node, box)
        } else if (box.outer === "contents") {
          collect(node.children, box.whiteSpace)
        } else if (node.tag === "br" && node.namespace !== SVG_NAMESPACE) {
          atoms.push(BREAK)
        } else if (box.outer === "inline") {
          push(pseudo(box.before))
          collect(node.children, box.whiteSpace)
          push(pseudo(box.after))
        } else if (box.outer === "atomic") {
          atoms.push(ATOMIC)
          layout(node.children, box.inner, box.whiteSpace, box)
        } else {
          atoms.push(BREAK)
          layout(node.children, box.inner, box.whiteSpace, box)
          atoms.push(BREAK)
        }
      }
    }
    push(pseudo(owner?.before))
    collect(children, whiteSpace)
    push(pseudo(owner?.after))
    settle(atoms)
  }

  const items = (children: readonly HtmlNode[], whiteSpace: string) => {
    let run: TextAtom[] = []
    const end = () => {
      if (run.some((atom) => atom.verbatim || !isBlank(atom.node.value))) {
        settle([BREAK, ...run, BREAK])
      } else {
        for (const atom of run) {
          rendered.set(atom.node, { items: true, text: "", verbatim: false })
        }
      }
      run = []
    }
    const visit = (nodes: readonly HtmlNode[], inherited: string) => {
      for (const node of nodes) {
        if (node.type === "comment") continue
        if (node.type === "text") {
          run.push({
            items: true,
            kind: "text",
            node,
            text: "",
            verbatim: preserves(inherited),
          })
          continue
        }
        const box = boxes.get(node)!
        if (box.outer === "none") {
          hidden(node, box)
        } else if (box.outer === "contents") {
          visit(node.children, box.whiteSpace)
        } else {
          end()
          layout(node.children, blockified(box), box.whiteSpace, box)
        }
      }
    }
    visit(children, whiteSpace)
    end()
  }

  layout(nodes, root, "normal")
  return rendered
}
