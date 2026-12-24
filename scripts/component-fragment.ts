import { byName } from "./component-shared.ts"

export type Import = { module: string; name: string; type?: boolean }

type ImportedName = { local: string; name: string; type?: boolean }

export type SourceImport = { module: string; names: ImportedName[] }

type SlotRead = { scope: unknown; slot: string }

export type Fragment = {
  code: string
  declarations: string[]
  declares?: string
  imports: Import[]
  slots: SlotRead[]
}

export type Part = Fragment | string | undefined

type Needs = Partial<Pick<Fragment, "declarations" | "imports" | "slots">>

export const fragment = (code: string, needs: Needs = {}): Fragment => ({
  code,
  declarations: needs.declarations ?? [],
  imports: needs.imports ?? [],
  slots: needs.slots ?? [],
})

const NONE = fragment("")

export const asFragment = (part: Part) =>
  part === undefined ? NONE : typeof part === "string" ? fragment(part) : part

export const needsOf = (parts: readonly Part[]) => {
  const fragments = parts.map(asFragment)
  return {
    declarations: fragments.flatMap((part) => part.declarations),
    imports: fragments.flatMap((part) => part.imports),
    slots: fragments.flatMap((part) => part.slots),
  }
}

export const join = (parts: readonly Part[], separator = "") =>
  fragment(
    parts.map((part) => asFragment(part).code).join(separator),
    needsOf(parts),
  )

export const code = (strings: TemplateStringsArray, ...parts: Part[]) =>
  fragment(
    strings.reduce(
      (text, string, index) =>
        text + asFragment(parts[index - 1]).code + string,
    ),
    needsOf(parts),
  )

export const arrowBody = (part: Part) =>
  asFragment(part).code.trimStart().startsWith("{")
    ? code`(${part})`
    : asFragment(part)

export const named = (module: string, name: string) => ({
  module,
  name,
})

export const typed = (module: string, name: string) => ({
  module,
  name,
  type: true,
})

export const uses = (part: Part, ...imports: Import[]) => {
  const used = asFragment(part)
  return { ...used, imports: [...used.imports, ...imports] }
}

export const reads = (text: string, ...declarations: string[]) =>
  fragment(text, { declarations })

export const declaration = (name: string, part: Part) => ({
  ...asFragment(part),
  declares: name,
})

export const declaredIn = (parts: readonly Part[]) =>
  parts.flatMap((part) => {
    const { declares } = asFragment(part)
    return declares === undefined ? [] : [declares]
  })

export const needed = (
  roots: readonly Part[],
  declarations: readonly Fragment[],
) => {
  const byDeclared = new Map(declarations.map((part) => [part.declares, part]))
  const kept = new Set<Fragment>()
  const visit = (part: Fragment) => {
    for (const name of part.declarations) {
      const found = byDeclared.get(name)
      if (found && !kept.has(found)) {
        kept.add(found)
        visit(found)
      }
    }
  }
  roots.map(asFragment).forEach(visit)
  return declarations.filter((part) => kept.has(part))
}

export const slotReads = (
  parts: readonly Part[],
  inScope: (scope: unknown) => boolean,
) => {
  const counts = new Map<string, number>()
  for (const { scope, slot } of needsOf(parts).slots) {
    if (inScope(scope)) counts.set(slot, (counts.get(slot) ?? 0) + 1)
  }
  return counts
}

const importText = (
  module: string,
  names: readonly (ImportedName | Import)[],
  { typeOnly = true } = {},
) => {
  const types = typeOnly && names.every(({ type }) => type)
  const written = names.map((entry) =>
    entry.type && !types ? `type ${nameText(entry)}` : nameText(entry),
  )
  return `import ${types ? "type " : ""}{ ${written.join(", ")} } from "${module}"`
}

const nameText = (entry: ImportedName | Import) =>
  "local" in entry && entry.local !== entry.name
    ? `${entry.name} as ${entry.local}`
    : entry.name

const ownName = (name: string): ImportedName => ({ local: name, name })

const withNames = (
  imports: readonly SourceImport[],
  module: string,
  added: readonly string[],
) => {
  if (added.length === 0) return imports
  const known = imports.find((entry) => entry.module === module)
  const names = sortedNames([...(known?.names ?? []), ...added.map(ownName)])
  return known
    ? imports.map((entry) => (entry === known ? { module, names } : entry))
    : [...imports, { module, names }]
}

const sortedNames = (names: readonly ImportedName[]) =>
  [...new Map(names.map((entry) => [entry.local, entry])).values()].toSorted(
    (a, b) => byName(nameText(a), nameText(b)),
  )

export const renamedImport = (
  imports: readonly SourceImport[],
  module: string,
  from: string,
  to: string,
) =>
  imports.map((entry) =>
    entry.module === module && entry.names.some(({ name }) => name === from)
      ? {
          module,
          names: sortedNames(
            entry.names.map((item) =>
              item.name === from ? ownName(to) : item,
            ),
          ),
        }
      : entry,
  )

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

export const importsOf = (parts: readonly Part[]) => {
  const byModule = new Map<string, Map<string, Import>>()
  for (const entry of needsOf(parts).imports) {
    const entries = byModule.get(entry.module) ?? new Map()
    const known = entries.get(entry.name)
    entries.set(entry.name, {
      ...entry,
      type: !!entry.type && (known === undefined || !!known.type),
    })
    byModule.set(entry.module, entries)
  }
  const entriesOf = (module: string) =>
    [...(byModule.get(module)?.values() ?? [])].toSorted((a, b) =>
      byName(a.name, b.name),
    )
  const taken = new Set<string>()
  const take = (module: string) => {
    if (taken.has(module)) return []
    taken.add(module)
    return entriesOf(module)
  }
  return {
    has: (module: string, name: string) =>
      byModule.get(module)?.has(name) ?? false,
    line: (module: string, options?: { typeOnly?: boolean }) => {
      const entries = take(module)
      return entries.length ? [importText(module, entries, options)] : []
    },
    merged: (imports: readonly SourceImport[], modules: readonly string[]) =>
      modules
        .reduce(
          (merged, module) =>
            withNames(
              merged,
              module,
              take(module).map(({ name }) => name),
            ),
          imports,
        )
        .map(({ module, names }) => importText(module, names)),
    rest: (except: readonly string[] = []) => {
      const modules = [...byModule.keys()]
        .filter((module) => !taken.has(module) && !except.includes(module))
        .map((module) => [module, entriesOf(module)[0].name])
        .toSorted(([, a], [, b]) => byName(a, b))
        .map(([module]) => module)
      return modules.flatMap((module) => [importText(module, take(module))])
    },
  }
}
