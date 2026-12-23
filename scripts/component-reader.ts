import { existsSync } from "node:fs"
import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"
import { parse } from "@astrojs/compiler"
import type {
  AttributeNode,
  ElementNode,
  ExpressionNode,
  Node as AstroNode,
} from "@astrojs/compiler/types"
import ts from "typescript"
import {
  BOOLEAN_ATTRIBUTES,
  BOOLEAN_WHEN_BOOLEAN,
} from "../packages/opui/nunjucks/attributes.ts"
import type { ComponentApi } from "../src/component-api/types.ts"
import { allValues, analyse } from "./component-analysis.ts"
import { type Ids, rewriteExpression } from "./component-emit.ts"
import { shapeWhitespace } from "./component-layout.ts"
import {
  bindingOf,
  isCheckedAttribute,
  type Item,
  type ModelApi,
  recognizeModel,
} from "./component-models.ts"
import {
  at,
  byName,
  capitalize,
  childLists,
  containsKind,
  elementsIn,
  expressionIn,
  folderOf,
  identifiersIn,
  isBlank,
  parenthesized,
  positionOf,
  root,
  sourceFileOf,
  spreads,
  unsupported,
  unwrap,
} from "./component-shared.ts"
import type {
  ComponentRef,
  Position,
  TreeAttribute,
  TreeNode,
} from "./component-tree.ts"
import { BOOLEAN_ATTRIBUTES as HTML_BOOLEAN_ATTRIBUTES } from "./html-tokens.ts"
import { attributeNode } from "./markup-nodes.ts"

type Prop = {
  default?: string
  local: string
  position: Position
  prop: string
}

type Derived = {
  code: string
  fn: boolean
  name: string
  position?: Position
}

type OptionalTag = { tag: string; test: string }

type Provide = {
  context: ComponentRef
  html: string
  position: Position
  slot: string
  value: { code: string; key: string }[]
}

export type Frontmatter = {
  components: ComponentRef[]
  contexts: ComponentRef[]
  derived: Derived[]
  helpers: string[]
  idBases: [factory: string, name: string][]
  idPrefixes: string[]
  imports: string[]
  optionalTags: (OptionalTag & { name: string })[]
  props: Prop[]
  propsType: string
  provide?: Provide
  reads: { context: ComponentRef; name: string }[]
  rest?: string
  trimmedSlots: { local: string; slot: string }[]
  warnings: { block?: boolean; code: string }[]
}

type Context = {
  components: readonly ComponentRef[]
  file: string
  foreign?: boolean
  jsx?: boolean
  listKeys: ReadonlyMap<string, string>
  locals: ReadonlySet<string>
  optionalTags: ReadonlyMap<string, OptionalTag>
  provide?: Provide
  source: string
  staticTags: ReadonlyMap<string, string>
  trimmedSlots: ReadonlyMap<string, string>
}

type ScriptNode = ElementNode & { name: "script" }

type ContextCall = ts.CallExpression & {
  expression: ts.PropertyAccessExpression
}

type PlainProperty =
  | ts.ShorthandPropertyAssignment
  | (ts.PropertyAssignment & { name: ts.Identifier })

const apiDir = join(root, "src/component-api")

let apiIndex: Map<string, ComponentApi> | undefined

export const loadApis = async () => {
  if (apiIndex) return apiIndex
  const folders = (await readdir(apiDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()
  const entries: [string, ComponentApi][] = []
  for (const folder of folders) {
    const file = join(apiDir, folder, "api.ts")
    if (!existsSync(file)) continue
    const { default: api }: { default: ComponentApi } = await import(file)
    if (api.source) entries.push([`${api.source}/${api.component}`, api])
  }
  apiIndex = new Map(entries)
  return apiIndex
}

export const apiOf = async (folder: string, name: string) =>
  (await loadApis()).get(`${folder}/${name}`)

const MARKUP = "__markup"

const HELPER_MODULES = new Set(["../dev", "../id", "../style", "../tag"])

const CONTEXT_MODULE = /^(?:\.\.\/([^/]+)|\.)\/context\.astro$/

const SLOT_RENDER = /^Astro\.slots\.render\("([^"]+)"\)$/

const ID_BASE = "base"
const ID_FACTORIES = new Set(["createId", "createIds"])

const BROWSER_FILLED = new Set(["selectedcontent"])

const STATIC_TAG = /^"([a-z][a-z0-9-]*)"$/

const idFactoryOf = (initializer: ts.Expression, sourceFile: ts.SourceFile) => {
  if (
    !ts.isCallExpression(initializer) ||
    !ts.isIdentifier(initializer.expression) ||
    !ID_FACTORIES.has(initializer.expression.text) ||
    initializer.arguments[0]?.getText(sourceFile) !== "Astro.locals"
  ) {
    return undefined
  }
  const [, prefix, id] = initializer.arguments
  if (initializer.expression.text === "createId") {
    return initializer.arguments.length === 1 ? { kind: "prefix" } : undefined
  }
  return prefix &&
    ts.isStringLiteral(prefix) &&
    initializer.arguments.length <= 3
    ? { id: id?.getText(sourceFile), kind: "base", prefix: prefix.text }
    : undefined
}

const withoutIdFactories = (line: string) => {
  const match = /^import \{([^}]*)\} from "\.\.\/id"$/.exec(line)
  if (!match) return line
  const names = match[1]
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name && !ID_FACTORIES.has(name))
  return names.length ? `import { ${names.join(", ")} } from "../id"` : ""
}

