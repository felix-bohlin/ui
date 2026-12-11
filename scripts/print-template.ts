import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import {
  asFragment,
  code,
  type Fragment,
  join,
  named,
  type Part,
  uses,
} from "./component-fragment.ts"
import {
  isBlank,
  PRESERVED_TAGS,
  sourceFileOf,
  unwrap,
} from "./component-shared.mjs"
import type {
  Attribute,
  EachNode,
  ElementNode,
  LoopHead,
  MarkupNode,
  SlotNode,
  TextNode,
  TextPart,
} from "./markup-nodes.ts"
import {
  renderedText as svelteRenderedText,
  sourceText as svelteSourceText,
  svelteAttribute,
  svelteEach,
  svelteElement,
  svelteExpression,
  svelteIf,
  svelteRender,
  svelteSnippet,
} from "./print-svelte.ts"
import {
  slotInputs,
  renderedText as vueRenderedText,
  sourceText as vueSourceText,
  vueAttribute,
  vueBinding,
  vueElement,
  vueFor,
  vueInterpolation,
  vueSlot,
  vueTemplate,
} from "./print-vue.ts"

type Paired = {
  alternate: readonly Part[]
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
      return code`<slot${slotClause}${name}></slot>`
    }
    const pair = code`<slot ${vueBinding("v-if", `$slots${vueSlot(node.name)}`)}${name}></slot>\n${directive(node.fallback, "v-else", context)}`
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
        ? vueAttribute(item, value, { slotted })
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
            emptyElements: "foreign",
            is: node.variable ? tag(node, scope) : undefined,
          })
        : svelteElement(node, {
            attributes: join(list, " "),
            content,
            emptyElements: "foreign",
            rewrite: (source) => rewrite(source, scope),
          })
    if (!("test" in listed)) {
      return render(clause ? [clause, ...listed] : listed)
    }
    const both = code`${render([vueBinding("v-if", listed.test), ...listed.consequent])}\n${render(["v-else", ...listed.alternate])}`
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
