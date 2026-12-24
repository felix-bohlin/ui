import ts from "typescript"
import type { Meaning } from "./component-meaning.ts"
import type { Item } from "./component-models.ts"
import { type PropShapes, under } from "./component-nunjucks-values.ts"
import { unwrap } from "./component-shared.ts"
import type { AnalysedNode, Reads } from "./component-tree.ts"
import {
  isNothing,
  isReference,
  scanOf,
  valueSourceOf,
} from "./component-values.ts"

type Names = { names: ReadonlyMap<string, number> }

type MarkupUse = Names & {
  code: string
  facts: ReadonlySet<string>
  kind:
    | "attribute"
    | "class"
    | "component"
    | "const"
    | "list"
    | "spread"
    | "tag"
    | "test"
    | "text"
  loops: ReadonlySet<string>
}

type ScriptUse = Names & {
  code: string
  facts?: undefined
  kind: "derived" | "provide" | "statement"
  loops?: undefined
}

type Use = MarkupUse | ScriptUse

type Check = (node: ts.Node, use: Use) => boolean

type Value = { code: string; reads: Pick<Reads, "names"> }

type Warned = {
  item?: Pick<Item, "checked" | "group" | "grouped">
  name?: string
}

export type UseSource = Warned & {
  derived: readonly Value[]
  provide?: { value: readonly Value[] }
  tree: readonly AnalysedNode[]
  warnings: readonly Value[]
}

export const itemWarning = ({ item, name }: Warned) =>
  item
    ? `warnGroupedChecked(${JSON.stringify(name)}, ${item.grouped}, ${item.checked ?? "undefined"}, ${JSON.stringify(item.group)})`
    : undefined

const scriptUse =
  (kind: ScriptUse["kind"]) =>
  ({ code, reads }: Value): ScriptUse => ({ code, kind, names: reads.names })

const usesOf = (component: UseSource): Use[] => {
  const uses: MarkupUse[] = []
  const walk = (
    nodes: readonly AnalysedNode[],
    facts: ReadonlySet<string>,
    loops: ReadonlySet<string>,
  ) => {
    for (const node of nodes) {
      if (node.type === "if") {
        uses.push({
          code: node.test,
          facts,
          kind: "test",
          loops,
          names: node.reads.names,
        })
        walk(node.consequent, under(facts, node.test), loops)
        walk(node.alternate ?? [], facts, loops)
      } else if (node.type === "each") {
        uses.push({
          code: node.list,
          facts,
          kind: "list",
          loops,
          names: node.reads.names,
        })
        const bound = new Set([...loops, ...node.declares])
        for (const { code, reads } of node.consts) {
          uses.push({
            code,
            facts,
            kind: "const",
            loops: bound,
            names: reads.names,
          })
        }
        walk(node.children, facts, bound)
      } else if (node.type === "expression") {
        uses.push({
          code: node.code,
          facts,
          kind: "text",
          loops,
          names: node.reads.names,
        })
      } else if (node.type === "slot") {
        walk(node.fallback, facts, loops)
      } else if (node.type === "element") {
        if (node.variable) {
          uses.push({
            code: node.tag,
            facts,
            kind: "tag",
            loops,
            names: new Map([[node.tag, 1]]),
          })
        }
        for (const item of node.attributes) {
          const kind = node.component
            ? "component"
            : item.kind === "class"
              ? "class"
              : item.kind === "spread"
                ? "spread"
                : "attribute"
          if ("code" in item && item.code) {
            uses.push({
              code: item.code,
              facts,
              kind,
              loops,
              names: item.reads.names,
            })
          }
          if (item.kind === "spread" && item.condition) {
            uses.push({
              code: item.condition,
              facts,
              kind: "test",
              loops,
              names: item.conditionReads!.names,
            })
          }
        }
        walk(node.children, facts, loops)
      }
    }
  }
  walk(component.tree, new Set(), new Set())
  const warning = itemWarning(component)
  return [
    ...uses,
    ...component.derived.map(scriptUse("derived")),
    ...component.warnings.map(scriptUse("statement")),
    ...(warning
      ? [
          scriptUse("statement")({
            code: warning,
            reads: { names: scanOf(warning).names },
          }),
        ]
      : []),
    ...(component.provide?.value ?? []).map(scriptUse("provide")),
  ]
}

const SINKS = new Set<Use["kind"]>(["attribute", "list", "test", "text"])

