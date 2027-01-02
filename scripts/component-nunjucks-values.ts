import ts from "typescript"
import { importedNames } from "./component-imports.ts"
import type { Meaning } from "./component-meaning.ts"
import { LOGICAL_OPERATORS, unwrap } from "./component-shared.ts"
import type { AnalysedEach } from "./component-tree.ts"
import {
  expressionIn,
  expressionOf,
  expressionSourceOf,
  isNothing,
  isReference,
  itemBinding,
} from "./component-values.ts"
import type { PropShape } from "./example-react-props.ts"

export type PropShapes = ReadonlyMap<string, PropShape>

type Value = Partial<
  Pick<PropShape, "kinds" | "list" | "lists" | "members">
> & {
  guard?: string
  isMarkup?: boolean
  isPresent?: boolean
  keepsNone?: boolean
  printsAsIs?: boolean
}

export type Known = {
  facts: ReadonlySet<string>
  helpers: PropShapes
  ids: ReadonlySet<string>
  values: ReadonlyMap<string, Value>
}

export const NOTHING_KNOWN: Known = {
  facts: new Set(),
  helpers: new Map(),
  ids: new Set(),
  values: new Map(),
}

const ID_FACTORY = "createIds"

const ARITHMETIC = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.AsteriskToken,
  ts.SyntaxKind.MinusToken,
  ts.SyntaxKind.PercentToken,
  ts.SyntaxKind.PlusToken,
  ts.SyntaxKind.SlashToken,
])

const FALLBACKS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
])

const PRINTED = new Set(["number", "string"])

const keyOf = (node: ts.Node): string => {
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

const isAnd = (node: ts.Node): node is ts.BinaryExpression =>
  ts.isBinaryExpression(node) &&
  node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken

export const keyOfCode = (code: string) => keyOf(expressionOf(code))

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
  visit(expressionOf(code))
  return found
}

export const under = (facts: ReadonlySet<string>, code: string) =>
  new Set([...facts, ...conditionsOf(code)])

export const mentions = (key: string, names: Iterable<string>) => {
  const tokens = new Set(key.replace(/"(?:[^"\\]|\\.)*"/g, '""').split(/[(),]/))
  return [...names].some((name) => tokens.has(`I:${name}`))
}

export const idCall = (node: ts.CallExpression) => {
  const factory = unwrap(node.expression)
  if (
    !ts.isCallExpression(factory) ||
    !ts.isIdentifier(factory.expression) ||
    factory.expression.text !== ID_FACTORY
  ) {
    return undefined
  }
  const [, prefix, id] = factory.arguments
  return { id, part: node.arguments[0], prefix }
}

const expand = (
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
  const sourceFile = expressionSourceOf(code)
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
  visit(expressionOf(code))
  return pure
}

const isText = (node: ts.Node) =>
  ts.isStringLiteral(node) ||
  ts.isNoSubstitutionTemplateLiteral(node) ||
  ts.isTemplateExpression(node)

const isNot = (node: ts.Node) =>
  ts.isPrefixUnaryExpression(node) &&
  node.operator === ts.SyntaxKind.ExclamationToken

const calleeOf = (node: ts.CallExpression) => {
  const callee = unwrap(node.expression)
  return ts.isIdentifier(callee) ? callee.text : undefined
}

const shapeOf = (
  node: ts.Node,
  { helpers, values }: Known,
): Partial<PropShape> | undefined => {
  const item = unwrap(node)
  if (ts.isIdentifier(item)) return values.get(item.text)
  if (ts.isPropertyAccessExpression(item)) {
    const owner = unwrap(item.expression)
    const known = ts.isIdentifier(owner) ? values.get(owner.text) : undefined
    const { text } = item.name
    return { kinds: known?.members?.get(text), list: known?.lists?.get(text) }
  }
  const callee = ts.isCallExpression(item) && calleeOf(item)
  return callee ? helpers.get(callee) : undefined
}

const isPresentNode = (node: ts.Node, known: Known): boolean => {
  const item = unwrap(node)
  if (isText(item) || ts.isNumericLiteral(item)) return true
  if (ts.isIdentifier(item) || ts.isPropertyAccessExpression(item)) {
    const value = ts.isIdentifier(item)
      ? known.values.get(item.text)
      : undefined
    return (
      !!value?.isPresent ||
      [keyOf(item), value?.guard].some(
        (key) => key !== undefined && known.facts.has(key),
      )
    )
  }
  if (ts.isConditionalExpression(item)) {
    return (
      isPresentNode(item.whenTrue, known) &&
      isPresentNode(item.whenFalse, known)
    )
  }
  if (ts.isBinaryExpression(item)) {
    return (
      FALLBACKS.has(item.operatorToken.kind) && isPresentNode(item.right, known)
    )
  }
  if (!ts.isCallExpression(item)) return false
  const callee = calleeOf(item)
  return callee === undefined ? !!idCall(item) : known.ids.has(callee)
}

