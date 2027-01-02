import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import {
  asFragment,
  code,
  type Fragment,
  join,
  needsOf,
  type Part,
  typed,
  uses,
} from "./component-fragment.ts"
import { typeImports } from "./component-imports.ts"
import {
  at,
  byName,
  containsKind,
  positionOf,
  propKey,
  unsupported,
} from "./component-shared.ts"
import {
  baseRef,
  declaresProperty,
  type Edit,
  elementRef,
  elementsOf,
  emitsTypeOf,
  hasElement,
  isReference,
  isUnion,
  literalKeys,
  replacing,
  spliced,
} from "./component-types.ts"
import type { TypedAlias, TypedFolder } from "./component-types-folder.ts"
import { isArrayType, unionMembers } from "./component-values.ts"

type PropsAlias = TypedAlias & { props: NonNullable<TypedAlias["props"]> }

type Kept = { base?: ts.TypeAliasDeclaration; text: Fragment }

const COMPONENT = typed("vue", "Component")

const DEFAULT_SLOTS = uses("DefaultSlots", typed("../vue", "DefaultSlots"))

const ELEMENTS = typed("vue", "IntrinsicElementAttributes")

const MODEL_PROPS = uses("ModelProps<Model>", typed("../vue", "ModelProps"))

const VNODE = typed("vue", "VNode")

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

const members = (node: ts.TypeNode): readonly ts.TypeNode[] =>
  ts.isIntersectionTypeNode(node)
    ? node.types
    : ts.isParenthesizedTypeNode(node)
      ? members(node.type)
      : [node]

const isPropsAlias = (alias: TypedAlias): alias is PropsAlias => !!alias.props

const literalType = (entries: readonly Part[]) =>
  code`{ ${join(entries, "; ")} }`

const baseName = ({ linked }: TypedFolder, name: string) =>
  linked.has(name)
    ? uses(`Base${name}<Component>`, COMPONENT)
    : asFragment(`Base${name}`)

