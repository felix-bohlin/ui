import { fileURLToPath } from "node:url"
import type { Node as AstroNode } from "@astrojs/compiler/types"
import ts from "typescript"
import { DIAGNOSTICS, type RefusalCode } from "./component-diagnostics.ts"
import type {
  Position,
  TreeAttribute,
  TreeElement,
  TreeNode,
} from "./component-tree.ts"
import type { MarkupNode } from "./markup-nodes.ts"

export type Place = string | { column?: number; file: string; line?: number }

export type Refusal = Error & {
  code: string
  column?: number
  file: string
  line?: number
}

type Declarations = {
  derived: readonly { name: string; position?: Position }[]
  file: string
  props: readonly { local: string; position?: Position }[]
}

type RestReader = { props: readonly { prop: string }[]; rest?: string }

export const root = fileURLToPath(new URL("..", import.meta.url))

export const SOLID_PRAGMA = "/** @jsxImportSource @solidjs/web */"

export const folderOf = (file: string) => file.split("/").at(-2) ?? ""

export const at = (file: string, position: Position | undefined) =>
  position ? { column: position.column, file, line: position.line } : file

export const declarationAt = (component: Declarations, name: string) =>
  at(
    component.file,
    [
      ...component.props.map(({ local, position }) => ({
        name: local,
        position,
      })),
      ...component.derived,
    ].find((entry) => entry.name === name)?.position,
  )

export const aliasedName = (
  component: { idBases?: readonly (readonly [string, string])[] },
  source: string,
) => {
  const text = source.trim()
  return (
    component.idBases?.find(([factory]) => text === `${factory}()`)?.[1] ?? text
  )
}

export const positionOf = (node: ts.Node) => {
  const sourceFile = node.getSourceFile()
  const { character, line } = sourceFile.getLineAndCharacterOfPosition(
    node.getStart(sourceFile),
  )
  return { column: character + 1, line: line + 1 }
}

export const isRefusal = (error: unknown): error is Refusal =>
  error instanceof Error && "code" in error && !!error.code

export const unsupported = (
  code: RefusalCode,
  where: Place,
  what: string,
  hint?: string,
  compiler = "scripts/build-components.ts",
): Refusal => {
  if (!(code in DIAGNOSTICS)) {
    throw new Error(
      `unsupported() takes a code from scripts/component-diagnostics.ts, not ${code}`,
    )
  }
  const { column, file, line } =
    typeof where === "string"
      ? { column: undefined, file: where, line: undefined }
      : where
  const place = line === undefined ? file : `${file}:${line}:${column}`
  return Object.assign(
    new Error(
      `${place} uses ${what}, which ${compiler} can't compile: ${hint ?? "support the construct in scripts/build-components.ts, or list the file in scripts/hand-written-components.json with the reason"} [${code}]`,
    ),
    { code, file, ...(line !== undefined && { column, line }) },
  )
}

export const sourceFileOf = (code: string, name = "frontmatter.ts") =>
  ts.createSourceFile(name, code, ts.ScriptTarget.Latest, true)

export const expressionIn = (sourceFile: ts.SourceFile) => {
  const [statement] = sourceFile.statements
  return statement && ts.isExpressionStatement(statement)
    ? statement.expression
    : undefined
}

export const parenthesized = (code: string, name: string) =>
  unwrap(expressionIn(sourceFileOf(`(${code})`, name))!)

export const printer = ts.createPrinter({ removeComments: false })

export const unwrap = <Node extends ts.Node>(
  node: Node,
  { casts = false } = {},
) => {
  let inner: Node | ts.Expression = node
  while (
    ts.isParenthesizedExpression(inner) ||
    (casts && (ts.isAsExpression(inner) || ts.isSatisfiesExpression(inner)))
  ) {
    inner = inner.expression
  }
  return inner
}

export const capitalize = (name: string) =>
  `${name[0].toUpperCase()}${name.slice(1)}`

export const containsKind = (
  node: ts.Node,
  test: (node: ts.Node) => boolean,
): boolean =>
  test(node) ||
  ts.forEachChild(node, (child) => containsKind(child, test)) === true

export const isBlank = (node: AstroNode | MarkupNode) =>
  node.type === "text" && !node.value.trim()

export const PRESERVED_TAGS = new Set(["pre", "textarea"])

