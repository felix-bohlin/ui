import ts from "typescript"
import type { HydratedFrameworkId } from "../src/utils/framework.js"
import { at, byName, positionOf, unsupported } from "./component-shared.ts"
import {
  declaresProperty,
  type Edit,
  elementRefs,
  literalKeys,
  omitsBase,
  replacing,
  spliced,
} from "./component-types.ts"
import type { TypedAlias, TypedFolder } from "./component-types-folder.ts"
import {
  attributeValuesOf,
  propsOf,
  REACT_ATTRIBUTE_NAMES,
  reactAttributeName,
} from "./example-react-props.ts"

type RewrittenFramework = Exclude<HydratedFrameworkId, "vue">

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

type TypedProperty = ts.PropertySignature & { type: ts.TypeNode }

const camelEvent = (event: string) =>
  `on${event[0].toUpperCase()}${event.slice(1)}`

const lowerEvent = (event: string) => `on${event}`

const sameKey = (_element: string, key: string) => key

const TYPE_DIALECTS: Record<RewrittenFramework, Dialect> = {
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
}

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

const declarationsOf = (
  node: ts.Node,
  key: string,
  aliases: readonly ts.TypeAliasDeclaration[],
) => {
  const found: ts.PropertySignature[] = []
  const visit = (child: ts.Node) => {
    if (
      ts.isPropertySignature(child) &&
      child.name.getText().replace(/^["']|["']$/g, "") === key
    ) {
      found.push(child)
      return
    }
    const alias = ts.isTypeReferenceNode(child)
      ? aliases.find(({ name }) => name.text === child.typeName.getText())
      : undefined
    if (alias) visit(alias.type)
    else ts.forEachChild(child, visit)
  }
  visit(node)
  return found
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
          !declarationsOf(base, key, aliases).every(
            ({ type }) => !type || holds(values, type),
          )
        )
      })
    : []
}

