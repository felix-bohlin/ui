import ts from "typescript"
import type { Item } from "./component-models.ts"
import {
  expressionIn,
  identifierCounts,
  parenthesized,
  sourceFileOf,
  unwrap,
} from "./component-shared.ts"
import type { AnalysedNode, Reads } from "./component-tree.ts"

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

export type FactSource = Warned & {
  derived: readonly Value[]
  provide?: { value: readonly Value[] }
  tree: readonly AnalysedNode[]
  warnings: readonly Value[]
}

export const keyOf = (node: ts.Node): string => {
  const inner = unwrap(node)
  if (ts.isIdentifier(inner) || ts.isPrivateIdentifier(inner)) {
    return `I:${inner.text}`
  }
  if (
    ts.isStringLiteral(inner) ||
    ts.isNoSubstitutionTemplateLiteral(inner) ||
    ts.isTemplateHead(inner) ||
    ts.isTemplateMiddle(inner) ||
    ts.isTemplateTail(inner)
  ) {
    return `S${inner.kind}:${JSON.stringify(inner.text)}`
  }
  if (ts.isNumericLiteral(inner)) return `N:${inner.text}`
  const parts: string[] = []
  ts.forEachChild(inner, (child) => {
    parts.push(keyOf(child))
  })
  const operator =
    ts.isPrefixUnaryExpression(inner) || ts.isPostfixUnaryExpression(inner)
      ? `.${inner.operator}`
      : ""
  return `${inner.kind}${operator}(${parts.join(",")})`
}

const FILE = "facts.ts"

const statementOf = (code: string, statement = false) =>
  sourceFileOf(statement ? code : `(${code})`, FILE).statements[0]

const isReference = (node: ts.Node): node is ts.Identifier =>
  ts.isIdentifier(node) &&
  !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) &&
  !(ts.isPropertyAssignment(node.parent) && node.parent.name === node)

const isAnd = (node: ts.Node): node is ts.BinaryExpression =>
  ts.isBinaryExpression(node) &&
  node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken

export const keyOfCode = (code: string) => keyOf(parenthesized(code, FILE))

export const conditionsOf = (code: string) => {
  const found = new Set<string>()
  const visit = (node: ts.Node) => {
    const inner = unwrap(node)
    found.add(keyOf(inner))
    if (isAnd(inner)) {
      visit(inner.left)
      visit(inner.right)
    }
  }
  visit(parenthesized(code, FILE))
  return found
}

export const under = (facts: ReadonlySet<string>, code: string) =>
  new Set([...facts, ...conditionsOf(code)])

export const mentions = (key: string, names: Iterable<string>) => {
  const tokens = new Set(key.replace(/"(?:[^"\\]|\\.)*"/g, '""').split(/[(),]/))
  return [...names].some((name) => tokens.has(`I:${name}`))
}

export const itemWarning = ({ item, name }: Warned) =>
  item
    ? `warnGroupedChecked(${JSON.stringify(name)}, ${item.grouped}, ${item.checked ?? "undefined"}, ${JSON.stringify(item.group)})`
    : undefined

export const expand = (
  code: string,
  {
    facts = new Set(),
    inline = new Map(),
  }: {
    facts?: ReadonlySet<string>
    inline?: ReadonlyMap<string, string>
  } = {},
): string => {
  if (!facts.size && !inline.size) return code
  const sourceFile = sourceFileOf(`(${code})`, FILE)
  const { text } = sourceFile
  const rebuild = (node: ts.Node): string => {
    if (ts.isConditionalExpression(node) && facts.has(keyOf(node.condition))) {
      return `(${rebuild(node.whenTrue)})`
    }
    const value = isReference(node) ? inline.get(node.text) : undefined
    if (isReference(node) && value !== undefined) {
      const replaced = `(${expand(value, { facts, inline })})`
      return ts.isShorthandPropertyAssignment(node.parent)
        ? `${node.text}: ${replaced}`
        : replaced
    }
    let written = ""
    let position = node.getStart(sourceFile)
    ts.forEachChild(node, (child) => {
      written +=
        text.slice(position, child.getStart(sourceFile)) + rebuild(child)
      position = child.getEnd()
    })
    return written + text.slice(position, node.getEnd())
  }
  const root = expressionIn(sourceFile)!
  return rebuild(ts.isParenthesizedExpression(root) ? root.expression : root)
}

export const isPure = (code: string, impure: ReadonlySet<string>) => {
  let pure = true
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = unwrap(node.expression)
      if (
        ts.isCallExpression(callee) ||
        (ts.isIdentifier(callee) && impure.has(callee.text))
      ) {
        pure = false
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(statementOf(code))
  return pure
}

const scriptUse =
  (kind: ScriptUse["kind"]) =>
  ({ code, reads }: Value): ScriptUse => ({ code, kind, names: reads.names })

const usesOf = (component: FactSource): Use[] => {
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
            reads: { names: identifierCounts(warning) },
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

const isEmpty = (node: ts.Node) =>
  node.kind === ts.SyntaxKind.NullKeyword ||
  (ts.isIdentifier(node) && node.text === "undefined")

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
  visit(statementOf(use.code, use.kind === "statement"))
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
      isEmpty(unwrap(parent.left === current ? parent.right : parent.left))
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

export const analyze = (component: FactSource) => {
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