export const childLists = <Facts>(node: TreeNode<Facts>) => {
  if (node.type === "if") return [node.consequent, node.alternate ?? []]
  if (node.type === "slot") return [node.fallback]
  return node.type === "each" || node.type === "element" ? [node.children] : []
}

export const elementsIn = <Facts>(
  nodes: readonly TreeNode<Facts>[],
): TreeElement<Facts>[] =>
  nodes.flatMap((node) => [
    ...(node.type === "element" ? [node] : []),
    ...childLists(node).flatMap((children) => elementsIn(children)),
  ])

export const LOGICAL_OPERATORS: ReadonlySet<ts.SyntaxKind> = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
])

export const staticAttribute = (
  node: Pick<TreeElement, "attributes">,
  name: string,
) =>
  node.attributes
    .filter((item) => item.kind === "static")
    .find((item) => item.name === name)?.value

export const spreads = (
  node: Pick<TreeElement, "attributes">,
  code: string | undefined,
) =>
  node.attributes.some(
    (item) =>
      item.kind === "spread" &&
      item.code === code &&
      item.condition === undefined,
  )

export const filtersRest = (
  node: TreeElement,
  item: TreeAttribute,
  component: RestReader,
  propOf = (name: string) => name,
) => {
  if (
    node.component ||
    item.kind !== "spread" ||
    item.code !== component.rest
  ) {
    return false
  }
  const destructured = new Set(component.props.map(({ prop }) => prop))
  return node.attributes
    .slice(0, node.attributes.indexOf(item))
    .some(
      (entry) =>
        entry.kind === "spread" ||
        !(
          destructured.has(entry.kind === "class" ? "class" : entry.name) ||
          destructured.has(propOf(entry.name ?? ""))
        ),
    )
}

export const filtersSpread = (
  node: TreeElement,
  item: TreeAttribute,
  component: RestReader,
) =>
  item.kind === "spread" &&
  (item.code === component.rest
    ? filtersRest(node, item, component)
    : item.defined === true)

const slotChecked = (node: ts.Node) => {
  const callee = ts.isCallExpression(node) && node.expression
  const owner =
    callee && ts.isPropertyAccessExpression(callee) && callee.expression
  return owner &&
    callee.name.text === "has" &&
    ts.isPropertyAccessExpression(owner) &&
    owner.name.text === "slots" &&
    ts.isIdentifier(owner.expression) &&
    owner.expression.text === "Astro" &&
    node.arguments[0] &&
    ts.isStringLiteralLike(node.arguments[0])
    ? node.arguments[0].text
    : undefined
}

export const scanCode = (code: string) => {
  const sourceFile = sourceFileOf(`(${code})`, "expression.ts")
  const names = new Map<string, number>()
  const slots: string[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isIdentifier(node) &&
      !(
        ts.isPropertyAccessExpression(node.parent) && node.parent.name === node
      ) &&
      !(ts.isPropertyAssignment(node.parent) && node.parent.name === node)
    ) {
      names.set(node.text, (names.get(node.text) ?? 0) + 1)
    }
    const slot = slotChecked(node)
    if (slot !== undefined) slots.push(slot)
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return { expression: expressionIn(sourceFile), names, slots }
}

export const identifierCounts = (code: string) => scanCode(code).names

export const identifiersIn = (code: string) =>
  new Set(identifierCounts(code).keys())

export const itemBinding = (text: string) => {
  const [statement] = sourceFileOf(`(${text}) => 0`, "item.ts").statements
  const arrow =
    statement && ts.isExpressionStatement(statement)
      ? statement.expression
      : undefined
  const name =
    arrow && ts.isArrowFunction(arrow) ? arrow.parameters[0]?.name : undefined
  if (!name) return undefined
  if (ts.isIdentifier(name)) return { fields: [], name: name.text }
  if (!ts.isObjectBindingPattern(name)) return undefined
  const fields: { key: string; local: string }[] = []
  let rest: string | undefined
  for (const element of name.elements) {
    const key = element.propertyName ?? element.name
    if (
      element.initializer ||
      !ts.isIdentifier(element.name) ||
      !ts.isIdentifier(key)
    ) {
      return undefined
    }
    if (element.dotDotDotToken) rest = element.name.text
    else fields.push({ key: key.text, local: element.name.text })
  }
  return { fields, rest }
}

