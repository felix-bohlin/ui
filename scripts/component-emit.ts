import ts from "typescript"
import type {
  CodeFacts,
  ComponentRef,
  TreeElement,
  TreeNode,
} from "./component-tree.ts"
import {
  asFragment,
  code,
  fragment,
  type Fragment,
  type importsOf,
  named,
  needsOf,
  type Part,
  renamedImport,
  uses,
} from "./component-fragment.ts"
import {
  at,
  byName,
  expressionIn,
  isIdentifierName,
  parenthesized,
  printer,
  sourceFileOf,
  unsupported,
  unwrap,
} from "./component-shared.ts"

export type Ids = {
  bases: ReadonlyMap<string, string>
  prefixes: ReadonlySet<string>
}

type Rename = ReadonlyMap<string, Part | ((read: ts.Node) => Part)>

export type RewriteOptions = {
  declared?: ReadonlySet<string>
  falseCalls?: ReadonlySet<string>
  ids?: Ids
  rename?: Rename
  slotHas?: (name: string) => Part
  style?: { args: string[]; local: string }
  test?: boolean
  trimmed?: ReadonlyMap<string, string>
  wholeProps?: { props: (name: string) => boolean; rest?: string }
}

type Tracked = Map<ts.Node, Fragment>

type ObjectEntry =
  | { code: string; key: string; spread?: undefined }
  | { spread: string }

type ContextReader = { contexts: readonly { folder?: string }[] }

type WholeRestReader = {
  derived: readonly unknown[]
  props: readonly unknown[]
  reads: readonly unknown[]
  rest?: string
  tree: readonly TreeNode[]
}

type EventReader = {
  events?: readonly string[]
  file: string
  multiRoot: boolean
  rootElements: readonly TreeElement<CodeFacts>[]
  tree: readonly TreeNode<CodeFacts>[]
}

const synthesize = (node: ts.Node) => {
  ts.setTextRange(node, { end: -1, pos: -1 })
  ts.forEachChild(node, synthesize)
}

const synthesized = <Node extends ts.Node>(node: Node) => {
  synthesize(node)
  return node
}

const expressions = new Map<string, ts.Expression>()

const parseExpression = (text: string) => {
  const node = synthesized(parenthesized(text, "replacement.ts"))
  return ts.isBinaryExpression(node) || ts.isConditionalExpression(node)
    ? ts.factory.createParenthesizedExpression(node)
    : node
}

const expressionOf = (text: string) => {
  const known = expressions.get(text)
  if (known) return known
  const expression = parseExpression(text)
  expressions.set(text, expression)
  return expression
}

const bindingNames = (name: ts.BindingName): string[] =>
  ts.isIdentifier(name)
    ? [name.text]
    : ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name)
      ? name.elements.flatMap((element) =>
          ts.isBindingElement(element) ? bindingNames(element.name) : [],
        )
      : []

const shadowedBy = (node: ts.Node) =>
  ts.isArrowFunction(node) || ts.isFunctionExpression(node)
    ? node.parameters.flatMap((parameter) => bindingNames(parameter.name))
    : []

const templateOf = (head: string, spans: [ts.Expression, string][]) =>
  ts.factory.createTemplateExpression(
    ts.factory.createTemplateHead(head),
    spans.map(([expression, text], index) =>
      ts.factory.createTemplateSpan(
        expression,
        index === spans.length - 1
          ? ts.factory.createTemplateTail(text)
          : ts.factory.createTemplateMiddle(text),
      ),
    ),
  )

const UID = fragment("uid", { declarations: ["uid"] })

const generatedId = (prefix: string, uid: ts.Expression) =>
  templateOf(`${prefix}-`, [[uid, ""]])

const ownName = (property: ts.ObjectLiteralElementLike) =>
  ts.isShorthandPropertyAssignment(property)
    ? property.name.text
    : ts.isPropertyAssignment(property) &&
        ts.isIdentifier(property.name) &&
        ts.isIdentifier(property.initializer) &&
        property.initializer.text === property.name.text
      ? property.name.text
      : undefined

