import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import {
  childLists,
  isBlank,
  parenthesized,
  PRESERVED_TAGS,
  sourceFileOf,
} from "./component-shared.ts"
import type { TreeElement, TreeNode } from "./component-tree.ts"
import {
  baseCssRules,
  parseDisplay,
  type Steps,
  UA_CSS,
} from "./example-display.ts"

type LayoutReader = {
  derived: readonly { code: string; name: string }[]
  props: readonly { default?: string; local: string; prop: string }[]
}

type Compound = Steps[number]["compound"]

type Nested = Extract<Compound[number], { argument: Steps[] }> & {
  name: "is" | "where"
}

type Link = { classes: string[]; tags: string[] }

type Outer = (node: TreeNode) => string

type TextNode = Extract<TreeNode, { type: "text" }>

const BLOCK_TAGS = new Set(
  [...UA_CSS.matchAll(/^([^{@]+)\{\s*display:\s*([^;}]+)\}/gm)].flatMap(
    ([, selectors, display]) =>
      parseDisplay(display).outer === "block"
        ? selectors
            .split(",")
            .map((selector) => selector.trim())
            .filter((selector) => /^[a-z][a-z0-9]*$/.test(selector))
        : [],
  ),
)

const staticClasses = (node: TreeElement) => {
  const list = node.attributes.find((item) => item.kind === "class")
  if (list) {
    const expression = parenthesized(list.code, "class.ts")
    const items = ts.isArrayLiteralExpression(expression)
      ? expression.elements
      : [expression]
    return items.flatMap((item) =>
      ts.isStringLiteral(item) ? item.text.split(/\s+/).filter(Boolean) : [],
    )
  }
  const fixed = node.attributes
    .filter((item) => item.kind === "static")
    .find((item) => item.name === "class")
  return fixed ? fixed.value.split(/\s+/).filter(Boolean) : []
}

let inlineRules: ReturnType<typeof baseCssRules> | undefined

const inlineLevelRules = () => {
  inlineRules ??= baseCssRules().filter((rule) => {
    const { outer } = parseDisplay(rule.display ?? "inline")
    return rule.display && outer !== "block" && outer !== "none"
  })
  return inlineRules
}

const couldMatch = (
  compound: Compound,
  tag: string,
  classes: readonly string[],
): boolean => {
  const type = compound.find((simple) => simple.type === "type")
  if (type && type.name !== tag) return false
  const named = compound.filter((simple) => simple.type === "class")
  if (
    named.length > 0 &&
    !named.some((simple) => classes.includes(simple.name))
  ) {
    return false
  }
  const nested = compound.filter(isNested)
  if (nested.length > 0) {
    return nested.every((simple) =>
      simple.argument.some((complex) =>
        couldMatch(complex.at(-1)!.compound, tag, classes),
      ),
    )
  }
  return true
}

const inlineLevelByCss = (tag: string, classes: readonly string[]) =>
  inlineLevelRules().some((rule) =>
    rule.selector.some((complex) =>
      couldMatch(complex.at(-1)!.compound, tag, classes),
    ),
  )

const FLEX_OR_GRID = new Set(["flex", "grid"])

const readAuthorRules = () =>
  baseCssRules()
    .flatMap((rule) =>
      rule.display && rule.rank > 0
        ? [{ ...rule, layout: parseDisplay(rule.display) }]
        : [],
    )
    .filter(({ layout }) => layout.outer !== "none")

let authorRules: ReturnType<typeof readAuthorRules> | undefined

const authorDisplayRules = () => (authorRules ??= readAuthorRules())

const isNested = (simple: Compound[number]): simple is Nested =>
  simple.type === "pseudo" && (simple.name === "is" || simple.name === "where")

const namesClass = (compound: Compound, classes: readonly string[]): boolean =>
  compound.some(
    (simple) =>
      (simple.type === "class" && classes.includes(simple.name)) ||
      (isNested(simple) &&
        simple.argument.some((steps) =>
          namesClass(steps.at(-1)!.compound, classes),
        )),
  )

const contextual = (steps: Steps): boolean =>
  steps.length > 1 ||
  steps[0].compound.some(
    (simple) => isNested(simple) && simple.argument.every(contextual),
  )

const guaranteed = (
  steps: Steps,
  chain: readonly Link[],
  index: number,
  step = steps.length - 1,
): boolean => {
  if (index < 0 || !holds(steps[step].compound, chain, index)) return false
  if (step === 0) return true
  const { combinator } = steps[step]
  if (combinator === ">") return guaranteed(steps, chain, index - 1, step - 1)
  if (combinator !== " ") return false
  for (let parent = index - 1; parent >= 0; parent--) {
    if (guaranteed(steps, chain, parent, step - 1)) return true
  }
  return false
}

