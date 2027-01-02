import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import { SHARED_SHEETS } from "../../scripts/shared-sheets.mjs"
import {
  frameworks,
  slotProp,
  type ComponentFramework,
  type Framework,
} from "../component-api/frameworks"
import { stylesheetsOf } from "../component-api/catalog"
import { KEYS, type ApiKey } from "../component-api/keyboard"
import type { ApiOption, ComponentApi } from "../component-api/types"
import { isHydratedFramework } from "./framework"
import { barrelExports, classNames, stripComments } from "./package-source"

const root = path.resolve("packages/opui/components")
const stylesheetRoot = path.resolve("packages/opui/css/components")

const read = (source: string | undefined, file: string) => {
  if (!source) return undefined
  const filePath = path.join(root, source, file)
  return fs.existsSync(filePath)
    ? fs.readFileSync(filePath, "utf-8")
    : undefined
}

const typeFiles = () =>
  fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap(({ name }) =>
      fs
        .readdirSync(path.join(root, name))
        .filter((file) => /^types.*\.ts$/.test(file))
        .map((file) => path.join(root, name, file)),
    )
    .sort()

const elementsFile = (framework: string) =>
  path.join(root, "..", framework, "elements.ts")

const elementsFiles = () =>
  Object.keys(frameworks)
    .map(elementsFile)
    .filter((file) => fs.existsSync(file))

const frameworkTypes = new Set(
  Object.values(frameworks).map((syntax) => syntax.types),
)

let cache: { key: string; program: ts.Program } | undefined

const program = () => {
  const files = [...typeFiles(), ...elementsFiles()]
  const key = files.map((file) => `${file}:${fs.statSync(file).mtimeMs}`).join()
  if (cache?.key !== key) {
    cache = {
      key,
      program: ts.createProgram(
        [
          ...typeFiles().filter((file) =>
            frameworkTypes.has(path.basename(file)),
          ),
          ...elementsFiles(),
        ],
        {
          jsx: ts.JsxEmit.Preserve,
          module: ts.ModuleKind.ESNext,
          moduleResolution: ts.ModuleResolutionKind.Bundler,
          noEmit: true,
          skipLibCheck: true,
          strict: true,
          target: ts.ScriptTarget.ESNext,
          types: [],
        },
      ),
    }
  }
  return cache.program
}

export const splitUnion = (text: string, separator = "|") => {
  const parts: string[] = []
  let depth = 0
  let current = ""
  let previous = ""
  for (const char of text) {
    if ("(<[{".includes(char)) depth++
    if (")]}".includes(char) || (char === ">" && previous !== "=")) depth--
    if (char === separator && depth === 0) {
      parts.push(current.trim())
      current = ""
    } else {
      current += char
    }
    previous = char
  }
  parts.push(current.trim())
  return parts
}

const isWrapped = (text: string) => {
  if (!text.startsWith("(") || !text.endsWith(")")) return false
  let depth = 0
  return [...text].every((char, index) => {
    if (char === "(") depth++
    if (char === ")") depth--
    return depth > 0 || index === text.length - 1
  })
}

const innerOf = (text: string) => (isWrapped(text) ? text.slice(1, -1) : text)

const isLiteral = (text: string) =>
  splitUnion(innerOf(text)).every((part) => /^"[^"]*"$/.test(part))

const flattened = (part: string): string[] => {
  const inner = innerOf(part)
  const union = splitUnion(inner)
  if (union.length > 1) {
    return inner.includes("=>") ? [part] : union.flatMap(flattened)
  }
  const types = [...new Set(splitUnion(inner, "&"))]
  if (types.length > 1) {
    return types.some((type) => type === "undefined" || isLiteral(type))
      ? []
      : [part]
  }
  return types[0] === part ? [part] : flattened(types[0])
}

const cleanType = (text: string) => {
  const parts = splitUnion(text)
    .flatMap(flattened)
    .filter((part) => part !== "undefined" && part !== "null")
  const hasString = parts.includes("string")
  const cleaned = parts
    .filter((part) => !(hasString && /^\(string & .+\)$/.test(part)))
    .map((part) => {
      const types = [
        ...new Set(
          part
            .replace(/^\((.*)\)$/, "$1")
            .replaceAll("Snippet<[]>", "Snippet")
            .split(" & "),
        ),
      ]
      return types.length === 1 ? types[0] : part
    })
  return [...new Set(cleaned)]
    .toSorted((a, b) => a.localeCompare(b, "en"))
    .join(" | ")
}

