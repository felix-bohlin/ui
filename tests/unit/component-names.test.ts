import { globSync, readFileSync } from "node:fs"
import { compile } from "svelte/compiler"
import ts from "typescript"
import { describe, expect, test } from "vitest"
import { compileScript, parse, registerTS } from "vue/compiler-sfc"
import { loadApis, PORTS, readTypes } from "../../scripts/build-components.ts"
import { meaningOf, need } from "../../scripts/component-meaning.ts"
import type { ModelApi } from "../../scripts/component-models.ts"
import { freeName } from "../../scripts/component-names.ts"
import { toReact } from "../../scripts/component-react.ts"
import { toSolid } from "../../scripts/component-solid.ts"
import { toSvelte } from "../../scripts/component-svelte.ts"
import { toVue } from "../../scripts/component-vue.ts"
import { HYDRATED_FRAMEWORK_IDS } from "../../src/utils/framework"
import { compilePorts } from "./compiled"

const FILE = "packages/opui/components/Sample/Sample.astro"

const EMITTERS = {
  react: toReact,
  solid: toSolid,
  svelte: toSvelte,
  vue: toVue,
}

const PUBLIC_NAMES = ["$id", "attrs", "cx", "emit", "index", "props", "uid"]

const PROPS = `export type Props = {\n${PUBLIC_NAMES.map((name) => `  ${name}?: string\n`).join("")}  id?: string\n  items?: { id: string; label: string; tags: { id: string; note: string }[] }[]\n  label?: string\n  size?: string\n  tone?: string\n}\n`

registerTS(() => ts)
await loadApis()

const NAMES = {
  class: "className",
  const: "tail",
  function: "partOf",
  ids: "ids",
  import: "helper",
  index: "position",
  item: "entry",
  key: "key",
  parameter: "tag",
  part: "part",
  prop: "tone",
  read: "group",
  rest: "rest",
}

type Kind = keyof typeof NAMES

const COMPONENT = "Badge"

const sampleWith = (
  own: Partial<typeof NAMES> = {},
  { component = COMPONENT, prop = "tone" } = {},
) => {
  const name = { ...NAMES, ...own }
  return `---
import type { Props } from "./types.astro"
import ${component} from "../Badge/Badge.astro"
import { fieldContext } from "../Field/context.astro"
import { warnUnnamed } from "../dev"
import { createIds } from "../id"
import { ${name.import === "helper" ? "helper" : `helper as ${name.import}`} } from "./helpers"

const { class: ${name.class}, id, items = [], label, size, ${prop === name.prop ? prop : `${prop}: ${name.prop}`}, ...${name.rest} } = Astro.props

const ${name.read} = fieldContext.get()
const ${name.ids} = createIds(Astro.locals, "sample", id)
const ${name.const} = label ? ${name.import}(label) : size
const ${name.function} = (${name.part}: string) => \`\${${name.prop}}-\${${name.part}}\`
const joined = items.map((${name.parameter}) => ${name.parameter}.label + ${name.const} + size).join(" ")
warnUnnamed("Sample", ${name.const}, ${name.rest})
---

<ul class:list={["ui-sample", size && \`ui-\${size}\`, ${name.class}]} id={${name.ids}("root")} title={joined} data-tone={${name.function}("x")} aria-label={${name.read}?.label ?? ${name.const}} {...${name.rest}}>
  {items.map((${name.item}, ${name.index}) => (
    <li class:list={["ui-item", ${name.item}.id && "ui-x"]} id={${name.ids}("item")} title={\`\${${name.index}}\${${name.const}}\`}>
      <${component} title={${name.item}.label || size}>{${name.item}.label}{${name.prop}}</${component}>{" "}
      {${name.item}.tags.map(({ note, id: ${name.key} }) => <b title={note}>{${name.key}}{${name.const}}</b>)}
    </li>
  ))}
  {Astro.slots.has("extra") && <li><slot name="extra" /></li>}
  <li><slot /></li>
</ul>
`
}