const readFrontmatter = (code: string, file: string) => {
  const sourceFile = sourceFileOf(code)
  const result: Frontmatter = {
    components: [],
    contexts: [],
    derived: [],
    helpers: [],
    idBases: [],
    idPrefixes: [],
    imports: [],
    props: [],
    propsType: "",
    provide: undefined,
    reads: [],
    optionalTags: [],
    rest: undefined,
    trimmedSlots: [],
    warnings: [],
  }
  const compact = (node: ts.Node) =>
    node.getText(sourceFile).replace(/\s+/g, "").replace(/,\)/g, ")")
  const trimmedSlotOf = (node: ts.Expression) => {
    if (!ts.isConditionalExpression(node)) return undefined
    const has = /^Astro\.slots\.has\("([^"]+)"\)$/.exec(compact(node.condition))
    const call = unwrap(node.whenTrue)
    const awaited =
      ts.isCallExpression(call) &&
      call.expression.getText(sourceFile) === "trimEdges" &&
      call.arguments.length === 1
        ? unwrap(call.arguments[0])
        : undefined
    const rendered =
      awaited &&
      ts.isAwaitExpression(awaited) &&
      SLOT_RENDER.exec(compact(unwrap(awaited.expression)))
    const empty = unwrap(node.whenFalse)
    return has &&
      rendered &&
      has[1] === rendered[1] &&
      ts.isStringLiteral(empty) &&
      empty.text === ""
      ? has[1]
      : undefined
  }
  const optionalTagOf = (node: ts.Expression) => {
    if (!ts.isConditionalExpression(node)) return undefined
    const branches = [unwrap(node.whenTrue), unwrap(node.whenFalse)]
    const fragment = branches.find(
      (branch) => ts.isIdentifier(branch) && branch.text === "Fragment",
    )
    const tag = branches.find((branch) => ts.isStringLiteral(branch))
    if (!fragment || !tag) return undefined
    const condition = node.condition.getText(sourceFile)
    return {
      tag: tag.text,
      test: tag === branches[0] ? condition : `!(${condition})`,
    }
  }
  const handlerString = (node: ts.Node) =>
    ts.isPropertyAssignment(node) &&
    /^on[a-z]/.test(node.name.getText(sourceFile)) &&
    ts.isStringLiteral(node.initializer)
  const isPlainProperty = (
    property: ts.ObjectLiteralElementLike,
  ): property is PlainProperty =>
    ts.isShorthandPropertyAssignment(property) ||
    (ts.isPropertyAssignment(property) && ts.isIdentifier(property.name))
  const devFunctions = new Set<string>()
  const contextOf = (node: ts.Node) => {
    const owner = ts.isPropertyAccessExpression(node) && node.expression
    return owner && ts.isIdentifier(owner)
      ? result.contexts.find(({ local }) => local === owner.text)
      : undefined
  }
  const contextCall = (node: ts.Node, method: string): node is ContextCall =>
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    !!contextOf(node.expression) &&
    node.expression.name.text === method
  const isWarning = (
    statement: ts.Statement,
  ): statement is ts.ExpressionStatement =>
    ts.isExpressionStatement(statement) &&
    ts.isCallExpression(statement.expression) &&
    ts.isIdentifier(statement.expression.expression) &&
    devFunctions.has(statement.expression.expression.text)
  for (const statement of sourceFile.statements) {
    const here = at(file, positionOf(statement))
    if (ts.isImportDeclaration(statement)) {
      const specifier = (statement.moduleSpecifier as ts.StringLiteral).text
      const clause = statement.importClause
      const named =
        clause?.namedBindings && ts.isNamedImports(clause.namedBindings)
          ? clause.namedBindings.elements
          : undefined
      if (specifier === "./types.astro") {
        const [element] = named!
        result.propsType = element.propertyName?.text ?? element.name.text
        continue
      }
      if (
        specifier === "../cx" ||
        specifier === "../whitespace" ||
        specifier === "astro/types"
      ) {
        continue
      }
      const context = CONTEXT_MODULE.exec(specifier)
      if (context && named) {
        for (const element of named) {
          const local = element.name.text
          result.contexts.push({
            folder: context[1],
            local,
            name: capitalize(local.replace(/Context$/, "")),
          })
        }
        continue
      }
      if (specifier.endsWith(".astro") && clause?.name) {
        const match = /^(?:\.\.\/([^/]+)|\.)\/([^/]+)\.astro$/.exec(specifier)
        if (!match)
          throw unsupported("BC101", here, `the import of ${specifier}`)
        result.components.push({
          folder: match[1],
          local: clause.name.text,
          name: match[2],
        })
        continue
      }
      if (specifier === "../attrs") continue
      if (
        named &&
        ((specifier.startsWith("./") && !specifier.endsWith(".astro")) ||
          HELPER_MODULES.has(specifier) ||
          /^\.\.\/[A-Z]\w*\/[a-z][\w-]*$/.test(specifier))
      ) {
        if (specifier === "../dev") {
          for (const element of named) {
            devFunctions.add(element.name.text)
          }
        }
        if (specifier === "../tag") {
          result.helpers.push(...named.map((element) => element.name.text))
        }
        result.imports.push(statement.getText(sourceFile))
        continue
      }
      throw unsupported("BC101", here, `the import of ${specifier}`)
    }
    const text = statement.getText(sourceFile).split("\n")[0]
    if (
      ts.canHaveModifiers(statement) &&
      ts
        .getModifiers(statement)
        ?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      throw unsupported("BC102", here, `the frontmatter statement \`${text}\``)
    }
    const usesProps = (node: ts.Node) =>
      containsKind(
        node,
        (child) =>
          ts.isPropertyAccessExpression(child) &&
          child.getText(sourceFile) === "Astro.props",
      )
    if (!ts.isVariableStatement(statement) && usesProps(statement)) {
      throw unsupported(
        "BC103",
        here,
        `Astro.props in \`${text}\``,
        "destructure what the statement needs and read the names",
      )
    }
    if (ts.isVariableStatement(statement)) {
      const [declaration] = statement.declarationList.declarations
      const propsSource = declaration.initializer
        ? unwrap(declaration.initializer)
        : undefined
      const fromProps =
        !!propsSource &&
        (propsSource.getText(sourceFile) === "Astro.props" ||
          (ts.isAsExpression(propsSource) &&
            propsSource.expression.getText(sourceFile) === "Astro.props"))
      if (
        statement.declarationList.declarations.length === 1 &&
        ts.isObjectBindingPattern(declaration.name) &&
        fromProps &&
        result.props.length === 0 &&
        !result.rest
      ) {
        for (const element of declaration.name.elements) {
          const { name, propertyName } = element
          if (
            !ts.isIdentifier(name) ||
            (propertyName && ts.isComputedPropertyName(propertyName))
          ) {
            throw unsupported(
              "BC103",
              at(file, positionOf(element)),
              `the prop pattern \`${element.getText(sourceFile)}\``,
              "destructure each prop by its own name, and read what's in it below",
            )
          }
          const local = name.text
          if (element.dotDotDotToken) {
            result.rest = local
            continue
          }
          result.props.push({
            default:
              element.initializer &&
              (ts.isObjectLiteralExpression(element.initializer) ||
                ts.isArrayLiteralExpression(element.initializer))
                ? rewriteExpression(element.initializer.getText(sourceFile))
                : element.initializer?.getText(sourceFile),
            local,
            position: positionOf(element),
            prop: propertyName ? propertyName.text : local,
          })
        }
        continue
      }
      const simple =
        statement.declarationList.declarations.length === 1 &&
        ts.isIdentifier(declaration.name) &&
        !declaration.type &&
        !!declaration.initializer
      const name = simple ? declaration.name.text : ""
      const initializer = simple ? unwrap(declaration.initializer) : undefined
      if (initializer && usesProps(initializer)) {
        throw unsupported(
          "BC103",
          here,
          `Astro.props in \`${text}\``,
          "destructure what the statement needs and read the names",
        )
      }
      const factory = initializer && idFactoryOf(initializer, sourceFile)
      if (factory?.kind === "prefix") {
        result.idPrefixes.push(name)
        continue
      }
      if (factory?.kind === "base") {
        if (result.idBases.length > 0) {
          throw unsupported("BC106", here, `a second createIds in \`${text}\``)
        }
        result.idBases.push([name, ID_BASE])
        const fallback = `\`${factory.prefix}-\${Astro.locals}\``
        result.derived.push({
          code: factory.id
            ? `${/^[\w$.?]+$/.test(factory.id) ? factory.id : `(${factory.id})`} || ${fallback}`
            : fallback,
          fn: false,
          name: ID_BASE,
        })
        continue
      }
      if (
        initializer &&
        contextCall(initializer, "get") &&
        initializer.arguments.length === 0
      ) {
        result.reads.push({
          context: contextOf(initializer.expression)!,
          name,
        })
        continue
      }
      const trimmedSlot = initializer && trimmedSlotOf(initializer)
      if (trimmedSlot) {
        result.trimmedSlots.push({
          local: name,
          slot: trimmedSlot,
        })
        continue
      }
      const optionalTag = initializer && optionalTagOf(initializer)
      if (optionalTag) {
        result.optionalTags.push({
          name,
          ...optionalTag,
        })
        continue
      }
      if (
        initializer &&
        containsKind(
          initializer,
          (node) => ts.isIdentifier(node) && node.text === "Fragment",
        )
      ) {
        throw unsupported(
          "BC107",
          here,
          `Fragment as a value in \`${text}\``,
          "write it as a condition between one tag and Fragment",
        )
      }
      if (initializer && containsKind(initializer, handlerString)) {
        throw unsupported(
          "BC108",
          here,
          `a handler string in \`${text}\``,
          'React drops a string handler and Svelte refuses one; give the element a custom command (command="--name" and commandfor) that an element in packages/opui/elements/ handles, as Copy and Callout do',
        )
      }
      if (initializer && ts.isAwaitExpression(initializer)) {
        const call = unwrap(initializer.expression)
        const [value, render] = ts.isCallExpression(call)
          ? call.arguments.map((argument) => unwrap(argument))
          : []
        const rendered =
          render &&
          ts.isArrowFunction(render) &&
          render.parameters.length === 0 &&
          SLOT_RENDER.exec(compact(unwrap(render.body)))
        if (
          rendered &&
          contextCall(call, "provide") &&
          call.arguments.length === 2 &&
          ts.isObjectLiteralExpression(value) &&
          value.properties.every(isPlainProperty)
        ) {
          if (result.provide) {
            throw unsupported("BC109", here, "a second context provide")
          }
          result.provide = {
            context: contextOf(call.expression)!,
            html: name,
            position: positionOf(declaration),
            slot: rendered[1],
            value: value.properties.filter(isPlainProperty).map((property) => ({
              code: ts.isShorthandPropertyAssignment(property)
                ? property.name.text
                : property.initializer.getText(sourceFile),
              key: property.name.text,
            })),
          }
          continue
        }
      }
      if (
        initializer &&
        containsKind(initializer, (node) => contextCall(node, "get"))
      ) {
        throw unsupported(
          "BC109",
          here,
          `a context get() inside \`${text}\``,
          "assign the get() to its own const first",
        )
      }
      if (
        initializer &&
        !containsKind(initializer, (node) => ts.isAwaitExpression(node))
      ) {
        result.derived.push({
          code: declaration.initializer!.getText(sourceFile),
          fn:
            ts.isArrowFunction(initializer) ||
            ts.isFunctionExpression(initializer),
          name,
          position: positionOf(declaration),
        })
        continue
      }
      throw unsupported("BC102", here, `the frontmatter statement \`${text}\``)
    }
    if (isWarning(statement)) {
      result.warnings.push({ code: statement.expression.getText(sourceFile) })
      continue
    }
    if (
      ts.isIfStatement(statement) &&
      !statement.elseStatement &&
      (ts.isBlock(statement.thenStatement)
        ? statement.thenStatement.statements
        : [statement.thenStatement]
      ).every(isWarning)
    ) {
      result.warnings.push({
        block: true,
        code: statement.getText(sourceFile),
      })
      continue
    }
    throw unsupported("BC102", here, `the frontmatter statement \`${text}\``)
  }
  if (!result.propsType) throw unsupported("BC104", file, "no Props import")
  if (result.props.length === 0 && !result.rest) {
    throw unsupported("BC105", file, "no Astro.props destructuring")
  }
  const [idBase] = result.idBases
  const baseAlias =
    idBase &&
    result.derived.find(
      ({ code, fn }) => !fn && code.replace(/\s/g, "") === `${idBase[0]}()`,
    )
  if (baseAlias) {
    result.idBases = [[idBase[0], baseAlias.name]]
    result.derived = result.derived.flatMap((entry) =>
      entry === baseAlias
        ? []
        : entry.name === ID_BASE
          ? [{ ...entry, name: baseAlias.name }]
          : [entry],
    )
  }
  if (
    result.idBases.length > 0 &&
    [
      ...result.props.map(({ local }) => local),
      ...result.derived.map(({ name }) => name),
    ].filter((name) => name === ID_BASE).length > 1
  ) {
    throw unsupported("BC106", file, `a \`${ID_BASE}\` next to createIds`)
  }
  result.imports = result.imports
    .map((line) => withoutIdFactories(line))
    .filter(Boolean)
  return result
}