const omitted = (
  framework: RewrittenFramework,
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

export const eventProp = (framework: RewrittenFramework, event: string) =>
  TYPE_DIALECTS[framework].event(event)

const reactRenamed = ({ known }: TypedAlias) =>
  known
    .filter((key) => key !== "class" && REACT_ATTRIBUTE_NAMES[key])
    .toSorted(byName)

const droppedKeys = (alias: TypedAlias, { renames }: Dialect) =>
  [
    ...(alias.props?.stringSlots ?? []).filter((key) =>
      alias.known.includes(key),
    ),
    ...(renames ? reactRenamed(alias) : []),
  ].toSorted(byName)

const WITHOUT =
  "\n\ntype Without<T, K extends PropertyKey> = T extends unknown\n  ? Omit<T, K>\n  : never"

const valuedModel = (framework: RewrittenFramework, { props }: TypedAlias) =>
  ["defaultValue", "onValueChange"].every((prop) =>
    props?.binding[framework].props.added.includes(prop),
  )
    ? props?.model
    : undefined

const bindablesOf = (
  framework: RewrittenFramework,
  { known, node, props }: TypedAlias,
) =>
  (props?.binding[framework].props.bound ?? [])
    .filter(
      ({ prop }) => !known.includes(prop) && !declaresProperty(node.type, prop),
    )
    .toSorted((a, b) => byName(a.prop, b.prop))

const elementEdits = (
  framework: RewrittenFramework,
  alias: TypedAlias,
  { baseAliases }: TypedFolder,
) => {
  const { base, known, name, node, props } = alias
  const tag = props?.component?.elementTag
  const slots = props?.component?.slots
  const omit = [
    ...(slots && !slots.includes("default") ? ["children"] : []),
    ...bindablesOf(framework, alias).map(({ prop }) => prop),
    ...(valuedModel(framework, alias) ? ["defaultValue"] : []),
    ...(tag && props
      ? props.events.map((event) => eventProp(framework, event))
      : []),
  ]
  return elementRefs(node.type).map((ref) => {
    const element = tag ? JSON.stringify(tag) : ref.element
    const declared =
      TYPE_DIALECTS[framework].omitsDeclared &&
      base &&
      !ref.others?.includes(`keyof Base.${name}`)
        ? declaredAttributes(element, known, base.type, baseAliases)
        : []
    return replacing(
      ref.node,
      omitted(
        framework,
        element,
        ref.omittable ? [...ref.keys, ...omit, ...declared] : ref.keys,
        ref.others,
      ),
    )
  })
}

const tiedEdits = (framework: RewrittenFramework, alias: TypedAlias) => {
  const valued = valuedModel(framework, alias)
  const edits: Edit[] = []
  if (!valued) return edits
  const visit = (node: ts.Node) => {
    const member =
      ts.isTypeLiteralNode(node) &&
      node.members
        .filter(ts.isPropertySignature)
        .find((entry) => entry.type && entry.name.getText() === valued.prop)
    if (!member || !member.type) {
      ts.forEachChild(node, visit)
      return
    }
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
  }
  visit(alias.node.type)
  return edits
}

const takesLink = (node: ts.Node): node is TypedProperty =>
  ts.isPropertySignature(node) &&
  node.name.getText() === "as" &&
  !!node.type &&
  literalKeys(node.type).includes("a")

const linkEdits = (
  { linksBase, name, node }: TypedAlias,
  linkType: string,
  { file, tied }: { file: string; tied: boolean },
) => {
  const edits: Edit[] = []
  if (!linksBase) return edits
  const visit = (child: ts.Node) => {
    if (!takesLink(child)) {
      ts.forEachChild(child, visit)
      return
    }
    if (tied) {
      throw unsupported(
        "BC607",
        at(file, positionOf(child)),
        `the type ${name}, whose as takes a link component next to a model`,
      )
    }
    edits.push(
      replacing(
        child.type,
        [...definedMembers(child.type), linkType, "undefined"].join(" | "),
      ),
    )
  }
  visit(node.type)
  return edits
}

const baseEdits = (
  framework: RewrittenFramework,
  alias: TypedAlias,
  {
    baseAliases,
    linkType,
    tied,
  }: {
    baseAliases: TypedFolder["baseAliases"]
    linkType: string | undefined
    tied: boolean
  },
) => {
  const { base, baseParts, known, name, node, props } = alias
  const dialect = TYPE_DIALECTS[framework]
  const valued = valuedModel(framework, alias)
  const target = props?.component?.elementTag
    ? "HTMLElement"
    : [
        ...new Set(
          elementRefs(node.type).map(
            (ref) => `HTMLElementTagNameMap[${ref.element}]`,
          ),
        ),
      ].join(" | ") || "HTMLElement"
  const slots = props?.slotted
    ? ` & Base.${props.slotsType}<${dialect.slot}>`
    : ""
  const handlers = props?.events.length
    ? ` & { ${props.events.map((event) => `${eventProp(framework, event)}?: ${dialect.eventHandler(target, `Base.${props.eventsType}[${JSON.stringify(event)}]`)}`).join("; ")} }`
    : ""
  const untied =
    valued && !tied
      ? ` & { defaultValue?: ${orUndefined(valued.type)}; onValueChange?: ${handler(`value: ${valued.reported ?? valued.type}`)}${declaresProperty(node.type, valued.prop) || known.includes(valued.prop) ? "" : `; ${valued.prop}?: ${orUndefined(valued.type)}`} }`
      : ""
  const renamed = dialect.renames ? reactRenamed(alias) : []
  const reactNames = renamed.length
    ? ` & { ${renamed
        .map((key) => {
          const type = `Base.${name}[${JSON.stringify(key)}]`
          return base &&
            declarationsOf(base.type, key, baseAliases).some(
              ({ questionToken }) => !questionToken,
            )
            ? `${REACT_ATTRIBUTE_NAMES[key]}: ${type}`
            : `${REACT_ATTRIBUTE_NAMES[key]}?: ${type} | undefined`
        })
        .join("; ")} }`
    : ""
  const dropped = droppedKeys(alias, dialect)
  const baseType = `Base.${name}${linkType ? `<${linkType}>` : ""}`
  return baseParts.map((part) => {
    const without = omitsBase(part, name)
      ? literalKeys(part.typeArguments[1])
      : []
    const wrapped = dropped.length
      ? `Without<${baseType}, ${[...without, ...dropped]
          .toSorted(byName)
          .map((key) => JSON.stringify(key))
          .join(" | ")}>`
      : without.length
        ? part.getText().replace(`Base.${name}`, baseType)
        : baseType
    return replacing(
      part,
      `${wrapped}${reactNames}${slots}${handlers}${untied}`,
    )
  })
}

const genericEdits = (
  { linksBase, node }: TypedAlias,
  link: string,
  generic: ReadonlySet<string>,
) => {
  const { type } = node
  const edits: Edit[] = []
  const visit = (child: ts.Node) => {
    if (
      ts.isTypeReferenceNode(child) &&
      ts.isIdentifier(child.typeName) &&
      generic.has(child.typeName.text)
    ) {
      edits.push(appending(child.typeName, "<Link>"))
    }
    ts.forEachChild(child, visit)
  }
  visit(type)
  return [
    ...edits,
    appending(node.name, `<Link extends ${link} = ${link}>`),
    ...(linksBase
      ? [
          appending(type, ") & LinkProps<Link>"),
          { end: type.getStart(), start: type.getStart(), text: "(" },
        ]
      : []),
  ]
}

export const rewrittenTypes = (
  framework: RewrittenFramework,
  folder: TypedFolder,
) => {
  const { aliases, baseAliases, elementImport, file, linked, source } = folder
  const dialect = TYPE_DIALECTS[framework]
  const link = folder.linking ? dialect.link : undefined
  const generic = new Set(
    aliases.filter((alias) => alias.generic).map(({ name }) => name),
  )
  const written = dialect.elementImport({
    evented: aliases.some(({ props }) => !!props?.events.length),
    link,
    slotted: aliases.some(({ props }) => props?.slotted),
  })
  const without = aliases.some(
    (alias) =>
      alias.baseParts.length > 0 && droppedKeys(alias, dialect).length > 0,
  )
  const edits = aliases.flatMap((alias) => {
    const linkType = link && alias.generic ? "Link" : link
    const tied = tiedEdits(framework, alias)
    const isTied = tied.length > 0
    const bindables = bindablesOf(framework, alias)
    return [
      ...elementEdits(framework, alias, folder),
      ...tied,
      ...(linkType ? linkEdits(alias, linkType, { file, tied: isTied }) : []),
      ...baseEdits(framework, alias, {
        baseAliases,
        linkType: linked.has(alias.name) ? linkType : undefined,
        tied: isTied,
      }),
      ...(bindables.length > 0
        ? [
            appending(
              alias.node.type,
              ` & { ${bindables.map(({ prop, type }) => `${prop}?: ${orUndefined(type)}`).join("; ")} }`,
            ),
          ]
        : []),
      ...(link && alias.generic ? genericEdits(alias, link, generic) : []),
    ]
  })
  return spliced(source.text, [
    replacing(elementImport, `${written}${without ? WITHOUT : ""}`),
    ...edits,
  ])
}