const isWholeProps = (
  node: ts.ObjectLiteralExpression,
  whole: RewriteOptions["wholeProps"],
  rename: Rename,
) => {
  const [first, ...others] = node.properties
  return (
    whole !== undefined &&
    first !== undefined &&
    ts.isSpreadAssignment(first) &&
    ts.isIdentifier(first.expression) &&
    first.expression.text === whole.rest &&
    others.length > 0 &&
    others.every((property) => {
      const name = ownName(property)
      return name !== undefined && rename.has(name) && whole.props(name)
    })
  )
}

const NO_IDS: Ids = { bases: new Map(), prefixes: new Set() }

const NO_SLOTS: ReadonlyMap<string, string> = new Map()

const filledOf = (node: ts.Node) =>
  ts.isCallExpression(node) &&
  ts.isIdentifier(node.expression) &&
  node.expression.text === "filled" &&
  node.arguments.length === 1
    ? node.arguments[0]
    : undefined

const isTested = (node: ts.Node, test: boolean): boolean => {
  const { parent } = node
  if (ts.isExpressionStatement(parent)) return test
  if (ts.isParenthesizedExpression(parent)) return isTested(parent, test)
  if (ts.isPrefixUnaryExpression(parent)) {
    return parent.operator === ts.SyntaxKind.ExclamationToken
  }
  if (ts.isConditionalExpression(parent)) {
    return parent.condition === node || isTested(parent, test)
  }
  if (ts.isBinaryExpression(parent)) {
    const kind = parent.operatorToken.kind
    if (kind === ts.SyntaxKind.AmpersandAmpersandToken) {
      return parent.left === node || isTested(parent, test)
    }
    return kind === ts.SyntaxKind.BarBarToken
  }
  if (ts.isIfStatement(parent)) return parent.expression === node
  return (
    ts.isCallExpression(parent) &&
    ts.isIdentifier(parent.expression) &&
    parent.expression.text === "Boolean"
  )
}

const NO_NAMES: ReadonlySet<string> = new Set()

const grouped = (node: ts.Expression) =>
  ts.isBinaryExpression(node) || ts.isConditionalExpression(node)
    ? ts.factory.createParenthesizedExpression(node)
    : node