const uncast = (node: ts.Expression) => {
  const inner = unwrap(node)
  return ts.isAsExpression(inner) ? unwrap(inner.expression) : inner
}

const chosenSpread = (node: ts.Expression) => {
  const choice = uncast(node)
  if (!ts.isConditionalExpression(choice)) return undefined
  const whenTrue = uncast(choice.whenTrue)
  const whenFalse = uncast(choice.whenFalse)
  const empty = (branch: ts.Expression) =>
    ts.isObjectLiteralExpression(branch) && branch.properties.length === 0
  const spread =
    ts.isIdentifier(whenTrue) && empty(whenFalse)
      ? whenTrue
      : ts.isIdentifier(whenFalse) && empty(whenTrue)
        ? whenFalse
        : undefined
  if (!spread) return undefined
  return {
    condition: choice.condition,
    negated: spread === whenFalse,
    spread,
  }
}

const WRITTEN_AS_TEXT = new Set(
  [...HTML_BOOLEAN_ATTRIBUTES].filter(
    (name) => !BOOLEAN_ATTRIBUTES.has(name) && !BOOLEAN_WHEN_BOOLEAN.has(name),
  ),
)

const isOn = (code: string) => {
  const node = parenthesized(code, "boolean.ts")
  const empty = (branch: ts.Expression) => {
    const inner = unwrap(branch)
    return (
      inner.kind === ts.SyntaxKind.NullKeyword ||
      (ts.isIdentifier(inner) && inner.text === "undefined")
    )
  }
  return (
    node.kind === ts.SyntaxKind.TrueKeyword ||
    ts.isStringLiteral(node) ||
    empty(node) ||
    (ts.isConditionalExpression(node) &&
      (empty(node.whenTrue) || empty(node.whenFalse))) ||
    (ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.BarBarToken &&
      empty(node.right))
  )
}