type Target = Pick<ComponentApi, "component" | "source">

export const stylesheets = (api: Pick<ComponentApi, "css" | "source">) =>
  stylesheetsOf(api).map((file) => path.join(stylesheetRoot, `${file}.css`))

const readCss = (file: string) =>
  fs.existsSync(file) ? stripComments(fs.readFileSync(file, "utf8")) : ""

const sharedClasses = () =>
  new Set(
    SHARED_SHEETS.flatMap((file) => classNames(readCss(path.resolve(file)))),
  )

export const anchorNames = (css: string) => {
  const values = (property: string) =>
    [...css.matchAll(new RegExp(`(?<![\\w-])${property}:\\s*([^;}]+)`, "g"))]
      .flatMap(([, value]) => value.split(","))
      .map((name) => name.trim())
  return new Set(
    values("anchor-name").flatMap((name) => {
      const variable = name.match(/^var\((--_[\w-]+)\)$/)?.[1]
      return variable ? values(variable) : [name]
    }),
  )
}

const documentedClasses = (api: ComponentApi) => [
  ...new Set(
    classNames(
      [
        api.root.selector,
        ...api.parts.map((part) => part.selector),
        ...api.options.flatMap((option) => [
          option.class ?? "",
          option.part ?? "",
          ...Object.values(option.values ?? {}).map((value) => value ?? ""),
        ]),
      ].join(" "),
    ),
  ),
]

const SCRIPTS: Record<ComponentFramework, RegExp> = {
  astro: /^---\n([\s\S]*?)\n---/g,
  nunjucks: /(?!)/g,
  react: /^([\s\S]*)$/g,
  solid: /^([\s\S]*)$/g,
  svelte: /<script\b[^>]*>([\s\S]*?)<\/script>/g,
  vue: /<script\b[^>]*>([\s\S]*?)<\/script>/g,
}

const isPropsSource = (node: ts.Expression) => {
  const text = (ts.isAsExpression(node) ? node.expression : node).getText()
  return (
    text === "Astro.props" ||
    (ts.isCallExpression(node) &&
      ["$props", "defineProps"].includes(node.expression.getText()))
  )
}

const propsBinding = (node: ts.Node): ts.ObjectBindingPattern | undefined => {
  if (
    ts.isVariableDeclaration(node) &&
    node.initializer &&
    ts.isObjectBindingPattern(node.name) &&
    isPropsSource(node.initializer)
  ) {
    return node.name
  }
  if (
    ts.isFunctionDeclaration(node) &&
    node.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword) &&
    node.parameters[0] &&
    ts.isObjectBindingPattern(node.parameters[0].name)
  ) {
    return node.parameters[0].name
  }
  return ts.forEachChild(node, propsBinding)
}

const literal = (node: ts.Expression | undefined): string | undefined => {
  if (!node) return undefined
  if (ts.isStringLiteral(node)) return JSON.stringify(node.text)
  if (ts.isNumericLiteral(node)) return node.text
  if (node.kind === ts.SyntaxKind.TrueKeyword) return "true"
  if (node.kind === ts.SyntaxKind.FalseKeyword) return "false"
  if (ts.isCallExpression(node) && node.expression.getText() === "$bindable") {
    return literal(node.arguments[0])
  }
  return undefined
}

const propKeyOf = (node: ts.Expression) =>
  ts.isPropertyAccessExpression(node) && node.expression.getText() === "props"
    ? node.name.text
    : ts.isElementAccessExpression(node) &&
        node.expression.getText() === "props" &&
        ts.isStringLiteral(node.argumentExpression)
      ? node.argumentExpression.text
      : undefined