function holds(
  compound: Compound,
  chain: readonly Link[],
  index: number,
): boolean {
  const { classes, tags } = chain[index]
  return compound.every((simple) => {
    if (simple.type === "class") return classes.includes(simple.name)
    if (simple.type === "type") {
      return tags.length > 0 && tags.every((tag) => tag === simple.name)
    }
    return (
      isNested(simple) &&
      simple.argument.some((steps) => guaranteed(steps, chain, index))
    )
  })
}

const tagsOf = (node: TreeElement, component: LayoutReader) => {
  if (node.component) return []
  if (!node.variable) return [node.tag]
  const code =
    component.props.find(({ local }) => local === node.tag)?.default ??
    component.derived.find(({ name }) => name === node.tag)?.code
  if (!code) return []
  const tags: string[] = []
  const visit = (child: ts.Node) => {
    if (ts.isStringLiteral(child)) tags.push(child.text)
    ts.forEachChild(child, visit)
  }
  visit(sourceFileOf(`(${code})`, "tag.ts"))
  return tags
}

const isBlock = (tags: readonly string[]) =>
  tags.length > 0 && tags.every((tag) => BLOCK_TAGS.has(tag))

const layoutOf = (component: LayoutReader) => {
  const uaOuter = (node: TreeElement) =>
    isBlock(tagsOf(node, component)) ? "block" : "inline"
  const outer = (node: TreeNode): string => {
    if (node.type === "element") {
      const tags = tagsOf(node, component)
      return isBlock(tags) &&
        !tags.some((tag) => inlineLevelByCss(tag, staticClasses(node)))
        ? "block"
        : "inline"
    }
    const branches =
      node.type === "if"
        ? [...node.consequent, ...(node.alternate ?? [])]
        : node.type === "each"
          ? node.children
          : undefined
    const significant = branches?.filter((child) => !isBlank(child))
    return significant?.length &&
      significant.every((child) => outer(child) === "block")
      ? "block"
      : "inline"
  }
  const linkOf = (node: TreeElement) =>
    node.component
      ? { classes: [], tags: [] }
      : { classes: staticClasses(node), tags: tagsOf(node, component) }
  const container = (node: TreeElement, ancestors: readonly TreeElement[]) => {
    if (node.component || node.foreign) return false
    const chain = [...ancestors, node].map(linkOf)
    const { classes, tags } = chain.at(-1)!
    if (classes.length === 0 || tags.length === 0) return false
    const style = node.attributes
      .filter((item) => item.kind === "static")
      .find((item) => item.name === "style")
    if (style && /\bdisplay\s*:/.test(style.value)) return false
    const rules = authorDisplayRules()
    const established = rules.some(
      (rule) =>
        FLEX_OR_GRID.has(rule.layout.inner) &&
        rule.selector.some(
          (steps) =>
            namesClass(steps.at(-1)!.compound, classes) &&
            guaranteed(steps, chain, chain.length - 1),
        ),
    )
    return (
      established &&
      !rules.some(
        (rule) =>
          !FLEX_OR_GRID.has(rule.layout.inner) &&
          rule.selector.some((steps) => {
            const subject = steps.at(-1)!.compound
            return (
              tags.some((tag) => couldMatch(subject, tag, classes)) &&
              (namesClass(subject, classes) || !contextual(steps))
            )
          }),
      )
    )
  }
  const transparent = (node: TreeElement) =>
    baseCssRules().some(
      (rule) =>
        rule.display &&
        parseDisplay(rule.display).outer === "contents" &&
        rule.selector.some((steps) =>
          tagsOf(node, component).some((tag) =>
            couldMatch(steps.at(-1)!.compound, tag, staticClasses(node)),
          ),
        ),
    )
  const producesText = (node: TreeNode): boolean => {
    if (node.type === "text") return !isBlank(node)
    if (node.type === "element") {
      return (
        !!node.component ||
        tagsOf(node, component).length === 0 ||
        transparent(node)
      )
    }
    if (node.type === "if") {
      return [...node.consequent, ...(node.alternate ?? [])].some(producesText)
    }
    if (node.type === "each") return node.children.some(producesText)
    return true
  }
  return { container, outer, producesText, uaOuter }
}

const LINE: TextNode = { type: "text", value: "\n" }

const isBox = (node: TreeNode) =>
  ["each", "element", "if", "slot"].includes(node.type)

const boxesOnLines = (children: TreeNode[]) => {
  const boxes = children.filter(isBox)
  if (
    boxes.length === 0 ||
    !children.every((node) => isBox(node) || isBlank(node))
  ) {
    return children
  }
  return [LINE, ...boxes.flatMap((box) => [box, LINE])]
}

const blockChildren = (children: TreeNode[]) =>
  children.every(isBlank) ? [] : boxesOnLines(children)

const isSpace = (node: TreeNode) => node.type === "text" && node.value === " "

