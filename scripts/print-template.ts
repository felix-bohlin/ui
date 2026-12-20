import { parserOptions } from "@vue/compiler-dom"
import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import {
  asFragment,
  code,
  type Fragment,
  fragment,
  join,
  named,
  needsOf,
  type Part,
  uses,
} from "./component-fragment.ts"
import {
  isBlank,
  PRESERVED_TAGS,
  sourceFileOf,
  unwrap,
} from "./component-shared.mjs"
import { attributeText, markupAttribute } from "./example-encoders.mjs"
import {
  atEdge,
  type Attribute,
  type EachNode,
  type Edges,
  type ElementNode,
  type LoopHead,
  type MarkupNode,
  runLayout,
  selfCloses,
  type SlotNode,
  type TextNode,
  type TextPart,
} from "./markup-nodes.ts"
const SVELTE_SPACE = '{" "}'

const svelteSourceText = (node: TextNode) =>
  node.value === " " ? SVELTE_SPACE : node.value

const svelteRenderedText = (parts: readonly TextPart[], position: Edges) =>
  parts
    .map((part, at) => {
      if (part.text !== undefined) return part.text
      if (part.role !== "space") return runLayout(part)
      return atEdge(parts, at, position) ? SVELTE_SPACE : " "
    })
    .join("")

const NUMERIC_ATTRIBUTES = new Set([
  "colspan",
  "maxlength",
  "minlength",
  "rows",
  "rowspan",
  "span",
  "tabindex",
])

const svelteAttribute = (node: ElementNode, item: Attribute, value?: Part) => {
  if (item.kind === "boolean") return item.name
  if (item.kind === "static") {
    return node.component &&
      NUMERIC_ATTRIBUTES.has(item.name) &&
      /^-?\d+$/.test(item.value)
      ? `${item.name}={${item.value}}`
      : markupAttribute(item.name, item.value, true)
  }
  return code`${item.name}={${value ?? item.code}}`
}

const svelteExpression = (value: Part) => code`{${value}}`

export const svelteRender = (
  name: string,
  { argument = "", optional = false } = {},
) => `{@render ${name}${optional ? "?." : ""}(${argument})}`

export const svelteSnippet = (name: string, content: Part) =>
  code`{#snippet ${name}()}${content}{/snippet}`

const svelteIf = (test: Part, consequent: Part, alternate?: Part) =>
  alternate === undefined
    ? code`{#if ${test}}${consequent}{/if}`
    : code`{#if ${test}}${consequent}{:else}${alternate}{/if}`

const svelteEach = ({ index, item, key, list }: LoopHead, body: Part) =>
  code`{#each ${list} as ${item}${index ? `, ${index}` : ""} (${key})}${body}{/each}`

const svelteElement = (
  node: ElementNode,
  {
    attributes,
    content = "",
    rewrite = (value) => value,
  }: { attributes: Part; content?: Part; rewrite?: (value: string) => Part },
) => {
  const tag = node.variable ? "svelte:element" : node.tag
  const listed = asFragment(attributes)
  const open = code`<${tag}${node.variable ? ` this={${node.tag}}` : ""}${listed.code ? code` ${listed}` : ""}`
  const progress =
    node.tag === "progress"
      ? node.attributes.find(
          (item) => item.kind === "expression" && item.name === "value",
        )
      : undefined
  const keyed = (written: Part) =>
    progress?.kind === "expression"
      ? code`{#key ${rewrite(progress.code)} == null}\n${written}\n{/key}`
      : written
  return keyed(
    selfCloses(node, asFragment(content).code, "foreign")
      ? code`${open} />`
      : code`${open}>${content}</${tag}>`,
  )
}

const VUE_SPACE = '{{ " " }}'

const vueSourceText = (node: TextNode) =>
  node.value === " " || node.inline ? VUE_SPACE : node.value

const vueRenderedText = (
  parts: readonly TextPart[],
  position: Edges & { between?: boolean; blank?: boolean },
) =>
  parts
    .map((part, at) => {
      if (part.text !== undefined) return part.text
      if (part.role !== "space") return runLayout(part)
      return position.between || (position.blank && atEdge(parts, at, position))
        ? VUE_SPACE
        : " "
    })
    .join("")

export const vueSlot = (name: string) =>
  name.includes("-") ? `['${name}']` : `.${name}`

const vueInterpolation = (value: Part) => code`{{ ${value} }}`

const escaped = (value: Part) => {
  const written = asFragment(value)
  return fragment(attributeText(written.code), needsOf([written]))
}

