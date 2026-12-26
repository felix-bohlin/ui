import ts from "typescript"
import { LOGICAL_OPERATORS, unwrap } from "./component-shared.ts"

type Parsed = ts.SourceFile & { parseDiagnostics: readonly ts.Diagnostic[] }

type ItemBinding = {
  fields: { key: string; local: string }[]
  name?: string
  rest?: string
}

const parse = (code: string) =>
  ts.createSourceFile("code.ts", code, ts.ScriptTarget.Latest, true) as Parsed

const parsed = new Map<string, Parsed>()

export const sourceOf = (code: string) => {
  const known = parsed.get(code)
  if (known) return known
  const source = parse(code)
  parsed.set(code, source)
  return source
}

const asExpression = (code: string) => `(${code})`

export const expressionIn = (source: ts.SourceFile) => {
  const [statement, ...others] = source.statements
  return statement && ts.isExpressionStatement(statement) && others.length === 0
    ? statement.expression
    : undefined
}

export const expressionSourceOf = (code: string) => sourceOf(asExpression(code))

const checked = (code: string, source: ts.SourceFile) => {
  const expression = expressionIn(source)
  if (!expression) throw new Error(`\`${code}\` is not an expression`)
  return unwrap(expression)
}

export const expressionOf = (code: string) =>
  checked(code, expressionSourceOf(code))

const withoutPositions = (node: ts.Node) => {
  ts.setTextRange(node, { end: -1, pos: -1 })
  ts.forEachChild(node, withoutPositions)
}

export const detachedExpression = (code: string) => {
  const expression = checked(code, parse(asExpression(code)))
  withoutPositions(expression)
  return expression
}

export const valueSourceOf = (code: string) => {
  const source = expressionSourceOf(code)
  return source.parseDiagnostics.length > 0 ? sourceOf(code) : source
}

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

const scan = (code: string) => {
  const source = valueSourceOf(code)
  const calls = new Set<string>()
  const names = new Map<string, number>()
  const passes = new Set<string>()
  const slots: string[] = []
  const visit = (node: ts.Node) => {
    if (isReference(node)) names.set(node.text, (names.get(node.text) ?? 0) + 1)
    if (ts.isCallExpression(node)) {
      if (ts.isIdentifier(node.expression)) calls.add(node.expression.text)
      for (const argument of node.arguments) {
        if (ts.isIdentifier(argument)) passes.add(argument.text)
      }
    }
    const slot = slotChecked(node)
    if (slot !== undefined) slots.push(slot)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return { calls, expression: expressionIn(source), names, passes, slots }
}

const scans = new Map<string, Readonly<ReturnType<typeof scan>>>()

export const scanOf = (code: string) => {
  const known = scans.get(code)
  if (known) return known
  const scanned = scan(code)
  scans.set(code, scanned)
  return scanned
}

export const isReference = (node: ts.Node): node is ts.Identifier =>
  ts.isIdentifier(node) &&
  !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) &&
  !(ts.isPropertyAssignment(node.parent) && node.parent.name === node) &&
  !(ts.isBindingElement(node.parent) && node.parent.propertyName === node)

export const identifiersIn = (code: string) =>
  new Set(scanOf(code).names.keys())

export type Names = ReadonlyMap<string, string>

const namesIn = (name: ts.BindingName): string[] =>
  ts.isIdentifier(name)
    ? [name.text]
    : name.elements.flatMap((element) =>
        ts.isBindingElement(element) ? namesIn(element.name) : [],
      )

const boundBy = (scope: ts.Node) => {
  const names: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isParameter(node) || ts.isVariableDeclaration(node)) {
      names.push(...namesIn(node.name))
    }
    if (ts.isFunctionDeclaration(node) && node.name) names.push(node.name.text)
    if (node === scope || !ts.isFunctionLike(node)) {
      ts.forEachChild(node, visit)
    }
  }
  visit(scope)
  return names
}

