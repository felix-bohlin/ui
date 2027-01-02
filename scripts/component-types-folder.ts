import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import type { Meaning } from "./component-meaning.ts"
import { bindingOf } from "./component-models.ts"
import { at, byName, positionOf, unsupported } from "./component-shared.ts"
import {
  baseAliasOf,
  baseRef,
  elementsOf,
  eventsOf,
  eventsTypeOf,
  genericAliasesOf,
  hasElement,
  isUnion,
  keysOf,
  linkedBaseNames,
  omitsBase,
  propsTypeOf,
  referencesBase,
  slotMembersOf,
  slotsTypeOf,
  type Types,
} from "./component-types.ts"

export type TypedComponent = Pick<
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

const UNBOUND = {
  file: "",
  name: "",
  provide: undefined,
  rootElements: [],
}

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

type Alias = Types["aliases"][number]

export type TypedFolder = ReturnType<typeof typedFolder>

export type TypedAlias = TypedFolder["aliases"][number]

const importsOf = ({ astro: source, file }: Types) => {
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
  return { elementImport, source }
}

const checkLinks = ({ baseAliases, baseFile }: Types) => {
  for (const alias of baseAliases) {
    const parameter = alias.typeParameters?.find(
      (entry) => entry.name.text === "Link",
    )
    if (parameter && parameter.default?.kind !== ts.SyntaxKind.NeverKeyword) {
      throw unsupported(
        "BC607",
        at(baseFile, positionOf(parameter)),
        `the type parameter Link of ${alias.name.text} without the default never`,
        "write `Link = never`: Astro and Svelte take element names only, and React, Solid and Vue pass their link component type",
      )
    }
  }
}

const checkElements = ({ aliases, file }: Types) => {
  for (const { name, node } of aliases) {
    if (!hasElement(node.type)) {
      throw unsupported("BC602", at(file, positionOf(node)), `the type ${name}`)
    }
    const joined = joinedElements(node.type)
    if (joined) {
      throw unsupported(
        "BC608",
        at(file, positionOf(node)),
        `the type ${name}, which joins the attributes of ${joined.join(" and ")} with &`,
        "write a union with one element per member, as Button does",
      )
    }
  }
}

const checkEvents = (
  { baseAliases, baseFile, file }: Types,
  aliases: readonly TypedAlias[],
) => {
  for (const alias of baseAliases) {
    const name = alias.name.text
    if (
      name.endsWith("Events") &&
      !aliases.some(({ props }) => props?.eventsType === name)
    ) {
      throw unsupported(
        "BC603",
        at(baseFile, positionOf(alias)),
        `the type ${name}, which names no props type in types.astro.ts`,
        "name it after the props it belongs to: Events for Props, <Root><Part>Events for <Root><Part>Props",
      )
    }
  }
  for (const { baseParts, name, node, props } of aliases) {
    if (props?.events.length && baseParts.length === 0) {
      throw unsupported(
        "BC603",
        at(file, positionOf(node.type)),
        `the type ${name}, which has ${props.eventsType} but no Base.${name} to join them to`,
        `start it with Base.${name} &`,
      )
    }
  }
}

const checkSlots = (types: Types, aliases: readonly TypedAlias[]) => {
  for (const { known, props } of aliases) {
    if (!props?.slotted) continue
    const { slotMembers, slotsType } = props
    const refuse = (what: string) =>
      unsupported(
        "BC604",
        at(types.baseFile, positionOf(baseAliasOf(types, slotsType)!)),
        what,
      )
    if (slotMembers.length === 0) {
      throw refuse(`the type ${slotsType}, which names no slot`)
    }
    const pure = slotMembers
      .filter((member) => !member.string)
      .map((member) => member.name)
    const overlap = pure.filter((key) => known.includes(key))
    if (overlap.length > 0) {
      throw refuse(`a prop and a slot both named ${overlap.join(", ")}`)
    }
    const slots = props.component?.slots ?? []
    const camelCased = pure.find(
      (key) =>
        /[A-Z]/.test(key) && !slots.some((slot) => slotProp(slot) === key),
    )
    if (camelCased) {
      throw refuse(`the slot ${camelCased}, whose Vue name is kebab-case`)
    }
  }
}

const checkCovered = (
  types: Types,
  components: readonly TypedComponent[],
  aliases: readonly TypedAlias[],
) => {
  for (const { name: component, slots } of components) {
    const covered =
      aliases
        .find(({ name }) => name === propsTypeOf(types, component))
        ?.props?.slotMembers.map((member) => member.name) ?? []
    const uncovered = slots.find(
      (slot) =>
        slot !== "default" &&
        !covered.includes(slot) &&
        !covered.includes(slotProp(slot)),
    )
    if (uncovered) {
      throw unsupported(
        "BC604",
        types.file,
        `the slot ${uncovered} of ${component}, which types.ts has no Slots type for`,
      )
    }
  }
}

const basePartsOf = ({ name, node }: Alias) => {
  const parts: ts.TypeNode[] = []
  const visit = (child: ts.Node) => {
    if (ts.isIntersectionTypeNode(child)) {
      parts.push(
        ...child.types
          .slice(0, -1)
          .filter((part) => baseRef(part, name) || omitsBase(part, name)),
      )
    }
    ts.forEachChild(child, visit)
  }
  visit(node.type)
  return parts
}

const propsFacts = (
  types: Types,
  components: readonly TypedComponent[],
  name: string,
) => {
  const componentName =
    name === "Props" ? types.folder : name.replace(/Props$/, "")
  const component = components.find((entry) => entry.name === componentName)
  const model = component?.model
  const slotsType = slotsTypeOf(name)
  const slotMembers = slotMembersOf(types, name)
  return {
    binding: bindingOf(component ?? UNBOUND),
    component,
    events: eventsOf(types, name),
    eventsType: eventsTypeOf(name),
    model: model?.refusal ? undefined : model,
    slotMembers,
    slotsType,
    slotted: baseAliasOf(types, slotsType) !== undefined,
    stringSlots: slotMembers
      .filter((member) => member.string)
      .map((member) => member.name)
      .toSorted(byName),
  }
}

export const typedFolder = (
  types: Types,
  components: readonly TypedComponent[],
) => {
  const linked = linkedBaseNames(types.baseAliases)
  const generic = genericAliasesOf(types)
  const imports = importsOf(types)
  checkLinks(types)
  checkElements(types)
  const aliases = types.aliases.map((alias) => ({
    ...alias,
    base: baseAliasOf(types, alias.name),
    baseParts: basePartsOf(alias),
    generic: generic.has(alias.name),
    known: keysOf(types, alias.name),
    linksBase: referencesBase(alias.node.type, linked),
    props: alias.name.endsWith("Props")
      ? propsFacts(types, components, alias.name)
      : undefined,
  }))
  checkEvents(types, aliases)
  checkSlots(types, aliases)
  checkCovered(types, components, aliases)
  return {
    ...imports,
    aliases,
    baseAliases: types.baseAliases,
    file: types.file,
    linked,
    linking: aliases.some(({ linksBase }) => linksBase),
  }
}
