import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import { type Ids, importedNames } from "./component-emit.ts"
import type { Item, Model } from "./component-models.ts"
import type { Frontmatter } from "./component-reader.ts"
import { scanCode, sourceFileOf, unwrap } from "./component-shared.ts"
import type {
  CodeFacts,
  Reads,
  TreeElement,
  TreeNode,
} from "./component-tree.ts"

export type ReadComponent<Facts = unknown> = Frontmatter & {
  chosenRest: boolean
  file: string
  ids: Ids
  item?: Item<Facts>
  model?: Model<Facts>
  multiRoot: boolean
  restOnRoot: boolean
  rootElements: TreeElement<Facts>[]
  scripts: string[]
  slots: string[]
  tree: TreeNode<Facts>[]
  variableTags: string[]
}

type ScriptReader<Derived, Provided, Warning> = {
  derived: readonly Derived[]
  provide?: { value: readonly Provided[] }
  warnings: readonly Warning[]
}

export type AnalysedComponent = ReturnType<typeof analyse>

const CUSTOM_TAG_LITERAL = /(["'`])[a-z][\w.]*-[\w.-]*\1/

const LOGICAL_OPERATORS: readonly ts.SyntaxKind[] = [
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
]

const buildsAnew = (
  node: ts.Node | undefined,
  expressions: ReadonlyMap<string, ts.Expression | undefined>,
  seen: Set<string>,
): boolean => {
  if (!node) return false
  if (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isNonNullExpression(node)
  ) {
    return buildsAnew(node.expression, expressions, seen)
  }
  if (ts.isConditionalExpression(node)) {
    return (
      buildsAnew(node.whenTrue, expressions, seen) ||
      buildsAnew(node.whenFalse, expressions, seen)
    )
  }
  if (
    ts.isBinaryExpression(node) &&
    LOGICAL_OPERATORS.includes(node.operatorToken.kind)
  ) {
    return (
      buildsAnew(node.left, expressions, seen) ||
      buildsAnew(node.right, expressions, seen)
    )
  }
  if (ts.isIdentifier(node)) {
    if (!expressions.has(node.text) || seen.has(node.text)) return false
    seen.add(node.text)
    return buildsAnew(expressions.get(node.text), expressions, seen)
  }
  return (
    ts.isArrowFunction(node) ||
    ts.isFunctionExpression(node) ||
    ts.isObjectLiteralExpression(node) ||
    ts.isArrayLiteralExpression(node) ||
    ts.isClassExpression(node) ||
    ts.isNewExpression(node) ||
    ts.isRegularExpressionLiteral(node)
  )
}

const unique = (names: readonly string[]) => [...new Set(names)]

export const customTagsOf = (
  { derived, props }: Pick<ReadComponent, "derived" | "props">,
  node: TreeElement,
) => {
  if (node.custom) return [node.tag]
  if (!node.variable) return []
  const source = [
    ...derived
      .filter(({ name }) => name === node.tag)
      .map((entry) => entry.code),
    ...props
      .filter(({ local }) => local === node.tag)
      .map((entry) => entry.default ?? ""),
  ].join(" ")
  return [...source.matchAll(new RegExp(CUSTOM_TAG_LITERAL, "g"))].map(
    ([literal]) => literal.slice(1, -1),
  )
}

const customTestOf = (
  { derived }: Pick<ReadComponent, "derived">,
  tag: string,
) => {
  const code = derived.find(({ name }) => name === tag)?.code
  const sourceFile = code
    ? sourceFileOf(`(${code})`, "expression.ts")
    : undefined
  const [statement] = sourceFile ? sourceFile.statements : []
  const expression =
    statement && ts.isExpressionStatement(statement)
      ? unwrap(statement.expression)
      : undefined
  if (expression && ts.isConditionalExpression(expression)) {
    const [whenTrue, whenFalse] = [
      expression.whenTrue,
      expression.whenFalse,
    ].map((branch) => {
      const node = unwrap(branch)
      return ts.isStringLiteralLike(node) ? node.text.includes("-") : undefined
    })
    const test = unwrap(expression.condition)
    const condition = test.getText(sourceFile)
    if (whenTrue === true && whenFalse === false) return condition
    if (whenTrue === false && whenFalse === true) {
      return ts.isIdentifier(test) || ts.isPropertyAccessExpression(test)
        ? `!${condition}`
        : `!(${condition})`
    }
  }
  return `${tag}.includes("-")`
}

const customRootsOf = (component: ReadComponent<CodeFacts>) =>
  new Map(
    component.rootElements.flatMap((node) =>
      customTagsOf(component, node).length === 0
        ? []
        : [[node, node.custom ? undefined : customTestOf(component, node.tag)]],
    ),
  )

const customTagOf = ({
  restOnRoot,
  rootElements,
}: Pick<ReadComponent, "restOnRoot" | "rootElements">) => {
  const tags = restOnRoot
    ? [
        ...new Set(
          rootElements.filter((node) => node.custom).map((node) => node.tag),
        ),
      ]
    : []
  return tags.length === 1 && tags[0].includes("-") ? tags[0] : undefined
}

const PLAIN_TAGS = new Set(["div", "span"])

const elementTagOf = (component: ReadComponent) => {
  const custom = customTagOf(component)
  const [root, ...others] = component.rootElements
  if (custom || !component.restOnRoot || others.length || !root?.variable) {
    return custom
  }
  const [tag, ...more] = customTagsOf(component, root)
  const code = component.derived.find(({ name }) => name === root.tag)?.code
  const literals = [...(code ?? "").matchAll(/(["'`])([a-z][\w-]*)\1/g)].map(
    ([, , literal]) => literal,
  )
  return tag &&
    !more.length &&
    literals.every((literal) => literal === tag || PLAIN_TAGS.has(literal))
    ? tag
    : undefined
}

export const valuesIn = <Facts>(
  nodes: readonly TreeNode<Facts>[],
): (Facts & { code: string })[] =>
  nodes.flatMap((node) => {
    if (node.type === "expression") return [node]
    if (node.type === "each") {
      return [
        { ...node, code: node.list },
        ...node.consts,
        ...valuesIn(node.children),
      ]
    }
    if (node.type === "if") {
      return [
        { ...node, code: node.test },
        ...valuesIn(node.consequent),
        ...valuesIn(node.alternate ?? []),
      ]
    }
    if (node.type === "slot") return valuesIn(node.fallback)
    if (node.type === "element") {
      return [
        ...node.attributes.filter(
          (item) =>
            item.kind === "expression" ||
            item.kind === "class" ||
            item.kind === "spread",
        ),
        ...valuesIn(node.children),
      ]
    }
    return []
  })

export const scriptValues = <Derived, Provided, Warning>(
  component: ScriptReader<Derived, Provided, Warning>,
) => [
  ...component.derived,
  ...component.warnings,
  ...(component.provide?.value ?? []),
]

export const allValues = <Facts, Derived, Provided, Warning>(
  component: ScriptReader<Derived, Provided, Warning> & {
    tree: readonly TreeNode<Facts>[]
  },
) => [...valuesIn(component.tree), ...scriptValues(component)]

const shapeOf = (expression: ts.Expression | undefined) => {
  const calls = new Set<string>()
  const passes = new Set<string>()
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      if (ts.isIdentifier(node.expression)) calls.add(node.expression.text)
      for (const argument of node.arguments) {
        if (ts.isIdentifier(argument)) passes.add(argument.text)
      }
    }
    ts.forEachChild(node, visit)
  }
  if (expression) visit(expression)
  const arrow = expression && unwrap(expression)
  return {
    ...(arrow &&
      ts.isArrowFunction(arrow) &&
      !ts.isBlock(arrow.body) && {
        arrow: {
          body: arrow.body.getText(),
          head: arrow
            .getSourceFile()
            .text.slice(arrow.getStart(), arrow.equalsGreaterThanToken.end),
        },
      }),
    calls,
    passes,
  }
}

export const analyse = (component: ReadComponent) => {
  const { derived, ids, props, provide, reads, rest, slots, trimmedSlots } =
    component
  const scope = {
    bases: ids.bases,
    contexts: new Set(reads.map(({ name }) => name)),
    derived: new Set(derived.map(({ name }) => name)),
    props: new Set(props.map(({ local }) => local)),
    trimmed: new Map(trimmedSlots.map(({ local, slot }) => [local, slot])),
  }
  const scanned = (code: string, loop: ReadonlySet<string>) => {
    const { expression, names, slots: checked } = scanCode(code)
    const read = [...names.keys()]
    return {
      expression,
      shape: shapeOf(expression),
      reads: {
        contexts: read.filter((name) => scope.contexts.has(name)),
        derived: unique(
          read.flatMap((name) =>
            scope.derived.has(name) ? [name] : (scope.bases.get(name) ?? []),
          ),
        ),
        loop: read.filter((name) => loop.has(name)),
        names,
        props: read.filter((name) => scope.props.has(name)),
        rest: rest !== undefined && names.has(rest),
        slots: unique([
          ...checked,
          ...read.flatMap((name) => scope.trimmed.get(name) ?? []),
        ]),
      },
    }
  }
  const scans = derived.map((value) => scanned(value.code, new Set()))
  const expressions = new Map(
    derived.map(({ name }, index) => [name, scans[index].expression]),
  )
  const slotReaders = new Set<string>()
  const trackedNames = new Set<string>()
  const readsSlot = ({ derived: consts, slots: checked }: Reads) =>
    checked.length > 0 || consts.some((name) => slotReaders.has(name))
  const isTracked = ({
    contexts,
    derived: consts,
    props: read,
    rest: readsRest,
    slots: checked,
  }: Reads) =>
    contexts.length > 0 ||
    read.length > 0 ||
    readsRest ||
    checked.length > 0 ||
    consts.some((name) => trackedNames.has(name))
  const analysedDerived = derived.map((value, index) => {
    const { expression, reads: valueReads, shape } = scans[index]
    const facts = {
      ...value,
      newEachRender: buildsAnew(expression, expressions, new Set([value.name])),
      reads: valueReads,
      readsSlot: readsSlot(valueReads),
      shape,
      tracked: isTracked(valueReads),
    }
    if (facts.readsSlot) slotReaders.add(value.name)
    if (facts.tracked) trackedNames.add(value.name)
    return facts
  })
  const valueOf = <Value extends { code: string }>(
    value: Value,
    loop: ReadonlySet<string>,
  ) => {
    const { expression, reads: valueReads, shape } = scanned(value.code, loop)
    return {
      ...value,
      newEachRender: buildsAnew(expression, expressions, new Set()),
      reads: valueReads,
      readsSlot: readsSlot(valueReads),
      shape,
    }
  }
  const readsOf = (code: string, loop: ReadonlySet<string>) => {
    const { reads: codeReads, shape } = scanned(code, loop)
    return { reads: codeReads, readsSlot: readsSlot(codeReads), shape }
  }
  const annotate = (nodes: readonly TreeNode[], loop: ReadonlySet<string>) => {
    for (const node of nodes) {
      if (node.type === "expression") {
        Object.assign(node, readsOf(node.code, loop))
      } else if (node.type === "if") {
        Object.assign(node, readsOf(node.test, loop))
        annotate(node.consequent, loop)
        annotate(node.alternate ?? [], loop)
      } else if (node.type === "slot") {
        annotate(node.fallback, loop)
      } else if (node.type === "element") {
        for (const item of node.attributes) {
          if ("code" in item) Object.assign(item, readsOf(item.code, loop))
        }
        for (const item of node.attributes) {
          if (item.kind === "spread" && item.condition !== undefined) {
            item.conditionReads = readsOf(item.condition, loop).reads
          }
        }
        annotate(node.children, loop)
      } else if (node.type === "each") {
        Object.assign(node, readsOf(node.list, loop))
        const inner = new Set([...loop, ...node.declares])
        node.consts = node.consts.map((value) => valueOf(value, inner))
        annotate(node.children, inner)
      }
    }
  }
  annotate(component.tree, new Set())
  const annotated = component as ReadComponent<CodeFacts>
  return {
    ...annotated,
    customRoots: customRootsOf(annotated),
    customTag: customTagOf(annotated),
    elementTag: elementTagOf(annotated),
    declared: new Set([
      ...props.map(({ local }) => local),
      ...derived.map(({ name }) => name),
      ...reads.map(({ name }) => name),
      ...importedNames(component.imports),
      ...component.components.map(({ local }) => local),
    ]),
    derived: analysedDerived,
    provide: provide && {
      ...provide,
      value: provide.value.map((value) => valueOf(value, new Set())),
    },
    stringSlots: props.flatMap(({ local, prop }) => {
      const slot = slots.find((name) => slotProp(name) === prop)
      return slot === undefined ? [] : [{ local, prop, slot }]
    }),
    warnings: component.warnings.map((warning) => valueOf(warning, new Set())),
  }
}