export const vueBinding = (attribute: string, value: Part) =>
  code`${attribute}="${escaped(value)}"`

export const vueName = (name: string, component: boolean) =>
  component
    ? name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
    : name

export const vueAttribute = (
  item: Attribute,
  value?: Part,
  { component = false, slotted = false } = {},
) => {
  const name = vueName(item.name, component)
  if (item.kind === "boolean") return name
  if (item.kind === "static") {
    return slotted && item.name === "value"
      ? vueBinding(
          ":value.attr",
          `'${item.value.replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`,
        )
      : markupAttribute(name, item.value, false)
  }
  return vueBinding(`:${name}`, value ?? item.code)
}

const vueFor = ({ index, item, key, list }: LoopHead) =>
  code`${vueBinding("v-for", code`${index ? `(${item}, ${index})` : item} in ${list}`)} ${vueBinding(":key", key)}`

const vueTemplate = (clause: Part, content: Part) =>
  code`<template ${clause}>${content}</template>`

const { isNativeTag } = parserOptions
if (!isNativeTag) {
  throw new Error("@vue/compiler-dom no longer sets parserOptions.isNativeTag")
}

const slotInputs = (children: readonly MarkupNode[]): Set<ElementNode> =>
  new Set(
    children.flatMap((child) =>
      child.type === "fragment"
        ? [...slotInputs(child.children)]
        : child.type === "element" &&
            child.tag === "input" &&
            !child.component &&
            !child.attributes.some((item) => item.name === "readonly")
          ? [child]
          : [],
    ),
  )

const vueElement = (
  node: ElementNode,
  {
    attributes,
    content = "",
    is = node.tag,
    plainTag,
  }: {
    attributes: Part
    content?: Part
    is?: Part
    plainTag: (tag: string) => boolean
  },
) => {
  const named = !node.component && !isNativeTag(node.tag) && !plainTag(node.tag)
  const tag = node.variable || named ? "component" : node.tag
  const listed = asFragment(attributes)
  const open = code`<${tag}${node.variable ? code` ${vueBinding(":is", is)}` : named ? ` is="${node.tag}"` : ""}${listed.code ? code` ${listed}` : ""}`
  return selfCloses(node, asFragment(content).code, "every")
    ? code`${open} />`
    : code`${open}>${content}</${tag}>`
}

type Paired = {
  alternate: readonly Part[] | Paired
  consequent: readonly Part[]
  test: Part
}

type Hooks<Scope> = {
  attributes?: (
    node: ElementNode,
    scope: Scope,
    plain: (item: Attribute) => Part,
  ) => readonly Part[] | Paired
  claim?: (
    node: MarkupNode,
    scope: Scope,
    at: {
      print: (nodes: readonly MarkupNode[]) => Fragment
      siblings: readonly MarkupNode[]
    },
  ) => Part | undefined
  loop?: (node: EachNode, scope: Scope) => { head: LoopHead; scope: Scope }
  plainTag?: (tag: string) => boolean
  rendered?: (node: TextNode) => readonly TextPart[]
  rewrite?: (source: string, scope: Scope) => Part
  tag?: (node: ElementNode, scope: Scope) => Part
}

type Context<Scope> = {
  guards: ReadonlySet<string>
  hugged: boolean
  preserved: boolean
  scope: Scope
  slotted?: ReadonlySet<ElementNode>
}

type At = { index: number; nodes: readonly MarkupNode[] }

const isLoose = (node: MarkupNode | undefined) =>
  node?.type === "text" &&
  !node.value.trim() &&
  node.value !== " " &&
  !node.inline

const edgeTrimmed = (
  nodes: readonly MarkupNode[],
  { interpolated }: { interpolated: boolean },
) => {
  let start = 0
  let end = nodes.length
  while (start < end && isLoose(nodes[start])) start++
  while (end > start && isLoose(nodes[end - 1])) end--
  const inner = nodes.slice(start, end)
  const edges = [inner[0], inner.at(-1)]
  const lone = inner.length === 1 && inner[0].type === "expression"
  return inner.length > 0 &&
    !lone &&
    edges.every(
      (edge) =>
        !!edge &&
        edge.type !== "text" &&
        (interpolated || edge.type !== "expression"),
    )
    ? inner
    : undefined
}

const truthyNames = (test: string) => {
  const names: string[] = []
  const visit = (node: ts.Node) => {
    const inner = unwrap(node)
    if (
      ts.isBinaryExpression(inner) &&
      inner.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      visit(inner.left)
      visit(inner.right)
    } else if (ts.isIdentifier(inner)) {
      names.push(inner.text)
    }
  }
  const [statement] = sourceFileOf(`(${test})`, "test.ts").statements
  if (ts.isExpressionStatement(statement)) visit(statement.expression)
  return names
}

