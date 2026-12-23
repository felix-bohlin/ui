import {
  asFragment,
  code,
  type Fragment,
  join,
  named,
  type Part,
  uses,
} from "./component-fragment.ts"
import { isBlank, SOLID_PRAGMA } from "./component-shared.ts"
import { splitTopLevel } from "./example-display.ts"
import {
  decodeText,
  decodeTextarea,
  jsxAttribute,
  jsxText,
} from "./example-encoders.ts"
import {
  type Kind,
  propsOf,
  type PropTable,
  REACT_ATTRIBUTE_NAMES,
  reactBareAttribute,
  reactKinds,
  resolveReactProp,
} from "./example-react-props.ts"
import {
  type Attribute,
  type EachNode,
  type ElementNode,
  type EmptyElements,
  type IfNode,
  type MarkupNode,
  selfCloses,
  type TextNode,
  type TextPart,
} from "./markup-nodes.ts"

type Policy = "keep" | "refuse"

type Refuse = (what: string) => Error

type FormState = {
  children: readonly MarkupNode[]
  extra: { code: string; name: string }[]
}

export type JsxDialect = {
  clientFunctions: boolean
  fallback: (name: string) => string
  formState: (node: ElementNode, table: PropTable, refuse: Refuse) => FormState
  framework: string
  id: "react" | "solid"
  keyed: boolean
  pragma: string
  propsOf: (tag: string, component: boolean) => PropTable | undefined
  resolve: (table: PropTable, name: string) => string | undefined
  sharedMarkup: (markup: Part) => Fragment
  sharedRead: (name: string) => string
  styleObjects: boolean
}

type Row<Scope> = {
  consts: readonly Part[]
  keyed?: Part
  list: Part
  parameters: string
  scope?: Scope
}

export type Branch<Scope> = (
  nodes: readonly MarkupNode[],
  scope: Scope,
  extra?: Part,
) => Fragment

type Special = Exclude<
  MarkupNode,
  | EachNode
  | ElementNode
  | IfNode
  | TextNode
  | { type: "comment" | "expression" }
>

export type JsxHooks<Scope> = {
  bare?(only: MarkupNode, scope: Scope): Part
  each?(node: EachNode, scope: Scope): Row<Scope>
  emptyElements: EmptyElements
  ignored?(node: MarkupNode): boolean
  lists?: "reactive" | "static"
  merges?(before: MarkupNode, after: MarkupNode): boolean
  narrow?(
    node: IfNode,
    scope: Scope,
    branch: Branch<Scope>,
  ): Fragment | undefined
  other(
    node: Special,
    scope: Scope,
    at: {
      branch: Branch<Scope>
      emit: (nodes: readonly MarkupNode[], scope: Scope) => Fragment
      siblings: readonly MarkupNode[]
    },
  ): Part
  props(
    node: ElementNode,
    scope: Scope,
  ): { attributes: readonly Part[]; children?: readonly MarkupNode[] }
  refuse?: Refuse
  rewrite?(source: string, scope: Scope, how?: { test?: boolean }): Part
  tag?(node: ElementNode, scope: Scope): Part
  text(group: readonly TextNode[], scope: Scope): Part
}

export const SPACE = '{" "}'

const NO_PROPS: PropTable = new Map()

const ASCII_WHITESPACE = /[\t\n\f\r ]+/g

const optionsOf = (nodes: readonly MarkupNode[]): ElementNode[] =>
  nodes.flatMap((child) => {
    if (child.type !== "element" || child.component) return []
    if (child.tag === "option") return [child]
    return child.tag === "optgroup" ? optionsOf(child.children) : []
  })

const optionValue = (option: ElementNode) => {
  const value = option.attributes.find((item) => item.name === "value")
  return value?.kind === "static"
    ? value.value
    : decodeText(
        option.children
          .map((child) => ("value" in child ? child.value : ""))
          .join(""),
      )
        .replace(ASCII_WHITESPACE, " ")
        .replace(/^ | $/g, "")
}

const withoutSelected = (nodes: readonly MarkupNode[]): MarkupNode[] =>
  nodes.map((child) => {
    if (child.type !== "element" || child.component) return child
    if (child.tag === "option") {
      return {
        ...child,
        attributes: child.attributes.filter((item) => item.name !== "selected"),
      }
    }
    return child.tag === "optgroup"
      ? { ...child, children: withoutSelected(child.children) }
      : child
  })

