import type { HydratedFrameworkId } from "../src/utils/framework.js"
import { type Import, needsOf, type Part } from "./component-fragment.ts"
import type { SourceComponent } from "./component-reader.ts"
import { byName } from "./component-shared.ts"
import type { ComponentRef } from "./component-tree.ts"

type ImportedName = { local: string; name: string; type?: boolean }

export type SourceImport = { module: string; names: ImportedName[] }

type Line = { bound: string[]; text: string }

type Group =
  | "components"
  | "contexts"
  | "contextTypes"
  | "file"
  | "rest"
  | "scripts"
  | "types"
  | { module: string }

type Importer = Pick<
  SourceComponent,
  "components" | "contexts" | "imports" | "provide" | "scripts"
>

const from = (module: string) => ({ module })

const ORDER: Record<HydratedFrameworkId, readonly Group[]> = {
  react: [
    from("react"),
    "scripts",
    from("../attrs"),
    from("../cx"),
    from("../react"),
    "components",
    "contexts",
    "rest",
    "file",
    "types",
    "contextTypes",
  ],
  solid: [
    from("@solidjs/web"),
    from("solid-js"),
    "scripts",
    from("../attrs"),
    "components",
    "contexts",
    "rest",
    "file",
    from("../solid"),
    "types",
  ],
  svelte: [
    "scripts",
    from("svelte"),
    from("../content.svelte"),
    "rest",
    "components",
    "contexts",
    "file",
    "types",
    from("svelte/elements"),
  ],
  vue: [
    "scripts",
    from("vue"),
    from("../vue"),
    from("../whitespace.vue"),
    "rest",
    "components",
    "contexts",
    "file",
    "types",
  ],
}

const WITH_THE_FILE: Record<HydratedFrameworkId, readonly string[]> = {
  react: ["../dev", "../style"],
  solid: ["../dev", "../cx"],
  svelte: ["../attrs", "../dev", "../cx"],
  vue: ["../attrs", "../dev", "../cx", "../style"],
}

const nameText = ({ local, name }: ImportedName) =>
  local === name ? name : `${name} as ${local}`

const lineOf = ({ module, names }: SourceImport): Line => {
  const types = names.every(({ type }) => type)
  const written = names.map((entry) =>
    entry.type && !types ? `type ${nameText(entry)}` : nameText(entry),
  )
  return {
    bound: names.map(({ local }) => local),
    text: `import ${types ? "type " : ""}{ ${written.join(", ")} } from "${module}"`,
  }
}

const ownName = (name: string): ImportedName => ({ local: name, name })

const sortedNames = (names: readonly ImportedName[]) =>
  [
    ...new Map(names.map((entry) => [nameText(entry), entry])).values(),
  ].toSorted((a, b) => byName(nameText(a), nameText(b)))

const withNames = (
  imports: readonly SourceImport[],
  { module, names: added }: SourceImport,
) => {
  const known = imports.find((entry) => entry.module === module)
  const names = sortedNames([
    ...(known?.names ?? []),
    ...added.map(({ name }) => ownName(name)),
  ])
  return known
    ? imports.map((entry) => (entry === known ? { module, names } : entry))
    : [...imports, { module, names }]
}

export const withoutImport = (
  imports: readonly SourceImport[],
  module: string,
  excluded: readonly string[],
) =>
  imports.flatMap((entry) => {
    if (entry.module !== module) return [entry]
    const names = entry.names.filter(({ name }) => !excluded.includes(name))
    return names.length ? [{ module, names }] : []
  })

export const propsName = (propsType: string): ImportedName => ({
  local: "Props",
  name: propsType,
  type: true,
})

export const importedNames = (imports: readonly SourceImport[]) =>
  imports.flatMap(({ names }) => names.map(({ local }) => local))

export const localName = (
  imports: readonly SourceImport[],
  module: string,
  name: string,
) =>
  imports
    .filter((entry) => entry.module === module)
    .flatMap(({ names }) => names)
    .find((entry) => entry.name === name)?.local

export const contextModule = (context: { folder?: string }, file: string) =>
  `${context.folder ? `../${context.folder}` : "."}/context.${file}`