const accessorDefaults = (node: ts.Node): [string, string][] => {
  const body =
    ts.isVariableDeclaration(node) &&
    node.initializer &&
    ts.isArrowFunction(node.initializer) &&
    ts.isExpression(node.initializer.body)
      ? ts.isParenthesizedExpression(node.initializer.body)
        ? node.initializer.body.expression
        : node.initializer.body
      : undefined
  if (
    body &&
    ts.isConditionalExpression(body) &&
    ts.isBinaryExpression(body.condition) &&
    body.condition.operatorToken.kind ===
      ts.SyntaxKind.EqualsEqualsEqualsToken &&
    ts.isIdentifier(body.condition.right) &&
    body.condition.right.text === "undefined"
  ) {
    const key = propKeyOf(body.condition.left)
    const value = literal(body.whenTrue)
    return key && value ? [[key, value]] : []
  }
  const found: [string, string][] = []
  ts.forEachChild(node, (child) => {
    found.push(...accessorDefaults(child))
  })
  return found
}

export const destructuredDefaults = (
  framework: ComponentFramework,
  source: string,
) => {
  const script = [...source.matchAll(SCRIPTS[framework])]
    .map(([, code]) => code)
    .join("\n")
  const jsx = framework === "react" || framework === "solid"
  const sourceFile = ts.createSourceFile(
    `component.${jsx ? "tsx" : "ts"}`,
    script,
    ts.ScriptTarget.Latest,
    true,
    jsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  if (framework === "solid") return new Map(accessorDefaults(sourceFile))
  const binding = propsBinding(sourceFile)
  return new Map(
    (binding?.elements ?? []).flatMap((element) => {
      const value = literal(element.initializer)
      return value && !element.dotDotDotToken
        ? [[(element.propertyName ?? element.name).getText(), value]]
        : []
    }),
  )
}

export const modelsFor = (api: ComponentApi, framework: ComponentFramework) =>
  api.model ? (api.model.frameworks?.[framework] ?? [api.model]) : []

export const hydrationFor = (
  api: ComponentApi,
  framework: ComponentFramework,
) =>
  isHydratedFramework(framework)
    ? (api.hydration?.[framework] ?? api.hydration?.default ?? [])
    : []

export const appliesTo = (option: ApiOption, framework: Framework) =>
  !option.frameworks || option.frameworks.includes(framework)

export const hasDefaultSlot = (api: ComponentApi) =>
  api.slots?.some((slot) => slot.name === "default") ||
  api.parts.some((part) => part.slots?.includes("default"))

const componentFile = (target: Target, framework: ComponentFramework) =>
  frameworks[framework].component(target.component)

export const shipped = (target: Target, framework: ComponentFramework) =>
  read(target.source, componentFile(target, framework)) !== undefined

const componentRoot = root.replaceAll("\\", "/")

const inCustomElement = (node: ts.Node | undefined): boolean =>
  !!node &&
  (ts.isPropertySignature(node) && ts.isStringLiteral(node.name)
    ? node.name.text.startsWith("opui-")
    : inCustomElement(node.parent))

const declaredByPackage = (
  declaration: ts.Declaration,
  framework: ComponentFramework,
) => {
  const file = declaration.getSourceFile().fileName.replaceAll("\\", "/")
  return (
    file.startsWith(componentRoot) ||
    (file === elementsFile(framework).replaceAll("\\", "/") &&
      ts.isPropertySignature(declaration) &&
      /^on[A-Za-z]/.test(declaration.name.getText()) &&
      inCustomElement(declaration.parent))
  )
}

const propsAlias = (target: Target, framework: ComponentFramework) => {
  if (!target.source) return undefined
  const filePath = path.join(root, target.source, frameworks[framework].types)
  const name =
    target.component === target.source ? "Props" : `${target.component}Props`
  return program()
    .getSourceFile(filePath)
    ?.statements.filter(ts.isTypeAliasDeclaration)
    .find((statement) => statement.name.text === name)
}

const propertiesOf = (alias: ts.TypeAliasDeclaration) => {
  const checker = program().getTypeChecker()
  const type = checker.getTypeAtLocation(alias)
  return [type, ...(type.isUnion() ? type.types : [])].flatMap((member) =>
    checker.getPropertiesOfType(member),
  )
}

export const typedAttributes = (
  target: Target,
  framework: ComponentFramework,
) => {
  const alias = propsAlias(target, framework)
  return new Set(alias ? propertiesOf(alias).map(({ name }) => name) : [])
}

export const frameworkProps = (
  target: Target,
  framework: ComponentFramework,
) => {
  const props = new Map<string, string>()
  const alias = propsAlias(target, framework)
  if (!alias) return props
  const name = alias.name.text
  const defaults = (alias.typeParameters ?? []).flatMap((parameter) =>
    parameter.default
      ? [[parameter.name.text, parameter.default.getText()] as const]
      : [],
  )
  const withDefaults = (type: string) =>
    defaults.reduce(
      (text, [parameter, value]) =>
        text.replace(new RegExp(`\\b${parameter}\\b`, "g"), value),
      type,
    )

  const checker = program().getTypeChecker()
  propertiesOf(alias)
    .filter((symbol) =>
      symbol.declarations?.some((declaration) =>
        declaredByPackage(declaration, framework),
      ),
    )
    .filter((symbol) => symbol.name !== "class")
    .forEach((symbol) => {
      if (props.has(symbol.name)) return
      const declared = checker.getTypeOfSymbolAtLocation(symbol, alias)
      if (checker.getNonNullableType(declared).flags & ts.TypeFlags.Never) {
        return
      }
      const type = checker.typeToString(
        declared,
        undefined,
        ts.TypeFormatFlags.NoTruncation,
      )
      props.set(symbol.name, cleanType(withDefaults(type)))
    })
  const emits =
    framework === "vue"
      ? alias
          .getSourceFile()
          .statements.filter(ts.isTypeAliasDeclaration)
          .find(
            (statement) =>
              statement.name.text === name.replace(/Props$/, "Emits"),
          )
      : undefined
  if (emits) {
    checker
      .getPropertiesOfType(checker.getTypeAtLocation(emits))
      .forEach((symbol) => {
        const parameters = checker.typeToString(
          checker.getTypeOfSymbolAtLocation(symbol, emits),
          undefined,
          ts.TypeFormatFlags.NoTruncation,
        )
        props.set(`@${symbol.name}`, `(${parameters.slice(1, -1)}) => void`)
      })
  }
  return props
}

export const slotNames = (target: Target, framework: ComponentFramework) => {
  if (frameworks[framework].slotsAreProps) return []
  const text = read(target.source, componentFile(target, framework))
  if (!text) return []

  if (framework === "nunjucks") {
    return [
      ...new Set([
        ...(/\bcaller\b/.test(text) ? ["caller()"] : []),
        ...[...text.matchAll(/\bprops\.slots\.(\w+)/g)].map(
          ([, name]) => `slots.${name}`,
        ),
      ]),
    ].sort()
  }
  const names = [
    ...[...text.matchAll(/<slot\b([^>]*)>/g)].map(
      ([, attributes]) =>
        attributes.match(/\bname="([^"]+)"/)?.[1] ?? "default",
    ),
    ...[...text.matchAll(/Astro\.slots\.render\("([^"]+)"/g)].map(
      ([, name]) => name,
    ),
    ...[...text.matchAll(/\bslots\.([\w-]+)\?\.\(/g)].map(([, name]) => name),
  ]
  return [...new Set(names)].sort()
}

export const describe = (
  api: ComponentApi,
  name: string,
  framework: ComponentFramework,
  kind: "prop" | "slot",
) => {
  const syntax = frameworks[framework]
  const matches = (slot: string) =>
    kind === "slot"
      ? slot === name || syntax.slot(slot) === name
      : slotProp(slot) === name
  const legacyOf = (primary: string) =>
    kind === "slot"
      ? `Legacy alias of the \`${primary}\` slot.`
      : `Legacy alias of \`${primary}\`.`

  if (kind === "prop") {
    const option = api.options.find(
      (option) => option.prop === name && appliesTo(option, framework),
    )
    if (option) return option.description
    const model = modelsFor(api, framework).find((model) => model.prop === name)
    if (model) return model.description
  }

  for (const part of api.parts) {
    if (kind === "prop" && part.props?.includes(name)) return part.description
    if (kind === "prop" && part.legacy?.props?.includes(name)) {
      return legacyOf(part.props?.[0] ?? "")
    }
    if (part.slots?.some(matches)) return part.description
    if (part.legacy?.slots?.some(matches)) {
      const primary = part.slots?.[0] ?? ""
      return legacyOf(kind === "slot" ? primary : syntax.slot(primary))
    }
  }

  return api.slots?.find((slot) => matches(slot.name))?.description
}

const reported = new Set<string>()

export const reportProblems = (problems: string[]) => {
  const fresh = [...new Set(problems)].filter(
    (problem) => !reported.has(problem),
  )
  if (fresh.length === 0) return
  fresh.forEach((problem) => reported.add(problem))
  const message = fresh.map((problem) => `[component-api] ${problem}`)
  if (import.meta.env.PROD) throw new Error(message.join("\n"))
  console.warn(message.join("\n"))
}

const all = Object.keys(frameworks) as ComponentFramework[]

export const checkExports = (apis: ComponentApi[]) => {
  const covered = new Set(
    apis.flatMap((api) => [
      api.component,
      ...api.parts.flatMap((part) => part.component ?? []),
    ]),
  )
  return all.flatMap((framework) =>
    barrelExports(
      fs.readFileSync(
        path.resolve("packages/opui", framework, "index.ts"),
        "utf-8",
      ),
    )
      .map(({ name }) => name)
      .filter((name) => !covered.has(name))
      .map((name) => `${name} (${framework}): exported but not documented`),
  )
}

export const checkClasses = (apis: ComponentApi[]) => {
  const documented = new Set(
    apis.flatMap((api) => classNames(JSON.stringify(api))),
  )
  return fs
    .readdirSync(stylesheetRoot)
    .filter((file) => file.endsWith(".css"))
    .toSorted()
    .flatMap((file) =>
      [...new Set(classNames(readCss(path.join(stylesheetRoot, file))))]
        .filter((name) => !documented.has(name))
        .map(
          (name) =>
            `${file}: class "${name}" is in no api.ts; document it as an option, a part or in a note`,
        ),
    )
}

export const checkApi = (api: ComponentApi) => {
  const problems: string[] = []
  const report = (message: string, framework?: ComponentFramework) =>
    problems.push(
      `${api.component}${framework ? ` (${framework})` : ""}: ${message}`,
    )

  const sheets = stylesheets(api)
  const sheetNames = sheets.map((file) => path.basename(file)).join(", ")
  const css = sheets.map(readCss).join("\n")
  const classes = new Set([...classNames(css), ...sharedClasses()])
  documentedClasses(api)
    .filter((name) => !classes.has(name))
    .forEach((name) =>
      report(
        `class "${name}" is in neither its stylesheets (${sheetNames}) nor the core CSS`,
      ),
    )
  api.options
    .filter((option) => option.cssVar?.startsWith("--"))
    .filter((option) => !css.includes(option.cssVar!))
    .forEach((option) =>
      report(`cssVar "${option.cssVar}" is not in ${sheetNames}`),
    )
  const anchors = anchorNames(css)
  ;[api.root, ...api.parts]
    .flatMap((part) => part.anchorName ?? [])
    .filter((name) => !anchors.has(name))
    .forEach((name) =>
      report(`anchorName "${name}" is no anchor-name in ${sheetNames}`),
    )

  if (
    api.page &&
    !fs.existsSync(path.resolve("src/docs/components", `${api.page}.astro`))
  ) {
    report(`page "${api.page}" does not exist`)
  }

  const groups = api.options.flatMap((option) => option.group ?? [])
  groups
    .filter((group, i) => groups.indexOf(group) !== i)
    .forEach((group) =>
      report(`group "${group}" is used by more than one option`),
    )

  const rank = (key: ApiKey) => KEYS.indexOf(key)
  const keyboard = api.keyboard ?? []
  if (api.keyboard?.length === 0) report("keyboard is empty")
  keyboard.forEach(({ description, keys }) => {
    const label = keys.join(", ") || "(none)"
    if (keys.length === 0) report("keyboard row has no keys")
    keys
      .filter((key) => rank(key) === -1)
      .forEach((key) => report(`keyboard key "${key}" is not in KEYS`))
    if (keys.some((key, i) => i > 0 && rank(key) <= rank(keys[i - 1]))) {
      report(`keyboard keys "${label}" don't follow the order of KEYS`)
    }
    if (!/^[A-Z][\s\S]*\.$/.test(description)) {
      report(
        `keyboard "${label}" description isn't a sentence with a capital and a period`,
      )
    }
  })
  const keys = keyboard.flatMap((row) => row.keys)
  keys
    .filter((key, i) => keys.indexOf(key) !== i)
    .forEach((key) => report(`keyboard key "${key}" is in more than one row`))
  if (
    keyboard.some(
      (row, i) => i > 0 && rank(row.keys[0]) < rank(keyboard[i - 1].keys[0]),
    )
  ) {
    report("keyboard rows don't follow the order of KEYS")
  }

  const shippedIn = all.filter((framework) => shipped(api, framework))
  if (api.source && shippedIn.length === 0) {
    report(`no framework has a component file in "${api.source}"`)
  }
  all
    .filter((framework) => !shippedIn.includes(framework))
    .filter((framework) => hydrationFor(api, framework).length > 0)
    .forEach((framework) =>
      report("hydration for a missing component", framework),
    )

  const props = new Map(
    shippedIn.map((framework) => [framework, frameworkProps(api, framework)]),
  )

  props.forEach((declared, framework) => {
    const exists = (kind: string, name: string) => {
      if (!declared.has(name)) {
        report(`${kind} "${name}" does not exist`, framework)
      }
    }

    hydrationFor(api, framework).forEach((entry) =>
      exists("hydration prop", entry.prop),
    )
    destructuredDefaults(
      framework,
      read(api.source, componentFile(api, framework)) ?? "",
    ).forEach((value, prop) => {
      const option = api.options.find(
        (option) => option.prop === prop && appliesTo(option, framework),
      )
      if (option && option.default !== value) {
        report(
          `prop "${prop}" defaults to ${value}, but api.ts documents ${option.default ?? "no default"}`,
          framework,
        )
      }
    })
    declared.forEach((_, prop) => {
      if (!describe(api, prop, framework, "prop")) {
        report(`prop "${prop}" is not documented`, framework)
      }
    })
    api.options
      .filter((option) => appliesTo(option, framework) && !option.inherited)
      .forEach((option) => exists("prop", option.prop))
    api.parts
      .flatMap((part) => [...(part.props ?? []), ...(part.legacy?.props ?? [])])
      .forEach((prop) => exists("part prop", prop))
    api.options
      .filter((option) => appliesTo(option, framework))
      .forEach((option) => {
        const type = declared.get(option.prop)
        if (!option.values || !type) return
        const literals = [...type.matchAll(/"([^"]+)"/g)].map(
          ([, value]) => value,
        )
        const values = Object.keys(option.values)
        literals
          .filter((value) => !values.includes(value))
          .forEach((value) =>
            report(
              `value "${value}" of "${option.prop}" is not documented`,
              framework,
            ),
          )
        values
          .filter((value) => !literals.includes(value))
          .forEach((value) =>
            report(
              `value "${value}" of "${option.prop}" does not exist`,
              framework,
            ),
          )
      })

    if (frameworks[framework].slotsAreProps) {
      ;[
        ...(api.slots ?? []).map((slot) => slot.name),
        ...api.parts.flatMap((part) => [
          ...(part.slots ?? []),
          ...(part.legacy?.slots ?? []),
        ]),
      ]
        .filter((slot) => slot !== "default")
        .forEach((slot) => {
          if (!declared.has(slotProp(slot))) {
            report(
              `slot "${slot}" needs the camelCase prop "${slotProp(slot)}", which does not exist`,
              framework,
            )
          }
        })
      return
    }

    const slots = slotNames(api, framework)
    slots.forEach((slot) => {
      if (!describe(api, slot, framework, "slot")) {
        report(`slot "${slot}" is not documented`, framework)
      }
    })
    ;[
      ...(api.slots ?? []).map((slot) => slot.name),
      ...api.parts.flatMap((part) => [
        ...(part.slots ?? []),
        ...(part.legacy?.slots ?? []),
      ]),
    ].forEach((slot) => {
      if (
        !slots.includes(slot) &&
        !slots.includes(frameworks[framework].slot(slot))
      ) {
        report(`slot "${slot}" does not exist`, framework)
      }
    })
  })

  api.options
    .filter((option) => option.inherited)
    .forEach((option) => {
      const applies = [...props].filter(([framework]) =>
        appliesTo(option, framework),
      )
      if (
        applies.length > 0 &&
        applies.every(([, declared]) => declared.has(option.prop))
      ) {
        report(`prop "${option.prop}" is declared everywhere, drop "inherited"`)
      }
    })

  return problems
}