const formDefaults = (node: ElementNode, table: PropTable, refuse: Refuse) => {
  const attribute = (name: string) =>
    node.attributes.find((item) => item.name === name)
  const where = `<${node.tag}>`
  const state: FormState = { children: node.children, extra: [] }
  const selected = optionsOf(node.children).filter((option) =>
    option.attributes.some((item) => item.name === "selected"),
  )
  if (selected.length > 0) {
    if (!table.has("defaultValue")) {
      throw refuse(
        `a selected <option> inside ${where}, which has no defaultValue`,
      )
    }
    if (attribute("value") || attribute("defaultValue")) {
      throw refuse(`a selected <option> next to a value on ${where}`)
    }
    const multiple = attribute("multiple")
    if (!multiple && selected.length > 1) {
      throw refuse(`several selected options in ${where} without multiple`)
    }
    const values = selected.map(optionValue)
    state.extra.push({
      code: multiple
        ? `defaultValue={${JSON.stringify(values)}}`
        : jsxAttribute("defaultValue", values[0]),
      name: "defaultValue",
    })
    state.children = withoutSelected(node.children)
  }
  if (!node.component && node.tag === "textarea") {
    const text = decodeTextarea(
      node.children
        .map((child) => {
          if (child.type !== "text") throw refuse("a <textarea> with markup")
          return child.value
        })
        .join(""),
    )
    if (text) {
      state.extra.push({
        code: jsxAttribute("defaultValue", text),
        name: "defaultValue",
      })
    }
    state.children = []
  }
  return state
}

export const JSX_DIALECTS: Record<JsxDialect["id"], JsxDialect> = {
  react: {
    clientFunctions: true,
    fallback: (name: string) => REACT_ATTRIBUTE_NAMES[name] ?? name,
    formState: formDefaults,
    framework: "React",
    id: "react",
    keyed: true,
    pragma: "",
    propsOf: (tag, component) => propsOf("react", tag, component),
    resolve: resolveReactProp,
    sharedMarkup: (markup) => code`(${markup})`,
    sharedRead: (name: string) => name,
    styleObjects: true,
  },
  solid: {
    clientFunctions: false,
    fallback: (name: string) => name,
    formState: (node) => ({ children: node.children, extra: [] }),
    framework: "Solid",
    id: "solid",
    keyed: false,
    pragma: `${SOLID_PRAGMA}\n`,
    propsOf: (tag, component) => propsOf("solid", tag, component),
    resolve: (table: PropTable, name: string) =>
      table.has(name) || name.startsWith("data-") ? name : undefined,
    sharedMarkup: (markup) => code`() => (${markup})`,
    sharedRead: (name: string) => `${name}()`,
    styleObjects: false,
  },
}

export const jsxName = (
  dialect: JsxDialect,
  table: PropTable | undefined,
  name: string,
  policy: Policy,
) =>
  dialect.resolve(table ?? NO_PROPS, name) ??
  (policy === "keep" ? dialect.fallback(name) : undefined)

const styleObject = (css: string, refuse: Refuse) =>
  `{{ ${splitTopLevel(css, ";")
    .map((declaration) => {
      const colon = declaration.indexOf(":")
      if (colon === -1) {
        throw refuse(
          `the style declaration ${JSON.stringify(declaration)} has no colon`,
        )
      }
      const property = declaration.slice(0, colon).trim()
      const key = property.startsWith("--")
        ? JSON.stringify(property)
        : property.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
      return `${key}: ${JSON.stringify(declaration.slice(colon + 1).trim())}`
    })
    .join(", ")} }}`

export const jsxAttributeCode = (
  dialect: JsxDialect,
  {
    item,
    name,
    table = NO_PROPS,
    value,
    where,
  }: {
    item: Attribute
    name: string
    table?: PropTable
    value?: Part
    where: string
  },
  { policy, refuse }: { policy: Policy; refuse: Refuse },
) => {
  const kinds = reactKinds(table, name)
  const has = (...names: Kind[]) => names.some((kind) => kinds.has(kind))
  const fail = (what: string) =>
    refuse(
      `${what} for the prop ${name} of ${where}, which ${dialect.framework} types as ${[...kinds].join(" or ") || "nothing"}`,
    )
  if (item.kind === "boolean") {
    const bare = reactBareAttribute(name, kinds)
    if (bare || policy === "keep") return bare ?? name
    throw fail("an attribute without a value")
  }
  if (item.kind === "static") {
    if (name === "style" && dialect.styleObjects) {
      return `${name}=${styleObject(item.value, refuse)}`
    }
    if (policy === "keep" || has("string", "any", "other")) {
      return jsxAttribute(name, item.value)
    }
    if (has("number") && /^-?\d+(\.\d+)?$/.test(item.value)) {
      return `${name}={${item.value}}`
    }
    throw fail(`the string ${JSON.stringify(item.value)}`)
  }
  return code`${name}={${value ?? item.code}}`
}

export const sourceText = (group: readonly TextNode[]) =>
  group
    .map((node) =>
      node.value === " " || node.inline ? SPACE : jsxText(node.value),
    )
    .join("")

const joinRuns = (parts: readonly TextPart[]) =>
  parts.reduce<TextPart[]>((joined, part) => {
    const previous = joined.at(-1)
    if (part.run !== undefined && previous?.run !== undefined) {
      joined[joined.length - 1] = {
        role:
          previous.role === "space" || part.role === "space" ? "space" : "drop",
        run: previous.run === "\n\n" || part.run === "\n\n" ? "\n\n" : part.run,
      }
    } else {
      joined.push(part)
    }
    return joined
  }, [])

export const renderedText =
  (textParts: (node: TextNode) => readonly TextPart[]) =>
  (group: readonly TextNode[]) =>
    jsxText(
      joinRuns(group.flatMap(textParts))
        .map(
          (part) =>
            part.text ??
            (part.role === "space" ? " " : part.run === "\n\n" ? "\n\n" : "\n"),
        )
        .join(""),
    )