const isBlankText = (node: MarkupNode | undefined) =>
  node?.type === "text" && !node.value.trim()

const valueOf = (node: MarkupNode | undefined) =>
  node && "value" in node ? node.value : ""

export const templatePrinter = <Scope>(
  framework: "svelte" | "vue",
  {
    attributes = (node, _, plain) =>
      node.attributes
        .filter(
          (item): item is Attribute =>
            item.kind !== "class" && item.kind !== "spread",
        )
        .map(plain),
    claim = () => undefined,
    loop = (node, scope) => ({ head: node, scope }),
    plainTag = () => false,
    rendered,
    rewrite = (source) => source,
    tag = (node) => node.tag,
  }: Hooks<Scope> = {},
) => {
  const vue = framework === "vue"
  const text = (node: TextNode, { index, nodes }: At) => {
    if (!rendered) return vue ? vueSourceText(node) : svelteSourceText(node)
    const content = nodes.filter((item) => !("slot" in item && item.slot))
    const at = content.indexOf(node)
    const blank = isBlankText(node)
    return (vue ? vueRenderedText : svelteRenderedText)(rendered(node), {
      between:
        blank &&
        nodes[index - 1]?.type !== "text" &&
        nodes[index + 1]?.type !== "text",
      blank,
      leading: content.slice(0, at).every(isBlankText),
      trailing: content.slice(at + 1).every(isBlankText),
    })
  }
  const body = (
    nodes: readonly MarkupNode[],
    context: Context<Scope>,
    head: Part = "",
  ): Fragment => {
    const inner =
      rendered || context.preserved || (vue && context.hugged)
        ? undefined
        : edgeTrimmed(nodes, { interpolated: !vue })
    const first = asFragment(head)
    return inner
      ? code`\n${first.code && code`${first}\n`}${print(inner, context)}\n`
      : code`${first}${print(nodes, context)}`
  }
  const directive = (
    nodes: readonly MarkupNode[],
    clause: Part,
    context: Context<Scope>,
  ) => {
    const significant = nodes.filter((node) => !isBlank(node))
    const [only] = significant
    if (significant.length === 1 && only.type !== "if") {
      return one(only, { index: nodes.indexOf(only), nodes }, context, clause)
    }
    return vueTemplate(clause, body(nodes, context))
  }
  const slotFill = (
    name: string,
    content: Fragment,
    { index, nodes }: At,
  ): Fragment => {
    const inner = code`${content.code.startsWith("<") ? "\n" : ""}${content}${content.code.endsWith(">") ? "\n" : ""}`
    const fill = vue
      ? vueTemplate(`#${name}`, inner)
      : svelteSnippet(slotProp(name), inner)
    return code`${/\s$/.test(valueOf(nodes[index - 1])) ? "" : "\n"}${fill}${/^\s/.test(valueOf(nodes[index + 1])) ? "" : "\n"}`
  }
  const slot = (node: SlotNode, context: Context<Scope>, clause?: Part) => {
    if (!vue) {
      const name = slotProp(node.name)
      if (node.fallback.length === 0) {
        return svelteRender(name, { optional: !context.guards.has(name) })
      }
      return svelteIf(
        name,
        `\n${svelteRender(name)}\n`,
        body(node.fallback, context),
      )
    }
    const slotClause = clause ? code` ${clause}` : ""
    if (node.trimmed) {
      return uses(
        code`<TrimmedSlot${slotClause} ${vueBinding(":nodes", `$slots${vueSlot(node.name)}?.()`)} />`,
        named("../whitespace.vue", "TrimmedSlot"),
      )
    }
    const name = node.name === "default" ? "" : ` name="${node.name}"`
    if (node.fallback.length === 0) {
      return code`<slot${slotClause}${name} />`
    }
    const pair = code`<slot ${vueBinding("v-if", `$slots${vueSlot(node.name)}`)}${name} />\n${directive(node.fallback, "v-else", context)}`
    return clause ? vueTemplate(clause, pair) : pair
  }
  const element = (
    node: ElementNode,
    context: Context<Scope>,
    clause: Part,
    slotted: boolean,
  ) => {
    const { scope } = context
    const plain = (item: Attribute) => {
      const value =
        item.kind === "expression" ? rewrite(item.code, scope) : undefined
      return vue
        ? vueAttribute(item, value, { component: !!node.component, slotted })
        : svelteAttribute(node, item, value)
    }
    const listed = attributes(node, scope, plain)
    const content = body(node.children, {
      ...context,
      preserved: context.preserved || PRESERVED_TAGS.has(node.tag),
      slotted: vue && node.component ? slotInputs(node.children) : undefined,
    })
    const render = (list: readonly Part[]) =>
      vue
        ? vueElement(node, {
            attributes: join(list, " "),
            content,
            is: node.variable ? tag(node, scope) : undefined,
            plainTag,
          })
        : svelteElement(node, {
            attributes: join(list, " "),
            content,
            rewrite: (source) => rewrite(source, scope),
          })
    if (!("test" in listed)) {
      return render(clause ? [clause, ...listed] : listed)
    }
    const branches = (paired: Paired, keyword: string): Part => {
      const first = render([
        vueBinding(keyword, paired.test),
        ...paired.consequent,
      ])
      return "test" in paired.alternate
        ? code`${first}\n${branches(paired.alternate, "v-else-if")}`
        : code`${first}\n${render(["v-else", ...paired.alternate])}`
    }
    const both = branches(listed, "v-if")
    return clause ? vueTemplate(clause, both) : both
  }
  const each = (node: EachNode, context: Context<Scope>) => {
    const { head, scope } = loop(node, context.scope)
    const inner = { ...context, scope }
    if (vue) {
      const root = node.children.find((child) => !isBlank(child))
      if (!root) throw new Error("a loop without a row")
      return one(
        root,
        { index: node.children.indexOf(root), nodes: node.children },
        inner,
        vueFor(head),
      )
    }
    if (rendered) {
      return svelteEach(head, code`\n${print(node.children, inner)}\n`)
    }
    const consts = join(
      (node.consts ?? []).map(
        ({ code: source, name }) =>
          code`{@const ${name} = ${rewrite(source, scope)}}`,
      ),
      "\n",
    )
    return svelteEach(head, body(node.children, inner, consts))
  }
  const one = (
    node: MarkupNode,
    at: At,
    context: Context<Scope>,
    clause?: Part,
  ): Part => {
    const claimed = claim(node, context.scope, {
      print: (nodes) => print(nodes, { ...context, slotted: undefined }),
      siblings: at.nodes,
    })
    if (claimed !== undefined) return claimed
    if (
      clause &&
      (node.type === "text" || node.type === "if" || node.type === "each")
    ) {
      return vueTemplate(clause, one(node, at, context))
    }
    if (node.type === "text") return text(node, at)
    if (node.type === "comment") return `<!--${node.value}-->`
    if (node.type === "expression") {
      const value = rewrite(node.code, context.scope)
      if (!vue) return svelteExpression(value)
      return clause
        ? vueTemplate(clause, vueInterpolation(value))
        : vueInterpolation(value)
    }
    if (node.type === "slot") return slot(node, context, clause)
    if (node.type === "if") {
      const test = rewrite(node.test, context.scope)
      if (!vue) {
        return svelteIf(
          test,
          body(node.consequent, {
            ...context,
            guards: new Set([
              ...context.guards,
              ...truthyNames(asFragment(test).code),
            ]),
          }),
          node.alternate && body(node.alternate, context),
        )
      }
      const consequent = directive(
        node.consequent,
        vueBinding("v-if", test),
        context,
      )
      if (!node.alternate) return consequent
      return code`${consequent}\n${directive(node.alternate, "v-else", context)}`
    }
    if (node.type === "each") return each(node, context)
    if (node.type === "fragment") {
      if (!node.slot) throw new Error("a fragment outside a slot")
      return slotFill(node.slot, print(node.children, context), at)
    }
    if (node.type === "html") {
      throw new Error(`the shared markup ${node.name}, which no hook prints`)
    }
    const slotted = !!context.slotted?.has(node)
    return node.slot
      ? slotFill(
          node.slot,
          asFragment(
            element({ ...node, slot: undefined }, context, clause, slotted),
          ),
          at,
        )
      : element(node, context, clause, slotted)
  }
  const print = (
    nodes: readonly MarkupNode[],
    context: Context<Scope>,
  ): Fragment =>
    join(
      nodes.map((node, index) =>
        one(
          node,
          { index, nodes },
          vue
            ? {
                ...context,
                hugged: [nodes[index - 1], nodes[index + 1]].some(
                  (sibling) => sibling && !isLoose(sibling),
                ),
              }
            : context,
        ),
      ),
    )
  return (nodes: readonly MarkupNode[], scope: Scope) =>
    print(nodes, { guards: new Set(), hugged: false, preserved: false, scope })
}