const transformer =
  (
    sourceFile: ts.SourceFile,
    {
      declared = NO_NAMES,
      falseCalls = NO_NAMES,
      ids = NO_IDS,
      rename = new Map(),
      slotHas = (name) => name,
      style,
      test = false,
      trimmed = NO_SLOTS,
      wholeProps,
    }: RewriteOptions = {},
    tracked: Tracked = new Map(),
  ) =>
  (context: ts.TransformationContext) =>
  (node: ts.Node) => {
    const renamed = (name: string, read: ts.Node) => {
      const value = rename.get(name)
      return typeof value === "function" ? value(read) : value
    }
    const substituted = (part: Part) => {
      const replacement = asFragment(part)
      const cached = expressionOf(replacement.code)
      const expression =
        tracked.has(cached) && tracked.get(cached) !== replacement
          ? parseExpression(replacement.code)
          : cached
      tracked.set(expression, replacement)
      return expression
    }
    const scoped = (names: readonly string[]) => {
      const inner = new Map(rename)
      names.forEach((name) => inner.delete(name))
      return transformer(
        sourceFile,
        {
          declared: new Set(
            [...declared].filter((name) => !names.includes(name)),
          ),
          falseCalls,
          ids,
          rename: inner,
          slotHas,
          style,
          test,
          trimmed,
          wholeProps,
        },
        tracked,
      )(context)
    }
    const visit = (child: ts.Node): ts.Node => {
      const shadowed = shadowedBy(child).filter(
        (name) => rename.has(name) || declared.has(name),
      )
      if (shadowed.length > 0) {
        return ts.visitEachChild(child, scoped(shadowed), context)
      }
      const isFalseCall = (node: ts.Node) =>
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        falseCalls.has(node.expression.text)
      if (
        ts.isConditionalExpression(child) &&
        isFalseCall(unwrap(child.condition))
      ) {
        return ts.visitNode(child.whenFalse, visit)
      }
      if (isFalseCall(child)) return ts.factory.createFalse()
      const [part] = ts.isCallExpression(child) ? child.arguments : []
      const named = part && ts.isStringLiteral(part) ? part.text : undefined
      if (ts.isCallExpression(child) && ts.isIdentifier(child.expression)) {
        const base = ids.bases.get(child.expression.text)
        if (base && (!part || named !== undefined)) {
          const value = substituted(
            renamed(base, child) ??
              (declared.has(base)
                ? fragment(base, { declarations: [base] })
                : base),
          )
          return part ? templateOf("", [[value, `-${named}`]]) : value
        }
        if (ids.prefixes.has(child.expression.text) && named !== undefined) {
          return generatedId(named, substituted(UID))
        }
      }
      if (
        ts.isCallExpression(child) &&
        ts.isCallExpression(child.expression) &&
        ts.isIdentifier(child.expression.expression) &&
        child.expression.expression.text === "createIds" &&
        child.arguments.length === 1 &&
        named !== undefined
      ) {
        const [, prefix, id] = child.expression.arguments
        const fallback = generatedId(
          (prefix as ts.StringLiteral).text,
          substituted(UID),
        )
        const base = id
          ? ts.factory.createBinaryExpression(
              grouped(ts.visitNode(id, visit, ts.isExpression)),
              ts.SyntaxKind.BarBarToken,
              fallback,
            )
          : fallback
        return templateOf("", [[base, `-${named}`]])
      }
      if (
        ts.isShorthandPropertyAssignment(child) &&
        rename.has(child.name.text)
      ) {
        return ts.factory.createPropertyAssignment(
          child.name.text,
          substituted(renamed(child.name.text, child.name)),
        )
      }
      if (
        ts.isCallExpression(child) &&
        child.expression.getText(sourceFile) === "Astro.slots.has" &&
        child.arguments.length === 1 &&
        ts.isStringLiteral(child.arguments[0])
      ) {
        return substituted(slotHas(child.arguments[0].text))
      }
      if (
        ts.isPropertyAccessExpression(child) &&
        child.getText(sourceFile) === "Astro.locals"
      ) {
        return substituted(UID)
      }
      if (
        style &&
        ts.isCallExpression(child) &&
        ts.isIdentifier(child.expression) &&
        child.expression.text === "mergeStyle" &&
        child.arguments.length === 2 &&
        ts.isIdentifier(child.arguments[1]) &&
        child.arguments[1].text === style.local
      ) {
        return ts.factory.createCallExpression(
          substituted(uses("styleObject", STYLE_OBJECT)),
          undefined,
          [
            ts.visitNode(child.arguments[0], visit, ts.isExpression),
            ...style.args.map(expressionOf),
          ],
        )
      }
      const read =
        ts.isIdentifier(child) &&
        !(
          ts.isPropertyAccessExpression(child.parent) &&
          child.parent.name === child
        ) &&
        !(
          ts.isPropertyAssignment(child.parent) && child.parent.name === child
        ) &&
        !(
          ts.isBindingElement(child.parent) &&
          child.parent.propertyName === child
        )
      if (read && rename.has(child.text)) {
        const slot = trimmed.get(child.text)
        return substituted(
          slot !== undefined && isTested(child, test)
            ? slotHas(slot)
            : renamed(child.text, child),
        )
      }
      if (read && declared.has(child.text)) {
        tracked.set(child, fragment(child.text, { declarations: [child.text] }))
        return child
      }
      if (
        ts.isCallExpression(child) &&
        ts.isIdentifier(child.expression) &&
        child.expression.text === "Boolean" &&
        child.arguments.length === 1
      ) {
        const argument = ts.visitNode(
          child.arguments[0],
          visit,
          ts.isExpression,
        )
        return filledOf(argument)
          ? argument
          : ts.factory.updateCallExpression(
              child,
              child.expression,
              child.typeArguments,
              [argument],
            )
      }
      if (
        ts.isBinaryExpression(child) &&
        child.operatorToken.kind === ts.SyntaxKind.BarBarToken
      ) {
        const left = ts.visitNode(child.left, visit, ts.isExpression)
        const right = ts.visitNode(child.right, visit, ts.isExpression)
        const text = (node: ts.Expression) =>
          printer.printNode(ts.EmitHint.Expression, node, sourceFile)
        const negated = (node: ts.Expression) =>
          ts.isPrefixUnaryExpression(node) &&
          node.operator === ts.SyntaxKind.ExclamationToken
            ? node.operand
            : undefined
        const inner = negated(left)
        const coerced = inner && negated(inner)
        const filled = filledOf(right)
        if (
          filled &&
          [left, coerced].some((node) => node && text(node) === text(filled))
        ) {
          return right
        }
        return text(left) === text(right) ||
          (coerced && text(coerced) === text(right))
          ? left
          : ts.factory.createBinaryExpression(left, child.operatorToken, right)
      }
      if (
        ts.isObjectLiteralExpression(child) &&
        isWholeProps(child, wholeProps, rename)
      ) {
        return ts.factory.createIdentifier("props")
      }
      if (ts.isObjectLiteralExpression(child)) {
        return ts.factory.createObjectLiteralExpression(
          child.properties.map((property) =>
            ts.visitNode(property, visit, ts.isObjectLiteralElementLike),
          ),
          false,
        )
      }
      if (ts.isArrayLiteralExpression(child)) {
        return ts.factory.createArrayLiteralExpression(
          child.elements.map((element) =>
            ts.visitNode(element, visit, ts.isExpression),
          ),
          false,
        )
      }
      return ts.visitEachChild(child, visit, context)
    }
    return ts.visitNode(node, visit)
  }