const attributeOf = (
  item: AttributeNode,
  context: Context,
  element = false,
): TreeAttribute => {
  if (item.kind === "spread") {
    const sourceFile = sourceFileOf(`(${item.name})`, "spread.ts")
    const written = unwrap(expressionIn(sourceFile)!)
    const filtered =
      ts.isCallExpression(written) &&
      ts.isIdentifier(written.expression) &&
      written.expression.text === "defined" &&
      written.arguments.length === 1
    const expression = filtered ? unwrap(written.arguments[0]) : written
    const cast =
      ts.isAsExpression(expression) &&
      ts.isIdentifier(unwrap(expression.expression))
        ? unwrap(expression.expression)
        : expression
    const castTag = ts.isAsExpression(expression)
      ? /^HTMLAttributes<"([\w-]+)">$/.exec(
          expression.type.getText(sourceFile),
        )?.[1]
      : undefined
    const chosen = chosenSpread(expression)
    if (chosen) {
      return {
        ...(castTag && { cast: castTag }),
        code: chosen.spread.text,
        condition: chosen.condition.getText(sourceFile),
        ...(filtered && { defined: true }),
        kind: "spread",
        negated: chosen.negated,
      }
    }
    return {
      ...(castTag && { cast: castTag }),
      code: cast.getText(sourceFile),
      ...(filtered && { defined: true }),
      kind: "spread",
    }
  }
  if (item.kind === "expression" && item.name === "class:list") {
    return { kind: "class", code: item.value }
  }
  if (item.kind === "expression" && item.name === "class") {
    const code = item.value.trim()
    const match = /^cx\(([\s\S]*)\)$/.exec(code)
    if (!match)
      throw unsupported(
        "BC201",
        at(context.file, item.position?.start),
        `class={${code}}`,
      )
    return { kind: "class", code: match[1].trim() }
  }
  if (item.kind === "quoted" && /^on[a-z]/.test(item.name)) {
    throw unsupported(
      "BC108",
      at(context.file, item.position?.start),
      `the handler string ${item.name}="${item.value}"`,
      'React drops a string handler and Svelte refuses one; give the element a custom command (command="--name" and commandfor) that an element in packages/opui/elements/ handles, as Copy and Callout do',
    )
  }
  const read = attributeNode(item, (what) =>
    unsupported("BC201", at(context.file, item.position?.start), what),
  )
  if (
    item.kind === "expression" &&
    read.kind === "expression" &&
    element &&
    WRITTEN_AS_TEXT.has(read.name) &&
    !isOn(read.code)
  ) {
    throw unsupported(
      "BC211",
      at(context.file, item.position?.start),
      `${read.name}={${read.code}}`,
    )
  }
  return read
}

const markupIdentifier = (index: number) => `${MARKUP}${index}`

const bindingNames = (name: ts.BindingName): string[] =>
  ts.isIdentifier(name)
    ? [name.text]
    : ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name)
      ? name.elements.flatMap((element) =>
          ts.isBindingElement(element) ? bindingNames(element.name) : [],
        )
      : []

const startOf = (
  node: AstroNode,
  { source }: { source: string },
): Position | undefined => {
  if (node.type !== "expression") return node.position?.start
  const before = source
    .slice(0, source.indexOf("{", node.position!.start.offset))
    .split("\n")
  return { column: before.at(-1)!.length + 1, line: before.length }
}