const TYPES = {
  astro:
    'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"ul">\n',
  base: "export type Events = {\n  change: Event\n}\n\nexport type Props = {\n  label?: string\n}\n\nexport type Slots<S> = {\n  extra?: S\n}\n",
}

const compiled = async (source: string, api?: ModelApi) => {
  const { outputs, refused } = await compilePorts(source, FILE, {
    api,
    types: readTypes("Sample", TYPES),
  })
  expect([...refused.values()]).toEqual([])
  return Object.fromEntries(
    HYDRATED_FRAMEWORK_IDS.map((framework) => [
      framework,
      outputs.get(FILE.replace(".astro", PORTS[framework]))!,
    ]),
  )
}

const VUE_TYPES = {
  "/Sample/types.vue-props.ts": `${PROPS}export type Emits = { change: [event: Event] }\nexport type PropsWithModel<Model> = Props & { modelValue?: Model; name?: string }\n`,
  "/vue.ts":
    'export type ModelEmits<Model> = { "update:modelValue": [value: Model] }\n',
}

const scriptOf = (framework: string, text: string) => {
  if (framework === "svelte") {
    return compile(text, { filename: "Sample.svelte", generate: "server" }).js
      .code
  }
  if (framework !== "vue") return text
  const { descriptor } = parse(text, { filename: "/Sample/Sample.vue" })
  return compileScript(descriptor, {
    fs: {
      fileExists: (file) => file in VUE_TYPES,
      readFile: (file) => VUE_TYPES[file as keyof typeof VUE_TYPES],
    },
    id: "sample",
    inlineTemplate: true,
  }).content
}

const checkerOf = (text: string) => {
  const name = "/sample.tsx"
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.ESNext, true)
  const program = ts.createProgram(
    [name],
    {
      jsx: ts.JsxEmit.Preserve,
      module: ts.ModuleKind.ESNext,
      noLib: true,
      noResolve: true,
      target: ts.ScriptTarget.ESNext,
    },
    {
      fileExists: (path) => path === name,
      getCanonicalFileName: (path) => path,
      getCurrentDirectory: () => "/",
      getDefaultLibFileName: () => "",
      getNewLine: () => "\n",
      getSourceFile: (path) => (path === name ? file : undefined),
      readFile: () => undefined,
      useCaseSensitiveFileNames: () => true,
      writeFile: () => {},
    },
  )
  return { checker: program.getTypeChecker(), file }
}

const resolved = (text: string) => {
  const { checker, file } = checkerOf(text)
  const numbers = new Map<ts.Symbol, string>()
  const words: string[] = []
  const nameOf = (node: ts.Identifier, symbol?: ts.Symbol) => {
    const [first] = symbol?.declarations ?? []
    if (!symbol || !first) return `global ${node.text}`
    if (ts.isImportSpecifier(first)) {
      const { moduleSpecifier } = first.parent.parent.parent
      return `${moduleSpecifier.getText()} ${(first.propertyName ?? first.name).text}`
    }
    if (ts.isImportClause(first)) return first.parent.moduleSpecifier.getText()
    const known = numbers.get(symbol) ?? `local ${numbers.size}`
    numbers.set(symbol, known)
    return known
  }
  const read = (node: ts.Identifier) =>
    words.push(nameOf(node, checker.getSymbolAtLocation(node)))
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) return
    if (ts.isShorthandPropertyAssignment(node)) {
      const symbol = checker.getShorthandAssignmentValueSymbol(node)
      words.push(node.name.text, ":", nameOf(node.name, symbol))
    } else if (
      ts.isBindingElement(node) &&
      ts.isIdentifier(node.name) &&
      ts.isObjectBindingPattern(node.parent)
    ) {
      words.push(
        node.dotDotDotToken
          ? "..."
          : (node.propertyName ?? node.name).getText(),
        ":",
      )
      read(node.name)
      if (node.initializer) visit(node.initializer)
    } else if (ts.isIdentifier(node)) {
      const { parent } = node
      const key =
        (ts.isPropertyAccessExpression(parent) ||
          ts.isPropertyAssignment(parent) ||
          ts.isJsxAttribute(parent)) &&
        parent.name === node
      if (key) words.push(node.text)
      else read(node)
    } else if (node.getChildCount(file) > 0) {
      node.getChildren(file).forEach(visit)
    } else if (!/^[(),]?$/.test(node.getText(file))) {
      words.push(node.getText(file))
    }
  }
  visit(file)
  return words.join(" ")
}