const typeNodeOf = (type: string) => {
  const [statement] = sourceFileOf(`type T = ${type}`, "type.ts").statements
  if (!ts.isTypeAliasDeclaration(statement)) {
    throw new Error(`${type} is not a type`)
  }
  return statement.type
}

export const unionMembers = (type: string) => {
  const node = typeNodeOf(type)
  return (ts.isUnionTypeNode(node) ? node.types : [node]).map((member) =>
    member.getText(),
  )
}

export const isArrayType = (member: string) => {
  const node = typeNodeOf(member)
  return (
    ts.isArrayTypeNode(node) ||
    (ts.isTypeReferenceNode(node) &&
      /^(?:Readonly)?Array$/.test(node.typeName.getText()))
  )
}

export const byName = (a: string, b: string) => a.localeCompare(b, "en")

export const isIdentifierName = (name: string) =>
  /^[A-Za-z_$][\w$]*$/.test(name)

export const propKey = (prop: string) =>
  isIdentifierName(prop) ? prop : JSON.stringify(prop)

const isClassText = (node: ts.Node): boolean =>
  ts.isParenthesizedExpression(node)
    ? isClassText(node.expression)
    : ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)
      ? !!node.text.trim()
      : ts.isTemplateExpression(node)
        ? [node.head, ...node.templateSpans.map((span) => span.literal)].some(
            (part) => part.text.trim(),
          )
        : ts.isConditionalExpression(node) &&
          isClassText(node.whenTrue) &&
          isClassText(node.whenFalse)

const givesClass = (node: ts.Expression): boolean =>
  isClassText(node) ||
  (ts.isParenthesizedExpression(node)
    ? givesClass(node.expression)
    : ts.isConditionalExpression(node)
      ? givesClass(node.whenTrue) && givesClass(node.whenFalse)
      : ts.isArrayLiteralExpression(node) && node.elements.some(givesClass))

const classNode = (code: string) =>
  expressionIn(sourceFileOf(`(${code})`, "class.ts"))

export const classMayBeEmpty = (code: string) => {
  const node = classNode(code)
  return !node || !givesClass(node)
}

export const classText = (code: string) => {
  const parsed = classNode(code)
  const node = parsed && unwrap(parsed)
  const only =
    node && ts.isArrayLiteralExpression(node) && node.elements.length === 1
      ? node.elements[0]
      : node
  return only && isClassText(only) ? unwrap(only).getText() : undefined
}

export const withoutClassEntry = (code: string, name: string) => {
  const [statement] = sourceFileOf(`(${code})`, "class.ts").statements
  const node =
    statement && ts.isExpressionStatement(statement)
      ? unwrap(statement.expression)
      : undefined
  const isName = (entry: ts.Expression) => {
    const value = unwrap(entry)
    return ts.isIdentifier(value) && value.text === name
  }
  if (node && isName(node)) return { code: undefined, dropped: true }
  if (!node || !ts.isArrayLiteralExpression(node)) {
    return { code, dropped: false }
  }
  const kept = node.elements.filter((entry) => !isName(entry))
  return {
    code: kept.length
      ? `[${kept.map((entry) => entry.getText()).join(", ")}]`
      : undefined,
    dropped: kept.length < node.elements.length,
  }
}

export const staticClass = (code: string) => {
  const node = classNode(code)
  const list = node && unwrap(node)
  const only =
    list && ts.isArrayLiteralExpression(list) && list.elements.length === 1
      ? unwrap(list.elements[0])
      : list
  return only &&
    (ts.isStringLiteral(only) || ts.isNoSubstitutionTemplateLiteral(only))
    ? only.text
    : undefined
}

export const onlyClass = (code: string, { object = false } = {}) => {
  const [statement] = sourceFileOf(`(${code})`, "class.ts").statements
  const list =
    statement && ts.isExpressionStatement(statement)
      ? unwrap(statement.expression)
      : undefined
  if (!list || !ts.isArrayLiteralExpression(list)) return undefined
  const [entry] = list.elements
  if (list.elements.length !== 1) return undefined
  const value = unwrap(entry)
  return (!object && ts.isObjectLiteralExpression(value)) ||
    ts.isArrayLiteralExpression(value) ||
    ts.isSpreadElement(value) ||
    (ts.isBinaryExpression(value) &&
      value.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)
    ? undefined
    : entry.getText()
}