export const isPresent = (code: string, known: Known) =>
  isPresentNode(expressionOf(code), known)

const kindOf = (node: ts.Node, known: Known) => {
  const item = unwrap(node)
  if (isText(item)) return "string"
  if (
    ts.isNumericLiteral(item) ||
    (ts.isPrefixUnaryExpression(item) &&
      item.operator === ts.SyntaxKind.MinusToken &&
      ts.isNumericLiteral(item.operand))
  ) {
    return "number"
  }
  const [kind, ...others] = shapeOf(item, known)?.kinds ?? []
  return others.length === 0 ? kind : undefined
}

export const isComparable = (left: ts.Node, right: ts.Node, known: Known) => {
  const kind = kindOf(left, known)
  return (
    !!kind &&
    PRINTED.has(kind) &&
    kind === kindOf(right, known) &&
    [left, right].some((side) => isPresentNode(side, known))
  )
}

export const isBoolean = (code: string, known: Known) => {
  const visit = (node: ts.Node): boolean => {
    const item = unwrap(node)
    if (ts.isBinaryExpression(item)) {
      return (
        LOGICAL_OPERATORS.has(item.operatorToken.kind) &&
        visit(item.left) &&
        visit(item.right)
      )
    }
    if (ts.isConditionalExpression(item)) {
      return visit(item.whenTrue) && visit(item.whenFalse)
    }
    return (
      isNothing(item) ||
      isNot(item) ||
      item.kind === ts.SyntaxKind.FalseKeyword ||
      item.kind === ts.SyntaxKind.TrueKeyword ||
      kindOf(item, known) === "boolean"
    )
  }
  return visit(expressionOf(code))
}

const isMarkupNode = (node: ts.Node, known: Known): boolean => {
  const item = unwrap(node)
  if (ts.isIdentifier(item)) return !!known.values.get(item.text)?.isMarkup
  if (ts.isConditionalExpression(item)) {
    return [item.whenTrue, item.whenFalse].some((branch) =>
      isMarkupNode(branch, known),
    )
  }
  return (
    ts.isBinaryExpression(item) &&
    LOGICAL_OPERATORS.has(item.operatorToken.kind) &&
    [item.left, item.right].some((side) => isMarkupNode(side, known))
  )
}

export const isMarkup = (code: string, known: Known) =>
  isMarkupNode(expressionOf(code), known)

const printsNodeAsIs = (node: ts.Node, known: Known): boolean => {
  const visit = (item: ts.Node) => printsNodeAsIs(item, known)
  const item = unwrap(node)
  if (isText(item) || isNothing(item)) return true
  if (ts.isBinaryExpression(item)) {
    const operator = item.operatorToken.kind
    return LOGICAL_OPERATORS.has(operator)
      ? visit(item.left) && visit(item.right)
      : ARITHMETIC.has(operator)
  }
  if (ts.isConditionalExpression(item)) {
    return visit(item.whenTrue) && visit(item.whenFalse)
  }
  const kinds = shapeOf(item, known)?.kinds
  if (kinds) return [...kinds].every((kind) => PRINTED.has(kind))
  if (ts.isIdentifier(item)) {
    return !!known.values.get(item.text)?.printsAsIs
  }
  if (ts.isCallExpression(item)) {
    return calleeOf(item) === "String" || isPresentNode(item, known)
  }
  return !(
    isNot(item) ||
    ts.isArrayLiteralExpression(item) ||
    ts.isPropertyAccessExpression(item) ||
    ts.isElementAccessExpression(item) ||
    item.kind === ts.SyntaxKind.TrueKeyword ||
    item.kind === ts.SyntaxKind.FalseKeyword
  )
}

export const printsAsIs = (code: string, known: Known) =>
  printsNodeAsIs(expressionOf(code), known)

const described = (code: string, known: Known): Value => {
  const node = expressionOf(code)
  return {
    ...(ts.isCallExpression(node) && shapeOf(node, known)),
    guard:
      ts.isConditionalExpression(node) &&
      isPresentNode(node.whenTrue, known) &&
      isNothing(node.whenFalse)
        ? keyOf(node.condition)
        : undefined,
    isMarkup: isMarkupNode(node, known),
    isPresent: isPresentNode(node, known),
    printsAsIs: printsNodeAsIs(node, known),
  }
}

const withValue = (known: Known, name: string, value: Value): Known => ({
  ...known,
  values: new Map([...known.values, [name, value]]),
})

