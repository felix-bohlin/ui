import type { HydratedFrameworkId } from "../src/utils/framework.js"
import { slotProp } from "../src/component-api/frameworks.ts"
import { importedNames } from "./component-imports.ts"
import type { Frontmatter, SourceComponent } from "./component-reader.ts"
import type {
  ComponentRef,
  TreeAttribute,
  TreeElement,
  TreeNode,
} from "./component-tree.ts"
import {
  bindingsIn,
  identifiersIn,
  type Names,
  withNames,
  withParameterNames,
} from "./component-values.ts"

export type PortNames = {
  bound: readonly string[]
  enclosing: readonly string[]
  reads: readonly string[]
}

export type Renames = {
  avoid: ReadonlySet<string>
  nested: Names
  slots: Names
  top: Names
}

type Locals = { nested: ReadonlySet<string>; top: ReadonlySet<string> }

type Named = Pick<SourceComponent, "props" | "slots"> & {
  locals: Locals
  slotLocals: Names
}

export const NO_RENAMES: Renames = {
  avoid: new Set(),
  nested: new Map(),
  slots: new Map(),
  top: new Map(),
}

const RESERVED: Partial<
  Record<HydratedFrameworkId, Record<keyof Locals, RegExp>>
> = {
  svelte: { nested: /^\$/, top: /^(?:\$.*|bindable|derived|props)$/ },
  vue: { nested: /^\$/, top: /^\$/ },
}

const ATTEMPTS = 5

export const freeName = (
  names: readonly string[],
  isFree: (name: string) => boolean,
) => {
  const free = names.find(isFree)
  if (free !== undefined) return free
  let count = 2
  while (!isFree(`${names[0]}${count}`)) count += 1
  return `${names[0]}${count}`
}

const codesIn = (nodes: readonly TreeNode[]): string[] =>
  nodes.flatMap((node) => {
    if (node.type === "expression") return [node.code]
    if (node.type === "each") {
      return [
        node.list,
        node.key,
        ...node.consts.map(({ code }) => code),
        ...codesIn(node.children),
      ]
    }
    if (node.type === "if") {
      return [
        node.test,
        ...codesIn(node.consequent),
        ...codesIn(node.alternate ?? []),
      ]
    }
    if (node.type === "slot") return codesIn(node.fallback)
    if (node.type === "element") {
      return [
        ...node.attributes.flatMap((item) => [
          ...("code" in item ? [item.code] : []),
          ...(item.kind === "spread" && item.condition !== undefined
            ? [item.condition]
            : []),
        ]),
        ...codesIn(node.children),
      ]
    }
    return []
  })

const loopNames = (nodes: readonly TreeNode[]): string[] =>
  nodes.flatMap((node) => {
    if (node.type === "each") {
      return [...node.declares, ...loopNames(node.children)]
    }
    if (node.type === "if") {
      return [...loopNames(node.consequent), ...loopNames(node.alternate ?? [])]
    }
    if (node.type === "slot") return loopNames(node.fallback)
    return node.type === "element" ? loopNames(node.children) : []
  })

const codesOf = (component: SourceComponent) => [
  ...component.props.flatMap(({ default: fallback }) => fallback ?? []),
  ...component.derived.map(({ code }) => code),
  ...component.warnings.map(({ code }) => code),
  ...(component.provide?.value.map(({ code }) => code) ?? []),
  ...codesIn(component.tree),
]

export const topNames = (frontmatter: Frontmatter) => [
  ...frontmatter.props.map(({ local }) => local),
  ...(frontmatter.rest === undefined ? [] : [frontmatter.rest]),
  ...frontmatter.derived.map(({ name }) => name),
  ...frontmatter.reads.map(({ name }) => name),
  ...frontmatter.trimmedSlots.map(({ local }) => local),
  ...importedNames(frontmatter.imports),
  ...frontmatter.components.map(({ local }) => local),
]

