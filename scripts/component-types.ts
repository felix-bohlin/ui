import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import type { HydratedFrameworkId } from "../src/utils/framework.js"
import type { Meaning } from "./component-meaning.ts"
import { bindingOf } from "./component-models.ts"
import {
  REACT_ATTRIBUTE_NAMES,
  attributeValuesOf,
  propsOf,
  reactAttributeName,
  type TypeSources,
} from "./example-react-props.ts"
import {
  at,
  byName,
  containsKind,
  positionOf,
  propKey,
  root,
  unsupported,
} from "./component-shared.ts"
import { isArrayType, sourceOf, unionMembers } from "./component-values.ts"

type Imported = { evented: boolean; link?: string; slotted: boolean }

type Dialect = {
  attributeKey: (element: string, key: string) => string
  element: (element: string) => string
  elementImport: (imported: Imported) => string
  event: (event: string) => string
  eventHandler: (target: string, event: string) => string
  link?: string
  omitsDeclared: boolean
  renames: boolean
  slot: string
}

type Alias = ReturnType<typeof typeAliases>[number]

export type Types = ReturnType<typeof readTypes>

type TypedComponent = Pick<
  Meaning,
  | "elementTag"
  | "file"
  | "model"
  | "name"
  | "props"
  | "provide"
  | "rootElements"
  | "slots"
>

type ElementRef = {
  element: string
  keys: string[]
  node: ts.TypeNode
  omittable: boolean
  others?: string[]
}

type OmittedBase = ts.TypeReferenceNode & {
  typeArguments: ts.NodeArray<ts.TypeNode>
}

type TypedProperty = ts.PropertySignature & { type: ts.TypeNode }

type SlotMember = { name: string; string: boolean }

type Edit = { end: number; start: number; text: string }

const camelEvent = (event: string) =>
  `on${event[0].toUpperCase()}${event.slice(1)}`

const lowerEvent = (event: string) => `on${event}`

const sameKey = (_element: string, key: string) => key

const TYPE_DIALECTS: Record<Exclude<HydratedFrameworkId, "vue">, Dialect> & {
  vue: Pick<Dialect, "element"> & { link: string }
} = {
  react: {
    attributeKey: (element, key) =>
      reactAttributeName(JSON.parse(element), key),
    element: (element) => `ComponentProps<${element}>`,
    elementImport: ({ link, slotted }) =>
      `import type { ${["ComponentProps", ...(link ? ["ComponentType"] : []), ...(slotted ? ["ReactNode"] : [])].join(", ")} } from "react"${link ? '\nimport type { LinkProps } from "../react"' : ""}`,
    event: camelEvent,
    eventHandler: (_target, event) => handler(`event: ${event}`),
    link: "ComponentType<any>",
    omitsDeclared: false,
    renames: true,
    slot: "ReactNode",
  },
  solid: {
    attributeKey: sameKey,
    element: (element) => `ComponentProps<${element}>`,
    elementImport: ({ evented, link, slotted }) =>
      `import type { ${["ComponentProps", ...(evented || slotted ? ["JSX"] : [])].join(", ")} } from "@solidjs/web"${link ? '\nimport type { Component } from "solid-js"\nimport type { LinkProps } from "../solid"' : ""}`,
    event: camelEvent,
    eventHandler: (target, event) =>
      `JSX.EventHandlerUnion<${target}, ${event}> | undefined`,
    link: "Component<any>",
    omitsDeclared: true,
    renames: false,
    slot: "JSX.Element",
  },
  svelte: {
    attributeKey: sameKey,
    element: (element) => `SvelteHTMLElements[${element}]`,
    elementImport: ({ slotted }) =>
      `import type { SvelteHTMLElements } from "svelte/elements"${slotted ? '\nimport type { Snippet } from "svelte"' : ""}`,
    event: lowerEvent,
    eventHandler: (_target, event) => handler(`event: ${event}`),
    link: undefined,
    omitsDeclared: false,
    renames: false,
    slot: "Snippet",
  },
  vue: {
    element: (element) => `IntrinsicElementAttributes[${element}]`,
    link: "Component",
  },
}

const UNBOUND = {
  file: "",
  name: "",
  provide: undefined,
  rootElements: [],
}

const isReference = (
  node: ts.Node,
  name: string,
): node is ts.TypeReferenceNode =>
  ts.isTypeReferenceNode(node) && node.typeName.getText() === name

const elementRef = (node: ts.Node) =>
  isReference(node, "HTMLAttributes") &&
  node.typeArguments?.length === 1 &&
  ts.isLiteralTypeNode(node.typeArguments[0]) &&
  ts.isStringLiteral(node.typeArguments[0].literal)
    ? { element: node.typeArguments[0].literal.getText(), node }
    : undefined

const literalKeys = (node: ts.TypeNode): string[] =>
  ts.isUnionTypeNode(node)
    ? node.types.flatMap(literalKeys)
    : ts.isParenthesizedTypeNode(node)
      ? literalKeys(node.type)
      : ts.isLiteralTypeNode(node) && ts.isStringLiteral(node.literal)
        ? [node.literal.text]
        : []

const otherKeys = (node: ts.TypeNode): string[] =>
  ts.isUnionTypeNode(node)
    ? node.types.flatMap(otherKeys)
    : ts.isParenthesizedTypeNode(node)
      ? otherKeys(node.type)
      : ts.isLiteralTypeNode(node) && ts.isStringLiteral(node.literal)
        ? []
        : [node.getText()]