const splitEdges = (children: readonly TreeNode[]) =>
  children.flatMap((child, index): TreeNode[] => {
    if (child.type !== "text" || isBlank(child)) return [child]
    const leading = index > 0 && /^\s*\n/.test(child.value)
    const trailing = index < children.length - 1 && /\n\s*$/.test(child.value)
    if (!leading && !trailing) return [child]
    return [
      ...(leading ? [LINE] : []),
      { type: "text", value: child.value.trim() },
      ...(trailing ? [LINE] : []),
    ]
  })

const inlineChildren = (children: readonly TreeNode[], outer: Outer) => {
  const split = splitEdges(children)
  return split.map((child, index) =>
    child.type === "text" &&
    child.value === "\n" &&
    index > 0 &&
    index < split.length - 1 &&
    !isBlank(split[index - 1]) &&
    !isBlank(split[index + 1]) &&
    outer(split[index - 1]) !== "block" &&
    outer(split[index + 1]) !== "block"
      ? { ...child, inline: true }
      : child,
  )
}

const flowChildren = (children: readonly TreeNode[], outer: Outer) => {
  const split = splitEdges(children)
  const significant = split.filter((child) => !isBlank(child))
  const boxed = significant.every(isBox)
  const shaped = significant.flatMap((child, index): TreeNode[] => {
    if (index === 0) return [child]
    const previous = significant[index - 1]
    const between = split.slice(
      split.indexOf(previous) + 1,
      split.indexOf(child),
    )
    if (outer(previous) === "block" || outer(child) === "block") {
      return [LINE, child]
    }
    if (between.length === 0) return [child]
    return [isSpace(between[0]) ? between[0] : { ...LINE, inline: true }, child]
  })
  return boxed ? [LINE, ...shaped, LINE] : shaped
}

const containerChildren = (
  children: readonly TreeNode[],
  producesText: (node: TreeNode) => boolean,
) => {
  const split = splitEdges(children)
  const significant = split.filter((child) => !isBlank(child))
  const shaped = significant.flatMap((child, index): TreeNode[] => {
    if (index === 0) return [child]
    const previous = significant[index - 1]
    const between = split.slice(
      split.indexOf(previous) + 1,
      split.indexOf(child),
    )
    if (between.length === 0) return [child]
    if (!producesText(previous) || !producesText(child)) return [LINE, child]
    return [isSpace(between[0]) ? between[0] : { ...LINE, inline: true }, child]
  })
  return significant.every(isBox) ? [LINE, ...shaped, LINE] : shaped
}

const SPACE = /^\s*(["'`]) \1\s*$/

const spaceText = (nodes: TreeNode[], props: LayoutReader["props"]) => {
  const joins = (a: TreeNode | undefined, b: TreeNode | undefined) =>
    [
      [a, b],
      [b, a],
    ].some(
      ([expression, slot]) =>
        expression?.type === "expression" &&
        slot?.type === "slot" &&
        props.some(
          ({ local, prop }) =>
            local === expression.code.trim() && slotProp(slot.name) === prop,
        ),
    )
  for (let index = 0; index < nodes.length; index++) {
    const node = nodes[index]
    const next = nodes[index + 1]
    const blank = next && isBlank(next) ? 1 : 0
    if (
      node.type === "expression" &&
      SPACE.test(node.code) &&
      joins(nodes[index - 1], nodes[index + 1 + blank])
    ) {
      nodes.splice(index, 1 + blank, { type: "text", value: "\n" })
      continue
    }
    for (const children of childLists(node)) spaceText(children, props)
  }
}

export const shapeWhitespace = (tree: TreeNode[], component: LayoutReader) => {
  const layout = layoutOf(component)
  spaceText(tree, component.props)
  const shape = (
    nodes: readonly TreeNode[],
    ancestors: readonly TreeElement[],
  ) => {
    for (const node of nodes) {
      if (node.type === "element") {
        if (PRESERVED_TAGS.has(node.tag)) continue
        const children = node.children
        shape(children, [...ancestors, node])
        if (children.length === 0) continue
        const significant = children.filter((child) => !isBlank(child))
        const allBlocks = significant.every(
          (child) => layout.outer(child) === "block",
        )
        if (node.foreign || allBlocks) {
          node.children = blockChildren(children)
          continue
        }
        if (layout.container(node, ancestors)) {
          node.children = containerChildren(children, layout.producesText)
          continue
        }
        node.children =
          layout.uaOuter(node) === "block"
            ? flowChildren(children, layout.outer)
            : inlineChildren(children, layout.outer)
        continue
      }
      if (node.type === "if") {
        shape(node.consequent, ancestors)
        shape(node.alternate ?? [], ancestors)
      }
      if (node.type === "each") shape(node.children, ancestors)
      if (node.type === "slot") shape(node.fallback, ancestors)
    }
  }
  shape(tree, [])
  return tree
}