export const contextTypes = (context: { folder?: string }) =>
  `${context.folder ? `../${context.folder}` : "."}/types`

export const selectionImport = (component: { file: string }) =>
  `${component.file.split("/").at(-2) === "ToggleGroup" ? "." : "../ToggleGroup"}/selection`

const neededModules = (parts: readonly Part[]) => {
  const modules = new Map<string, Map<string, Import>>()
  for (const entry of needsOf(parts).imports) {
    const names = modules.get(entry.module) ?? new Map<string, Import>()
    const known = names.get(entry.name)
    names.set(entry.name, {
      ...entry,
      type: !!entry.type && (known === undefined || !!known.type),
    })
    modules.set(entry.module, names)
  }
  return new Map(
    [...modules].map(([module, names]) => [
      module,
      {
        module,
        names: [...names.values()]
          .toSorted((a, b) => byName(a.name, b.name))
          .map(({ name, type }): ImportedName => ({ local: name, name, type })),
      },
    ]),
  )
}

const styledImports = (
  imports: readonly SourceImport[],
  parts: readonly Part[],
) => {
  const merge = localName(imports, "../style", "mergeStyle")
  const needs = needsOf(parts)
  const replaced =
    merge !== undefined &&
    !needs.declarations.includes(merge) &&
    needs.imports.some(({ name }) => name === "styleObject")
  if (!replaced) return imports
  return imports.map((entry) =>
    entry.module === "../style"
      ? {
          module: entry.module,
          names: sortedNames(
            entry.names.map((item) =>
              item.name === "mergeStyle" ? ownName("styleObject") : item,
            ),
          ),
        }
      : entry,
  )
}

const defaultImport = (
  { folder, local, name }: ComponentRef,
  framework: HydratedFrameworkId,
): Line => ({
  bound: [local],
  text: `import ${local} from "${folder ? `../${folder}` : "."}/${name}.${framework}"`,
})

export const typeImports = (
  parts: readonly Part[],
  modules: readonly string[],
) => {
  const needed = neededModules(parts)
  return modules.flatMap((module) => {
    const entry = needed.get(module)
    return entry ? [lineOf(entry).text] : []
  })
}

export const portImports = (
  framework: HydratedFrameworkId,
  component: Importer,
  parts: readonly Part[],
  types: SourceImport,
) => {
  const needed = neededModules(parts)
  const merged = WITH_THE_FILE[framework]
  const contexts = component.contexts.map((context) =>
    contextModule(context, framework),
  )
  const provided = component.provide
    ? [contextTypes(component.provide.context)]
    : []
  const placed = new Set([
    ...ORDER[framework].flatMap((group) =>
      typeof group === "string" ? [] : [group.module],
    ),
    ...contexts,
    ...merged,
    ...provided,
  ])
  const linesFrom = (modules: readonly string[]) =>
    [...new Set(modules)].flatMap((module) => {
      const entry = needed.get(module)
      return entry ? [lineOf(entry)] : []
    })
  const groups = {
    components: () =>
      component.components
        .map((entry) => defaultImport(entry, framework))
        .toSorted((a, b) => byName(a.text, b.text)),
    contexts: () => linesFrom(contexts),
    contextTypes: () => linesFrom(provided),
    file: () =>
      merged
        .flatMap((module) => needed.get(module) ?? [])
        .reduce(withNames, styledImports(component.imports, parts))
        .map(lineOf),
    rest: () =>
      [...needed.values()]
        .filter(({ module }) => !placed.has(module))
        .toSorted((a, b) => byName(a.names[0].name, b.names[0].name))
        .map(lineOf),
    scripts: () =>
      component.scripts.map((specifier): Line => ({
        bound: [],
        text: `import ${JSON.stringify(specifier)}`,
      })),
    types: () => (types.names.length ? [lineOf(types)] : []),
  }
  const lines = ORDER[framework].flatMap((group) =>
    typeof group === "string" ? groups[group]() : linesFrom([group.module]),
  )
  return {
    bound: lines.flatMap(({ bound }) => bound),
    lines: lines.map(({ text }) => text),
  }
}
