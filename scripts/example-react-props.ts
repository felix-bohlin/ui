import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

type JsxFramework = "react" | "solid"

export type Kind = "any" | "boolean" | "number" | "other" | "string"

type Kinds = Set<Kind>

export type PropTable = Map<string, Kinds>

type ListShape = { defined: boolean; fields: PropTable; items: Kinds }

export type PropShape = {
  depth: number
  kinds: Kinds
  list: ListShape
  lists: Map<string, ListShape>
  members: PropTable
  nullable: boolean
}

export type TypeSources = { astro?: string; base?: string }

const root = fileURLToPath(new URL("..", import.meta.url))
const virtualFile = join(root, "src/component-examples/react-props.tsx")
const virtualSource = `import type { JSX } from "react"
import * as ui from "opui-css/react"
import "../../packages/opui/react/elements"
export type Intrinsic = JSX.IntrinsicElements
export type Components = typeof ui
`
const solidFile = join(root, "src/component-examples/solid-props.tsx")
const solidSource = `import type { JSX } from "@solidjs/web"
import * as ui from "opui-css/solid"
import "../../packages/opui/solid/elements"
export type Intrinsic = JSX.IntrinsicElements
export type Components = typeof ui
`

export const REACT_ATTRIBUTE_NAMES: Record<string, string> = {
  autocomplete: "autoComplete",
  class: "className",
  for: "htmlFor",
}

const compilerOptions = () =>
  ts.parseJsonConfigFileContent(
    {
      compilerOptions: {
        jsx: "preserve",
        lib: ["esnext", "dom", "dom.iterable"],
        module: "esnext",
        moduleResolution: "bundler",
        noEmit: true,
        paths: {
          "opui-css/react": ["./packages/opui/react/index.ts"],
          "opui-css/solid": ["./packages/opui/solid/index.ts"],
        },
        skipLibCheck: true,
        strict: true,
        target: "esnext",
        types: [],
      },
    },
    ts.sys,
    root,
  ).options

const createProgram = (
  files: ReadonlyMap<string, string> = new Map(),
  frameworks = true,
) => {
  const options = compilerOptions()
  const sources = new Map<string, string>([
    ...(frameworks
      ? ([
          [virtualFile, virtualSource],
          [solidFile, solidSource],
        ] as const)
      : []),
    ...files,
  ])
  const host = ts.createCompilerHost(options)
  const { directoryExists, fileExists, getSourceFile, readFile } = host
  host.directoryExists = (directory) =>
    [...sources.keys()].some((file) => file.startsWith(`${directory}/`)) ||
    directoryExists?.(directory) === true
  host.fileExists = (file) => sources.has(file) || fileExists(file)
  host.readFile = (file) => sources.get(file) ?? readFile(file)
  host.getSourceFile = (file, ...rest) => {
    const source = sources.get(file)
    return source === undefined
      ? getSourceFile(file, ...rest)
      : ts.createSourceFile(file, source, rest[0])
  }
  return ts.createProgram([...sources.keys()], options, host)
}

export const typeDiagnostics = (samples: ReadonlyMap<string, string>) => {
  const files = new Map(
    [...samples].map(([name, code]) => [
      join(root, "src/component-examples/sample", name),
      code,
    ]),
  )
  const program = createProgram(files)
  return new Map(
    [...files.keys()].map((path, index) => [
      [...samples.keys()][index],
      ts
        .getPreEmitDiagnostics(program, program.getSourceFile(path))
        .map(({ messageText }) =>
          ts.flattenDiagnosticMessageText(messageText, "\n"),
        ),
    ]),
  )
}

type Loaded = {
  cache: Map<string, PropTable | undefined>
  checker: ts.TypeChecker
  components: ts.TypeAliasDeclaration
  intrinsic: ts.TypeAliasDeclaration
}

const typeAlias = (program: ts.Program, file: string, name: string) => {
  const alias = program
    .getSourceFile(file)
    ?.statements.filter(ts.isTypeAliasDeclaration)
    .find((statement) => statement.name.text === name)
  if (!alias) throw new Error(`${file} declares no type ${name}`)
  return alias
}