const isPlaced = (node: MarkupNode) => !("slot" in node && node.slot)

const readParam = (param: string, written: string) =>
  /^[A-Za-z_$][\w$]*$/.test(param) &&
  !new RegExp(`(?<![\\w$.])${param.replaceAll("$", "\\$")}(?![\\w$])`).test(
    written,
  )
    ? ""
    : param

export const jsxPrinter = <Scope>(
  dialect: JsxDialect,
  {
    bare = () => undefined,
    each = (node) => ({ consts: [], list: node.list, parameters: node.item }),
    emptyElements,
    ignored = () => false,
    lists = "static",
    merges = () => false,
    narrow = () => undefined,
    other,
    props,
    refuse = (what) => new Error(what),
    rewrite = (value) => value,
    tag = (node) => node.tag,
    text,
  }: JsxHooks<Scope>,
) => {
  const keys = new Map<MarkupNode, string>()
  const branch = (
    nodes: readonly MarkupNode[],
    scope: Scope,
    extra: Part = "",
  ): Fragment => {
    const significant = nodes.filter(
      (node) => isPlaced(node) && !isBlank(node) && !ignored(node),
    )
    const [only] = significant
    if (significant.length === 1 && !extra) {
      if (only.type === "element") return element(only, scope)
      if (only.type === "if") return conditional(only, scope)
      const alone = bare(only, scope)
      if (alone !== undefined) return asFragment(alone)
    }
    return code`<>${emit(nodes, scope)}${extra}</>`
  }
  const ternary = (node: IfNode, scope: Scope) => {
    const test = rewrite(node.test, scope, { test: true })
    const consequent = branch(node.consequent, scope)
    if (!node.alternate) return code`(${test}) && (${consequent})`
    return code`${test} ? (${consequent}) : (${branch(node.alternate, scope)})`
  }
  const conditional = (node: IfNode, scope: Scope) =>
    narrow(node, scope, branch) ?? ternary(node, scope)
  const loop = (node: EachNode, scope: Scope) => {
    const row = each(node, scope)
    if (dialect.keyed) keys.set(node.row, node.key)
    const body = branch(node.children, row.scope ?? scope)
    const returned = row.consts.length
      ? code`{\n${join(row.consts, "\n")}\nreturn (\n${body}\n)\n}`
      : code`(\n${body}\n)`
    if (!dialect.keyed && lists === "reactive") {
      return uses(
        code`<For each={${row.list}} keyed={${row.keyed ?? "false"}}>{(${row.parameters}) => ${returned}}</For>`,
        named("solid-js", "For"),
      )
    }
    const parameters = dialect.keyed
      ? row.parameters
      : readParam(row.parameters, body.code)
    return code`{${row.list}${node.optional ? "?" : ""}.map((${parameters}) => ${returned})}`
  }
  const element = (node: ElementNode, scope: Scope): Fragment => {
    const { attributes, children = node.children } = props(node, scope)
    const key = keys.get(node)
    const listed = join(
      [...(key === undefined ? [] : [`key={${key}}`]), ...attributes],
      " ",
    )
    const name = tag(node, scope)
    const content = emit(children, scope)
    const open = code`<${name}${listed.code ? code` ${listed}` : ""}`
    return selfCloses(node, content.code, emptyElements)
      ? code`${open} />`
      : code`${open}>${content}</${name}>`
  }
  const print = (
    node: Exclude<MarkupNode, TextNode>,
    scope: Scope,
    siblings: readonly MarkupNode[],
  ): Part => {
    if (node.type === "comment") {
      if (node.value.includes("*/")) throw refuse("a comment that contains */")
      return `{/*${node.value}*/}`
    }
    if (node.type === "expression") return code`{${rewrite(node.code, scope)}}`
    if (node.type === "if") {
      return narrow(node, scope, branch) ?? code`{${ternary(node, scope)}}`
    }
    if (node.type === "each") return loop(node, scope)
    if (node.type === "element") return element(node, scope)
    return other(node, scope, { branch, emit, siblings })
  }
  const emit = (nodes: readonly MarkupNode[], scope: Scope) => {
    const shown = nodes.filter(isPlaced)
    const content = shown.filter((node, index) => {
      if (!isBlank(node)) return true
      const before = shown.slice(0, index).findLast((item) => !isBlank(item))
      const after = shown.slice(index + 1).find((item) => !isBlank(item))
      return !(before && after && merges(before, after))
    })
    const parts: Part[] = []
    let group: TextNode[] = []
    const flush = () => {
      if (group.length > 0) parts.push(text(group, scope))
      group = []
    }
    for (const node of content) {
      if (node.type === "text") {
        group.push(node)
        continue
      }
      flush()
      parts.push(print(node, scope, content))
    }
    flush()
    return join(parts)
  }
  const render = (tree: readonly MarkupNode[], scope: Scope) =>
    tree[0].type === "if" ? conditional(tree[0], scope) : emit(tree, scope)
  return { branch, render }
}
