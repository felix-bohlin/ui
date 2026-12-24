import { existsSync, realpathSync } from "node:fs"
import { readdir, readFile } from "node:fs/promises"
import { basename, dirname, extname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { parse as parseAstro } from "@astrojs/compiler"
import ts from "typescript"
import { parse as parseVue } from "vue/compiler-sfc"
import {
  exampleExtension,
  extensionPattern,
  FRAMEWORK_AGNOSTIC_EXAMPLES,
  FRAMEWORK_IDS,
  PACKAGE_FRAMEWORK_IDS,
  TYPES_FILES,
} from "../src/utils/framework.js"
import { BARREL_TYPES, barrelExports } from "../src/utils/package-source.js"
import { loadCatalog } from "./catalog.mjs"
import { SOLID_PRAGMA } from "./component-shared.ts"
import { byAttributeName } from "./example-targets.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const componentsDir = "packages/opui/components"
const examplesDir = "src/component-examples"
const docsDir = "src/docs/components"

const SOURCE_FRAMEWORK_IDS = PACKAGE_FRAMEWORK_IDS.filter(
  (framework) => framework !== "nunjucks",
)

const COMPONENT_FILES = Object.fromEntries(
  SOURCE_FRAMEWORK_IDS.map((framework) => [
    framework,
    `.${exampleExtension(framework)}`,
  ]),
)

const SCRIPT_BLOCKS = {
  astro: /^---\n([\s\S]*?)\n---/g,
  svelte: /<script\b[^>]*>([\s\S]*?)<\/script>/g,
  vue: /<script\b[^>]*>([\s\S]*?)<\/script>/g,
}

const SCRIPTS = Object.entries(COMPONENT_FILES).map(
  ([framework, extension]) => [
    extension,
    SCRIPT_BLOCKS[framework] ?? /^([\s\S]*)$/g,
  ],
)

const OWN_TYPES = Object.entries(COMPONENT_FILES).map(
  ([framework, extension]) => [extension, `./${BARREL_TYPES[framework]}`],
)

export const checkTypesImport = (file, source) => {
  const own = OWN_TYPES.find(([extension]) => file.endsWith(extension))?.[1]
  if (!own) return []
  return [...source.matchAll(/from\s+["'](\.\/types\.[\w-]+)["']/g)]
    .filter(([, from]) => from !== own)
    .map(([, from]) => `imports types from ${from}; import them from ${own}`)
}

const classesIn = (item) => {
  const quoted = /^(["'`])([\s\S]*)\1$/.exec(item)
  if (quoted) return quoted[2].split(/\s+/)
  if (item.startsWith("{")) {
    return [
      ...item.matchAll(
        /[{,]\s*(?:(["'`])([^"'`]+)\1|([A-Za-z_$][\w$-]*))\s*:/g,
      ),
    ].map(([, , quotedKey, key]) => quotedKey ?? key)
  }
  return [
    ...item.matchAll(/\?\s*(["'`])([^"'`]*)\1\s*:\s*(["'`])([^"'`]*)\3/g),
  ].flatMap(([, , yes, , no]) => [yes, no])
}

export const checkClassPrefix = (lists, label) =>
  lists
    .flatMap((items) => items.flatMap(classesIn).filter(Boolean))
    .filter((name) => !name.startsWith("ui-"))
    .map((name) => `${label} has the class "${name}"; prefix it with ui-`)

const CLASS_LISTS = [
  [".astro", /class:list=\{\[|\bclass=\{cx\(\[/g, "class:list"],
  [".react.tsx", /\bcx\(\[|\bclassName=\{(?!cx\()/g, "cx"],
  [
    ".solid.tsx",
    /\bclass=\{\[|\bclass=\{cx\(\[|\bclass=\{(?!\[|cx\()/g,
    "class",
  ],
  [
    ".svelte",
    /\bclass=\{\[|\{\.\.\.classAttrs\(\[|\bclass=\{(?!\[)|\{\.\.\.classAttrs\((?!\[)/g,
    "class",
  ],
  [
    ".vue",
    /:class="\[|\bclassAttrs\(\[|:class="(?!\[)|\bclassAttrs\((?!\[)/g,
    ":class",
  ],
]

const CLASS_LIST_ENDS = { '"': '"', "(": ")", "[": "]", "{": "}" }

const CLIENT =
  /\buse(?:ActionState|Context|Effect|ImperativeHandle|InsertionEffect|LayoutEffect|Listener|Optimistic|Reducer|Ref|State|SyncExternalStore|Transition)\(|\buse\w+Context\(|\bcreateContext\(|<\w+Context\b|\bon[A-Z]\w*(?:=\{|: )/

const ELEMENT_SCRIPT =
  /^import "\.\.\/\.\.\/(?:css\/js|elements)\/[\w-]+\.js"$/m

const CONTEXT_EXPORTS = {
  "context.astro.ts": (name) => [
    `${name[0].toLowerCase()}${name.slice(1)}Context`,
  ],
  "context.react.ts": (name) => [`${name}Context`, `use${name}Context`],
  "context.solid.ts": (name) => [`${name}Context`, `use${name}Context`],
  "context.svelte.js": (name) => [`get${name}Context`, `set${name}Context`],
  "context.vue.ts": (name) => [`${name}Key`],
}

const CONTEXT_FILES = Object.keys(CONTEXT_EXPORTS)

const CONTEXT_IMPORTS = {
  "context.astro.ts": ["../context.astro", ["createContext"]],
  "context.react.ts": ["react", ["createContext", "useContext"]],
  "context.solid.ts": ["solid-js", ["createContext", "useContext"]],
  "context.svelte.js": ["svelte", ["getContext", "setContext"]],
  "context.vue.ts": ["vue", ["InjectionKey"]],
}

const TYPE_FILES = [...Object.values(TYPES_FILES), "types.ts"]

const BARRELS = Object.fromEntries(
  SOURCE_FRAMEWORK_IDS.map((framework) => [framework, `.${framework}`]),
)

const EXAMPLE_IMPORT = new RegExp(
  `^import\\s+([\\w$]+)\\s+from\\s+["'][^"']*component-examples\\/([\\w-]+)\\/(\\w+)\\.(?:${extensionPattern()})(?:\\?raw)?["']`,
  "gm",
)

const exportedNames = (source) =>
  barrelExports(source)
    .map(({ name }) => name)
    .toSorted()

const typeExports = (source) =>
  [...source.matchAll(/^export type \{([^}]*)\} from "([^"]+)"/gm)].map(
    ([, names, from]) => ({
      from,
      names: names
        .split(",")
        .map((name) =>
          name
            .trim()
            .split(/\s+as\s+/)
            .pop(),
        )
        .filter(Boolean),
    }),
  )

const exportedTypes = (source) =>
  typeExports(source)
    .flatMap((entry) => entry.names)
    .toSorted()

const splitTopLevel = (body) => {
  const items = []
  let depth = 0
  let current = ""
  let quote = null
  for (const char of body) {
    if (quote) {
      current += char
      if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === "`") quote = char
    else if ("([{".includes(char)) depth++
    else if (")]}".includes(char)) depth--
    if (char === "," && depth === 0) {
      items.push(current.trim())
      current = ""
      continue
    }
    current += char
  }
  if (current.trim()) items.push(current.trim())
  return items
}

const classLists = (source, pattern) =>
  [...source.matchAll(pattern)].map((match) => {
    const open = match[0].at(-1)
    const close = CLASS_LIST_ENDS[open]
    let depth = 1
    let end = match.index + match[0].length
    while (end < source.length && depth > 0) {
      if (source[end] === close) depth--
      else if (source[end] === open) depth++
      end++
    }
    return splitTopLevel(source.slice(match.index + match[0].length, end - 1))
  })

export const checkAstroClassLists = async (source) => {
  const { ast } = await parseAstro(source, { position: false })
  const frontmatter = ast.children.find((node) => node.type === "frontmatter")
  const imported = new Set()
  const sourceFile = ts.createSourceFile(
    "frontmatter.ts",
    frontmatter?.value ?? "",
    ts.ScriptTarget.Latest,
    true,
  )
  for (const statement of sourceFile.statements.filter(
    ts.isImportDeclaration,
  )) {
    const { importClause } = statement
    if (importClause?.name) imported.add(importClause.name.text)
    const bindings = importClause?.namedBindings
    if (bindings && ts.isNamespaceImport(bindings))
      imported.add(bindings.name.text)
    if (bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) imported.add(element.name.text)
    }
  }
  const problems = []
  const visit = (node) => {
    if (
      node.type === "component" &&
      !imported.has(node.name.split(".")[0]) &&
      node.attributes.some((attribute) => attribute.name === "class:list")
    ) {
      problems.push(
        `<${node.name}> is a variable tag with class:list, which Astro renders after the other attributes; use class={cx([...])} and import cx from "../cx"`,
      )
    }
    if (
      node.type === "element" &&
      node.attributes.some(
        (attribute) =>
          attribute.name === "class" &&
          attribute.kind === "expression" &&
          /^\s*cx\(/.test(attribute.value),
      )
    ) {
      problems.push(
        `<${node.name}> is an element with class={cx([...])}; use class:list, which Astro keeps in place on an element`,
      )
    }
    node.children?.forEach(visit)
  }
  visit(ast)
  return problems
}

export const checkAttributeOrder = async (source) => {
  const { ast } = await parseAstro(source, { position: false })
  const problems = []
  const visit = (node) => {
    const names = node.attributes?.map(({ name }) => name) ?? []
    const expected = names.toSorted(byAttributeName)
    if (
      node.type === "component" &&
      names.some((name, index) => name !== expected[index])
    ) {
      problems.push(
        `the attributes of <${node.name}> are not in alphabetical order: write ${expected.join(", ")}`,
      )
    }
    node.children?.forEach(visit)
  }
  visit(ast)
  return problems
}

export const checkClassOrder = (lists, label) =>
  lists
    .filter((items) => {
      const index = items.indexOf("className")
      return index !== -1 && index !== items.length - 1
    })
    .map(() => `className must be the last entry in ${label}`)

const ELEMENT = 1
const DIRECTIVE = 7
const TEMPLATE = "<template>"

const templateOf = (source) => {
  const own = parseVue(source).descriptor.template
  if (own) return { ast: own.ast, offset: 0 }
  return {
    ast: parseVue(`${TEMPLATE}${source}</template>`).descriptor.template.ast,
    offset: TEMPLATE.length,
  }
}

const boundBranch = (node) =>
  node.type === ELEMENT &&
  node.props.some(
    (prop) =>
      prop.type === DIRECTIVE &&
      prop.name === "if" &&
      /\bbound\b/.test(prop.exp?.content ?? ""),
  )

export const withoutBoundBranches = (source) => {
  const { ast, offset } = templateOf(source)
  const ranges = []
  const visit = (node) => {
    if (boundBranch(node)) {
      ranges.push([
        node.loc.start.offset - offset,
        node.loc.end.offset - offset,
      ])
    } else node.children?.forEach(visit)
  }
  ast.children.forEach(visit)
  return ranges
    .toReversed()
    .reduce((text, [from, to]) => text.slice(0, from) + text.slice(to), source)
}

const classTokens = (lists) =>
  lists
    .map((items) =>
      [
        ...items
          .join(" ")
          .matchAll(
            /ui-\$\{(?:props\.|\w+\(\)\.)?(\w+)|ui-[\w-]+|\bclassName\b/g,
          ),
      ]
        .map(([token, name]) => (name ? `ui-\${${name}}` : token))
        .join(" "),
    )
    .filter((tokens) => tokens !== "className")
    .join("\n")

export const vueClassOrder = (tokens) =>
  tokens
    .split("\n")
    .map((line) =>
      line
        .split(" ")
        .filter((token) => token && token !== "className")
        .join(" "),
    )
    .filter((line) => line.includes(" "))
    .join("\n")

const clientProblems = (source, used, uses) => {
  const client = source.startsWith('"use client"\n')
  if (used && !client) return [`uses ${uses}; start it with "use client"`]
  if (!used && client) return [`starts with "use client" but uses no ${uses}`]
  return []
}

export const checkClient = (source) =>
  clientProblems(
    source,
    CLIENT.test(source) || ELEMENT_SCRIPT.test(source),
    "context, state, effects, event handlers or an element script",
  )

export const checkTextSlotSpace = (source) =>
  [...source.matchAll(/^\s*\{(\w+)\}\n\s*<slot name="([\w-]+)"/gm)].map(
    ([, local, slot]) =>
      `joins {${local}} and <slot name="${slot}" /> with a line break, which compressHTML "jsx", the Astro 7 default, drops: end the line with {${local}}{" "}`,
  )

export const checkIndexSignature = (source) =>
  /^\s*\[key: string\]:/m.test(source)
    ? ["uses an index signature; declare the props explicitly"]
    : []

const parse = (file, source) =>
  ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx")
      ? ts.ScriptKind.TSX
      : file.endsWith(".js")
        ? ts.ScriptKind.JS
        : ts.ScriptKind.TS,
  )

const keyName = (name) =>
  ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : name.getText()

const unsorted = (names, compare = (a, b) => a.localeCompare(b)) => {
  const sorted = names.toSorted(compare)
  return names.join() === sorted.join() ? null : sorted
}

const slotOrder = (a, b) =>
  (b === "children") - (a === "children") || a.localeCompare(b)

const typeLabel = (node) => {
  let alias = node.parent
  while (alias && !ts.isTypeAliasDeclaration(alias)) alias = alias.parent
  if (!alias) return "A type literal"
  const direct =
    node.parent === alias ||
    (ts.isIntersectionTypeNode(node.parent) && node.parent.parent === alias)
  return direct ? alias.name.text : `A type literal in ${alias.name.text}`
}

export const checkSortedKeys = (file, source) => {
  const problems = []
  const visit = (node) => {
    if (ts.isTypeLiteralNode(node)) {
      const sorted = unsorted(
        node.members
          .filter((member) => member.name)
          .map((member) => keyName(member.name)),
      )
      if (sorted) {
        problems.push(
          `${typeLabel(node)} keys are not sorted: expected ${sorted.join(", ")}`,
        )
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(parse(file, source))
  return problems
}

const UNDEFINED_TYPES = new Set([
  ts.SyntaxKind.AnyKeyword,
  ts.SyntaxKind.UndefinedKeyword,
  ts.SyntaxKind.UnknownKeyword,
])

const takesUndefined = (type) =>
  !type ||
  UNDEFINED_TYPES.has(type.kind) ||
  (ts.isParenthesizedTypeNode(type) && takesUndefined(type.type)) ||
  (ts.isUnionTypeNode(type) && type.types.some(takesUndefined)) ||
  (ts.isTypeReferenceNode(type) &&
    type.typeName.getText() === "RemoveAttribute")

export const checkOptionalUndefined = (file, source) => {
  const problems = []
  const visit = (node) => {
    if (
      ts.isPropertySignature(node) &&
      node.questionToken &&
      !takesUndefined(node.type)
    ) {
      const owner = ts.isInterfaceDeclaration(node.parent)
        ? node.parent.name.text
        : typeLabel(node.parent)
      const name = keyName(node.name)
      const type = node.type.getText()
      problems.push(
        `${owner} has an optional ${name} that doesn't take undefined: write \`${name}?: ${ts.isFunctionTypeNode(node.type) || ts.isConditionalTypeNode(node.type) ? `(${type})` : type} | undefined\`, so a caller can pass a value that may be undefined, such as the props a wrapper passes on, under exactOptionalPropertyTypes`,
      )
    }
    ts.forEachChild(node, visit)
  }
  visit(parse(file, source))
  return problems
}

const isPropsSource = (node) =>
  (ts.isAsExpression(node) ? node.expression : node).getText() ===
    "Astro.props" ||
  (ts.isCallExpression(node) &&
    ["$props", "defineProps"].includes(node.expression.getText()))

const propsNode = (node) => {
  if (
    ts.isVariableDeclaration(node) &&
    node.initializer &&
    isPropsSource(node.initializer)
  ) {
    return node
  }
  if (
    ts.isFunctionDeclaration(node) &&
    node.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword) &&
    node.parameters[0]
  ) {
    return node.parameters[0]
  }
  return ts.forEachChild(node, propsNode)
}

const parseScript = (file, source) => {
  const [, pattern] = SCRIPTS.find(([extension]) => file.endsWith(extension))
  return parse(file, [...source.matchAll(pattern)].map((m) => m[1]).join("\n"))
}

const propsBinding = (script) => {
  const node = propsNode(script)
  return node && ts.isObjectBindingPattern(node.name) ? node.name : null
}

const destructuredRuns = (file, source) => {
  const binding = propsBinding(parseScript(file, source))
  if (!binding) return null
  const runs = [[]]
  for (const element of binding.elements) {
    if (element.dotDotDotToken) continue
    if (element.getFullText().includes("// Snippets")) runs.push([])
    runs.at(-1).push(keyName(element.propertyName ?? element.name))
  }
  return runs
}

export const checkDestructuring = (file, source, slots) => {
  const runs = destructuredRuns(file, source)
  if (!runs) return []
  if (slots) {
    const keys = runs.flat()
    const props = keys.filter((key) => !slots.includes(key))
    const slotKeys = keys.filter((key) => slots.includes(key))
    const expected = [
      ...(unsorted(props) ?? props),
      ...(unsorted(slotKeys, slotOrder) ?? slotKeys),
    ]
    return keys.join() === expected.join()
      ? []
      : [
          `props are not destructured in order, slots last: expected ${expected.join(", ")}`,
        ]
  }
  return runs.flatMap((run, index) => {
    const sorted = unsorted(run, index > 0 ? slotOrder : undefined)
    return sorted
      ? [`props are not destructured in order: expected ${sorted.join(", ")}`]
      : []
  })
}

const nodesIn = (node, test) => {
  const found = []
  const visit = (child) => {
    if (test(child)) found.push(child)
    ts.forEachChild(child, visit)
  }
  visit(node)
  return found
}

const isJsx = (node) =>
  ts.isJsxElement(node) ||
  ts.isJsxSelfClosingElement(node) ||
  ts.isJsxFragment(node)

const inList = (node) => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (
      ts.isJsxElement(parent) &&
      ["For", "Repeat"].includes(parent.openingElement.tagName.getText())
    ) {
      return true
    }
  }
  return false
}

const CONDITION_OPERATORS = [
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
]

const isReactiveCondition = (node) => {
  let expression = node
  while (ts.isParenthesizedExpression(expression)) {
    expression = expression.expression
  }
  return (
    (ts.isConditionalExpression(expression) ||
      (ts.isBinaryExpression(expression) &&
        CONDITION_OPERATORS.includes(expression.operatorToken.kind))) &&
    nodesIn(
      expression,
      (child) =>
        ts.isCallExpression(child) ||
        ts.isElementAccessExpression(child) ||
        ts.isPropertyAccessExpression(child),
    ).length > 0
  )
}

const callsTo = (script, name) =>
  nodesIn(
    script,
    (node) => ts.isCallExpression(node) && node.expression.getText() === name,
  )

const importsFrom = (script, from) =>
  script.statements
    .filter(
      (node) =>
        ts.isImportDeclaration(node) && node.moduleSpecifier.text === from,
    )
    .flatMap((node) => node.importClause?.namedBindings?.elements ?? [])

const importedName = (specifier) =>
  (specifier.propertyName ?? specifier.name).text

const exportedNamesIn = (script) =>
  script.statements.flatMap((node) => {
    if (
      ts.isExportDeclaration(node) &&
      !node.moduleSpecifier &&
      node.exportClause &&
      ts.isNamedExports(node.exportClause)
    ) {
      return node.exportClause.elements.map((element) => element.name.text)
    }
    return node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      ? ts.isVariableStatement(node)
        ? node.declarationList.declarations.map((declaration) =>
            declaration.name.getText(),
          )
        : [node.name?.text]
      : []
  })

const PROPS_TYPE_SITES = {
  react: "annotate the props parameter with it",
  solid: "annotate the props parameter with it",
  svelte: "annotate the $props() destructuring with it",
  vue: "pass it to defineProps",
}

const propsTypeOf = (framework, script) =>
  framework === "vue"
    ? callsTo(script, "defineProps")[0]?.typeArguments?.[0]
    : propsNode(script)?.type

const references = (type, name) =>
  !!type &&
  nodesIn(
    type,
    (node) => ts.isTypeReferenceNode(node) && node.typeName.getText() === name,
  ).length > 0

export const emptyPropsType = (vueTypes = "", types = "", name) => {
  const value = new RegExp(`^export type ${name} = (.+)$`, "m")
    .exec(vueTypes)?.[1]
    .trim()
  if (value === "{}") return true
  const base =
    value && new RegExp(`\\b(\\w+) as ${value}\\b`).exec(vueTypes)?.[1]
  return !!base && new RegExp(`^export type ${base} = \\{\\}$`, "m").test(types)
}

export const checkPropsType = (
  file,
  source,
  framework,
  expected,
  { empty = false } = {},
) => {
  const script = parseScript(file, source)
  const from = `./${BARREL_TYPES[framework]}`
  const specifier = importsFrom(script, from).find(
    (element) => importedName(element) === expected,
  )
  if (
    !specifier &&
    framework === "vue" &&
    empty &&
    callsTo(script, "defineProps").length === 0
  ) {
    return []
  }
  if (!specifier) {
    return [
      `does not import ${expected} from "${from}": a component takes its props type from its framework's types file, Props for the root and <Root><Part>Props for a part, and PropsWithModel or <Root><Part>PropsWithModel for a Vue component with a model, unless a Vue component whose props type is {} leaves out defineProps`,
    ]
  }
  const problems = []
  const local = specifier.name.text
  if (
    framework === "astro"
      ? local !== "Props"
      : !references(propsTypeOf(framework, script), local)
  ) {
    problems.push(
      framework === "astro"
        ? `imports ${expected}${local === expected ? "" : ` as ${local}`}: import it as Props, the type Astro reads for Astro.props`
        : `does not type its props with ${local} from "${from}": ${PROPS_TYPE_SITES[framework]}`,
    )
  }
  const slotTypes = [...new Set(["Slots", expected.replace(/Props$/, "Slots")])]
  for (const call of callsTo(script, "defineSlots")) {
    const slots = call.typeArguments?.[0]?.getText()
    if (
      !importsFrom(script, from).some(
        (element) =>
          slotTypes.includes(importedName(element)) &&
          element.name.text === slots,
      )
    ) {
      problems.push(
        `types defineSlots with ${slots}, not with ${slotTypes.join(" or ")} from "${from}"`,
      )
    }
  }
  return problems
}

const restCarriers = (script) => {
  const declarations = nodesIn(
    script,
    (node) =>
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      !!node.initializer,
  )
  const carriers = new Set(["rest"])
  let grew = true
  while (grew) {
    grew = false
    for (const declaration of declarations) {
      if (carriers.has(declaration.name.text)) continue
      if (
        nodesIn(
          declaration.initializer,
          (node) => ts.isIdentifier(node) && carriers.has(node.text),
        ).length > 0
      ) {
        carriers.add(declaration.name.text)
        grew = true
      }
    }
  }
  return {
    carriers: [...carriers],
    initializers: declarations
      .filter((declaration) => carriers.has(declaration.name.text))
      .map((declaration) => declaration.initializer.getText()),
  }
}

const spreadsRest = (source, carriers) => {
  const carried = new RegExp(`(?<![\\w$])(?:${carriers.join("|")})(?![\\w$])`)
  for (const match of source.matchAll(/\{\s*\.\.\./g)) {
    const call = /([\w$.]+)\(\s*$/.exec(source.slice(0, match.index))
    if (call && call[1] !== "$derived") continue
    let depth = 0
    let end = match.index
    for (; end < source.length; end++) {
      if (source[end] === "{") depth++
      if (source[end] === "}" && --depth === 0) break
    }
    if (carried.test(source.slice(match.index, end))) return true
  }
  return false
}

export const checkRest = (file, source) => {
  const script = parseScript(file, source)
  const node = propsNode(script)
  if (node && ts.isIdentifier(node.name)) {
    return spreadsRest(source, [node.name.text])
      ? []
      : [`does not spread ${node.name.text} onto the root element`]
  }
  const rest = node?.name.elements.at(-1)
  if (!rest?.dotDotDotToken || rest.name.getText() !== "rest") {
    return [
      "does not capture ...rest in its props destructuring: Astro, React and Svelte components capture it and spread it onto the root element, or the input of a form control",
    ]
  }
  const { carriers, initializers } = restCarriers(script)
  return spreadsRest(
    [node.name.getText(), ...initializers].reduce(
      (text, part) => text.replace(part, ""),
      source,
    ),
    carriers,
  )
    ? []
    : [
        "captures ...rest but never spreads it: spread it onto the root element, or the input of a form control",
      ]
}

export const checkSolidProps = (
  file,
  source,
  snippets = [],
  astroRest = false,
) => {
  const problems = []
  if (!source.startsWith(`${SOLID_PRAGMA}\n`)) {
    problems.push(
      `does not start with ${SOLID_PRAGMA}: TypeScript reads a .tsx file without it as React JSX`,
    )
  }
  for (const banned of ["merge", "mergeProps", "splitProps"]) {
    if (new RegExp(`(?<![\\w$.])${banned}\\(`).test(source)) {
      problems.push(
        `calls ${banned}(): read each prop as props.x with its default where it is read, and take the rest with omit(props, ...)`,
      )
    }
  }
  const script = parseScript(file, source)
  const node = propsNode(script)
  if (node && !ts.isIdentifier(node.name)) {
    problems.push(
      "destructures its props: Solid reads them as props.x so they stay reactive",
    )
  }
  const [call] = callsTo(script, "omit")
  const spreadsWhole =
    /\{\.\.\.(props|defined\(props\))\}/.test(source) &&
    !/(?<![\w$])props\./.test(source)
  if (!call && astroRest && !spreadsWhole) {
    problems.push(
      "does not take the rest with omit(props, ...): the Astro component captures ...rest and spreads it onto the root element, or the input of a form control, and only a component that reads no prop spreads props itself",
    )
  }
  if (call) {
    const keys = call.arguments
      .slice(1)
      .map((argument) =>
        ts.isStringLiteral(argument) ? argument.text : argument.getText(),
      )
    const slots = keys.filter(
      (key) => key === "children" || snippets.includes(key),
    )
    const expected = [
      ...keys
        .filter((key) => !slots.includes(key))
        .toSorted((a, b) => a.localeCompare(b)),
      ...slots.toSorted(slotOrder),
    ]
    if (keys.join() !== expected.join()) {
      problems.push(
        `lists the omit() keys out of order: expected ${expected.join(", ")}`,
      )
    }
    if (!spreadsRest(source, ["rest"])) {
      problems.push(
        "takes the rest with omit() but never spreads it: spread it onto the root element, or the input of a form control",
      )
    }
    for (const slot of slots) {
      const reads = nodesIn(
        script,
        (node) =>
          ts.isPropertyAccessExpression(node) &&
          node.getText() === `props.${slot}` &&
          !inList(node),
      ).length
      if (reads > 1) {
        problems.push(
          `reads props.${slot} ${reads} times outside a <For>: each read builds the slot's DOM again, so resolve it once with children(() => props.${slot}), and read the prop itself only where a list renders it once per item`,
        )
      }
    }
  }
  const mapped = nodesIn(
    script,
    (node) =>
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "map" &&
      node.arguments.some(
        (argument) =>
          (ts.isArrowFunction(argument) || ts.isFunctionExpression(argument)) &&
          nodesIn(argument, isJsx).length > 0,
      ),
  )
  if (mapped.length > 0) {
    problems.push(
      "builds JSX with .map(): Solid runs the whole callback again when the list changes and builds every row anew, so list with <For each={list}> or <Repeat count={count}>",
    )
  }
  const conditions = nodesIn(
    script,
    (node) =>
      ts.isJsxAttribute(node) &&
      /^[A-Z]/.test(node.parent.parent.tagName.getText()) &&
      !!node.initializer &&
      ts.isJsxExpression(node.initializer) &&
      !!node.initializer.expression &&
      isReactiveCondition(node.initializer.expression),
  )
  for (const condition of conditions) {
    problems.push(
      `passes the condition ${condition.getText()} to <${condition.parent.parent.tagName.getText()}>: Solid compiles a ternary, &&, || or ?? in a component's prop to a memo per read, which takes a hydration id, and the server and the client don't read a prop equally often, so declare it as an accessor (const ${condition.name.getText().replace(/^.*[-:]/, "")} = () => ...) and pass its call`,
    )
  }
  const literalTag = (node) =>
    !!node &&
    (ts.isStringLiteralLike(node) ||
      (ts.isArrowFunction(node) && ts.isStringLiteralLike(node.body)) ||
      (ts.isIdentifier(node) &&
        nodesIn(
          script,
          (declaration) =>
            ts.isVariableDeclaration(declaration) &&
            declaration.name.getText() === node.text &&
            !!declaration.initializer &&
            literalTag(declaration.initializer),
        ).length > 0))
  if (callsTo(script, "dynamic").some((tag) => literalTag(tag.arguments[0]))) {
    problems.push(
      "calls dynamic() on a string literal: a tag that is always one string is the element itself (<selectedcontent />), and dynamic() is for a tag that reads a prop",
    )
  }
  return problems
}

const unwrapParentheses = (node) =>
  ts.isParenthesizedExpression(node) ? unwrapParentheses(node.expression) : node

const rowsOf = (node) => {
  const row = unwrapParentheses(node)
  if (ts.isConditionalExpression(row)) {
    return [...rowsOf(row.whenTrue), ...rowsOf(row.whenFalse)]
  }
  if (
    ts.isBinaryExpression(row) &&
    row.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
  ) {
    return rowsOf(row.right)
  }
  return isJsx(row) ? [row] : []
}

const hasKey = (row) =>
  !ts.isJsxFragment(row) &&
  (ts.isJsxElement(row) ? row.openingElement : row).attributes.properties.some(
    (attribute) =>
      ts.isJsxAttribute(attribute) && attribute.name.getText() === "key",
  )

const openingTags = (source) => {
  const tags = []
  for (const match of source.matchAll(/<[A-Za-z][\w.:-]*/g)) {
    let end = match.index + match[0].length
    let quote
    while (end < source.length && (quote || source[end] !== ">")) {
      if (quote) {
        if (source[end] === quote) quote = undefined
      } else if (source[end] === '"' || source[end] === "'") {
        quote = source[end]
      }
      end++
    }
    tags.push(source.slice(match.index, end + 1))
  }
  return tags
}

const eachHeaders = (source) =>
  [...source.matchAll(/\{#each\s/g)].map((match) => {
    let depth = 1
    let end = match.index + match[0].length
    while (end < source.length && depth > 0) {
      if (source[end] === "{") depth++
      if (source[end] === "}") depth--
      end++
    }
    return source.slice(match.index + match[0].length, end - 1)
  })

export const checkLoopKeys = (file, source) => {
  if (file.endsWith(".react.tsx")) {
    return nodesIn(
      parseScript(file, source),
      (node) =>
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === "map",
    )
      .flatMap((call) =>
        call.arguments.filter(
          (argument) =>
            ts.isArrowFunction(argument) || ts.isFunctionExpression(argument),
        ),
      )
      .flatMap((callback) =>
        ts.isBlock(callback.body)
          ? nodesIn(callback.body, ts.isReturnStatement).flatMap((statement) =>
              statement.expression ? rowsOf(statement.expression) : [],
            )
          : rowsOf(callback.body),
      )
      .filter((row) => !hasKey(row))
      .map(
        (row) =>
          `builds ${row.getText().split("\n")[0]} with .map() and no key: React matches the rows of a list by their key, so give each row key={...}, the field the api.ts option of the list names as its key, such as item.value, and the index otherwise`,
      )
  }
  if (file.endsWith(".svelte")) {
    return eachHeaders(source)
      .filter(
        (header) =>
          !header.includes(" as ") ||
          !/\)\s*$/.test(header.slice(header.lastIndexOf(" as "))),
      )
      .map(
        (header) =>
          `has {#each ${header.trim()}} without a key: Svelte matches the rows of a list by their key, so end the block's opening with (key), the field the api.ts option of the list names as its key, such as item.value, and the index otherwise`,
      )
  }
  if (file.endsWith(".vue")) {
    return openingTags(source)
      .filter(
        (tag) => /\sv-for="/.test(tag) && !/\s(?::|v-bind:)key="/.test(tag),
      )
      .map(
        (tag) =>
          `has ${/\sv-for="[^"]*"/.exec(tag)[0].trim()} on <${/^<([\w.:-]+)/.exec(tag)[1]}> without :key: Vue matches the rows of a list by their key, so bind :key on the element with v-for, the field the api.ts option of the list names as its key, such as item.value, and the index otherwise`,
      )
  }
  return []
}

export const checkVueAttrs = (source) =>
  /inheritAttrs:\s*false/.test(source) && !/\sv-bind="[^"]+"/.test(source)
    ? [
        'sets inheritAttrs: false but binds no attributes: bind them with v-bind="$attrs" (or the filtered attrs) where they belong',
      ]
    : []

export const checkModel = (file, source, framework, { api, ...models }) => {
  const script = parseScript(file, source)
  const actual =
    framework === "svelte"
      ? (propsBinding(script)?.elements ?? [])
          .filter(
            (element) =>
              element.initializer &&
              ts.isCallExpression(element.initializer) &&
              element.initializer.expression.getText() === "$bindable",
          )
          .map((element) => keyName(element.propertyName ?? element.name))
          .toSorted()
      : callsTo(script, "useModel").map(() => "v-model")
  const expected =
    framework === "svelte"
      ? models[framework].toSorted()
      : models[framework].map(() => "v-model")
  if (actual.join() === expected.join()) return []
  return [
    framework === "svelte"
      ? `binds ${actual.join(", ") || "nothing"} with $bindable(), but the model in ${api} lists ${expected.join(", ") || "none"} for Svelte: bind exactly those`
      : `calls useModel ${actual.length} time(s), but the model in ${api} lists ${expected.length} for Vue: call it once per model entry`,
  ]
}

const isReactive = (node) =>
  !!node &&
  ts.isCallExpression(node) &&
  node.expression.getText() === "reactive"

export const checkProvide = (file, source) => {
  const script = parseScript(file, source)
  return callsTo(script, "provide")
    .filter((call) => {
      const value = call.arguments[1]
      const declared =
        value &&
        ts.isIdentifier(value) &&
        nodesIn(
          script,
          (node) =>
            ts.isVariableDeclaration(node) &&
            node.name.getText() === value.text &&
            isReactive(node.initializer),
        ).length > 0
      return !isReactive(value) && !declared
    })
    .map(
      (call) =>
        `provides ${call.arguments[0]?.getText()} without reactive(): Vue provides the Context object as reactive({ ... })`,
    )
}

export const checkReactProps = (file, source) =>
  nodesIn(
    parse(file, source),
    (node) =>
      ts.isJsxAttribute(node) &&
      node.name.getText() === "value" &&
      /Context(\.Provider)?$/.test(node.parent.parent.tagName.getText()) &&
      !!node.initializer &&
      ts.isJsxExpression(node.initializer) &&
      !!node.initializer.expression &&
      ts.isObjectLiteralExpression(
        unwrapParentheses(node.initializer.expression),
      ),
  ).map(
    (node) =>
      `passes <${node.parent.parent.tagName.getText()}> an object literal as its value: it is a new object on every render, so every consumer renders again. Memoize it (const context = useMemo<Context>(() => ({ ... }), [...]))`,
  )

export const checkContext = (file, source, folder) => {
  const name = basename(file)
  const script = parse(file, source)
  const problems = []
  const expected = CONTEXT_EXPORTS[name](folder)
  const actual = exportedNamesIn(script)
  if (actual.toSorted().join() !== expected.toSorted().join()) {
    problems.push(
      `exports ${actual.join(", ") || "nothing"}: a ${name} exports ${expected.join(" and ")}`,
    )
  }
  const typed = name.endsWith(".js")
    ? /@import \{[^}]*\bContext\b[^}]*\} from "\.\/types"/.test(source) &&
      /@type \{[^}]*\bContext\b/.test(source)
    : importsFrom(script, "./types").some(
        (element) => importedName(element) === "Context",
      ) &&
      nodesIn(
        script,
        (node) =>
          ts.isTypeReferenceNode(node) && node.typeName.getText() === "Context",
      ).length > 0
  if (!typed) {
    problems.push("does not take its shape from the Context type in ./types")
  }
  const [from, names] = CONTEXT_IMPORTS[name]
  const imported = importsFrom(script, from).map(importedName)
  const missing = names.filter((entry) => !imported.includes(entry))
  if (missing.length > 0) {
    problems.push(
      `does not import ${missing.join(" and ")} from "${from}": build the context the way the other components do (copy Tabs)`,
    )
  }
  return problems
}

export const checkTypeNames = (file, source, parts) => {
  const allowed = ["Props", ...parts.map((part) => `${part}Props`)]
  return parse(file, source)
    .statements.filter(
      (node) =>
        ts.isTypeAliasDeclaration(node) &&
        node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) &&
        node.name.text.endsWith("Props") &&
        !allowed.includes(node.name.text),
    )
    .map(
      (node) =>
        `exports ${node.name.text}: name the root's props Props and each part's <Root><Part>Props (${allowed.join(", ")})`,
    )
}

const SERVER_HOOKS = ["useCallback", "useDebugValue", "useId", "useMemo"]

const isFunction = (node) =>
  !!node && (ts.isArrowFunction(node) || ts.isFunctionExpression(node))

const usesClientFeatures = (sourceFile) => {
  const functions = nodesIn(
    sourceFile,
    (node) =>
      (ts.isFunctionDeclaration(node) && !!node.name) ||
      (ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        (isFunction(node.initializer) ||
          (!!node.initializer &&
            ts.isCallExpression(node.initializer) &&
            node.initializer.expression.getText() === "useCallback"))),
  ).map((node) => node.name.text)
  const hooks = nodesIn(
    sourceFile,
    (node) =>
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      /^use[A-Z]/.test(node.expression.text) &&
      !SERVER_HOOKS.includes(node.expression.text),
  )
  const functionProps = nodesIn(sourceFile, (node) => {
    if (!ts.isJsxAttribute(node)) return false
    const value =
      node.initializer && ts.isJsxExpression(node.initializer)
        ? node.initializer.expression
        : undefined
    return (
      /^on[A-Z]/.test(node.name.getText()) ||
      isFunction(value) ||
      (!!value && ts.isIdentifier(value) && functions.includes(value.text))
    )
  })
  return hooks.length > 0 || functionProps.length > 0
}

export const checkExampleClient = (file, source) =>
  clientProblems(
    source,
    CLIENT.test(source) || usesClientFeatures(parse(file, source)),
    "hooks, event handlers or function props",
  )

const LAYOUT_CLASS = /(?:^|\s)example-(row|column)(?:\s|$)/

const exampleTemplate = (file, source) =>
  (file.endsWith(".vue")
    ? (source.match(/^<template>([\s\S]*)^<\/template>/m)?.[1] ?? "")
    : source.replace(/^---\n[\s\S]*?\n---\n/, "")
  )
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim()

const markupWrapper = (markup) => {
  const open = markup.match(/^<([a-z][\w-]*)\b[^>]*?\bclass="([^"]*)"[^>]*>/)
  const layout = open?.[2].match(LAYOUT_CLASS)?.[1]
  if (!layout) return null
  let depth = 0
  for (const match of markup.matchAll(
    new RegExp(`<(/?)${open[1]}\\b[^>]*?(/?)>`, "g"),
  )) {
    if (match[2]) continue
    depth += match[1] ? -1 : 1
    if (depth === 0) {
      return match.index + match[0].length === markup.length ? layout : null
    }
  }
  return null
}

const jsxWrapper = (node) => {
  while (node && ts.isParenthesizedExpression(node)) node = node.expression
  if (node && ts.isJsxFragment(node)) {
    const children = node.children.filter(
      (child) => !(ts.isJsxText(child) && child.containsOnlyTriviaWhiteSpaces),
    )
    return children.length === 1 ? jsxWrapper(children[0]) : null
  }
  if (!node || !ts.isJsxElement(node)) return null
  const className = node.openingElement.attributes.properties.find(
    (attribute) =>
      ts.isJsxAttribute(attribute) && attribute.name.getText() === "className",
  )?.initializer
  return className && ts.isStringLiteral(className)
    ? (className.text.match(LAYOUT_CLASS)?.[1] ?? null)
    : null
}

const defaultFunction = (sourceFile) =>
  sourceFile.statements.find(
    (node) =>
      ts.isFunctionDeclaration(node) &&
      node.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword,
      ),
  )

export const checkReactExample = (file, name, source) => {
  const sourceFile = parse(file, source)
  const imported = sourceFile.statements
    .filter(ts.isImportDeclaration)
    .flatMap(({ importClause }) => [
      ...(importClause?.name ? [importClause.name.text] : []),
      ...(importClause?.namedBindings?.elements?.map(
        (element) => element.name.text,
      ) ?? []),
    ])
  const expected = imported.includes(name) ? `${name}Example` : name
  return defaultFunction(sourceFile)?.name?.text === expected
    ? []
    : [
        `must default-export \`function ${expected}()\`, named after the file${expected === name ? "" : ` with the Example suffix, since ${name} is imported`}`,
      ]
}

export const checkExampleWrapper = (file, name, source) => {
  const layout = file.endsWith(".react.tsx")
    ? jsxWrapper(
        defaultFunction(parse(file, source))?.body?.statements.findLast(
          ts.isReturnStatement,
        )?.expression,
      )
    : markupWrapper(exampleTemplate(file, source))
  return layout
    ? [
        `wraps all of its content in example-${layout}; drop the wrapper and set ${layout} on <AutoExample name="${name}">`,
      ]
    : []
}

const barrelOf = (framework) => join("packages/opui", framework, "index.ts")

const filesIn = (files, dir) =>
  [...files.keys()]
    .filter((path) => dirname(path) === dir)
    .map((path) => basename(path))
    .toSorted()

const foldersIn = (files, dir) =>
  [
    ...new Set(
      [...files.keys()]
        .filter((path) => dirname(path).startsWith(`${dir}/`))
        .map((path) => path.slice(dir.length + 1).split("/")[0]),
    ),
  ].toSorted()

const reporter = () => {
  const problems = []
  const report = (file, message) => problems.push(`${file}: ${message}`)
  const reportAll = (file, messages) => {
    for (const message of messages) report(file, message)
  }
  return { problems, report, reportAll }
}

const folderProblems = async (files, models) => {
  const { problems, report, reportAll } = reporter()

  for (const folder of foldersIn(files, componentsDir)) {
    const dir = join(componentsDir, folder)
    const own = filesIn(files, dir)
    const names = (ext) =>
      own
        .filter((file) => extname(file) === ext)
        .map((file) => basename(file, ext))

    const astro = names(".astro")
    const ported = Object.entries(COMPONENT_FILES).filter(
      ([framework]) => framework !== "astro",
    )
    for (const [, extension] of ported) {
      const ports = own
        .filter((file) => file.endsWith(extension))
        .map((file) => basename(file, extension))
      for (const name of astro.filter((name) => !ports.includes(name))) {
        report(
          join(dir, `${name}.astro`),
          `has no matching ${extension} component`,
        )
      }
      for (const name of ports.filter((name) => !astro.includes(name))) {
        report(
          join(dir, `${name}${extension}`),
          "has no matching .astro component",
        )
      }
    }
    for (const name of TYPE_FILES.filter((name) => !own.includes(name))) {
      report(join(dir, name), "is missing")
    }
    for (const [framework, extension] of Object.entries(BARRELS)) {
      for (const name of astro) {
        if (
          !files
            .get(barrelOf(framework))
            ?.includes(`/${folder}/${name}${extension}"`)
        ) {
          report(
            join(dir, `${name}.astro`),
            `is not exported from packages/opui/${framework}/index.ts`,
          )
        }
      }
    }

    for (const name of astro.filter((name) => !name.startsWith(folder))) {
      report(
        join(dir, `${name}.astro`),
        `is not named after its root: a part's name is ${folder} plus the region`,
      )
    }

    const context = CONTEXT_FILES.filter((name) => own.includes(name))
    if (context.length > 0) {
      for (const name of CONTEXT_FILES.filter((name) => !own.includes(name))) {
        report(join(dir, name), "is missing")
      }
    }

    const parts = astro.filter((name) => name !== folder)
    const tokens = new Map()
    for (const file of own) {
      const path = join(dir, file)
      const source = files.get(path)

      if (/^types.*\.ts$/.test(file)) {
        reportAll(path, checkOptionalUndefined(path, source))
        reportAll(path, checkSortedKeys(path, source))
        reportAll(path, checkTypeNames(path, source, parts))
      }
      reportAll(path, checkTypesImport(file, source))
      if (
        file === "types.ts" &&
        context.length > 0 &&
        !/^export type Context\b/m.test(source)
      ) {
        report(path, "has context files but exports no Context type for them")
      }
      if (CONTEXT_FILES.includes(file)) {
        reportAll(path, checkContext(path, source, folder))
      }
      reportAll(path, checkLoopKeys(path, source))
      if (file.endsWith(".vue")) {
        reportAll(path, checkProvide(path, source))
        reportAll(path, checkVueAttrs(source))
      }
      if (file.endsWith(".react.tsx")) {
        reportAll(path, checkReactProps(path, source))
        const svelte = `${basename(file, ".react.tsx")}.svelte`
        const snippets = own.includes(svelte)
          ? (destructuredRuns(svelte, files.get(join(dir, svelte)))?.slice(1) ??
            [])
          : []
        reportAll(
          path,
          checkDestructuring(path, source, ["children", ...snippets.flat()]),
        )
      } else if (file.endsWith(".solid.tsx")) {
        const svelte = `${basename(file, ".solid.tsx")}.svelte`
        const snippets = own.includes(svelte)
          ? (destructuredRuns(svelte, files.get(join(dir, svelte)))?.slice(1) ??
            [])
          : []
        const astro = `${basename(file, ".solid.tsx")}.astro`
        const astroRest =
          own.includes(astro) &&
          /\.\.\.rest\s*\}\s*=\s*Astro\.props/.test(files.get(join(dir, astro)))
        reportAll(
          path,
          checkSolidProps(path, source, snippets.flat(), astroRest),
        )
      } else if ([".astro", ".svelte", ".vue"].includes(extname(file))) {
        reportAll(path, checkDestructuring(path, source))
      }
      if (extname(file) === ".ts") reportAll(path, checkIndexSignature(source))
      if (file.endsWith(".astro")) {
        reportAll(path, await checkAstroClassLists(source))
        reportAll(path, checkTextSlotSpace(source))
      }
      for (const [extension, pattern, label] of CLASS_LISTS) {
        if (!file.endsWith(extension)) continue
        const lists = classLists(
          extension === ".vue"
            ? withoutBoundBranches(source).replace(
                /\$attrs\.class\b/g,
                "className",
              )
            : extension === ".solid.tsx"
              ? source.replace(/\$?props\.class\b/g, "className")
              : source,
          pattern,
        )
        reportAll(path, checkClassOrder(lists, label))
        reportAll(path, checkClassPrefix(lists, label))
        tokens.set(file, classTokens(lists))
      }
      if (file.endsWith(".react.tsx") || file === "context.react.ts") {
        reportAll(path, checkClient(source))
      }
    }
    for (const name of astro) {
      for (const [extension] of CLASS_LISTS.slice(1)) {
        const file = `${name}${extension}`
        const order = extension === ".vue" ? vueClassOrder : (text) => text
        if (
          tokens.has(file) &&
          order(tokens.get(file)) !== order(tokens.get(`${name}.astro`))
        ) {
          report(
            join(dir, file),
            `class order differs from ${name}.astro: list the classes in every framework in the order Astro does (base, states, variants, className)`,
          )
        }
      }
      for (const [framework, extension] of Object.entries(COMPONENT_FILES)) {
        const file = `${name}${extension}`
        const path = join(dir, file)
        const source = files.get(path)
        if (source === undefined) continue
        reportAll(
          path,
          checkPropsType(
            path,
            source,
            framework,
            `${name === folder ? "" : name}Props${framework === "vue" && models.get(name)?.vue.length ? "WithModel" : ""}`,
            {
              empty: emptyPropsType(
                files.get(join(dir, "types.vue-props.ts")),
                files.get(join(dir, "types.ts")),
                `${name === folder ? "" : name}Props`,
              ),
            },
          ),
        )
        if (!["solid", "vue"].includes(framework)) {
          reportAll(path, checkRest(path, source))
        }
        if (["svelte", "vue"].includes(framework)) {
          reportAll(
            path,
            checkModel(
              path,
              source,
              framework,
              models.get(name) ?? {
                api: "its api.ts (none)",
                svelte: [],
                vue: [],
              },
            ),
          )
        }
      }
    }
  }

  return problems
}

const pageExamples = (files, file, slug, seen = new Set()) => {
  if (seen.has(file)) return []
  seen.add(file)
  const raw = files.get(file) ?? ""
  const fence = raw.match(/^---\n([\s\S]*?)\n---\n/)
  const frontmatter = fence?.[1] ?? ""
  const source = raw
    .slice(fence?.[0].length ?? 0)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
  const examples = [...source.matchAll(/<AutoExample\b[^>]*>/g)].flatMap(
    ([tag]) => {
      const name = tag.match(/\bname="([^"]+)"/)?.[1]
      const own = tag.match(/\bslug="([^"]+)"/)?.[1]
      return name ? [{ auto: true, name, slug: own ?? slug }] : []
    },
  )
  for (const [, binding, folder, name] of frontmatter.matchAll(
    EXAMPLE_IMPORT,
  )) {
    if (new RegExp(`(?<![\\w$])${binding}(?![\\w$])`).test(source)) {
      examples.push({ auto: false, name, slug: folder })
    }
  }
  for (const [, partial] of frontmatter.matchAll(
    /from "(\.{1,2}\/[^"]+\.astro)"/g,
  )) {
    const path = join(file, "..", partial)
    if (path.startsWith(`${docsDir}/`)) {
      examples.push(...pageExamples(files, path, slug, seen))
    }
  }
  return examples
}

const EXAMPLE_FILE = new RegExp(
  `\\.(${FRAMEWORK_IDS.map(exampleExtension).join("|").replaceAll(".", "\\.")})$`,
)

const exampleProblems = async (files) => {
  const { problems, report, reportAll } = reporter()

  const shown = []
  for (const file of filesIn(files, docsDir).filter((file) =>
    file.endsWith(".astro"),
  )) {
    const page = join(docsDir, file)
    for (const example of pageExamples(files, page, basename(file, ".astro"))) {
      shown.push({ ...example, page })
    }
  }
  const exampleNames = new Map()

  for (const slug of foldersIn(files, examplesDir)) {
    const dir = join(examplesDir, slug)
    const own = filesIn(files, dir).filter((file) => EXAMPLE_FILE.test(file))
    const names = [
      ...new Set(own.map((file) => file.replace(EXAMPLE_FILE, ""))),
    ].toSorted()
    exampleNames.set(slug, names)
    const page = join(docsDir, `${slug}.astro`)
    for (const file of own) {
      const path = join(dir, file)
      const source = files.get(path)
      for (const [, from] of source.matchAll(
        /from\s+["'](@opui\/[^"']*)["']/g,
      )) {
        report(path, `imports ${from}, use opui-css/<framework>`)
      }
      const name = file.replace(EXAMPLE_FILE, "")
      if (file.endsWith(".react.tsx")) {
        reportAll(path, checkExampleClient(path, source))
        reportAll(path, checkReactExample(path, name, source))
      }
      reportAll(path, checkExampleWrapper(path, name, source))
      if (file.endsWith(".astro")) {
        reportAll(path, await checkAttributeOrder(source))
      }
    }
    for (const name of names) {
      if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) {
        report(
          join(dir, name),
          "is not PascalCase; name example files like Basics.astro or HiddenLabel.astro",
        )
      }
      if (
        !name.endsWith("Code") &&
        !shown.some((example) => example.slug === slug && example.name === name)
      ) {
        report(
          join(dir, name),
          `is shown on no docs page; add <AutoExample name="${name}" /> to ${page} or delete the files`,
        )
      }
      if (FRAMEWORK_AGNOSTIC_EXAMPLES.includes(`${slug}/${name}`)) continue
      const code = name.endsWith("Code")
      if (code && !names.includes(name.slice(0, -4))) {
        report(join(dir, name), `overrides no ${name.slice(0, -4)} example`)
      }
      for (const framework of FRAMEWORK_IDS) {
        const file = `${name}.${exampleExtension(framework)}`
        if (!(code && framework === "html") && !own.includes(file)) {
          report(join(dir, file), "is missing")
        }
      }
    }
  }

  for (const { name, page, slug } of shown.filter(({ auto }) => auto)) {
    if (!(exampleNames.get(slug) ?? []).includes(name)) {
      report(
        page,
        `shows <AutoExample name="${name}">, which has no files in ${join(examplesDir, slug)}`,
      )
    }
  }

  return problems
}

const barrelProblems = (files, models) => {
  const { problems, report, reportAll } = reporter()

  const astroNames = exportedNames(files.get(barrelOf("astro")) ?? "")
  const astroTypes = exportedTypes(files.get(barrelOf("astro")) ?? "")
  const vueModelTypes = foldersIn(files, componentsDir)
    .filter((folder) =>
      filesIn(files, join(componentsDir, folder)).some(
        (file) =>
          file.endsWith(".astro") &&
          models.get(basename(file, ".astro"))?.vue.length,
      ),
    )
    .map((folder) => `${folder}Model`)
  const firstUnsorted = (list) =>
    list.findIndex(
      (item, index) =>
        index > 0 && list[index - 1].localeCompare(item, "en") > 0,
    )

  for (const framework of SOURCE_FRAMEWORK_IDS) {
    for (const path of [
      join(componentsDir, `${framework}.ts`),
      join("packages/opui", framework, "elements.ts"),
    ]) {
      const source = files.get(path)
      if (source) reportAll(path, checkOptionalUndefined(path, source))
    }
  }

  for (const framework of SOURCE_FRAMEWORK_IDS) {
    const barrel = barrelOf(framework)
    const source = files.get(barrel) ?? ""
    const values = barrelExports(source).map(({ name }) => name)
    const value = firstUnsorted(values)
    if (value !== -1) {
      report(
        barrel,
        `sort the exports: ${values[value]} goes before ${values[value - 1]}`,
      )
    }
    const sources = typeExports(source).map(({ from }) => from)
    const line = firstUnsorted(sources)
    if (line !== -1) {
      report(
        barrel,
        `sort the type exports by source: ${sources[line]} goes before ${sources[line - 1]}`,
      )
    }
    for (const { names } of typeExports(source)) {
      const at = firstUnsorted(names)
      if (at !== -1) {
        report(
          barrel,
          `sort the type names: ${names[at]} goes before ${names[at - 1]}`,
        )
      }
    }
    const names = exportedNames(source)
    const missing = astroNames.filter((name) => !names.includes(name))
    const extra = names.filter((name) => !astroNames.includes(name))
    if (missing.length || extra.length) {
      report(
        barrel,
        `exports differ from astro (missing: ${missing.join(", ") || "none"}, extra: ${extra.join(", ") || "none"})`,
      )
    }
    const types = exportedTypes(source)
    const expectedTypes =
      framework === "vue" ? [...astroTypes, ...vueModelTypes] : astroTypes
    const missingTypes = expectedTypes.filter((name) => !types.includes(name))
    const extraTypes = types.filter((name) => !expectedTypes.includes(name))
    if (missingTypes.length || extraTypes.length) {
      report(
        barrel,
        `type exports differ from astro${framework === "vue" ? " and the <Folder>Model of each folder with a Vue model" : ""} (missing: ${missingTypes.join(", ") || "none"}, extra: ${extraTypes.join(", ") || "none"})`,
      )
    }
    for (const { from, names } of typeExports(source)) {
      if (
        names.some((name) => name.endsWith("Props")) &&
        !from.endsWith(`/${BARREL_TYPES[framework]}`)
      ) {
        report(
          barrel,
          `exports Props types from "${from}", not from ${BARREL_TYPES[framework]}`,
        )
      }
    }
    for (const name of names.filter(
      (name) => !types.includes(`${name}Props`),
    )) {
      report(
        barrel,
        `exports ${name} but no ${name}Props: export the root's type as Props as ${name}Props and a part's under its own name`,
      )
    }
    const firstType = source.search(/^export type /m)
    if (
      firstType !== -1 &&
      firstType < source.lastIndexOf("export { default")
    ) {
      report(
        barrel,
        "has a type export before a component export: the component exports come first, then the type exports",
      )
    }
  }

  return problems
}

export const componentProblems = async (files, models = new Map()) => [
  ...(await folderProblems(files, models)),
  ...(await exampleProblems(files)),
  ...barrelProblems(files, models),
]

const readModels = async () => {
  const { apis } = await loadCatalog()
  return new Map(
    apis.map(({ api, folder }) => {
      const props = (framework) =>
        (
          api.model?.frameworks?.[framework] ?? (api.model ? [api.model] : [])
        ).map(({ prop }) => prop)
      return [
        api.component,
        {
          api: `src/component-api/${folder}/api.ts`,
          svelte: props("svelte"),
          vue: props("vue"),
        },
      ]
    }),
  )
}

const readTree = async () => {
  const listed = await Promise.all(
    [componentsDir, docsDir, examplesDir].map((dir) =>
      readdir(join(root, dir), { recursive: true, withFileTypes: true }),
    ),
  )
  const paths = [
    ...listed
      .flat()
      .filter((entry) => entry.isFile())
      .map((entry) => relative(root, join(entry.parentPath, entry.name))),
    ...SOURCE_FRAMEWORK_IDS.flatMap((framework) => [
      barrelOf(framework),
      join("packages/opui", framework, "elements.ts"),
    ]).filter((path) => existsSync(join(root, path))),
  ]
  return new Map(
    await Promise.all(
      paths.map(async (path) => [
        path,
        await readFile(join(root, path), "utf8"),
      ]),
    ),
  )
}

const main = async () => {
  const [files, models] = await Promise.all([readTree(), readModels()])
  const problems = await componentProblems(files, models)

  if (problems.length > 0) {
    console.error(problems.join("\n"))
    console.error(`\n${problems.length} component check(s) failed.`)
    process.exit(1)
  }

  console.log(
    `Checked ${foldersIn(files, componentsDir).length} component folders and ${foldersIn(files, examplesDir).length} example folders.`,
  )
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main()
}