export const localsOf = (component: SourceComponent): Locals => ({
  nested: new Set([
    ...loopNames(component.tree),
    ...codesOf(component).flatMap((code) => [...bindingsIn(code)]),
  ]),
  top: new Set(topNames(component)),
})

const isEmpty = ({ nested, top }: Renames) => nested.size + top.size === 0

export const renamed = (
  component: SourceComponent,
  renames: Renames,
): SourceComponent => {
  if (isEmpty(renames)) return component
  const { nested, top } = renames
  const local = (name: string) => top.get(name) ?? name
  const value = (code: string, names = top) => withNames(code, names, nested)
  const refs = new Map<ComponentRef, ComponentRef>(
    component.components.map((entry) => [
      entry,
      { ...entry, local: local(entry.local) },
    ]),
  )
  const elements = new Map<TreeElement, TreeElement>()
  const attribute = (item: TreeAttribute, names: Names): TreeAttribute => {
    if (!("code" in item)) return item
    const code = value(item.code, names)
    return item.kind === "spread" && item.condition !== undefined
      ? { ...item, code, condition: value(item.condition, names) }
      : { ...item, code }
  }
  const element = (node: TreeElement, names: Names) => {
    const copy: TreeElement = {
      ...node,
      attributes: node.attributes.map((item) => attribute(item, names)),
      children: tree(node.children, names),
      component: node.component && refs.get(node.component),
      tag:
        node.component || node.variable
          ? (names.get(node.tag) ?? node.tag)
          : node.tag,
    }
    elements.set(node, copy)
    return copy
  }
  const tree = (nodes: readonly TreeNode[], names: Names): TreeNode[] =>
    nodes.map((node) => {
      if (node.type === "expression") {
        return { ...node, code: value(node.code, names) }
      }
      if (node.type === "if") {
        return {
          ...node,
          alternate: node.alternate && tree(node.alternate, names),
          consequent: tree(node.consequent, names),
          test: value(node.test, names),
        }
      }
      if (node.type === "slot") {
        return { ...node, fallback: tree(node.fallback, names) }
      }
      if (node.type === "element") return element(node, names)
      if (node.type !== "each") return node
      const inner = new Map([
        ...names,
        ...[...nested].filter(([name]) => node.declares.includes(name)),
      ])
      const own = (name: string) => inner.get(name) ?? name
      return {
        ...node,
        children: tree(node.children, inner),
        consts: node.consts.map((entry) => ({
          ...entry,
          code: value(entry.code, inner),
          name: own(entry.name),
        })),
        declares: node.declares.map(own),
        index: own(node.index),
        item: withParameterNames(node.item, inner),
        key: value(node.key, inner),
        list: value(node.list, names),
        row: elements.get(node.row) ?? node.row,
      }
    })
  const roots = tree(component.tree, top)
  return {
    ...component,
    components: component.components.map((entry) => refs.get(entry)!),
    derived: component.derived.map((entry) => ({
      ...entry,
      code: value(entry.code),
      name: local(entry.name),
    })),
    ids: {
      bases: new Map(
        [...component.ids.bases].map(([call, base]) => [
          local(call),
          local(base),
        ]),
      ),
      generated:
        component.ids.generated === undefined
          ? undefined
          : local(component.ids.generated),
      prefixes: new Set([...component.ids.prefixes].map(local)),
    },
    imports: component.imports.map(({ module, names }) => ({
      module,
      names: names.map((entry) => ({ ...entry, local: local(entry.local) })),
    })),
    props: component.props.map((entry) => ({
      ...entry,
      default: entry.default === undefined ? undefined : value(entry.default),
      local: local(entry.local),
    })),
    provide: component.provide && {
      ...component.provide,
      value: component.provide.value.map((entry) => ({
        ...entry,
        code: value(entry.code),
      })),
    },
    reads: component.reads.map((entry) => ({
      ...entry,
      name: local(entry.name),
    })),
    rest: component.rest === undefined ? undefined : local(component.rest),
    rootElements: component.rootElements.map((node) => elements.get(node)!),
    tree: roots,
    trimmedSlots: component.trimmedSlots.map((entry) => ({
      ...entry,
      local: local(entry.local),
    })),
    variableTags: component.variableTags.map(local),
    warnings: component.warnings.map((entry) => ({
      ...entry,
      code: value(entry.code),
    })),
  }
}