const expressionNode = (node: ExpressionNode, context: Context): TreeNode[] => {
  const markup: AstroNode[] = []
  const code = node.children
    .map((child) => {
      if (child.type === "text") return child.value
      markup.push(child)
      return markupIdentifier(markup.length - 1)
    })
    .join("")
    .trim()
  const sourceFile = sourceFileOf(`(${code})`, "expression.ts")
  const [statement] = sourceFile.statements
  const { parseDiagnostics } = sourceFile as ts.SourceFile & {
    parseDiagnostics: readonly ts.Diagnostic[]
  }
  if (
    parseDiagnostics.length > 0 ||
    sourceFile.statements.length !== 1 ||
    !ts.isExpressionStatement(statement)
  ) {
    throw unsupported(
      "BC202",
      at(context.file, startOf(node, context)),
      `the expression {${code}}`,
    )
  }
  const placeholder = (expression: ts.Node) => {
    const inner = unwrap(expression)
    if (!ts.isIdentifier(inner) || !inner.text.startsWith(MARKUP)) {
      return undefined
    }
    return markup[Number(inner.text.slice(MARKUP.length))]
  }
  const hasPlaceholder = (expression: ts.Node) =>
    expression.getText(sourceFile).includes(MARKUP)
  const nodesOf = (expression: ts.Node, scope: Context): TreeNode[] => {
    const inner = unwrap(expression)
    const child = placeholder(inner)
    if (child) return toTree([child], { ...scope, jsx: true })
    if (
      ts.isBinaryExpression(inner) &&
      inner.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
      placeholder(inner.right)
    ) {
      if (hasPlaceholder(inner.left)) {
        throw unsupported(
          "BC202",
          at(context.file, startOf(node, context)),
          `the expression {${code}}`,
        )
      }
      return [
        {
          consequent: nodesOf(inner.right, scope),
          test: inner.left.getText(sourceFile),
          type: "if",
        },
      ]
    }
    if (ts.isConditionalExpression(inner) && hasPlaceholder(inner)) {
      if (hasPlaceholder(inner.condition)) {
        throw unsupported(
          "BC202",
          at(context.file, startOf(node, context)),
          `the expression {${code}}`,
        )
      }
      return [
        {
          alternate: nodesOf(inner.whenFalse, scope),
          consequent: nodesOf(inner.whenTrue, scope),
          test: inner.condition.getText(sourceFile),
          type: "if",
        },
      ]
    }
    if (hasPlaceholder(inner)) {
      throw unsupported(
        "BC202",
        at(context.file, startOf(node, context)),
        `the expression {${code}}, whose branches hold more than one element`,
      )
    }
    const text = inner.getText(sourceFile)
    return text === "undefined" || text === "null"
      ? []
      : [{ code: text, type: "expression" }]
  }
  const expression = unwrap(statement.expression)
  const mapped =
    ts.isCallExpression(expression) &&
    ts.isPropertyAccessExpression(expression.expression) &&
    expression.expression.name.text === "map" &&
    expression.arguments.length === 1
      ? {
          callback: unwrap(expression.arguments[0]),
          source: expression.expression,
        }
      : undefined
  const callback = mapped?.callback
  if (
    mapped &&
    callback &&
    ts.isArrowFunction(callback) &&
    hasPlaceholder(callback)
  ) {
    const describe = (what: string) =>
      unsupported(
        "BC203",
        at(context.file, startOf(node, context)),
        `the expression {${code}}, whose ${what}`,
      )
    if (
      callback.parameters.length > 2 ||
      (callback.parameters[1] && !ts.isIdentifier(callback.parameters[1].name))
    ) {
      throw describe("map callback takes more than the item and its index")
    }
    const [parameter, indexParameter] = callback.parameters
    const statements = ts.isBlock(callback.body) ? callback.body.statements : []
    const consts: { code: string; name: string }[] = []
    let returned: ts.Expression | undefined = ts.isBlock(callback.body)
      ? undefined
      : callback.body
    for (const [index, inner] of statements.entries()) {
      const declarations = ts.isVariableStatement(inner)
        ? inner.declarationList.declarations
        : []
      const [declaration] = declarations
      if (
        declaration &&
        declarations.length === 1 &&
        ts.isIdentifier(declaration.name) &&
        declaration.initializer &&
        !hasPlaceholder(declaration.initializer)
      ) {
        consts.push({
          code: declaration.initializer.getText(sourceFile),
          name: declaration.name.text,
        })
        continue
      }
      if (
        ts.isReturnStatement(inner) &&
        inner.expression &&
        index === statements.length - 1
      ) {
        returned = inner.expression
        continue
      }
      throw describe(
        `map callback has the statement \`${inner.getText(sourceFile).split("\n")[0]}\``,
      )
    }
    if (!returned) throw describe("map callback returns nothing")
    const unavailable = new Set([
      ...context.locals,
      ...bindingNames(parameter.name),
      ...consts.map(({ name }) => name),
    ])
    const index =
      (indexParameter?.name as ts.Identifier | undefined)?.text ??
      [
        "index",
        ...(ts.isIdentifier(parameter.name)
          ? [`${parameter.name.text}Index`]
          : []),
        ...Array.from(
          { length: unavailable.size + 1 },
          (_, n) => `index${n + 2}`,
        ),
      ].find((name) => !unavailable.has(name))!
    const declared = new Set([
      ...bindingNames(parameter.name),
      ...(indexParameter ? [index] : []),
      ...consts.map(({ name }) => name),
    ])
    const scope = {
      ...context,
      locals: new Set([...context.locals, ...declared]),
      staticTags: new Map(
        [...context.staticTags].filter(([name]) => !declared.has(name)),
      ),
    }
    const children = nodesOf(returned, scope)
    const roots = children.filter((child) => !isBlank(child))
    const [root] = roots
    if (roots.length !== 1 || root.type !== "element") {
      throw describe("map callback doesn't return one element")
    }
    const list = mapped.source.expression.getText(sourceFile)
    const keyField = context.listKeys?.get(list.trim())
    const keyOf = () => {
      if (keyField === undefined) return index
      if (ts.isIdentifier(parameter.name)) {
        return `${parameter.name.text}.${keyField}`
      }
      const field = ts.isObjectBindingPattern(parameter.name)
        ? parameter.name.elements.find(
            (element) =>
              !element.dotDotDotToken &&
              ts.isIdentifier(element.name) &&
              (element.propertyName ?? element.name).getText(sourceFile) ===
                keyField,
          )
        : undefined
      if (!field) throw describe(`item drops the ${keyField} it is keyed by`)
      return (field.name as ts.Identifier).text
    }
    return [
      {
        children,
        consts,
        declares: [
          ...bindingNames(parameter.name),
          index,
          ...consts.map(({ name }) => name),
        ],
        index,
        item: parameter.getText(sourceFile),
        key: keyOf(),
        ...(keyField !== undefined && { keyField }),
        list,
        optional: !!mapped.source.questionDotToken,
        row: root,
        type: "each",
      },
    ]
  }
  return nodesOf(expression, context)
}

