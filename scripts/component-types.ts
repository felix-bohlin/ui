import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import { type TypeSources } from "./example-react-props.ts"
import {
  at,
  containsKind,
  positionOf,
  root,
  unsupported,
} from "./component-shared.ts"
import { sourceOf } from "./component-values.ts"

export type Types = ReturnType<typeof readTypes>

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

type SlotMember = { name: string; string: boolean }

export type Edit = { end: number; start: number; text: string }

export const isReference = (
  node: ts.Node,
  name: string,
): node is ts.TypeReferenceNode =>
  ts.isTypeReferenceNode(node) && node.typeName.getText() === name

export const elementRef = (node: ts.Node) =>
  isReference(node, "HTMLAttributes") &&
  node.typeArguments?.length === 1 &&
  ts.isLiteralTypeNode(node.typeArguments[0]) &&
  ts.isStringLiteral(node.typeArguments[0].literal)
    ? { element: node.typeArguments[0].literal.getText(), node }
    : undefined

export const literalKeys = (node: ts.TypeNode): string[] =>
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

export const elementRefs = (node: ts.Node) => {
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

export const elementsOf = (node: ts.Node) => [
  ...new Set(
    elementRefs(node).map(({ element }) => JSON.parse(element) as string),
  ),
]

export const hasElement = (node: ts.Node) => elementRefs(node).length > 0

export const baseRef = (node: ts.Node, name: string) =>
  ts.isTypeReferenceNode(node) &&
  ts.isQualifiedName(node.typeName) &&
  node.typeName.left.getText() === "Base" &&
  node.typeName.right.text === name

export const omitsBase = (node: ts.Node, name: string): node is OmittedBase =>
  isReference(node, "Omit") &&
  node.typeArguments?.length === 2 &&
  baseRef(node.typeArguments[0], name) &&
  otherKeys(node.typeArguments[1]).length === 0

export const declaresProperty = (node: ts.Node, name: string) =>
  containsKind(
    node,
    (child) => ts.isPropertySignature(child) && child.name.getText() === name,
  )

export const spliced = (text: string, edits: readonly Edit[]) =>
  edits
    .toSorted((a, b) => b.start - a.start)
    .reduce(
      (out, { end, start, text: replacement }) =>
        `${out.slice(0, start)}${replacement}${out.slice(end)}`,
      text,
    )

export const replacing = (node: ts.Node, text: string) => ({
  end: node.end,
  start: node.getStart(),
  text,
})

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

export const isUnion = (node: ts.TypeNode): boolean =>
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

export const eventsTypeOf = (name: string) =>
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

export const slotsTypeOf = (name: string) =>
  name === "Props" ? "Slots" : name.replace(/Props$/, "Slots")

export const propsTypeOf = (types: { folder: string }, name: string) =>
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

export const baseAliasOf = (types: Types, name: string) =>
  types.baseAliases.find((alias) => alias.name.text === name)

export const keysOf = (types: Types, name: string) => {
  const alias = baseAliasOf(types, name)
  return alias ? typeKeys(alias.type, types.baseAliases) : []
}

export const eventsOf = (types: Types, propsName: string) => {
  const alias = baseAliasOf(types, eventsTypeOf(propsName))
  return alias ? eventNames(alias, types.baseFile) : []
}

export const slotMembersOf = (types: Types, propsName: string) => {
  const alias = baseAliasOf(types, slotsTypeOf(propsName))
  return alias
    ? slotMembers(alias.type, alias.typeParameters?.[0]?.name.text ?? "S")
    : []
}

export const linkedBaseNames = (
  baseAliases: readonly ts.TypeAliasDeclaration[],
) =>
  new Set(
    baseAliases
      .filter((alias) =>
        alias.typeParameters?.some(
          (parameter) => parameter.name.text === "Link",
        ),
      )
      .map((alias) => alias.name.text),
  )

export const referencesBase = (node: ts.Node, names: ReadonlySet<string>) =>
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

export const genericAliasesOf = ({ aliases, baseAliases }: Types) => {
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
