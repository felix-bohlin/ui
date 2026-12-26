import { fileURLToPath } from "node:url"
import type { Node as AstroNode } from "@astrojs/compiler/types"
import ts from "typescript"
import { DIAGNOSTICS, type RefusalCode } from "./component-diagnostics.ts"
import type { SourceComponent } from "./component-reader.ts"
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

type RestReader = Pick<SourceComponent, "props" | "rest">

export const root = fileURLToPath(new URL("..", import.meta.url))

export const SOLID_PRAGMA = "/** @jsxImportSource @solidjs/web */"

export const folderOf = (file: string) => file.split("/").at(-2) ?? ""

export const at = (file: string, position: Position | undefined) =>
  position ? { column: position.column, file, line: position.line } : file

export const declarationAt = (
  component: Pick<SourceComponent, "derived" | "file" | "props">,
  name: string,
) =>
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
  { ids }: { ids: { bases: ReadonlyMap<string, string> } },
  source: string,
) => {
  const text = source.trim()
  return ids.bases.get(text.replace(/\(\)$/, "")) ?? text
}

export const positionOf = (node: ts.Node) => {
  const sourceFile = node.getSourceFile()
  const { character, line } = sourceFile.getLineAndCharacterOfPosition(
    node.getStart(sourceFile),
  )
  return { column: character + 1, line: line + 1 }
}

export const isRefusal = (error: unknown): error is Refusal =>
  error instanceof Error &&
  "code" in error &&
  typeof error.code === "string" &&
  error.code in DIAGNOSTICS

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

export const byName = (a: string, b: string) => a.localeCompare(b, "en")

export const isIdentifierName = (name: string) =>
  /^[A-Za-z_$][\w$]*$/.test(name)

export const propKey = (prop: string) =>
  isIdentifierName(prop) ? prop : JSON.stringify(prop)