const slotOfHtml = (value: string, context: Context): TreeNode | undefined => {
  const code = value.trim()
  if (code === context.provide?.html) {
    return { fallback: [], name: context.provide.slot, type: "slot" }
  }
  const trimmed = context.trimmedSlots.get(code)
  if (trimmed !== undefined) {
    return {
      fallback: [],
      name: trimmed,
      trimmed: true,
      type: "slot",
    }
  }
  const sourceFile = sourceFileOf(`(${code})`, "expression.ts")
  const [statement] = sourceFile.statements
  const expression =
    statement && ts.isExpressionStatement(statement)
      ? unwrap(statement.expression)
      : undefined
  if (expression && ts.isConditionalExpression(expression)) {
    const isEmpty = (node: ts.Expression) => {
      const inner = unwrap(node)
      return ts.isStringLiteral(inner) && inner.text === ""
    }
    const branches = [expression.whenTrue, expression.whenFalse]
    const shown = branches.find((branch) => !isEmpty(branch))
    const slot =
      shown && branches.some(isEmpty)
        ? slotOfHtml(unwrap(shown).getText(sourceFile), context)
        : undefined
    if (slot?.type === "slot") {
      const condition = expression.condition.getText(sourceFile)
      return {
        consequent: [slot],
        test: shown === expression.whenTrue ? condition : `!(${condition})`,
        type: "if",
      }
    }
  }
  return undefined
}

const toTree = (nodes: readonly AstroNode[], context: Context): TreeNode[] =>
  nodes.flatMap((node) => {
    const tree = nodeTree(node, context)
    if (node.type === "text") return tree
    const position = startOf(node, context)
    for (const entry of tree) {
      if (entry.type !== "text") entry.position ??= position
    }
    return tree
  })

const nodeTree = (node: AstroNode, context: Context): TreeNode[] => {
  if (node.type === "text") {
    return [
      {
        type: "text",
        value: isBlank(node)
          ? node.value.includes("\n")
            ? "\n"
            : " "
          : node.value,
      },
    ]
  }
  if (node.type === "comment") return []
  if (node.type === "expression") return expressionNode(node, context)
  if (node.type === "element" && node.name === "slot") {
    const name = node.attributes.find((item) => item.name === "name")
    if (node.attributes.some((item) => item.name !== "name")) {
      throw unsupported(
        "BC204",
        at(context.file, startOf(node, context)),
        "a slot with attributes other than name",
      )
    }
    return [
      {
        fallback: toTree(node.children, context),
        name: name?.value ?? "default",
        type: "slot",
      },
    ]
  }
  if (node.type === "fragment") {
    const [attribute] = node.attributes
    if (node.attributes.length === 0) return toTree(node.children, context)
    const slot =
      node.attributes.length === 1 &&
      attribute.kind === "expression" &&
      attribute.name === "set:html" &&
      node.children.length === 0
        ? slotOfHtml(attribute.value, context)
        : undefined
    if (slot) return [slot]
    throw unsupported(
      "BC205",
      at(context.file, startOf(node, context)),
      `<Fragment ${attribute.name}>`,
    )
  }
  if (
    node.type === "element" ||
    node.type === "component" ||
    node.type === "custom-element"
  ) {
    if (node.type === "element" && /^(script|style)$/.test(node.name)) {
      throw unsupported(
        "BC206",
        at(context.file, startOf(node, context)),
        `a <${node.name}>`,
      )
    }
    const optionalTag = context.optionalTags?.get(node.name)
    if (optionalTag) {
      const children = toTree(node.children, context)
      const tested = identifiersIn(optionalTag.test)
      const emptyWithout = children
        .filter((child) => !isBlank(child))
        .every(
          (child) =>
            (child.type === "expression" && tested.has(child.code.trim())) ||
            (child.type === "slot" &&
              child.trimmed &&
              [...context.trimmedSlots].some(
                ([local, slot]) => slot === child.name && tested.has(local),
              )),
        )
      return [
        {
          alternate: emptyWithout ? undefined : children,
          consequent: [
            {
              attributes: node.attributes.map((item) =>
                attributeOf(item, context, true),
              ),
              children,
              component: undefined,
              custom: false,
              foreign: context.foreign === true,
              tag: optionalTag.tag,
              type: "element",
              variable: false,
            },
          ],
          test: optionalTag.test,
          type: "if",
        },
      ]
    }
    const component = context.components.find(
      (entry) => entry.local === node.name,
    )
    const unimported = node.type === "component" && !component
    const staticTag = unimported ? context.staticTags.get(node.name) : undefined
    const variable = unimported && !staticTag && context.locals.has(node.name)
    if (unimported && !staticTag && !variable) {
      throw unsupported(
        "BC206",
        at(context.file, startOf(node, context)),
        `<${node.name}>`,
      )
    }
    const tag = staticTag ?? node.name
    const inner =
      (node.type === "element" || staticTag) && /^(math|svg)$/.test(tag)
        ? { ...context, foreign: true }
        : context
    const html = node.attributes.find((item) => item.name === "set:html")
    const external =
      html?.kind === "quoted" && html.value === "" && node.children.length === 0
    if (BROWSER_FILLED.has(tag) && !external) {
      throw unsupported(
        "BC212",
        at(context.file, startOf(node, context)),
        `a <${tag}> without set:html=""`,
        `write <${node.name} set:html="" /> with no children`,
      )
    }
    const htmlSlot =
      html && node.children.length === 0 && html.kind === "expression"
        ? slotOfHtml(html.value, context)
        : undefined
    if (html && !htmlSlot && !external) {
      throw unsupported(
        "BC207",
        at(context.file, startOf(node, context)),
        `set:html={${html.value}}`,
      )
    }
    const children = htmlSlot ? [htmlSlot] : toTree(node.children, inner)
    return [
      {
        attributes: node.attributes
          .filter((item) => item !== html)
          .map((item) => attributeOf(item, context, node.type === "element")),
        children,
        component,
        custom: node.type === "custom-element" || !!staticTag?.includes("-"),
        external,
        foreign: context.foreign === true,
        tag,
        type: "element",
        variable,
      },
    ]
  }
  throw unsupported(
    "BC208",
    at(context.file, startOf(node, context)),
    `a ${node.type} node`,
  )
}