let shared: ts.Program | undefined
const loaded = new Map<JsxFramework, Loaded>()
const load = (framework: JsxFramework) => {
  const known = loaded.get(framework)
  if (known) return known
  shared ??= createProgram()
  const checker = shared.getTypeChecker()
  const file = framework === "solid" ? solidFile : virtualFile
  const state: Loaded = {
    cache: new Map(),
    checker,
    components: typeAlias(shared, file, "Components"),
    intrinsic: typeAlias(shared, file, "Intrinsic"),
  }
  loaded.set(framework, state)
  return state
}

const members = (type: ts.Type) => (type.isUnion() ? type.types : [type])

const kindsOfParts = (checker: ts.TypeChecker, all: readonly ts.Type[]) => {
  const kinds: Kinds = new Set()
  const allowsTrue = all.some(
    (member) =>
      member.flags & ts.TypeFlags.BooleanLike &&
      checker.typeToString(member) !== "false",
  )
  for (const member of all) {
    const { flags } = member
    if (flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) continue
    if (flags & ts.TypeFlags.BooleanLike) {
      if (allowsTrue) kinds.add("boolean")
    } else if (flags & ts.TypeFlags.NumberLike) kinds.add("number")
    else if (flags & ts.TypeFlags.StringLike) kinds.add("string")
    else if (flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) kinds.add("any")
    else kinds.add("other")
  }
  return kinds
}

const kindsOf = (
  checker: ts.TypeChecker,
  symbol: ts.Symbol,
  location: ts.Node,
) =>
  kindsOfParts(
    checker,
    members(checker.getTypeOfSymbolAtLocation(symbol, location)),
  )

const propsOfType = (
  checker: ts.TypeChecker,
  type: ts.Type,
  location: ts.Node,
) => {
  const props: PropTable = new Map()
  for (const member of members(type)) {
    for (const symbol of checker.getPropertiesOfType(member)) {
      const kinds = kindsOf(checker, symbol, location)
      props.set(
        symbol.name,
        new Set([...(props.get(symbol.name) ?? []), ...kinds]),
      )
    }
  }
  return props
}

export const propsOf = (
  framework: JsxFramework,
  tag: string,
  component: boolean,
) => {
  const state = load(framework)
  const key = `${component ? "component" : "intrinsic"}:${tag}`
  if (!state.cache.has(key)) {
    const { checker } = state
    const location = component ? state.components : state.intrinsic
    const container = checker.getTypeFromTypeNode(location.type)
    const symbol = checker.getPropertyOfType(container, tag)
    let props: PropTable | undefined
    if (symbol) {
      const type = checker.getTypeOfSymbolAtLocation(symbol, location)
      if (!component) {
        props = propsOfType(checker, type, location)
      } else {
        const [signature] = type.getCallSignatures()
        const [parameter] = signature?.parameters ?? []
        if (parameter) {
          props = propsOfType(
            checker,
            checker.getTypeOfSymbolAtLocation(parameter, location),
            location,
          )
        }
      }
    }
    state.cache.set(key, props)
  }
  return state.cache.get(key)
}

const valuesOfParts = (checker: ts.TypeChecker, all: readonly ts.Type[]) => {
  const values = {
    literals: new Set<boolean | number | string>(),
    wide: new Set<"boolean" | "number" | "string">(),
  }
  for (const member of all) {
    const { flags } = member
    if (flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) {
      for (const kind of ["boolean", "number", "string"] as const)
        values.wide.add(kind)
    } else if (flags & ts.TypeFlags.String) values.wide.add("string")
    else if (flags & ts.TypeFlags.Number) values.wide.add("number")
    else if (member.isStringLiteral() || member.isNumberLiteral()) {
      values.literals.add(member.value)
    } else if (flags & ts.TypeFlags.BooleanLiteral) {
      values.literals.add(checker.typeToString(member) === "true")
    }
  }
  if (values.literals.has(true) && values.literals.has(false)) {
    values.wide.add("boolean")
  }
  return values
}

export const attributeValuesOf = (
  framework: JsxFramework,
  tag: string,
  name: string,
) => {
  const { checker, intrinsic } = load(framework)
  const container = checker.getTypeFromTypeNode(intrinsic.type)
  const element = checker.getPropertyOfType(container, tag)
  if (!element) return undefined
  const type = checker.getTypeOfSymbolAtLocation(element, intrinsic)
  const symbol = members(type)
    .map((member) => checker.getPropertyOfType(member, name))
    .find(Boolean)
  return symbol
    ? valuesOfParts(
        checker,
        members(checker.getTypeOfSymbolAtLocation(symbol, intrinsic)),
      )
    : undefined
}