export const knownOf = (
  { ids, imports, props, trimmedSlots }: Meaning,
  {
    consts,
    helpers,
    keepsNone,
    types,
  }: {
    consts: readonly { code: string; name: string }[]
    helpers: PropShapes
    keepsNone: ReadonlySet<string>
    types: PropShapes
  },
) => {
  const imported = new Set(importedNames(imports))
  const values: [string, Value][] = [
    ...props.map(({ local, prop }): [string, Value] => [
      local,
      { ...types.get(prop), keepsNone: keepsNone.has(local) },
    ]),
    ...trimmedSlots.map(({ local }): [string, Value] => [
      local,
      { isMarkup: true, printsAsIs: true },
    ]),
  ]
  const start: Known = {
    facts: new Set(),
    helpers: new Map([...helpers].filter(([name]) => imported.has(name))),
    ids: new Set([...ids.prefixes, ...ids.bases.keys()]),
    values: new Map(values),
  }
  const withDefaults = props.reduce(
    (known, { default: initial, local }) =>
      initial === undefined || keepsNone.has(local)
        ? known
        : withValue(known, local, {
            ...known.values.get(local),
            isPresent: isPresent(initial, known),
          }),
    start,
  )
  return consts.reduce(
    (known, { code, name }) => withValue(known, name, described(code, known)),
    withDefaults,
  )
}

export const knownWhen = (
  known: Known,
  ...tests: readonly string[]
): Known => ({ ...known, facts: tests.reduce(under, known.facts) })

export const knownInLoop = (
  known: Known,
  node: AnalysedEach,
  { fields, name, rest }: NonNullable<ReturnType<typeof itemBinding>>,
): Known => {
  const bound = new Set([
    ...(name ? [name] : []),
    ...(node.index ? [node.index] : []),
    ...(rest ? [rest] : []),
    ...fields.map(({ local }) => local),
    ...node.consts.map((entry) => entry.name),
  ])
  const list = shapeOf(expressionOf(node.list), known)?.list
  const members = list?.fields
  const values = new Map<string, Value>()
  for (const [local, value] of known.values) {
    if (bound.has(local)) continue
    const { guard } = value
    const holds = guard === undefined || !mentions(guard, bound)
    values.set(local, holds ? value : { ...value, guard: undefined })
  }
  for (const { key, local } of fields) {
    values.set(local, { kinds: members?.get(key) })
  }
  if (name) {
    values.set(name, {
      isPresent: list?.defined,
      kinds: list?.items.size ? list.items : undefined,
      members,
    })
  }
  if (rest) {
    const taken = new Set(fields.map(({ key }) => key))
    values.set(rest, {
      members:
        members && new Map([...members].filter(([key]) => !taken.has(key))),
    })
  }
  if (node.index) {
    values.set(node.index, { isPresent: true, kinds: new Set(["number"]) })
  }
  return {
    ...known,
    facts: new Set([...known.facts].filter((key) => !mentions(key, bound))),
    helpers: new Map([...known.helpers].filter(([local]) => !bound.has(local))),
    values,
  }
}

export const simplified = (
  code: string,
  { facts }: Pick<Known, "facts">,
  inline?: ReadonlyMap<string, string>,
) => expand(code, { facts, inline })

export const isPlain = (code: string) => {
  const chain = (item: ts.Node): boolean =>
    ts.isIdentifier(item) ||
    (ts.isPropertyAccessExpression(item) && chain(item.expression))
  const node = expressionOf(code)
  return isText(node) || ts.isNumericLiteral(node) || chain(node)
}

export const testOf = (code: string): string => {
  const item = expressionOf(code)
  if (!ts.isBinaryExpression(item)) return code
  const right = unwrap(item.right)
  return FALLBACKS.has(item.operatorToken.kind) &&
    (isNothing(right) || right.kind === ts.SyntaxKind.FalseKeyword)
    ? testOf(item.left.getText())
    : code
}

export const literalOrNothing = (code: string) => {
  const item = expressionOf(code)
  if (!ts.isConditionalExpression(item)) return undefined
  const literalIn = (node: ts.Node) => {
    const branch = unwrap(node)
    return ts.isStringLiteral(branch) ||
      ts.isNoSubstitutionTemplateLiteral(branch)
      ? branch.text
      : ts.isNumericLiteral(branch)
        ? String(Number(branch.text))
        : undefined
  }
  const test = item.condition.getText()
  const [whenTrue, whenFalse] = [
    literalIn(item.whenTrue),
    literalIn(item.whenFalse),
  ]
  if (isNothing(item.whenFalse) && whenTrue !== undefined) {
    return { literal: whenTrue, negated: false, test }
  }
  if (isNothing(item.whenTrue) && whenFalse !== undefined) {
    return { literal: whenFalse, negated: true, test }
  }
  return undefined
}