const transformed = (sourceFile: ts.SourceFile, options?: RewriteOptions) => {
  const tracked: Tracked = new Map()
  const [result] = ts.transform(sourceFile, [
    (context) => {
      const visit = transformer(sourceFile, options, tracked)(context)
      return (file) => ts.visitNode(file, visit, ts.isSourceFile)
    },
  ]).transformed
  const parts: Fragment[] = []
  const collect = (node: ts.Node) => {
    const part = tracked.get(node)
    if (part) parts.push(part)
    else ts.forEachChild(node, collect)
  }
  collect(result)
  return { needs: needsOf(parts), result }
}

export const rewriteFragment = (code: string, options?: RewriteOptions) => {
  const sourceFile = sourceFileOf(`(${code})`, "expression.ts")
  const { needs, result } = transformed(sourceFile, options)
  const expression = expressionIn(result)!
  return fragment(
    printer.printNode(
      ts.EmitHint.Expression,
      ts.isParenthesizedExpression(expression)
        ? expression.expression
        : expression,
      sourceFile,
    ),
    needs,
  )
}

export const rewriteExpression = (code: string, options?: RewriteOptions) =>
  rewriteFragment(code, options).code

export const rewriteStatementFragment = (
  code: string,
  options?: RewriteOptions,
) => {
  const sourceFile = sourceFileOf(code, "statement.ts")
  const { needs, result } = transformed(sourceFile, options)
  return fragment(
    result.statements
      .map((statement) =>
        printer.printNode(ts.EmitHint.Unspecified, statement, sourceFile),
      )
      .join("\n"),
    needs,
  )
}

export const rewriteStatement = (code: string, options?: RewriteOptions) =>
  rewriteStatementFragment(code, options).code

const DEV = ts.factory.createIdentifier("DEV")

const DEV_IMPORT = named("../dev", "DEV")