const elementRefs = (node: ts.Node) => {
  const refs: ElementRef[] = []
  const visit = (child: ts.Node) => {
    const omitted =
      isReference(child, "Omit") && child.typeArguments?.length === 2
        ? elementRef(child.typeArguments[0])
        : undefined
    if (omitted && isReference(child, "Omit") && child.typeArguments) {
      refs.push({
        element: omitted.element,
        keys: literalKeys(child.typeArguments[1]),
        node: child,
        omittable: true,
        others: otherKeys(child.typeArguments[1]),
      })
      return
    }
    const ref = elementRef(child)
    if (ref) {
      refs.push({
        element: ref.element,
        keys: [],
        node: ref.node,
        omittable:
          !ts.isTypeReferenceNode(ref.node.parent) &&
          !ts.isIndexedAccessTypeNode(ref.node.parent),
      })
      return
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return refs
}

const elementsOf = (node: ts.Node) => [
  ...new Set(
    elementRefs(node).map(({ element }) => JSON.parse(element) as string),
  ),
]

const hasElement = (node: ts.Node) => elementRefs(node).length > 0

const joinedElements = (node: ts.Node): string[] | undefined => {
  if (ts.isIntersectionTypeNode(node)) {
    const elements = [
      ...new Set(
        node.types.filter((part) => !isUnion(part)).flatMap(elementsOf),
      ),
    ]
    if (elements.length > 1) return elements
  }
  let found: string[] | undefined
  ts.forEachChild(node, (child) => {
    found ??= joinedElements(child)
  })
  return found
}

const baseRef = (node: ts.Node, name: string) =>
  ts.isTypeReferenceNode(node) &&
  ts.isQualifiedName(node.typeName) &&
  node.typeName.left.getText() === "Base" &&
  node.typeName.right.text === name

const omitsBase = (node: ts.Node, name: string): node is OmittedBase =>
  isReference(node, "Omit") &&
  node.typeArguments?.length === 2 &&
  baseRef(node.typeArguments[0], name) &&
  otherKeys(node.typeArguments[1]).length === 0

const members = (node: ts.TypeNode): readonly ts.TypeNode[] =>
  ts.isIntersectionTypeNode(node)
    ? node.types
    : ts.isParenthesizedTypeNode(node)
      ? members(node.type)
      : [node]

const declaresProperty = (node: ts.Node, name: string) =>
  containsKind(
    node,
    (child) => ts.isPropertySignature(child) && child.name.getText() === name,
  )

const spliced = (text: string, edits: readonly Edit[]) =>
  edits
    .toSorted((a, b) => b.start - a.start)
    .reduce(
      (out, { end, start, text: replacement }) =>
        `${out.slice(0, start)}${replacement}${out.slice(end)}`,
      text,
    )

const replacing = (node: ts.Node, text: string) => ({
  end: node.end,
  start: node.getStart(),
  text,
})

const appending = (node: ts.Node, text: string) => ({
  end: node.end,
  start: node.end,
  text,
})

const definedMembers = (type: ts.TypeNode) =>
  (ts.isUnionTypeNode(type) ? type.types : [type])
    .filter((member) => member.kind !== ts.SyntaxKind.UndefinedKeyword)
    .map((member) => member.getText())

const orUndefined = (type: string) =>
  /(?:^|\|)\s*undefined$/.test(type) ? type : `${type} | undefined`

const handler = (parameter: string) => `((${parameter}) => void) | undefined`

const keyTypes = (
  node: ts.Node,
  key: string,
  aliases: readonly ts.TypeAliasDeclaration[],
) => {
  const types: ts.TypeNode[] = []
  const visit = (child: ts.Node) => {
    if (
      ts.isPropertySignature(child) &&
      child.name.getText().replace(/^["']|["']$/g, "") === key
    ) {
      if (child.type) types.push(child.type)
      return
    }
    if (
      ts.isTypeReferenceNode(child) &&
      aliases.some((alias) => alias.name.text === child.typeName.getText())
    ) {
      visit(
        aliases.find((alias) => alias.name.text === child.typeName.getText())!
          .type,
      )
      return
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return types
}

const holds = (
  values: NonNullable<ReturnType<typeof attributeValuesOf>>,
  node: ts.TypeNode,
): boolean => {
  if (ts.isParenthesizedTypeNode(node)) return holds(values, node.type)
  if (ts.isUnionTypeNode(node)) {
    return node.types.every((type) => holds(values, type))
  }
  if (
    node.kind === ts.SyntaxKind.NeverKeyword ||
    node.kind === ts.SyntaxKind.UndefinedKeyword
  ) {
    return true
  }
  if (node.kind === ts.SyntaxKind.BooleanKeyword) {
    return values.wide.has("boolean")
  }
  if (node.kind === ts.SyntaxKind.StringKeyword)
    return values.wide.has("string")
  if (node.kind === ts.SyntaxKind.NumberKeyword)
    return values.wide.has("number")
  if (ts.isLiteralTypeNode(node)) {
    const { literal } = node
    if (ts.isStringLiteral(literal)) {
      return values.wide.has("string") || values.literals.has(literal.text)
    }
    if (ts.isNumericLiteral(literal)) {
      return (
        values.wide.has("number") || values.literals.has(Number(literal.text))
      )
    }
    if (literal.kind === ts.SyntaxKind.TrueKeyword) {
      return values.literals.has(true)
    }
    if (literal.kind === ts.SyntaxKind.FalseKeyword) {
      return values.literals.has(false)
    }
  }
  return false
}

const declaredAttributes = (
  element: string,
  keys: readonly string[],
  base: ts.TypeNode,
  aliases: readonly ts.TypeAliasDeclaration[],
) => {
  const tag: string = JSON.parse(element)
  const attributes = propsOf("solid", tag, false)
  return attributes
    ? keys.filter((key) => {
        if (!attributes.has(key)) return false
        const values = attributeValuesOf("solid", tag, key)
        return (
          !values ||
          !keyTypes(base, key, aliases).every((type) => holds(values, type))
        )
      })
    : []
}

const omitted = (
  framework: Exclude<HydratedFrameworkId, "vue">,
  element: string,
  keys: readonly string[],
  others: readonly string[] = [],
) =>
  keys.length || others.length
    ? `Omit<${TYPE_DIALECTS[framework].element(element)}, ${[
        ...[
          ...new Set(
            keys.map((key) =>
              TYPE_DIALECTS[framework].attributeKey(element, key),
            ),
          ),
        ]
          .map((key) => JSON.stringify(key))
          .toSorted(),
        ...others,
      ].join(" | ")}>`
    : TYPE_DIALECTS[framework].element(element)

const typeAliases = (source: ts.SourceFile) =>
  source.statements.filter(ts.isTypeAliasDeclaration).map((statement) => ({
    name: statement.name.text,
    node: statement,
    text: statement.getText(),
    typeParameters: statement.typeParameters?.length ?? 0,
  }))

const objectKeys = (node: ts.TypeNode): string[] =>
  ts.isTypeLiteralNode(node)
    ? node.members.map((member) => member.name!.getText())
    : ts.isIntersectionTypeNode(node)
      ? node.types.flatMap(objectKeys)
      : ts.isParenthesizedTypeNode(node)
        ? objectKeys(node.type)
        : []

const isUnion = (node: ts.TypeNode): boolean =>
  ts.isUnionTypeNode(node) ||
  (ts.isParenthesizedTypeNode(node) && isUnion(node.type)) ||
  (ts.isIntersectionTypeNode(node) && node.types.some(isUnion))

const typeKeys = (
  node: ts.TypeNode,
  aliases: readonly ts.TypeAliasDeclaration[],
): string[] =>
  ts.isIntersectionTypeNode(node)
    ? node.types.flatMap((type) => typeKeys(type, aliases))
    : ts.isUnionTypeNode(node)
      ? node.types
          .map((type) => typeKeys(type, aliases))
          .reduce((shared, keys) => shared.filter((key) => keys.includes(key)))
      : ts.isParenthesizedTypeNode(node)
        ? typeKeys(node.type, aliases)
        : ts.isTypeReferenceNode(node) &&
            aliases.some((alias) => alias.name.text === node.typeName.getText())
          ? typeKeys(
              aliases.find(
                (alias) => alias.name.text === node.typeName.getText(),
              )!.type,
              aliases,
            )
          : objectKeys(node)

const requiredKey = (
  node: ts.Node,
  key: string,
  aliases: readonly ts.TypeAliasDeclaration[],
) => {
  let required = false
  const visit = (child: ts.Node) => {
    if (
      ts.isPropertySignature(child) &&
      child.name.getText().replace(/^["']|["']$/g, "") === key
    ) {
      required ||= !child.questionToken
      return
    }
    if (
      ts.isTypeReferenceNode(child) &&
      aliases.some((alias) => alias.name.text === child.typeName.getText())
    ) {
      visit(
        aliases.find((alias) => alias.name.text === child.typeName.getText())!
          .type,
      )
      return
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return required
}

const attributeKeys = (
  node: ts.Node,
  aliases: readonly ts.TypeAliasDeclaration[],
) => {
  const keys = new Set<string>()
  const visit = (child: ts.Node) => {
    if (
      ts.isPropertySignature(child) &&
      ts.isStringLiteral(child.name) &&
      child.name.text.includes("-")
    ) {
      keys.add(child.name.text)
    }
    if (ts.isTypeReferenceNode(child)) {
      const alias = aliases.find(
        (entry) => entry.name.text === child.typeName.getText(),
      )
      if (alias) visit(alias.type)
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return [...keys].toSorted()
}

const mentions = (node: ts.Node, parameter: string) =>
  containsKind(node, (child) => isReference(child, parameter))

const isStringTyped = (node: ts.Node) =>
  containsKind(node, (child) => child.kind === ts.SyntaxKind.StringKeyword)

const slotMembers = (node: ts.TypeNode, parameter: string): SlotMember[] =>
  ts.isTypeLiteralNode(node)
    ? node.members.flatMap((member) =>
        ts.isPropertySignature(member) &&
        member.type &&
        mentions(member.type, parameter)
          ? [
              {
                name: member.name.getText(),
                string: isStringTyped(member.type),
              },
            ]
          : [],
      )
    : ts.isUnionTypeNode(node) ||
        ts.isIntersectionTypeNode(node) ||
        ts.isParenthesizedTypeNode(node)
      ? [
          ...new Map(
            (ts.isParenthesizedTypeNode(node) ? [node.type] : node.types)
              .flatMap((type) => slotMembers(type, parameter))
              .map((member) => [member.name, member] as const),
          ).values(),
        ]
      : []

export const eventProp = (
  framework: Exclude<HydratedFrameworkId, "vue">,
  event: string,
) => TYPE_DIALECTS[framework].event(event)

const eventsTypeOf = (name: string) =>
  name === "Props" ? "Events" : name.replace(/Props$/, "Events")

export const emitsTypeOf = (name: string) =>
  name === "Props" ? "Emits" : name.replace(/Props$/, "Emits")

const eventNames = (alias: ts.TypeAliasDeclaration, file: string) => {
  if (!ts.isTypeLiteralNode(alias.type)) {
    throw unsupported(
      "BC603",
      at(file, positionOf(alias)),
      `the type ${alias.name.text}, which isn't an object type`,
      "list each event the root element fires with the type of its event object: `{ dismiss: Event }`",
    )
  }
  return alias.type.members.map((member) => {
    const name = member.name?.getText() ?? ""
    if (
      !ts.isPropertySignature(member) ||
      !member.type ||
      member.questionToken ||
      !/^[a-z]+$/.test(name)
    ) {
      throw unsupported(
        "BC603",
        at(file, positionOf(member)),
        `the event ${name || member.getText()} in ${alias.name.text}`,
        "name each event the root element fires in lowercase letters, with the type of its event object: `dismiss: Event`",
      )
    }
    return name
  })
}

const slotsTypeOf = (name: string) =>
  name === "Props" ? "Slots" : name.replace(/Props$/, "Slots")

const propsTypeOf = (types: { folder: string }, name: string) =>
  name === types.folder ? "Props" : `${name}Props`

export const readTypes = (folder: string, given: TypeSources = {}) => {
  const { astro, base } = given
  const astroSource = astro === undefined ? undefined : sourceOf(astro)
  const baseSource = base === undefined ? undefined : sourceOf(base)
  return {
    aliases: astroSource ? typeAliases(astroSource) : [],
    astro: astroSource,
    baseAliases: baseSource?.statements.filter(ts.isTypeAliasDeclaration) ?? [],
    baseFile: `packages/opui/components/${folder}/types.ts`,
    file: `packages/opui/components/${folder}/types.astro.ts`,
    folder,
    given: given as TypeSources | undefined,
  }
}

export const folderTypes = (folder: string): Types => {
  const read = (name: string) => {
    const path = join(root, "packages/opui/components", folder, name)
    return existsSync(path) ? readFileSync(path, "utf8") : undefined
  }
  const sources = { astro: read("types.astro.ts"), base: read("types.ts") }
  return { ...readTypes(folder, sources), given: undefined }
}

const baseAliasOf = (types: Types, name: string) =>
  types.baseAliases.find((alias) => alias.name.text === name)

const keysOf = (types: Types, name: string) => {
  const alias = baseAliasOf(types, name)
  return alias ? typeKeys(alias.type, types.baseAliases) : []
}

const eventsOf = (types: Types, propsName: string) => {
  const alias = baseAliasOf(types, eventsTypeOf(propsName))
  return alias ? eventNames(alias, types.baseFile) : []
}

const slotMembersOf = (types: Types, propsName: string) => {
  const alias = baseAliasOf(types, slotsTypeOf(propsName))
  return alias
    ? slotMembers(alias.type, alias.typeParameters?.[0]?.name.text ?? "S")
    : []
}

const linkedBaseNames = (baseAliases: readonly ts.TypeAliasDeclaration[]) =>
  new Set(
    baseAliases
      .filter((alias) =>
        alias.typeParameters?.some(
          (parameter) => parameter.name.text === "Link",
        ),
      )
      .map((alias) => alias.name.text),
  )

const referencesBase = (node: ts.Node, names: ReadonlySet<string>) =>
  containsKind(
    node,
    (child) =>
      ts.isQualifiedName(child) &&
      child.left.getText() === "Base" &&
      names.has(child.right.text),
  )

const referencesAlias = (node: ts.Node, names: ReadonlySet<string>) =>
  containsKind(
    node,
    (child) =>
      ts.isTypeReferenceNode(child) &&
      ts.isIdentifier(child.typeName) &&
      names.has(child.typeName.text),
  )

const genericAliasesOf = ({ aliases, baseAliases }: Types) => {
  const linked = linkedBaseNames(baseAliases)
  const generic = new Set(
    aliases
      .filter(({ node }) => referencesBase(node.type, linked))
      .map(({ name }) => name),
  )
  let grew = true
  while (grew) {
    grew = false
    for (const { name, node } of aliases) {
      if (!generic.has(name) && referencesAlias(node.type, generic)) {
        generic.add(name)
        grew = true
      }
    }
  }
  return generic
}

export const typeFactsOf = (
  types: Types,
  name: string,
  { propsType, slots }: { propsType: string; slots: readonly string[] },
) => {
  const propsName = propsTypeOf(types, name)
  const alias = types.aliases.find((entry) => entry.name === propsType)
  const elements = alias ? elementsOf(alias.node.type) : []
  return {
    baseProps: keysOf(types, propsName),
    element: elements.length === 1 ? elements[0] : undefined,
    events: eventsOf(types, propsName),
    folderSlots: !!baseAliasOf(types, "Slots"),
    linked: genericAliasesOf(types).has(propsType),
    stringTypedSlots: slotMembersOf(types, propsName)
      .filter((member) => member.string)
      .map((member) => member.name)
      .filter((key) => slots.some((slot) => slotProp(slot) === key)),
  }
}

export const toTypes = (
  types: Types,
  components: readonly TypedComponent[],
) => {
  const { aliases, baseAliases, baseFile: baseFileName, file, folder } = types
  const componentNamed = (name: string) =>
    components.find((component) => component.name === name)
  const modelOf = (name: string) => {
    const model = componentNamed(name)?.model
    return model?.refusal ? undefined : model
  }
  const bindingNamed = (name: string) =>
    bindingOf(componentNamed(name) ?? UNBOUND)
  const source = types.astro
  const importOf = (specifier: string) =>
    source?.statements
      .filter(ts.isImportDeclaration)
      .filter(
        ({ moduleSpecifier }) =>
          (moduleSpecifier as ts.StringLiteral).text === specifier,
      ) ?? []
  const baseImport = importOf("./types").find(
    ({ importClause }) =>
      importClause?.namedBindings &&
      ts.isNamespaceImport(importClause.namedBindings) &&
      importClause.namedBindings.name.text === "Base",
  )
  if (!source || !baseImport) {
    throw unsupported("BC601", file, "a types.astro.ts without the Base import")
  }
  const [elementImport] = importOf("astro/types")
  const slotTypes = new Map(
    baseAliases
      .filter(({ name }) => name.text.endsWith("Slots"))
      .map((alias) => [alias.name.text, alias] as const),
  )
  const linked = linkedBaseNames(baseAliases)
  const generic = genericAliasesOf(types)
  for (const alias of baseAliases) {
    const parameter = alias.typeParameters?.find(
      (entry) => entry.name.text === "Link",
    )
    if (parameter && parameter.default?.kind !== ts.SyntaxKind.NeverKeyword) {
      throw unsupported(
        "BC607",
        at(baseFileName, positionOf(parameter)),
        `the type parameter Link of ${alias.name.text} without the default never`,
        "write `Link = never`: Astro and Svelte take element names only, and React, Solid and Vue pass their link component type",
      )
    }
  }
  const linksBase = (node: ts.Node) => referencesBase(node, linked)
  const takesLink = (node: ts.Node): node is TypedProperty =>
    ts.isPropertySignature(node) &&
    node.name.getText() === "as" &&
    !!node.type &&
    literalKeys(node.type).includes("a")
  const componentOf = (name: string) =>
    name === "Props" ? folder : name.replace(/Props$/, "")
  for (const alias of aliases) {
    if (!hasElement(alias.node.type)) {
      throw unsupported(
        "BC602",
        at(file, positionOf(alias.node)),
        `the type ${alias.name}`,
      )
    }
    const joined = joinedElements(alias.node.type)
    if (joined) {
      throw unsupported(
        "BC608",
        at(file, positionOf(alias.node)),
        `the type ${alias.name}, which joins the attributes of ${joined.join(" and ")} with &`,
        "write a union with one element per member, as Button does",
      )
    }
  }
  const propsAliases = aliases.filter(({ name }) => name.endsWith("Props"))
  const eventTypes = baseAliases.filter(({ name }) =>
    name.text.endsWith("Events"),
  )
  for (const eventsAlias of eventTypes) {
    const eventsName = eventsAlias.name.text
    if (!propsAliases.some(({ name }) => eventsTypeOf(name) === eventsName)) {
      throw unsupported(
        "BC603",
        at(baseFileName, positionOf(eventsAlias)),
        `the type ${eventsName}, which names no props type in types.astro.ts`,
        "name it after the props it belongs to: Events for Props, <Root><Part>Events for <Root><Part>Props",
      )
    }
  }
  const slotted = propsAliases.filter(({ name }) =>
    slotTypes.has(slotsTypeOf(name)),
  )
  const slotsAt = (name: string) =>
    at(baseFileName, positionOf(baseAliasOf(types, slotsTypeOf(name))!))
  for (const { name } of slotted) {
    const members = slotMembersOf(types, name)
    const slotKeys = members.map((member) => member.name)
    if (slotKeys.length === 0) {
      throw unsupported(
        "BC604",
        slotsAt(name),
        `the type ${slotsTypeOf(name)}, which names no slot`,
      )
    }
    const overlap = members
      .filter((member) => !member.string)
      .map((member) => member.name)
      .filter((key) => keysOf(types, name).includes(key))
    if (overlap.length > 0) {
      throw unsupported(
        "BC604",
        slotsAt(name),
        `a prop and a slot both named ${overlap.join(", ")}`,
      )
    }
    const astroSlots = componentNamed(componentOf(name))?.slots ?? []
    const pureSlots = members
      .filter((member) => !member.string)
      .map((member) => member.name)
      .filter((key) => !astroSlots.some((slot) => slotProp(slot) === key))
    if (pureSlots.some((key) => /[A-Z]/.test(key))) {
      throw unsupported(
        "BC604",
        slotsAt(name),
        `the slot ${pureSlots.find((key) => /[A-Z]/.test(key))}, whose Vue name is kebab-case`,
      )
    }
  }
  const stringSlotKeys = (name: string) =>
    slotMembersOf(types, name)
      .filter((member) => member.string)
      .map((member) => member.name)
      .toSorted(byName)
  const reactRenamed = (name: string) =>
    keysOf(types, name)
      .filter((key) => key !== "class" && REACT_ATTRIBUTE_NAMES[key])
      .toSorted(byName)
  const withoutHelper = (framework: Exclude<HydratedFrameworkId, "vue">) =>
    propsAliases.some(
      ({ name }) =>
        stringSlotKeys(name).some((key) => keysOf(types, name).includes(key)) ||
        (TYPE_DIALECTS[framework].renames && reactRenamed(name).length > 0),
    )
      ? "\n\ntype Without<T, K extends PropertyKey> = T extends unknown\n  ? Omit<T, K>\n  : never"
      : ""
  const linking = aliases.some(({ node }) => linksBase(node.type))
  const typed = (framework: Exclude<HydratedFrameworkId, "vue">) => {
    const dialect = TYPE_DIALECTS[framework]
    const link = linking ? dialect.link : undefined
    const edits = [
      replacing(
        elementImport,
        `${dialect.elementImport({ evented: propsAliases.some(({ name }) => eventsOf(types, name).length > 0), link, slotted: slotted.length > 0 })}${withoutHelper(framework)}`,
      ),
    ]
    for (const alias of aliases) {
      const { name } = alias
      const type = alias.node.type
      const isGeneric = !!link && generic.has(name)
      const linkType = isGeneric ? "Link" : link
      const component = componentOf(name)
      const isProps = name.endsWith("Props")
      const model = isProps ? modelOf(component) : undefined
      const slots = isProps ? componentNamed(component)?.slots : undefined
      const strings = isProps ? stringSlotKeys(name) : []
      const tag = isProps ? componentNamed(component)?.elementTag : undefined
      const known = keysOf(types, name)
      const bound = isProps
        ? bindingNamed(component)[framework].props
        : undefined
      const extras = (bound?.bound ?? [])
        .filter(
          ({ prop }) => !known.includes(prop) && !declaresProperty(type, prop),
        )
        .toSorted((a, b) => byName(a.prop, b.prop))
      const callbacks = ["defaultValue", "onValueChange"].every((prop) =>
        bound?.added.includes(prop),
      )
      const valued = callbacks ? model : undefined
      const events = isProps ? eventsOf(types, name) : []
      const omit = [
        ...(slots && !slots.includes("default") ? ["children"] : []),
        ...extras.map(({ prop }) => prop),
        ...(callbacks ? ["defaultValue"] : []),
        ...(tag ? events.map((event) => eventProp(framework, event)) : []),
      ]
      const base = baseAliasOf(types, name)
      for (const ref of elementRefs(type)) {
        edits.push(
          replacing(
            ref.node,
            omitted(
              framework,
              tag ? JSON.stringify(tag) : ref.element,
              ref.omittable
                ? [
                    ...ref.keys,
                    ...omit,
                    ...(dialect.omitsDeclared &&
                    base &&
                    !ref.others?.includes(`keyof Base.${name}`)
                      ? declaredAttributes(
                          tag ? JSON.stringify(tag) : ref.element,
                          known,
                          base.type,
                          types.baseAliases,
                        )
                      : []),
                  ]
                : ref.keys,
              ref.others,
            ),
          ),
        )
      }
      const tied: ts.TypeLiteralNode[] = []
      if (valued) {
        const visit = (node: ts.Node) => {
          if (ts.isTypeLiteralNode(node)) {
            const member = node.members
              .filter(ts.isPropertySignature)
              .find(
                (entry) => entry.type && entry.name.getText() === valued.prop,
              )
            if (member?.type) {
              tied.push(node)
              const valueType = definedMembers(member.type).join(" | ")
              edits.push(
                replacing(
                  node,
                  `{ ${[
                    ...node.members
                      .filter((entry) => entry !== member)
                      .map((entry) => entry.getText().replace(/[;,]$/, "")),
                    `defaultValue?: ${valueType} | undefined`,
                    `onValueChange?: ${handler(`value: ${valued.reported ?? valueType}`)}`,
                    `${valued.prop}?: ${valueType} | undefined`,
                  ]
                    .toSorted(byName)
                    .join("; ")} }`,
                ),
              )
              return
            }
          }
          ts.forEachChild(node, visit)
        }
        visit(type)
      }
      if (link && linksBase(type)) {
        const visit = (node: ts.Node) => {
          if (takesLink(node)) {
            if (tied.length > 0) {
              throw unsupported(
                "BC607",
                at(file, positionOf(node)),
                `the type ${name}, whose as takes a link component next to a model`,
              )
            }
            edits.push(
              replacing(
                node.type,
                [...definedMembers(node.type), linkType, "undefined"].join(
                  " | ",
                ),
              ),
            )
            return
          }
          ts.forEachChild(node, visit)
        }
        visit(type)
      }
      const baseParts: ts.TypeNode[] = []
      const collect = (node: ts.Node) => {
        if (ts.isIntersectionTypeNode(node)) {
          node.types.forEach((part, index) => {
            if (
              (baseRef(part, name) || omitsBase(part, name)) &&
              index < node.types.length - 1
            ) {
              baseParts.push(part)
            }
          })
        }
        ts.forEachChild(node, collect)
      }
      collect(type)
      if (events.length > 0 && baseParts.length === 0) {
        throw unsupported(
          "BC603",
          at(file, positionOf(type)),
          `the type ${name}, which has ${eventsTypeOf(name)} but no Base.${name} to join them to`,
          `start it with Base.${name} &`,
        )
      }
      baseParts.forEach((part) => {
        const withSlots = slotTypes.has(slotsTypeOf(name))
          ? ` & Base.${slotsTypeOf(name)}<${dialect.slot}>`
          : ""
        const target = tag
          ? "HTMLElement"
          : [
              ...new Set(
                elementRefs(type).map(
                  (ref) => `HTMLElementTagNameMap[${ref.element}]`,
                ),
              ),
            ].join(" | ") || "HTMLElement"
        const handlers = events.length
          ? ` & { ${events.map((event) => `${eventProp(framework, event)}?: ${dialect.eventHandler(target, `Base.${eventsTypeOf(name)}[${JSON.stringify(event)}]`)}`).join("; ")} }`
          : ""
        const untied =
          valued && tied.length === 0
            ? ` & { defaultValue?: ${orUndefined(valued.type)}; onValueChange?: ${handler(`value: ${valued.reported ?? valued.type}`)}${declaresProperty(type, valued.prop) || known.includes(valued.prop) ? "" : `; ${valued.prop}?: ${orUndefined(valued.type)}`} }`
            : ""
        const renamed = dialect.renames ? reactRenamed(name) : []
        const omitted = omitsBase(part, name)
          ? literalKeys(part.typeArguments[1])
          : []
        const dropped = [
          ...strings.filter((key) => known.includes(key)),
          ...renamed,
        ].toSorted(byName)
        const baseType = `Base.${name}${link && linked.has(name) ? `<${linkType}>` : ""}`
        const wrapped = dropped.length
          ? `Without<${baseType}, ${[...omitted, ...dropped]
              .toSorted(byName)
              .map((key) => JSON.stringify(key))
              .join(" | ")}>`
          : omitted.length
            ? part.getText().replace(`Base.${name}`, baseType)
            : baseType
        const reactNames = renamed.length
          ? ` & { ${renamed
              .map((key) => {
                const type = `Base.${name}[${JSON.stringify(key)}]`
                return base && requiredKey(base.type, key, baseAliases)
                  ? `${REACT_ATTRIBUTE_NAMES[key]}: ${type}`
                  : `${REACT_ATTRIBUTE_NAMES[key]}?: ${type} | undefined`
              })
              .join("; ")} }`
          : ""
        edits.push(
          replacing(
            part,
            `${wrapped}${reactNames}${withSlots}${handlers}${untied}`,
          ),
        )
      })
      if (extras.length > 0) {
        edits.push(
          appending(
            type,
            ` & { ${extras.map(({ prop, type: bindable }) => `${prop}?: ${orUndefined(bindable)}`).join("; ")} }`,
          ),
        )
      }
      if (isGeneric) {
        const visit = (node: ts.Node) => {
          if (
            ts.isTypeReferenceNode(node) &&
            ts.isIdentifier(node.typeName) &&
            generic.has(node.typeName.text)
          ) {
            edits.push(appending(node.typeName, "<Link>"))
          }
          ts.forEachChild(node, visit)
        }
        visit(type)
        edits.push(
          appending(alias.node.name, `<Link extends ${link} = ${link}>`),
        )
        if (linksBase(type)) {
          edits.push(appending(type, ") & LinkProps<Link>"))
          edits.push({
            end: type.getStart(),
            start: type.getStart(),
            text: "(",
          })
        }
      }
    }
    return spliced(source.text, edits)
  }
  const react = typed("react")
  const solid = typed("solid")
  const svelte = typed("svelte")
  const based = aliases
    .filter(({ name, node }) =>
      containsKind(node.type, (child) => baseRef(child, name)),
    )
    .map(({ name }) => name)
    .toSorted(byName)
  for (const { name: component, slots } of components) {
    const named = slots.filter((slot) => slot !== "default")
    const alias = aliases.find(
      ({ name }) => name === propsTypeOf(types, component),
    )
    const covered = alias
      ? slotMembersOf(types, alias.name).map((member) => member.name)
      : []
    const uncovered = named.filter(
      (slot) => !covered.includes(slot) && !covered.includes(slotProp(slot)),
    )
    if (uncovered.length > 0) {
      throw unsupported(
        "BC604",
        file,
        `the slot ${uncovered[0]} of ${component}, which types.ts has no Slots type for`,
      )
    }
  }
  let usesSlot = false
  const vueSlotTypes = slotted.map(({ name }) => {
    const slotsName = slotsTypeOf(name)
    const component = componentOf(name)
    const hasDefault = (
      componentNamed(component)?.slots ?? ["default"]
    ).includes("default")
    const slotNames = componentNamed(component)?.slots ?? []
    const named = slotMembersOf(types, name)
      .map((member) => member.name)
      .filter((key) => key !== "children")
      .map((key) => slotNames.find((slot) => slotProp(slot) === key) ?? key)
      .toSorted(byName)
    if (named.length > 0) usesSlot = true
    const literal = named.length
      ? `{ ${named.map((key) => `${propKey(key)}?: (() => VNode[]) | undefined`).join("; ")} }`
      : ""
    return `export type ${slotsName} = ${[literal, ...(hasDefault ? ["DefaultSlots"] : [])].filter(Boolean).join(" & ")}`
  })
  const emitting = propsAliases
    .map(({ name }) => name)
    .filter((name) => eventsOf(types, name).length > 0)
  const vueEmits = emitting.map(
    (name) =>
      `export type ${emitsTypeOf(name)} = { ${eventsOf(types, name)
        .map(
          (event) =>
            `${event}: [event: Base${eventsTypeOf(name)}[${JSON.stringify(event)}]]`,
        )
        .join("; ")} }`,
  )
  const imported = [...based, ...emitting.map(eventsTypeOf)]
    .map((name) => `${name} as Base${name}`)
    .toSorted(byName)
  const vueText = (node: ts.Node) => {
    const start = node.getStart()
    const edits: Edit[] = []
    const visit = (child: ts.Node) => {
      if (ts.isQualifiedName(child) && child.left.getText() === "Base") {
        edits.push(
          replacing(
            child,
            `Base${child.right.text}${linked.has(child.right.text) ? `<${TYPE_DIALECTS.vue.link}>` : ""}`,
          ),
        )
        return
      }
      const ref = elementRef(child)
      if (ref) {
        edits.push(replacing(ref.node, TYPE_DIALECTS.vue.element(ref.element)))
        return
      }
      ts.forEachChild(child, visit)
    }
    visit(node)
    return spliced(
      node.getText(),
      edits.map((edit) => ({
        ...edit,
        end: edit.end - start,
        start: edit.start - start,
      })),
    )
  }
  const vueMembers = (alias: Alias) => {
    const { dropped } = bindingNamed(componentOf(alias.name)).vue.props
    const modelOnly = (node: ts.Node) =>
      ts.isTypeLiteralNode(node) &&
      node.members.length > 0 &&
      node.members.every((member) => dropped.includes(member.name!.getText()))
    const kept: string[] = []
    for (const part of members(alias.node.type)) {
      if (ts.isTypeLiteralNode(part) && hasElement(part)) {
        kept.push(vueText(part))
        continue
      }
      if (hasElement(part)) continue
      if (
        modelOnly(part) ||
        (ts.isTypeReferenceNode(part) &&
          part.typeArguments &&
          part.typeArguments.length > 0 &&
          part.typeArguments.every(modelOnly))
      ) {
        continue
      }
      if (ts.isTypeLiteralNode(part)) {
        if (part.members.every((member) => member.name!.getText() === "as")) {
          continue
        }
        kept.push(part.getText())
        continue
      }
      if (
        containsKind(part, (child) =>
          ts.isTypeReferenceNode(child) && ts.isQualifiedName(child.typeName)
            ? child.typeName.left.getText() === "Base"
            : false,
        ) &&
        ts.isTypeReferenceNode(part) &&
        (ts.isQualifiedName(part.typeName) || isReference(part, "Omit"))
      ) {
        kept.push(vueText(part))
        continue
      }
      throw unsupported(
        "BC602",
        at(file, positionOf(part)),
        `the type ${alias.name}, whose part ${part.getText()} has no Vue form`,
      )
    }
    return { kept }
  }
  const asValues = (node: ts.Node) => {
    const values: string[] = []
    const visit = (child: ts.Node) => {
      if (
        ts.isPropertySignature(child) &&
        child.name.getText() === "as" &&
        child.type
      ) {
        values.push(
          ...literalKeys(child.type).map((key) => JSON.stringify(key)),
        )
        return
      }
      ts.forEachChild(child, visit)
    }
    visit(node)
    return values.toSorted()
  }
  const extrasOf = ({ name, node }: Alias) => {
    const component = componentOf(name)
    const known = keysOf(types, name)
    const { dropped } = bindingNamed(component).vue.props
    const extras = (componentNamed(component)?.props ?? [])
      .map(({ prop }) => prop)
      .filter(
        (prop) =>
          prop !== "class" &&
          prop !== "style" &&
          !prop.includes("-") &&
          prop !== "as" &&
          !known.includes(prop) &&
          !declaresProperty(node.type, prop) &&
          !dropped.includes(prop),
      )
      .toSorted(byName)
    const elements = elementsOf(node.type)
    return extras.map(
      (prop) =>
        `${propKey(prop)}?: ${[
          ...elements.map(
            (element) =>
              `IntrinsicElementAttributes[${JSON.stringify(element)}][${JSON.stringify(prop)}]`,
          ),
          "undefined",
        ].join(" | ")}`,
    )
  }
  const extrasByAlias = new Map(
    propsAliases.map((alias) => [alias.name, extrasOf(alias)] as const),
  )
  const vueModelOf = (name: string) => {
    const component = componentOf(name)
    return modelOf(component) ? bindingNamed(component).vue.model : undefined
  }
  const publicModelType = (name: string) => {
    const vueModel = vueModelOf(name)
    if (!vueModel) return []
    const { multiple, type, value } = vueModel
    const valueProp = value
      ? ` & { value?: NoInfer<${value}> | undefined }`
      : ""
    return [
      multiple
        ? `export type ${name}WithModel<Multiple extends boolean = false, Model extends ${type}<Multiple> | undefined = ${type}<Multiple> | undefined> = ${name} & ModelProps<Model> & { multiple?: Multiple | undefined }${valueProp}`
        : `export type ${name}WithModel<Model extends ${type} | undefined = ${type} | undefined> = ${name} & ModelProps<Model>${valueProp}`,
    ]
  }
  const modelTypes = [
    ...new Map(
      propsAliases.flatMap(({ name }) => {
        const vueModel = vueModelOf(name)
        if (!vueModel) return []
        const { type } = modelOf(componentOf(name))!
        const members = unionMembers(type)
        return [
          [
            vueModel.type,
            vueModel.multiple
              ? `export type ${vueModel.type}<Multiple extends boolean = boolean> = Multiple extends true ? ${members.filter(isArrayType).join(" | ")} : ${members.filter((member) => !isArrayType(member)).join(" | ")}`
              : `export type ${vueModel.type} = ${type}`,
          ],
        ]
      }),
    ).values(),
  ]
  const vueAliases = aliases
    .toSorted((a, b) => byName(a.name, b.name))
    .map((alias) => {
      const { name, node } = alias
      if (!name.endsWith("Props")) {
        return `export type ${name} = ${vueText(node.type)}`
      }
      const values = linksBase(node.type) ? [] : asValues(node.type)
      const extras = [
        ...(values.length
          ? [`as?: ${[...values, "undefined"].join(" | ")}`]
          : []),
        ...extrasByAlias.get(name)!,
      ]
      const { kept } = isUnion(node.type)
        ? {
            kept: based.includes(name)
              ? [
                  `Base${name}${linked.has(name) ? `<${TYPE_DIALECTS.vue.link}>` : ""}`,
                ]
              : [],
          }
        : vueMembers(alias)
      const withoutAttributes = kept.map((entry) => {
        const baseAlias = baseAliases.find(
          (candidate) =>
            `Base${candidate.name.text}` ===
            entry.replace(`<${TYPE_DIALECTS.vue.link}>`, ""),
        )
        const attributes = baseAlias
          ? attributeKeys(baseAlias.type, baseAliases)
          : []
        if (!baseAlias || !attributes.length) return entry
        const unions = members(baseAlias.type).filter(
          (part) =>
            isUnion(part) &&
            !attributeKeys(part, baseAliases).length &&
            !containsKind(part, ts.isTypeReferenceNode),
        )
        return [
          `Omit<${entry}, ${attributes.map((key) => JSON.stringify(key)).join(" | ")}>`,
          ...unions.map((part) =>
            ts.isParenthesizedTypeNode(part)
              ? part.getText()
              : `(${part.getText()})`,
          ),
        ].join(" & ")
      })
      const parts = [
        ...withoutAttributes,
        ...(extras.length ? [`{ ${extras.join("; ")} }`] : []),
      ]
      return [
        `export type ${name} = ${parts.length ? parts.join(" & ") : "{}"}`,
        ...publicModelType(name),
      ].join("\n\n")
    })
  const vueTypeImports = [
    ...(linking ? ["Component"] : []),
    ...([...extrasByAlias.values()].some((extras) => extras.length > 0) ||
    vueAliases.some((alias) => alias.includes("IntrinsicElementAttributes["))
      ? ["IntrinsicElementAttributes"]
      : []),
    ...(usesSlot ? ["VNode"] : []),
  ]
  const defaultOnlySlotTypes = slotTypes.has("Slots")
    ? propsAliases
        .filter(
          ({ name }) =>
            name !== "Props" &&
            !slotTypes.has(slotsTypeOf(name)) &&
            (componentNamed(componentOf(name))?.slots ?? []).includes(
              "default",
            ),
        )
        .map(({ name }) => `export type ${slotsTypeOf(name)} = DefaultSlots`)
    : []
  const vueBody = [
    ...modelTypes,
    ...vueAliases,
    ...vueEmits,
    ...(slotTypes.has("Slots") ||
    !(componentNamed(folder)?.slots ?? ["default"]).includes("default")
      ? []
      : ["export type Slots = DefaultSlots"]),
    ...[...vueSlotTypes, ...defaultOnlySlotTypes].toSorted(byName),
  ]
  const vueHelpers = [
    "CheckboxValue",
    "DefaultSlots",
    "ModelProps",
    "RadioValue",
  ].filter((name) => vueBody.some((line) => line.includes(name)))
  const vue = [
    [
      ...(vueTypeImports.length
        ? [`import type { ${vueTypeImports.join(", ")} } from "vue"`]
        : []),
      ...(vueHelpers.length
        ? [`import type { ${vueHelpers.join(", ")} } from "../vue"`]
        : []),
      `import type {\n${imported.map((entry) => `  ${entry},`).join("\n")}\n} from "./types"`,
    ].join("\n"),
    ...vueBody,
  ].join("\n\n")
  return { react, solid, svelte, vue: `${vue}\n` }
}