export const reactPropsOf = (tag: string, component: boolean) =>
  propsOf("react", tag, component)

export const resolveReactProp = (props: PropTable, name: string) => {
  if (props.has(name)) return name
  if (REACT_ATTRIBUTE_NAMES[name] && props.has(REACT_ATTRIBUTE_NAMES[name])) {
    return REACT_ATTRIBUTE_NAMES[name]
  }
  if (name.startsWith("data-")) return name
  const normalized = (text: string) => text.toLowerCase().replace(/[-:]/g, "")
  const matches = [...props.keys()].filter(
    (candidate) => normalized(candidate) === normalized(name),
  )
  return matches.length === 1 ? matches[0] : undefined
}

export const reactKinds = (props: PropTable, name: string): Kinds =>
  props.get(name) ??
  (name.startsWith("data-") ? new Set<Kind>(["string"]) : new Set<Kind>())

export const reactAttributeName = (tag: string | undefined, name: string) =>
  REACT_ATTRIBUTE_NAMES[name] ??
  (tag
    ? resolveReactProp(reactPropsOf(tag, false) ?? new Map(), name)
    : undefined) ??
  name

export const reactBareAttribute = (name: string, kinds: Kinds) =>
  (["any", "boolean", "other"] as const).some((kind) => kinds.has(kind))
    ? name
    : kinds.has("string")
      ? `${name}=""`
      : undefined

const componentsDir = join(root, "packages/opui/components")

const astroFile = join(root, "src/component-examples/astro-props.ts")

export const exportedTypes = (source: string) =>
  ts
    .createSourceFile("types.astro.ts", source, ts.ScriptTarget.Latest)
    .statements.flatMap((statement) =>
      ts.isTypeAliasDeclaration(statement) &&
      statement.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
      ) &&
      !statement.typeParameters?.some((parameter) => !parameter.default)
        ? [statement.name.text]
        : ts.isExportDeclaration(statement) &&
            statement.exportClause &&
            ts.isNamedExports(statement.exportClause)
          ? statement.exportClause.elements.map((element) => element.name.text)
          : [],
    )

const astroProgramSource = (
  entries: readonly { folder: string; name: string }[],
) =>
  [
    ...[...new Set(entries.map(({ folder }) => folder))].map(
      (folder) =>
        `import type * as ${folder} from "../../packages/opui/components/${folder}/types.astro"`,
    ),
    `export type Props = {`,
    ...entries.map(
      ({ folder, name }) =>
        `  ${JSON.stringify(`${folder}/${name}`)}: ${folder}.${name}`,
    ),
    "}",
  ].join("\n")