const resolvedPorts = async (source: string, api?: ModelApi) =>
  Object.fromEntries(
    Object.entries(await compiled(source, api)).map(([framework, text]) => [
      framework,
      resolved(scriptOf(framework, text)),
    ]),
  )

const portsOf = async (
  source: string,
  file: string,
  types?: ReturnType<typeof readTypes>,
) => {
  const meaning = await meaningOf(source, file, types ? { types } : {})
  const known = { ...meaning, ...need(meaning.typeFacts) }
  return HYDRATED_FRAMEWORK_IDS.map(
    (framework) => [framework, EMITTERS[framework](known)] as const,
  )
}

const AUTHORED = new Set([
  ...Object.values(NAMES),
  COMPONENT,
  "extra",
  "fieldContext",
  "id",
  "items",
  "joined",
  "label",
  "note",
  "size",
  "warnUnnamed",
])

const PORT_NAMES = [
  ...new Set(
    (await portsOf(sampleWith(), FILE, readTypes("Sample", TYPES))).flatMap(
      ([, { bound, enclosing }]) => [...bound, ...enclosing],
    ),
  ),
]
  .filter((name) => !AUTHORED.has(name))
  .toSorted()

const VALUE_NAMES = [
  ...PORT_NAMES.filter((name) => /^[a-z]/.test(name)),
  "$state",
  "base",
  "content",
  "current",
  "props",
  "slots",
].filter((name, index, names) => names.indexOf(name) === index)

const KINDS = Object.keys(NAMES) as Kind[]

describe("a local that a port also binds", () => {
  const reference = resolvedPorts(sampleWith())

  test("the check reads a renamed name and a captured one apart", () => {
    const loop = (outer: string, inner: string, read: string) =>
      resolved(`const ${outer} = 1; [2].map((${inner}) => ${inner} + ${read})`)
    expect(loop("a", "b", "a")).toBe(loop("tail", "entry", "tail"))
    expect(loop("a", "a", "a")).not.toBe(loop("a", "b", "a"))
    expect(resolved("const a = 1; const a = 2; a + a")).not.toBe(
      resolved("const a = 1; const b = 2; a + b"),
    )
    expect(resolved("({ a }) => a")).toBe(resolved("({ a: b }) => b"))
  })

  test.each(VALUE_NAMES.map((_, shift) => [VALUE_NAMES[shift], shift]))(
    "is renamed in every port, whichever kind of local has which name, from %s on",
    async (_, shift) => {
      const names = Object.fromEntries(
        KINDS.map((kind, index) => [
          kind,
          VALUE_NAMES[(shift + index) % VALUE_NAMES.length],
        ]),
      )
      expect(await resolvedPorts(sampleWith(names))).toEqual(await reference)
    },
  )

  test.each(PORT_NAMES.filter((name) => /^[A-Z]/.test(name)))(
    "is renamed in every port when it is a component imported as %s",
    async (name) => {
      expect(await resolvedPorts(sampleWith({}, { component: name }))).toEqual(
        await reference,
      )
    },
  )

  test.each(PUBLIC_NAMES)(
    "keeps its public name when it is the prop %s, as if the author had aliased it",
    async (prop) => {
      const aliased = sampleWith({ prop: "zebra" }, { prop })
      expect(await resolvedPorts(sampleWith({ prop }, { prop }))).toEqual(
        await resolvedPorts(aliased),
      )
    },
  )
})