const PASSING = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
])

const LOOSE = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
])

const EQUALITY = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
])

const isValue = (node: ts.Node) =>
  ts.isStringLiteral(node) ||
  ts.isNoSubstitutionTemplateLiteral(node) ||
  ts.isNumericLiteral(node) ||
  node.kind === ts.SyntaxKind.TrueKeyword ||
  node.kind === ts.SyntaxKind.FalseKeyword ||
  (ts.isPrefixUnaryExpression(node) && ts.isNumericLiteral(node.operand))

const references = (use: Use, name: string, check: Check) => {
  let every = true
  const visit = (node: ts.Node) => {
    if (isReference(node) && node.text === name && !check(node, use)) {
      every = false
    }
    ts.forEachChild(node, visit)
  }
  visit(valueSourceOf(use.code))
  return every
}

const testOnly = (node: ts.Node, use: Use) => {
  let current = node
  for (;;) {
    const parent = current.parent
    if (
      ts.isParenthesizedExpression(parent) ||
      (ts.isBinaryExpression(parent) &&
        parent.operatorToken.kind !== ts.SyntaxKind.QuestionQuestionToken &&
        PASSING.has(parent.operatorToken.kind))
    ) {
      current = parent
      continue
    }
    return (
      (ts.isPrefixUnaryExpression(parent) &&
        parent.operator === ts.SyntaxKind.ExclamationToken) ||
      (ts.isConditionalExpression(parent) && parent.condition === current) ||
      (ts.isIfStatement(parent) && parent.expression === current) ||
      (use.kind === "test" && ts.isExpressionStatement(parent))
    )
  }
}

const nullAgnostic = (node: ts.Node, use: Use) => {
  let current = node
  for (;;) {
    const parent = current.parent
    if (
      ts.isBinaryExpression(parent) &&
      parent.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken &&
      parent.left === current
    ) {
      return true
    }
    if (
      ts.isParenthesizedExpression(parent) ||
      (ts.isConditionalExpression(parent) && parent.condition !== current) ||
      (ts.isBinaryExpression(parent) && PASSING.has(parent.operatorToken.kind))
    ) {
      current = parent
      continue
    }
    if (
      (ts.isPrefixUnaryExpression(parent) &&
        parent.operator === ts.SyntaxKind.ExclamationToken) ||
      (ts.isConditionalExpression(parent) && parent.condition === current) ||
      (ts.isIfStatement(parent) && parent.expression === current)
    ) {
      return true
    }
    if (
      ts.isBinaryExpression(parent) &&
      LOOSE.has(parent.operatorToken.kind) &&
      isNothing(parent.left === current ? parent.right : parent.left)
    ) {
      return true
    }
    if (
      ts.isBinaryExpression(parent) &&
      EQUALITY.has(parent.operatorToken.kind) &&
      isValue(unwrap(parent.left === current ? parent.right : parent.left))
    ) {
      return true
    }
    return ts.isExpressionStatement(parent) && SINKS.has(use.kind)
  }
}

export const analyze = (component: UseSource) => {
  const uses = usesOf(component)
  const count = (name: string) =>
    uses.reduce((sum, { names }) => sum + (names.get(name) ?? 0), 0)
  const sitesOf = (name: string) => uses.filter(({ names }) => names.has(name))
  return {
    count,
    nullAgnostic: (name: string) =>
      uses.every((use) => references(use, name, nullAgnostic)),
    sitesOf,
    testOnly: (name: string) =>
      uses.every((use) => references(use, name, testOnly)),
    uses,
  }
}

export const inResult = (node: ts.Node) => {
  let current = node
  for (;;) {
    const parent = current.parent
    if (
      ts.isParenthesizedExpression(parent) ||
      (ts.isConditionalExpression(parent) && parent.condition !== current) ||
      (ts.isBinaryExpression(parent) && PASSING.has(parent.operatorToken.kind))
    ) {
      current = parent
      continue
    }
    return ts.isExpressionStatement(parent)
  }
}

export const keptNone = (
  component: UseSource & Pick<Meaning, "props">,
  types: PropShapes,
  analysis = analyze(component),
) =>
  component.props.filter(
    ({ default: initial, local, prop }) =>
      types.get(prop)?.nullable &&
      (initial !== undefined || !analysis.nullAgnostic(local)),
  )