const callsGroupWarning = (code: string) =>
  containsKind(
    sourceFileOf(code, "warning.ts"),
    (node) =>
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "warnGroupedChecked",
  )

export const readComponent = async (
  source: string,
  file: string,
  api?: ModelApi,
) => {
  await loadApis()
  const { ast } = await parse(source, { position: true })
  const frontmatterNode = ast.children.find(
    (node) => node.type === "frontmatter",
  )
  const frontmatter = readFrontmatter(frontmatterNode?.value ?? "", file)
  const body = ast.children.filter((node) => node.type !== "frontmatter")
  const isScript = (node: AstroNode): node is ScriptNode =>
    node.type === "element" && node.name === "script"
  const scripts = body.filter(isScript).flatMap((node) => {
    const { statements } = sourceFileOf(
      node.children
        .map((child) => ("value" in child ? child.value : ""))
        .join(""),
      "script.ts",
    )
    const imports = statements.filter(ts.isImportDeclaration)
    if (
      node.attributes.length > 0 ||
      statements.length === 0 ||
      imports.length !== statements.length ||
      imports.some((statement) => statement.importClause)
    ) {
      throw unsupported(
        "BC111",
        at(file, node.position?.start),
        "a <script> with more than side-effect imports",
      )
    }
    return imports.map(
      (statement) => (statement.moduleSpecifier as ts.StringLiteral).text,
    )
  })
  const staticTags = new Map(
    frontmatter.derived.flatMap(({ code, name }) => {
      const tag = STATIC_TAG.exec(code.trim())?.[1]
      return tag ? [[name, tag] as const] : []
    }),
  )
  const keyedProps = new Map(
    (api?.options ?? []).flatMap(({ key, prop }) =>
      key === undefined
        ? []
        : frontmatter.props
            .filter((entry) => entry.prop === prop)
            .map(({ local }) => [local, key] as const),
    ),
  )
  const listKeys = new Map([
    ...keyedProps,
    ...frontmatter.derived.flatMap(({ code, name }) => {
      const keys = new Set(
        [...identifiersIn(code)].flatMap((local) =>
          keyedProps.has(local) ? [keyedProps.get(local)!] : [],
        ),
      )
      const [key, ...others] = keys
      return key !== undefined && others.length === 0
        ? [[name, key] as const]
        : []
    }),
  ])
  const context = {
    components: frontmatter.components,
    file,
    listKeys,
    locals: new Set([
      ...frontmatter.props.map(({ local }) => local),
      ...frontmatter.derived.map(({ name }) => name),
    ]),
    optionalTags: new Map(
      frontmatter.optionalTags.map((entry) => [entry.name, entry]),
    ),
    provide: frontmatter.provide,
    source,
    staticTags,
    trimmedSlots: new Map(
      frontmatter.trimmedSlots.map(({ local, slot }) => [local, slot]),
    ),
  }
  const tree = shapeWhitespace(
    toTree(
      body.filter((node) => !isScript(node)),
      context,
    ),
    frontmatter,
  )
  const slots: string[] = []
  const visit = (nodes: readonly TreeNode[]) => {
    for (const node of nodes) {
      if (node.type === "slot" && !slots.includes(node.name)) {
        slots.push(node.name)
      }
      childLists(node).forEach(visit)
    }
  }
  visit(tree)
  for (const { slot } of frontmatter.trimmedSlots) {
    if (!slots.includes(slot)) slots.push(slot)
  }
  const roots = tree.filter((node) => !isBlank(node))
  const [rootNode] = roots
  const branches: TreeNode[][] =
    roots.length === 1 && rootNode.type === "if"
      ? [
          rootNode.consequent,
          ...(rootNode.alternate ? [rootNode.alternate] : []),
        ]
      : []
  const branchRoots = branches.flatMap((branch) => {
    const [only, ...others] = branch.filter((node) => !isBlank(node))
    return others.length === 0 && only?.type === "element" ? [only] : []
  })
  const rootElements =
    roots.length === 1 && rootNode.type === "element"
      ? [rootNode]
      : branches.length > 0 && branchRoots.length === branches.length
        ? branchRoots
        : undefined
  const restSpreads = elementsIn(roots).flatMap((node) =>
    node.attributes
      .filter((item) => item.kind === "spread")
      .filter((item) => item.code === frontmatter.rest),
  )
  const chosenRest = restSpreads.filter((item) => item.condition !== undefined)
  if (
    chosenRest.length > 0 &&
    (chosenRest.length !== restSpreads.length ||
      new Set(chosenRest.map((item) => item.condition)).size !== 1 ||
      new Set(chosenRest.map((item) => item.negated)).size !== 2)
  ) {
    throw unsupported(
      "BC209",
      file,
      `a ${frontmatter.rest} spread behind a condition that doesn't pick one element`,
      `spread ${frontmatter.rest} as \`cond ? ${frontmatter.rest} : {}\` on one element and \`cond ? {} : ${frontmatter.rest}\` on the other, with the same condition`,
    )
  }
  const restElements = elementsIn(roots).filter((node) =>
    spreads(node, frontmatter.rest),
  )
  const multiRoot =
    !rootElements && roots.length > 1 && restElements.length === 1
  if (!rootElements && !multiRoot) {
    throw unsupported("BC210", file, "a template that isn't one element")
  }
  if (
    chosenRest.length === 0 &&
    !multiRoot &&
    restElements.length !== rootElements?.length
  ) {
    throw unsupported(
      "BC209",
      file,
      `a template that doesn't spread ${frontmatter.rest} on each root or on one inner element`,
    )
  }
  const variableTags = [
    ...new Set(
      elementsIn(roots)
        .filter((node) => node.variable)
        .map((node) => node.tag),
    ),
  ]
  const item = itemOf(file, frontmatter, roots, folderOf(file))
  const ids = {
    bases: new Map(frontmatter.idBases),
    prefixes: new Set(frontmatter.idPrefixes),
  }
  const sourceCodes = allValues({ ...frontmatter, tree: roots }).map(
    ({ code }) => code,
  )
  const component = analyse({
    ...frontmatter,
    derived: frontmatter.derived.filter(
      ({ name }) =>
        !staticTags.has(name) ||
        sourceCodes.some((code) => identifiersIn(code).has(name)),
    ),
    file,
    item,
    warnings: item
      ? frontmatter.warnings.filter(({ code }) => !callsGroupWarning(code))
      : frontmatter.warnings,
    chosenRest: chosenRest.length > 0,
    ids,
    model: recognizeModel({
      api,
      apis: apiIndex,
      file,
      folder: folderOf(file),
      frontmatter,
      item,
      tree: roots,
    }),
    multiRoot,
    restOnRoot: (rootElements ?? []).some((node) =>
      spreads(node, frontmatter.rest),
    ),
    scripts,
    rootElements: rootElements ?? [],
    slots: slots.toSorted(),
    tree: roots,
    variableTags,
  })
  const codes = allValues(component).map(({ code }) => code)
  const untranslated = codes.find((code) =>
    /\bAstro\.(?!slots\.has\(|locals\b)/.test(code),
  )
  if (untranslated) {
    throw unsupported(
      "BC110",
      file,
      `an Astro reference the ports have no form for in \`${untranslated.trim()}\``,
      "read a slot with Astro.slots.has(name), and props from the Astro.props destructuring",
    )
  }
  const idProblem = codes
    .map((code) => unloweredIdCall(code, ids))
    .find(Boolean)
  if (idProblem) {
    throw unsupported(
      "BC106",
      file,
      `an id factory used as \`${idProblem}\``,
      'call createIds(Astro.locals, "prefix", id) once into a const and read it as ids() or ids("part"), or call it inline with one part',
    )
  }
  return {
    ...component,
    uid:
      ids.prefixes.size > 0 ||
      codes.some((code) => /\bAstro\.locals\b/.test(code)),
  }
}

const unloweredIdCall = (code: string, { bases, prefixes }: Ids) => {
  const sourceFile = sourceFileOf(code)
  const single = (call: ts.CallExpression) =>
    call.arguments.length === 1 && ts.isStringLiteral(call.arguments[0])
  let problem: string | undefined
  const visit = (node: ts.Node) => {
    if (problem) return
    if (ts.isIdentifier(node)) {
      const parent = node.parent
      const callee =
        ts.isCallExpression(parent) && parent.expression === node
          ? parent
          : undefined
      const allowed = bases.has(node.text)
        ? callee && (callee.arguments.length === 0 || single(callee))
        : prefixes.has(node.text)
          ? callee && single(callee)
          : ID_FACTORIES.has(node.text)
            ? callee &&
              ts.isCallExpression(callee.parent) &&
              callee.parent.expression === callee &&
              single(callee.parent) &&
              idFactoryOf(callee, sourceFile)?.kind === "base"
            : true
      if (!allowed) problem = (callee?.parent ?? parent).getText(sourceFile)
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return problem
}

const groupDefaultOf = (
  file: string,
  grouped: { code: string; name: string },
  parent: string,
) => {
  const sourceFile = sourceFileOf(`(${grouped.code})`, "grouped.ts")
  const reads: ts.PropertyAccessExpression[] = []
  let other: string | undefined
  const visit = (node: ts.Node) => {
    if (
      ts.isPropertyAccessExpression(node) &&
      node.questionDotToken &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === parent &&
      node.name.text === "value"
    ) {
      reads.push(node)
      return
    }
    if (
      ts.isIdentifier(node) &&
      node.text === parent &&
      !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)
    ) {
      let read: ts.Node = node
      while (
        (ts.isPropertyAccessExpression(read.parent) ||
          ts.isElementAccessExpression(read.parent) ||
          ts.isNonNullExpression(read.parent)) &&
        read.parent.expression === read
      ) {
        read = read.parent
      }
      other ??= read.getText(sourceFile)
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  if (other !== undefined || reads.length === 0) {
    throw unsupported(
      "BC112",
      file,
      `the group read as \`${other ?? parent}\` in \`${grouped.name}\``,
      `read the group's value as \`${parent}?.value\`, which the compiler turns into \`${parent}?.defaultValue\` for the item's default`,
    )
  }
  return reads.toReversed().reduce((code, read) => {
    const start = read.getStart(sourceFile) - 1
    const end = read.getEnd() - 1
    return `${code.slice(0, start)}${parent}?.defaultValue${code.slice(end)}`
  }, grouped.code)
}

const itemOf = (
  file: string,
  frontmatter: Frontmatter,
  tree: readonly TreeNode[],
  folder: string,
): Item | undefined => {
  const read = frontmatter.reads.find((entry) => {
    const group = entry.context.folder ?? folder
    return apiIndex?.get(`${group}/${group}`)?.model
  })
  if (!read) return undefined
  const grouped = frontmatter.derived.find(
    ({ code }) =>
      /\bisSelected\(/.test(code) && identifiersIn(code).has(read.name),
  )
  if (!grouped) return undefined
  const inputs = elementsIn(tree).filter(
    (node) =>
      node.tag === "input" &&
      spreads(node, frontmatter.rest) &&
      node.attributes.some((item) => isCheckedAttribute(item)),
  )
  if (inputs.length !== 1) return undefined
  return {
    checked: frontmatter.props.find(({ prop }) => prop === "checked")?.local,
    checkedCode: inputs[0].attributes.find((item) => isCheckedAttribute(item))!
      .code,
    defaultGrouped: groupDefaultOf(file, grouped, read.name),
    group: read.context.folder ?? folder,
    grouped: grouped.name,
    input: inputs[0],
    parent: read.name,
    value: frontmatter.props.find(({ prop }) => prop === "value")?.local,
  }
}

let bound: Promise<Map<string, ReturnType<typeof bindingOf>>> | undefined

export const boundComponents = () =>
  (bound ??= (async () => {
    const apis = await loadApis()
    const entries: [string, ReturnType<typeof bindingOf>][] = []
    for (const api of [...apis.values()].filter(({ model }) => model)) {
      const file = `packages/opui/components/${api.source}/${api.component}.astro`
      const component = await readComponent(
        await readFile(join(root, file), "utf8"),
        file,
        api,
      )
      entries.push([
        api.component,
        bindingOf({ ...component, name: api.component }),
      ])
    }
    return new Map(entries.toSorted(([a], [b]) => byName(a, b)))
  })())