const astroSource = () => {
  const entries = readdirSync(componentsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()
    .flatMap((folder) => {
      let source: string
      try {
        source = readFileSync(
          join(componentsDir, folder, "types.astro.ts"),
          "utf8",
        )
      } catch {
        return []
      }
      return exportedTypes(source).map((name) => ({ folder, name }))
    })
  return astroProgramSource(entries)
}

type TypeProgram = {
  checker: ts.TypeChecker
  container: ts.Type
  location: ts.TypeAliasDeclaration
}

let astro:
  | (TypeProgram & {
      cache: Map<string, Map<string, PropShape> | undefined>
    })
  | undefined

const OPEN = ts.TypeFlags.Any | ts.TypeFlags.Unknown

const NONE = ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void

const takes = (
  checker: ts.TypeChecker,
  type: ts.Type,
  flags: ts.TypeFlags,
): boolean => {
  if (type.flags & (flags | OPEN)) return true
  if (type.flags & ts.TypeFlags.TypeParameter) {
    const constraint = checker.getBaseConstraintOfType(type)
    return (
      !constraint ||
      members(constraint).some((part) => takes(checker, part, flags))
    )
  }
  return false
}

const takesNull = (checker: ts.TypeChecker, type: ts.Type) =>
  takes(checker, type, ts.TypeFlags.Null)

const typeArguments = (checker: ts.TypeChecker, type: ts.Type) =>
  checker.getTypeArguments(type as ts.TypeReference)

const isOwnProperty = (property: ts.Symbol) =>
  !!property.declarations?.some(
    (declaration) =>
      !declaration.getSourceFile().fileName.includes("/node_modules/"),
  )

const depths = new WeakMap<ts.Type, number>()

const depthOf = (
  checker: ts.TypeChecker,
  type: ts.Type,
  location: ts.Node,
  open = new Set<ts.Type>(),
): number => {
  if (type.flags & OPEN) return Infinity
  if (type.flags & ts.TypeFlags.TypeParameter) {
    const constraint = checker.getBaseConstraintOfType(type)
    return constraint ? depthOf(checker, constraint, location, open) : Infinity
  }
  if (type.isUnion()) {
    return Math.max(
      0,
      ...type.types.map((part) => depthOf(checker, part, location, open)),
    )
  }
  if (!(type.flags & ts.TypeFlags.Object) && !type.isIntersection()) {
    return 0
  }
  if (type.getCallSignatures().length) return 0
  const known = depths.get(type)
  if (known !== undefined) return known
  if (open.has(type)) return Infinity
  open.add(type)
  const children =
    checker.isArrayType(type) || checker.isTupleType(type)
      ? typeArguments(checker, type)
      : checker
          .getPropertiesOfType(type)
          .filter(isOwnProperty)
          .map((property) =>
            checker.getTypeOfSymbolAtLocation(property, location),
          )
  const depth =
    1 +
    Math.max(
      0,
      ...children.map((child) => depthOf(checker, child, location, open)),
    )
  open.delete(type)
  depths.set(type, depth)
  return depth
}

const unite = (maps: readonly PropTable[]) => {
  const united: PropTable = new Map()
  for (const map of maps) {
    for (const [name, kinds] of map) {
      united.set(name, new Set([...(united.get(name) ?? []), ...kinds]))
    }
  }
  return united
}

const objectParts = (checker: ts.TypeChecker, type: ts.Type) =>
  members(type).filter(
    (part) =>
      (part.flags & ts.TypeFlags.Object || part.isIntersection()) &&
      !checker.isArrayType(part) &&
      !checker.isTupleType(part) &&
      !part.getCallSignatures().length,
  )

const fieldsOf = (checker: ts.TypeChecker, type: ts.Type, location: ts.Node) =>
  unite(
    objectParts(checker, type).map(
      (part) =>
        new Map(
          checker
            .getPropertiesOfType(part)
            .map((field) => [field.name, kindsOf(checker, field, location)]),
        ),
    ),
  )

const listOf = (checker: ts.TypeChecker, type: ts.Type, location: ts.Node) => {
  const items = members(type)
    .filter((part) => checker.isArrayType(part))
    .flatMap((list) => members(typeArguments(checker, list)[0]))
  return {
    defined:
      items.length > 0 && !items.some((item) => takes(checker, item, NONE)),
    fields: unite(items.map((item) => fieldsOf(checker, item, location))),
    items: kindsOfParts(checker, items),
  }
}

const unitedList = (known: ListShape, list: ListShape) => ({
  defined: known.defined && list.defined,
  fields: unite([known.fields, list.fields]),
  items: new Set([...known.items, ...list.items]),
})

const uniteLists = (maps: readonly ReadonlyMap<string, ListShape>[]) => {
  const united = new Map<string, ListShape>()
  for (const map of maps) {
    for (const [name, list] of map) {
      const known = united.get(name)
      united.set(name, known ? unitedList(known, list) : list)
    }
  }
  return united
}

const listsOf = (checker: ts.TypeChecker, type: ts.Type, location: ts.Node) =>
  uniteLists(
    objectParts(checker, type).map(
      (part) =>
        new Map(
          checker
            .getPropertiesOfType(part)
            .map((field): [string, ListShape] => [
              field.name,
              listOf(
                checker,
                checker.getTypeOfSymbolAtLocation(field, location),
                location,
              ),
            ])
            .filter(([, list]) => list.items.size),
        ),
    ),
  )

const shapeOf = (
  checker: ts.TypeChecker,
  symbol: ts.Symbol,
  location: ts.Node,
) => {
  const type = checker.getTypeOfSymbolAtLocation(symbol, location)
  return {
    depth: depthOf(checker, type, location),
    kinds: kindsOf(checker, symbol, location),
    list: listOf(checker, type, location),
    lists: listsOf(checker, type, location),
    members: fieldsOf(checker, type, location),
    nullable: members(type).some((part) => takesNull(checker, part)),
  }
}

const merged = (known: PropShape | undefined, shape: PropShape) =>
  known
    ? {
        depth: Math.max(known.depth, shape.depth),
        kinds: new Set([...known.kinds, ...shape.kinds]),
        list: unitedList(known.list, shape.list),
        lists: uniteLists([known.lists, shape.lists]),
        members: unite([known.members, shape.members]),
        nullable: known.nullable || shape.nullable,
      }
    : shape

const typeProgram = (
  file: string,
  source: string,
  alias: string,
  files: ReadonlyMap<string, string> = new Map(),
): TypeProgram => {
  const program = createProgram(new Map([...files, [file, source]]), false)
  const location = typeAlias(program, file, alias)
  const checker = program.getTypeChecker()
  return {
    checker,
    container: checker.getTypeFromTypeNode(location.type),
    location,
  }
}

const propsIn = (
  { checker, container, location }: TypeProgram,
  key: string,
): Map<string, PropShape> | undefined => {
  const symbol = checker.getPropertyOfType(container, key)
  if (!symbol) return undefined
  const props = new Map<string, PropShape>()
  for (const member of members(
    checker.getTypeOfSymbolAtLocation(symbol, location),
  )) {
    for (const property of checker.getPropertiesOfType(member)) {
      props.set(
        property.name,
        merged(props.get(property.name), shapeOf(checker, property, location)),
      )
    }
  }
  return props
}

const givenProgram = (
  folder: string,
  { astro: types = "", base }: TypeSources,
) =>
  typeProgram(
    astroFile,
    astroProgramSource(exportedTypes(types).map((name) => ({ folder, name }))),
    "Props",
    new Map([
      [join(componentsDir, folder, "types.astro.ts"), types],
      ...(base === undefined
        ? []
        : [[join(componentsDir, folder, "types.ts"), base] as const]),
    ]),
  )

export const astroPropsOf = (
  folder: string,
  propsType: string,
  given?: TypeSources,
) => {
  const key = `${folder}/${propsType}`
  if (given) return propsIn(givenProgram(folder, given), key)
  astro ??= {
    cache: new Map(),
    ...typeProgram(astroFile, astroSource(), "Props"),
  }
  if (!astro.cache.has(key)) astro.cache.set(key, propsIn(astro, key))
  return astro.cache.get(key)
}

const shapesFile = join(root, "src/component-examples/shapes.ts")

export const shapesOfSource = (source: string) => {
  const { checker, container, location } = typeProgram(
    shapesFile,
    source,
    "Props",
  )
  return new Map(
    checker
      .getPropertiesOfType(container)
      .map((symbol) => [symbol.name, shapeOf(checker, symbol, location)]),
  )
}

const returnsFile = join(root, "src/component-examples/helper-returns.ts")

const returnsCache = new Map<string, Map<string, PropShape>>()

export const helperReturnsOf = (
  entries: readonly { file: string; name: string }[],
) => {
  const key = JSON.stringify(entries)
  const known = returnsCache.get(key)
  if (known) return known
  const modules = [...new Set(entries.map(({ file }) => file))].toSorted()
  const source = [
    ...modules.map(
      (file, index) =>
        `import type * as m${index} from "../../packages/opui/components/${file.replace(/\.ts$/, "")}"`,
    ),
    "export type Returns = {",
    ...entries.map(
      ({ file, name }) =>
        `  ${JSON.stringify(name)}: ReturnType<typeof m${modules.indexOf(file)}.${name}>`,
    ),
    "}",
  ].join("\n")
  const { checker, container, location } = typeProgram(
    returnsFile,
    source,
    "Returns",
  )
  const returns = new Map(
    checker
      .getPropertiesOfType(container)
      .map((symbol) => [symbol.name, shapeOf(checker, symbol, location)]),
  )
  returnsCache.set(key, returns)
  return returns
}