export const devOnly = (part: Part) => {
  const warning = asFragment(part)
  const sourceFile = sourceFileOf(warning.code, "warning.ts")
  const text = sourceFile.statements
    .map((statement) =>
      printer.printNode(
        ts.EmitHint.Unspecified,
        ts.isIfStatement(statement) && !statement.elseStatement
          ? ts.factory.updateIfStatement(
              statement,
              ts.factory.createLogicalAnd(DEV, statement.expression),
              statement.thenStatement,
              undefined,
            )
          : ts.factory.createIfStatement(DEV, statement),
        sourceFile,
      ),
    )
    .join("\n")
  return uses(fragment(text, needsOf([warning])), DEV_IMPORT)
}

const blankText = (node: TreeNode) =>
  node.type === "text" && node.value.trim() === ""

export const wholeRest = (component: WholeRestReader) => {
  const roots = component.tree.filter((node) => !blankText(node))
  const [root] = roots
  if (root?.type !== "element") return false
  const content = root.children.filter((node) => !blankText(node))
  return (
    !!component.rest &&
    component.props.length === 0 &&
    component.derived.length === 0 &&
    component.reads.length === 0 &&
    roots.length === 1 &&
    !root.variable &&
    root.attributes.length === 1 &&
    root.attributes[0].kind === "spread" &&
    root.attributes[0].code === component.rest &&
    content.length === 1 &&
    content[0].type === "slot" &&
    content[0].name === "default" &&
    content[0].fallback.length === 0
  )
}

export const propsOnRoot = (tree: readonly TreeNode<CodeFacts>[]) =>
  tree
    .filter((node) => node.type === "element")
    .map((node) => ({
      ...node,
      attributes: node.attributes.map((item) =>
        item.kind === "spread" ? { ...item, code: "props" } : item,
      ),
      children: [],
    }))

export const chosenSpreadCode = (
  item: { negated?: boolean },
  spread: Part,
  condition: Part,
) =>
  item.negated
    ? code`${condition} ? {} : ${spread}`
    : code`${condition} ? ${spread} : {}`

const STYLE_OBJECT = named("../style", "styleObject")

export const styleOption = (
  component: { props: readonly { local: string; prop: string }[] },
  args: string[],
) => {
  const style = component.props.find(({ prop }) => prop === "style")
  return style ? { args, local: style.local } : undefined
}