export const slotLocal = (
  { slotLocals }: { slotLocals: Names },
  slot: string,
) => {
  const prop = slotProp(slot)
  return slotLocals.get(prop) ?? prop
}

const clashesOf = (
  framework: HydratedFrameworkId,
  { locals, props, slotLocals, slots }: Named,
  { bound, enclosing, reads }: PortNames,
) => {
  const known = new Set(bound)
  const within = new Set(enclosing)
  const twice = new Set(
    bound.filter((name, index) => bound.indexOf(name) !== index),
  )
  const reserved = RESERVED[framework]
  const aliased = props.filter(
    ({ local, prop }) => local !== prop && reads.includes(prop),
  )
  const wanted = new Set(aliased.map(({ prop }) => prop))
  const top = [...locals.top].filter(
    (name) =>
      twice.has(name) ||
      wanted.has(name) ||
      (known.has(name) && (within.has(name) || reserved?.top.test(name))),
  )
  const nested = [...locals.nested].filter(
    (name) =>
      !top.includes(name) &&
      (known.has(name) ||
        wanted.has(name) ||
        within.has(name) ||
        reserved?.nested.test(name)),
  )
  const others = [...twice].filter((name) => !locals.top.has(name))
  const slotNames = new Set(
    slots.map((slot) => slotLocal({ slotLocals }, slot)),
  )
  return {
    aliased: aliased.map(({ local, prop }) => [local, prop] as const),
    nested,
    others: others.filter((name) => !slotNames.has(name)),
    slots: others.filter((name) => slotNames.has(name)),
    top,
  }
}

const suffixOf = (component: SourceComponent, name: string) =>
  component.props.some(({ local }) => local === name)
    ? "Prop"
    : component.components.some(({ local }) => local === name)
      ? "Component"
      : "Value"

export const withFreeNames = async <
  Known extends Named & SourceComponent,
  Port extends PortNames,
>(
  framework: HydratedFrameworkId,
  component: Known,
  emit: (component: Known) => Port,
  reread: (renames: Renames) => Promise<Known>,
) => {
  let known = component
  let renames = NO_RENAMES
  const seen = new Set([
    ...component.locals.nested,
    ...component.locals.top,
    ...component.slots.map((slot) => slotProp(slot)),
    ...codesOf(component).flatMap((code) => [...identifiersIn(code)]),
  ])
  const fresh = (names: readonly string[], suffix: (name: string) => string) =>
    names.map((name) => {
      const chosen = freeName(
        [`${name.replace(/^\$+/, "")}${suffix(name)}`],
        (free) => !seen.has(free),
      )
      seen.add(chosen)
      return [name, chosen] as const
    })
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const port = emit(known)
    const { aliased, ...clashes } = clashesOf(framework, known, port)
    const { nested, others, slots, top } = clashes
    const found = [aliased, ...Object.values(clashes)]
    if (found.every(({ length }) => length === 0)) return port
    for (const name of [...port.bound, ...port.enclosing]) seen.add(name)
    renames = {
      avoid: new Set([...renames.avoid, ...others]),
      nested: new Map([...renames.nested, ...fresh(nested, () => "Item")]),
      slots: new Map([...renames.slots, ...fresh(slots, () => "Slot")]),
      top: new Map([
        ...renames.top,
        ...fresh(top, (name) => suffixOf(known, name)),
        ...aliased,
      ]),
    }
    known = await reread(renames)
  }
  throw new Error(
    `The ${framework} port of ${component.file} binds a name twice, whatever the names in the Astro file`,
  )
}