describe("a name only some components' ports bind", () => {
  const PROPS_IMPORT = 'import type { Props } from "./types.astro"\n'

  const checked = {
    component: "Sample",
    model: { description: "", prop: "checked", type: "number | string" },
    options: [],
    parts: [{ description: "", model: true, selector: "input" }],
  }

  const value = {
    component: "Sample",
    model: { description: "", prop: "value", type: "string" },
    options: [],
    parts: [],
  }

  const CASES: {
    api?: ModelApi
    names: string[]
    source: (...names: string[]) => string
    what: string
  }[] = [
    {
      api: checked,
      names: ["bound", "checkedControl", "model", "relay"],
      source: (first, second, third, fourth) =>
        `---\n${PROPS_IMPORT}\nconst { class: className, ...rest } = Astro.props\nconst ${first} = 1\nconst ${second} = 2\nconst ${third} = 3\nconst ${fourth} = 4\n---\n\n<label class:list={["ui-sample", className]} data-a={${first}} data-b={${second}} data-c={${third}} data-d={${fourth}}>\n  <input {...rest} type="checkbox" />\n</label>\n`,
      what: "consts named like what a checked model declares",
    },
    {
      api: checked,
      names: ["defaultChecked"],
      source: (name) =>
        `---\n${PROPS_IMPORT}import { helper as ${name} } from "./checked"\n\nconst { class: className, ...rest } = Astro.props\n---\n\n<label class:list={["ui-sample", className]} data-middle={${name}}>\n  <input {...rest} type="checkbox" />\n</label>\n`,
      what: "an import named like a prop a checked model adds",
    },
    {
      api: value,
      names: ["change"],
      source: (name) =>
        `---\n${PROPS_IMPORT}import { sampleContext } from "./context.astro"\n\nconst { class: className, name, value, ...rest } = Astro.props\nconst ${name} = "on"\n\nconst html = await sampleContext.provide({ groupName: name, value }, () =>\n  Astro.slots.render("default"),\n)\n---\n\n<div class:list={["ui-sample", className]} data-on={${name}} {...rest}>\n  <Fragment set:html={html} />\n</div>\n`,
      what: "a const named like the handler of a group",
    },
    {
      names: ["Context"],
      source: (name) =>
        `---\n${PROPS_IMPORT}import { sampleContext } from "./context.astro"\n\nconst { class: className, name, ...rest } = Astro.props\n\nconst ${name} = name || "sample"\nconst html = await sampleContext.provide({ name: ${name} }, () =>\n  Astro.slots.render("default"),\n)\n---\n\n<div class:list={["ui-sample", className]} {...rest}>\n  <Fragment set:html={html} />\n</div>\n`,
      what: "a const named like the type of a provided value",
    },
    {
      names: ["firstValue"],
      source: (name) =>
        `---\n${PROPS_IMPORT}\nconst { class: className, items, ...rest } = Astro.props\n\nconst first = items?.[0]\nconst ${name} = 1\nconst caption = typeof first === "object" ? first.label : first\n---\n\n<div class:list={["ui-sample", className]} data-first={${name}} {...rest}>\n  {caption}\n</div>\n`,
      what: "a const named like a value Solid reads once",
    },
  ]

  test.each(CASES)("$what: renamed", async ({ api, names, source }) => {
    const fresh = names.map((_, index) => `zebra${index}`)
    expect(await resolvedPorts(source(...names), api)).toEqual(
      await resolvedPorts(source(...fresh), api),
    )
  })

  test("the id a component derives takes a free name next to a const named base", async () => {
    const source = (name: string) =>
      `---\n${PROPS_IMPORT}import { createIds } from "../id"\n\nconst { id, ...rest } = Astro.props\nconst ${name} = "a"\nconst ids = createIds(Astro.locals, "sample", id)\n---\n\n<div id={ids()} data-name={${name}} {...rest} />\n`
    expect(await resolvedPorts(source("base"))).toEqual(
      await resolvedPorts(source("zebra")),
    )
    expect((await compiled(source("base"))).react).toContain(
      "const idBase = id || `sample-${uid}`",
    )
  })

  test("the new name says what the local is, and is one the component doesn't use", async () => {
    const ports = await compiled(
      `---\n${PROPS_IMPORT}import { helper as cxProp } from "./helpers"\n\nconst { class: className, cx, items, ...rest } = Astro.props\nconst Context = cxProp(cx)\n---\n\n<ul class:list={["ui-sample", className]} data-context={Context} {...rest}>\n  {items.map((attrs) => <li>{attrs}</li>)}\n  <slot name="defined" />\n</ul>\n`,
    )
    expect(ports.react).toContain("cx: cxProp2,")
    expect(ports.react).toContain("const Context = cxProp(cxProp2)")
    expect(ports.svelte).toContain("defined: definedSlot,")
    expect(ports.vue).toContain('v-for="(attrsItem, index) in items"')
  })
})