export const styleImports = (imports: string[], parts: readonly Part[]) => {
  const text = parts.map((part) => asFragment(part).code).join("\n")
  return /\bmergeStyle\(/.test(text) || !/\bstyleObject\(/.test(text)
    ? imports
    : renamedImport(imports, "../style", "mergeStyle", "styleObject")
}

const PRINTED = sourceFileOf("", "printed.ts")

const printed = (node: ts.Node) =>
  printer.printNode(ts.EmitHint.Expression, node, PRINTED)

const propertyName = (key: string) =>
  isIdentifierName(key)
    ? ts.factory.createIdentifier(key)
    : ts.factory.createStringLiteral(key)

const objectProperties = (
  entries: readonly ObjectEntry[],
  { shorthand = true }: { shorthand?: boolean } = {},
) =>
  entries.map((entry) =>
    entry.spread !== undefined
      ? ts.factory.createSpreadAssignment(expressionOf(entry.spread))
      : shorthand && entry.code === entry.key
        ? ts.factory.createShorthandPropertyAssignment(entry.key)
        : ts.factory.createPropertyAssignment(
            propertyName(entry.key),
            expressionOf(entry.code),
          ),
  )

export const objectCode = (
  entries: readonly ObjectEntry[],
  options?: { shorthand?: boolean },
) =>
  printed(
    ts.factory.createObjectLiteralExpression(
      objectProperties(entries, options),
      false,
    ),
  )

export const objectMembers = (
  entries: readonly ObjectEntry[],
  options?: { shorthand?: boolean },
) =>
  objectProperties(entries, options).map((property) =>
    printer.printNode(ts.EmitHint.Unspecified, property, PRINTED),
  )

export const contextModule = (context: { folder?: string }, file: string) =>
  `${context.folder ? `../${context.folder}` : "."}/context.${file}`

export const contextModules = (component: ContextReader, file: string) =>
  component.contexts.map((context) => contextModule(context, file))

export const contextLines = (
  component: ContextReader,
  file: string,
  imports: ReturnType<typeof importsOf>,
) => contextModules(component, file).flatMap((module) => imports.line(module))

export const importedNames = (lines: readonly string[]) =>
  lines.flatMap((line) => {
    const [statement] = sourceFileOf(line, "import.ts").statements
    const clause =
      statement && ts.isImportDeclaration(statement)
        ? statement.importClause
        : undefined
    if (!clause) return []
    const bindings = clause.namedBindings
    return [
      ...(clause.name ? [clause.name.text] : []),
      ...(bindings && ts.isNamedImports(bindings)
        ? bindings.elements.map((element) => element.name.text)
        : bindings
          ? [bindings.name.text]
          : []),
    ]
  })

export const groupWarning = (
  component: { name: string },
  item: { group: string; grouped: string },
  checked: Part,
  grouped: Part = item.grouped,
) =>
  uses(
    fragment(
      printed(
        ts.factory.createCallExpression(
          ts.factory.createIdentifier("warnGroupedChecked"),
          undefined,
          [
            ts.factory.createStringLiteral(component.name),
            expressionOf(asFragment(grouped).code),
            expressionOf(asFragment(checked).code),
            ts.factory.createStringLiteral(item.group),
          ],
        ),
      ),
      needsOf([grouped, checked]),
    ),
    named("../dev", "warnGroupedChecked"),
  )

const helperImport = (
  component: { file: string },
  folder: string,
  module: string,
) =>
  `${component.file.split("/").at(-2) === folder ? "." : `../${folder}`}/${module}`

export const selectionImport = (component: { file: string }) =>
  helperImport(component, "ToggleGroup", "selection")

export const scriptImports = (component: { scripts: readonly string[] }) =>
  component.scripts.map((specifier) => `import ${JSON.stringify(specifier)}`)

export const slotOrder = (slots: readonly string[]) => [
  ...slots.filter((slot) => slot === "default"),
  ...slots.filter((slot) => slot !== "default").toSorted(byName),
]

export const indent = (text: string, spaces: number) =>
  text
    .split("\n")
    .map((line) => (line ? " ".repeat(spaces) + line : line))
    .join("\n")

export const componentImport = (
  { folder, local, name }: ComponentRef,
  extension: string,
) =>
  `import ${local} from "${folder ? `../${folder}` : "."}/${name}${extension}"`

export const propsImport = (
  propsType: string,
  file: string,
  extra: readonly string[] = [],
) =>
  `import type { ${[propsType === "Props" ? "Props" : `${propsType} as Props`, ...extra].join(", ")} } from "./${file}"`

export const eventRoots = (component: EventReader) => {
  const { events = [], multiRoot, rootElements } = component
  if (events.length === 0) return []
  if (
    multiRoot ||
    rootElements.length === 0 ||
    rootElements.some((node) => node.component)
  ) {
    throw unsupported(
      "BC404",
      at(
        component.file,
        component.tree.find((node) => node.type !== "text")?.position,
      ),
      `the event ${events[0]} on a component whose root isn't one element`,
      "render one root element, the one that fires the event, or drop the Events type from types.ts",
    )
  }
  return rootElements
}

export const hydratingRoots = (
  component: EventReader & {
    customRoots: ReadonlyMap<TreeElement<CodeFacts>, string | undefined>
  },
  listened = eventRoots(component),
) =>
  new Map(
    listened
      .filter((node) => component.customRoots.has(node))
      .map((node) => [node, component.customRoots.get(node)]),
  )