const vueText = (folder: TypedFolder, node: ts.Node) => {
  const start = node.getStart()
  const edits: Edit[] = []
  const parts: Part[] = []
  const write = (child: ts.Node, part: Fragment) => {
    const edit = replacing(child, part.code)
    edits.push({ ...edit, end: edit.end - start, start: edit.start - start })
    parts.push(part)
  }
  const visit = (child: ts.Node) => {
    if (ts.isQualifiedName(child) && child.left.getText() === "Base") {
      write(child, baseName(folder, child.right.text))
      return
    }
    const ref = elementRef(child)
    if (ref) {
      write(
        ref.node,
        uses(`IntrinsicElementAttributes[${ref.element}]`, ELEMENTS),
      )
      return
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return uses(spliced(node.getText(), edits), ...needsOf(parts).imports)
}

const keptParts = (folder: TypedFolder, alias: PropsAlias) => {
  const { base, name, node } = alias
  if (isUnion(node.type)) {
    return containsKind(node.type, (child) => baseRef(child, name))
      ? [{ base, text: baseName(folder, name) }]
      : []
  }
  const { dropped } = alias.props.binding.vue.props
  const modelOnly = (part: ts.Node) =>
    ts.isTypeLiteralNode(part) &&
    part.members.length > 0 &&
    part.members.every((member) => dropped.includes(member.name!.getText()))
  return members(node.type).flatMap((part): Kept[] => {
    if (ts.isTypeLiteralNode(part)) {
      if (hasElement(part)) return [{ text: vueText(folder, part) }]
      return modelOnly(part) ||
        part.members.every((member) => member.name!.getText() === "as")
        ? []
        : [{ text: asFragment(part.getText()) }]
    }
    if (hasElement(part)) return []
    if (ts.isTypeReferenceNode(part)) {
      const { typeArguments, typeName } = part
      if (typeArguments?.length && typeArguments.every(modelOnly)) return []
      if (ts.isQualifiedName(typeName) && typeName.left.getText() === "Base") {
        const base = typeArguments
          ? undefined
          : folder.baseAliases.find(
              (entry) => entry.name.text === typeName.right.text,
            )
        return [{ base, text: vueText(folder, part) }]
      }
      if (
        isReference(part, "Omit") &&
        containsKind(
          part,
          (child) =>
            ts.isTypeReferenceNode(child) &&
            ts.isQualifiedName(child.typeName) &&
            child.typeName.left.getText() === "Base",
        )
      ) {
        return [{ text: vueText(folder, part) }]
      }
    }
    throw unsupported(
      "BC602",
      at(folder.file, positionOf(part)),
      `the type ${name}, whose part ${part.getText()} has no Vue form`,
    )
  })
}

const withoutAttributes = (
  { baseAliases }: TypedFolder,
  { base, text }: Kept,
) => {
  const attributes = base ? attributeKeys(base.type, baseAliases) : []
  if (!base || !attributes.length) return text
  const unions = members(base.type).filter(
    (part) =>
      isUnion(part) &&
      !attributeKeys(part, baseAliases).length &&
      !containsKind(part, ts.isTypeReferenceNode),
  )
  return join(
    [
      code`Omit<${text}, ${attributes.map((key) => JSON.stringify(key)).join(" | ")}>`,
      ...unions.map((part) =>
        ts.isParenthesizedTypeNode(part)
          ? part.getText()
          : `(${part.getText()})`,
      ),
    ],
    " & ",
  )
}

const asValues = (node: ts.Node) => {
  const values: string[] = []
  const visit = (child: ts.Node) => {
    if (
      ts.isPropertySignature(child) &&
      child.name.getText() === "as" &&
      child.type
    ) {
      values.push(...literalKeys(child.type).map((key) => JSON.stringify(key)))
      return
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return values.toSorted()
}

const elementProps = ({ known, node, props }: PropsAlias) => {
  const elements = elementsOf(node.type)
  return (props.component?.props ?? [])
    .map(({ prop }) => prop)
    .filter(
      (prop) =>
        !["as", "class", "style"].includes(prop) &&
        !prop.includes("-") &&
        !known.includes(prop) &&
        !declaresProperty(node.type, prop) &&
        !props.binding.vue.props.dropped.includes(prop),
    )
    .toSorted(byName)
    .map(
      (prop) =>
        code`${propKey(prop)}?: ${join(
          [
            ...elements.map((element) =>
              uses(
                `IntrinsicElementAttributes[${JSON.stringify(element)}][${JSON.stringify(prop)}]`,
                ELEMENTS,
              ),
            ),
            "undefined",
          ],
          " | ",
        )}`,
    )
}

const vueModelOf = ({ props }: PropsAlias) =>
  props.model && props.binding.vue.model

const withModel = (alias: PropsAlias) => {
  const { name } = alias
  const model = vueModelOf(alias)
  if (!model) return []
  const { multiple, type, value } = model
  const valueProp = value
    ? code` & { value?: NoInfer<${value}> | undefined }`
    : ""
  return [
    multiple
      ? code`export type ${name}WithModel<Multiple extends boolean = false, Model extends ${type}<Multiple> | undefined = ${type}<Multiple> | undefined> = ${name} & ${MODEL_PROPS} & { multiple?: Multiple | undefined }${valueProp}`
      : code`export type ${name}WithModel<Model extends ${type} | undefined = ${type} | undefined> = ${name} & ${MODEL_PROPS}${valueProp}`,
  ]
}

const modelTypes = (aliases: readonly PropsAlias[]) =>
  new Map(
    aliases.flatMap((alias) => {
      const vueModel = vueModelOf(alias)
      const { model } = alias.props
      if (!vueModel || !model) return []
      const types = unionMembers(model.type)
      const arrays = types.filter(isArrayType)
      const others = types.filter((member) => !isArrayType(member))
      return [
        [
          vueModel.type,
          vueModel.multiple
            ? `export type ${vueModel.type}<Multiple extends boolean = boolean> = Multiple extends true ? ${arrays.join(" | ")} : ${others.join(" | ")}`
            : `export type ${vueModel.type} = ${model.type}`,
        ] as const,
      ]
    }),
  )

const propsType = (folder: TypedFolder, alias: PropsAlias) => {
  const { linksBase, name, node } = alias
  const values = linksBase ? [] : asValues(node.type)
  const extras = [
    ...(values.length ? [`as?: ${[...values, "undefined"].join(" | ")}`] : []),
    ...elementProps(alias),
  ]
  const parts = [
    ...keptParts(folder, alias).map((kept) => withoutAttributes(folder, kept)),
    ...(extras.length ? [literalType(extras)] : []),
  ]
  return code`export type ${name} = ${parts.length ? join(parts, " & ") : "{}"}`
}

const slotsTypes = (aliases: readonly PropsAlias[]) => {
  const isPlainRoot = ({ name, props }: PropsAlias) =>
    name === "Props" && !props.slotted
  const inFolder = aliases.some(
    ({ name, props }) => name === "Props" && props.slotted,
  )
  return aliases
    .toSorted(
      (a, b) =>
        Number(isPlainRoot(b)) - Number(isPlainRoot(a)) ||
        byName(a.props.slotsType, b.props.slotsType),
    )
    .flatMap(
      ({ name, props: { component, slotMembers, slotsType, slotted } }) => {
        const slots = component?.slots
        const hasDefault = (slots ?? ["default"]).includes("default")
        const isWritten =
          slotted ||
          (name === "Props" ? hasDefault : inFolder && !!slots && hasDefault)
        if (!isWritten) return []
        const named = slotMembers
          .map((member) => member.name)
          .filter((key) => key !== "children")
          .map((key) => slots?.find((slot) => slotProp(slot) === key) ?? key)
          .toSorted(byName)
          .map((key) =>
            uses(`${propKey(key)}?: (() => VNode[]) | undefined`, VNODE),
          )
        const parts = [
          ...(named.length ? [literalType(named)] : []),
          ...(hasDefault ? [DEFAULT_SLOTS] : []),
        ]
        return [code`export type ${slotsType} = ${join(parts, " & ")}`]
      },
    )
}

const emitsType = ({ name, props: { events, eventsType } }: PropsAlias) =>
  code`export type ${emitsTypeOf(name)} = ${literalType(
    events.map(
      (event) =>
        `${event}: [event: Base${eventsType}[${JSON.stringify(event)}]]`,
    ),
  )}`

export const vueTypes = (folder: TypedFolder) => {
  const aliases = folder.aliases.filter(isPropsAlias)
  const evented = aliases.filter(({ props }) => props.events.length > 0)
  const imported = [
    ...folder.aliases
      .filter(({ name, node }) =>
        containsKind(node.type, (child) => baseRef(child, name)),
      )
      .map(({ name }) => name),
    ...evented.map(({ props }) => props.eventsType),
  ]
    .map((name) => `  ${name} as Base${name},`)
    .toSorted(byName)
  const body = [
    ...modelTypes(aliases).values(),
    ...folder.aliases
      .toSorted((a, b) => byName(a.name, b.name))
      .flatMap((alias) =>
        isPropsAlias(alias)
          ? [propsType(folder, alias), ...withModel(alias)]
          : [
              code`export type ${alias.name} = ${vueText(folder, alias.node.type)}`,
            ],
      ),
    ...evented.map(emitsType),
    ...slotsTypes(aliases),
  ]
  return `${[
    [
      ...typeImports(body, ["vue", "../vue"]),
      `import type {\n${imported.join("\n")}\n} from "./types"`,
    ].join("\n"),
    ...body.map((part) => asFragment(part).code),
  ].join("\n\n")}\n`
}