export const bindingsIn = (code: string) => {
  const source = valueSourceOf(code)
  const names = new Set(boundBy(source))
  const visit = (node: ts.Node) => {
    if (ts.isFunctionLike(node)) {
      for (const name of boundBy(node)) names.add(name)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return names
}

export const freeNamesIn = (code: string) => {
  const source = valueSourceOf(code)
  const names = new Set<string>()
  const visit = (node: ts.Node, hidden: readonly string[]) => {
    if (ts.isTypeNode(node)) return
    if (isReference(node) && !hidden.includes(node.text)) names.add(node.text)
    const inner = ts.isFunctionLike(node)
      ? [...hidden, ...boundBy(node)]
      : hidden
    ts.forEachChild(node, (child) => visit(child, inner))
  }
  visit(source, boundBy(source))
  return names
}

export const within = (
  active: Names,
  bound: readonly string[],
  nested: Names,
): Names =>
  new Map([
    ...[...active].filter(([name]) => !bound.includes(name)),
    ...[...nested].filter(([name]) => bound.includes(name)),
  ])

export const withNames = (
  code: string,
  names: Names,
  nested: Names = new Map(),
) => {
  if (names.size + nested.size === 0) return code
  const source = valueSourceOf(code)
  const offset = source.text === code ? 0 : 1
  const edits: { end: number; start: number; text: string }[] = []
  const visit = (node: ts.Node, active: Names, typed = false) => {
    if (ts.isIdentifier(node) && active.has(node.text) && !typed) {
      const { parent } = node
      const text = active.get(node.text)!
      const own =
        ts.isShorthandPropertyAssignment(parent) ||
        (ts.isBindingElement(parent) &&
          ts.isObjectBindingPattern(parent.parent) &&
          parent.name === node &&
          !parent.propertyName &&
          !parent.dotDotDotToken)
      if (isReference(node)) {
        edits.push({
          end: node.getEnd() - offset,
          start: node.getStart() - offset,
          text: own ? `${node.text}: ${text}` : text,
        })
      }
      return
    }
    const inner = ts.isFunctionLike(node)
      ? within(active, boundBy(node), nested)
      : active
    const inType = ts.isTypeNode(node) ? !ts.isTypeQueryNode(node) : typed
    ts.forEachChild(node, (child) => visit(child, inner, inType))
  }
  visit(source, names)
  return edits.reduceRight(
    (text, { end, start, text: name }) =>
      `${text.slice(0, start)}${name}${text.slice(end)}`,
    code,
  )
}

export const withParameterNames = (item: string, names: Names) =>
  withNames(`(${item}) => 0`, names, names).slice(1, -") => 0".length)

export const isNothing = (node: ts.Node) => {
  const value = unwrap(node)
  return (
    value.kind === ts.SyntaxKind.NullKeyword ||
    (ts.isIdentifier(value) && value.text === "undefined")
  )
}

const TAG = /^[a-z][\w.-]*$/

export const tagsIn = (code: string) => {
  const names: string[] = []
  let open = false
  const collect = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) && TAG.test(node.text)) {
      names.push(node.text)
    }
    ts.forEachChild(node, collect)
  }
  const visit = (node: ts.Node) => {
    const value = unwrap(node, { casts: true })
    if (ts.isConditionalExpression(value)) {
      visit(value.whenTrue)
      visit(value.whenFalse)
    } else if (
      ts.isBinaryExpression(value) &&
      LOGICAL_OPERATORS.has(value.operatorToken.kind)
    ) {
      visit(value.left)
      visit(value.right)
    } else if (ts.isStringLiteralLike(value) && TAG.test(value.text)) {
      names.push(value.text)
    } else {
      open = true
      collect(node)
    }
  }
  visit(expressionOf(code))
  return { names, open }
}

export const itemBinding = (text: string): ItemBinding | undefined => {
  const arrow = expressionOf(`(${text}) => 0`)
  const name = ts.isArrowFunction(arrow) ? arrow.parameters[0]?.name : undefined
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
  const [statement] = sourceOf(`type T = ${type}`).statements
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

const classEntries = (code: string) => {
  const list = expressionOf(code)
  return ts.isArrayLiteralExpression(list) ? list.elements : undefined
}

export const classNamesIn = (code: string) =>
  (classEntries(code) ?? [expressionOf(code)]).flatMap((entry) =>
    ts.isStringLiteral(entry) ? entry.text.split(/\s+/).filter(Boolean) : [],
  )

export const classMayBeEmpty = (code: string) => !givesClass(expressionOf(code))

const onlyEntry = (code: string) => {
  const entries = classEntries(code)
  return entries?.length === 1 ? entries[0] : expressionOf(code)
}

export const classText = (code: string) => {
  const only = onlyEntry(code)
  return isClassText(only) ? unwrap(only).getText() : undefined
}

export const staticClass = (code: string) => {
  const only = unwrap(onlyEntry(code))
  return ts.isStringLiteral(only) || ts.isNoSubstitutionTemplateLiteral(only)
    ? only.text
    : undefined
}

export const withoutClassEntry = (code: string, name: string) => {
  const isName = (entry: ts.Expression) => {
    const value = unwrap(entry)
    return ts.isIdentifier(value) && value.text === name
  }
  if (isName(expressionOf(code))) return { code: undefined, dropped: true }
  const entries = classEntries(code)
  if (!entries) return { code, dropped: false }
  const kept = entries.filter((entry) => !isName(entry))
  return {
    code: kept.length
      ? `[${kept.map((entry) => entry.getText()).join(", ")}]`
      : undefined,
    dropped: kept.length < entries.length,
  }
}

export const onlyClass = (code: string, { object = false } = {}) => {
  const entries = classEntries(code)
  if (entries?.length !== 1) return undefined
  const [entry] = entries
  const value = unwrap(entry)
  return (!object && ts.isObjectLiteralExpression(value)) ||
    ts.isArrayLiteralExpression(value) ||
    ts.isSpreadElement(value) ||
    (ts.isBinaryExpression(value) &&
      value.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)
    ? undefined
    : entry.getText()
}