test("freeName takes the first free name, and numbers the first one when none is", () => {
  const taken = new Set(["base", "base2", "idBase"])
  const isFree = (name: string) => !taken.has(name)
  expect(freeName(["base", "ids"], isFree)).toBe("ids")
  expect(freeName(["base", "idBase"], isFree)).toBe("base3")
})

describe("the names a port reports", () => {
  const declaredIn = (nodes: readonly ts.Statement[]) =>
    nodes.flatMap((node) => {
      if (ts.isImportDeclaration(node)) {
        const { name, namedBindings } = node.importClause ?? {}
        return [
          ...(name ? [name.text] : []),
          ...(namedBindings && ts.isNamedImports(namedBindings)
            ? namedBindings.elements.map((element) => element.name.text)
            : []),
        ]
      }
      if (ts.isFunctionDeclaration(node))
        return node.name ? [node.name.text] : []
      return ts.isVariableStatement(node)
        ? node.declarationList.declarations.flatMap(({ name }) => bound(name))
        : []
    })

  const bound = (name: ts.BindingName): string[] =>
    ts.isIdentifier(name)
      ? [name.text]
      : name.elements.flatMap((element) =>
          ts.isBindingElement(element) ? bound(element.name) : [],
        )

  const atTheTop = (framework: string, text: string) => {
    const script =
      framework === "svelte" || framework === "vue"
        ? (/<script.*>\n([\s\S]*?)<\/script>/.exec(text)?.[1] ?? "")
        : text
    const { statements } = ts.createSourceFile(
      "/sample.tsx",
      script,
      ts.ScriptTarget.ESNext,
      true,
    )
    const component = statements.find((node) => ts.isFunctionDeclaration(node))
    return [
      ...declaredIn(statements),
      ...(component?.parameters.flatMap(({ name }) => bound(name)) ?? []),
      ...declaredIn(component?.body?.statements ?? []),
    ].toSorted()
  }

  test("the check reads the names of imports, parameters and declarations, but none of an inner function", () => {
    expect(
      atTheTop(
        "react",
        'import A, { b as c } from "a"\nexport default function D({ e: f, ...g }) {\n  const { h } = f, i = () => { const j = 1 }\n}\n',
      ),
    ).toEqual(["A", "D", "c", "f", "g", "h", "i"])
  })

  test("are all it binds at the top of the file or the component, in every component", async () => {
    const wrong: unknown[] = []
    for (const file of globSync("packages/opui/components/*/*.astro")) {
      const source = readFileSync(file, "utf8")
      if (!source.includes("= Astro.props")) continue
      for (const [framework, port] of await portsOf(source, file)) {
        const names = atTheTop(framework, port.text)
        const reported = port.bound.toSorted()
        if (names.join() !== reported.join()) {
          wrong.push({ file, framework, names, reported })
        }
      }
    }
    expect(wrong).toEqual([])
  })
})
