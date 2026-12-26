import { slotProp } from "../src/component-api/frameworks.ts"
import { staticClasses, tagNamesOf } from "./component-analysis.ts"
import type { SourceComponent } from "./component-reader.ts"
import {
  at,
  childLists,
  isBlank,
  PRESERVED_TAGS,
  staticAttribute,
  unsupported,
} from "./component-shared.ts"
import type { TreeElement, TreeNode } from "./component-tree.ts"
import {
  baseCssRules,
  parseDisplay,
  type Steps,
  UA_CSS,
} from "./example-display.ts"

type LayoutReader = Pick<SourceComponent, "derived" | "file" | "props">

type Compound = Steps[number]["compound"]

type Nested = Extract<Compound[number], { argument: Steps[] }> & {
  name: "is" | "where"
}

type Link = { classes: string[]; tags: string[] }

type Outer = (node: TreeNode) => string

type TextNode = Extract<TreeNode, { type: "text" }>

type Join = (
  between: readonly TreeNode[],
  previous: TreeNode,
  next: TreeNode,
) => TextNode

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

const tagsOf = (node: TreeElement, component: LayoutReader) =>
  node.component ? [] : tagNamesOf(component, node)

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
    if (/\bdisplay\s*:/.test(staticAttribute(node, "style") ?? "")) return false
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

const joinIn =
  (file: string, parent?: TreeElement): Join =>
  (between, previous, next) => {
    const [first] = between as readonly TextNode[]
    if (between.some((node) => node.type === "text" && node.explicit)) {
      return { ...LINE, explicit: true, inline: true }
    }
    const dropped =
      (parent?.component || parent?.variable) &&
      ["each", "expression", "if"].includes(previous.type)
    if (isSpace(first) && !dropped) return first
    throw unsupported(
      "BC214",
      at(
        file,
        next.type === "text"
          ? previous.type === "text"
            ? parent?.position
            : previous.position
          : next.position,
      ),
      `a ${isSpace(first) ? "space" : "line break"} between two inline siblings`,
      'end the line before it with {" "} for a space, or write the two with nothing between them for none',
    )
  }

const inlineChildren = (
  children: readonly TreeNode[],
  outer: Outer,
  join: Join,
) => {
  const split = splitEdges(children)
  return split.map((child, index) =>
    child.type === "text" &&
    isBlank(child) &&
    index > 0 &&
    index < split.length - 1 &&
    !isBlank(split[index - 1]) &&
    !isBlank(split[index + 1]) &&
    outer(split[index - 1]) !== "block" &&
    outer(split[index + 1]) !== "block"
      ? join([child], split[index - 1], split[index + 1])
      : child,
  )
}

const flowChildren = (
  children: readonly TreeNode[],
  outer: Outer,
  join: Join,
) => {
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
    return [join(between, previous, child), child]
  })
  return boxed ? [LINE, ...shaped, LINE] : shaped
}

const containerChildren = (
  children: readonly TreeNode[],
  producesText: (node: TreeNode) => boolean,
  join: Join,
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
    return [join(between, previous, child), child]
  })
  return significant.every(isBox) ? [LINE, ...shaped, LINE] : shaped
}

const SPACE = /^\s*(["'`]) \1\s*$/

const isWrittenSpace = (node: TreeNode) =>
  node.type === "expression" && SPACE.test(node.code)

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
  if (nodes.some(isWrittenSpace)) {
    nodes.splice(0, nodes.length, ...splitEdges(nodes))
  }
  for (let index = 0; index < nodes.length; index++) {
    const node = nodes[index]
    if (isWrittenSpace(node)) {
      const before = index > 0 && isBlank(nodes[index - 1]) ? 1 : 0
      const after =
        index + 1 < nodes.length && isBlank(nodes[index + 1]) ? 1 : 0
      const previous = nodes[index - before - 1]
      const next = nodes[index + after + 1]
      if (previous && next && (before + after > 0 || joins(previous, next))) {
        for (const sibling of [previous, next]) {
          if (sibling.type === "text") sibling.value = sibling.value.trim()
        }
        nodes.splice(index - before, before + 1 + after, {
          ...LINE,
          explicit: true,
        })
        index -= before
      }
      continue
    }
    if (node.type === "element" && PRESERVED_TAGS.has(node.tag)) continue
    for (const children of childLists(node)) spaceText(children, props)
  }
}

export const shapeWhitespace = (tree: TreeNode[], component: LayoutReader) => {
  const layout = layoutOf(component)
  spaceText(tree, component.props)
  const shapeBranch = (
    nodes: TreeNode[],
    ancestors: readonly TreeElement[],
    contained: boolean,
  ) => {
    shape(nodes, ancestors, contained)
    const parent = ancestors.at(-1)
    if (parent?.foreign) return nodes
    const outer = (node: TreeNode) =>
      contained && !layout.producesText(node) ? "block" : layout.outer(node)
    return inlineChildren(nodes, outer, joinIn(component.file, parent))
  }
  const shape = (
    nodes: readonly TreeNode[],
    ancestors: readonly TreeElement[],
    contained = false,
  ) => {
    for (const node of nodes) {
      if (node.type === "element") {
        if (PRESERVED_TAGS.has(node.tag)) continue
        const children = node.children
        const container = layout.container(node, ancestors)
        const join = joinIn(component.file, node)
        shape(children, [...ancestors, node], container)
        if (children.length === 0) continue
        const significant = children.filter((child) => !isBlank(child))
        const allBlocks = significant.every(
          (child) => layout.outer(child) === "block",
        )
        if (node.foreign || allBlocks) {
          node.children = blockChildren(children)
          continue
        }
        if (container) {
          node.children = containerChildren(children, layout.producesText, join)
          continue
        }
        node.children =
          layout.uaOuter(node) === "block"
            ? flowChildren(children, layout.outer, join)
            : inlineChildren(children, layout.outer, join)
        continue
      }
      if (node.type === "if") {
        node.consequent = shapeBranch(node.consequent, ancestors, contained)
        if (node.alternate) {
          node.alternate = shapeBranch(node.alternate, ancestors, contained)
        }
      }
      if (node.type === "each") shape(node.children, ancestors)
      if (node.type === "slot") {
        node.fallback = shapeBranch(node.fallback, ancestors, contained)
      }
    }
  }
  shape(tree, [])
  return tree
}
