import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { analyse } from "./component-analysis.ts"
import { localName } from "./component-imports.ts"
import { bindingOf, type ModelApi, recognize } from "./component-models.ts"
import { NO_RENAMES, renamed, type Renames } from "./component-names.ts"
import { loadApis, readComponent } from "./component-reader.ts"
import {
  byName,
  folderOf,
  isRefusal,
  type Refusal,
  root,
} from "./component-shared.ts"
import { folderTypes, typeFactsOf, type Types } from "./component-types.ts"

export type Meaning = Awaited<ReturnType<typeof understand>>

export type MeaningOptions = {
  api?: ModelApi
  renames?: Renames
  types?: Types
}

export type Component = Meaning & ReturnType<typeof typeFactsOf>

const fromDisk = new Map<string, Promise<Meaning>>()

const nameOf = (file: string) =>
  file
    .split("/")
    .at(-1)!
    .replace(/\.astro$/, "")

const understand = async (
  source: string,
  file: string,
  options: MeaningOptions,
) => {
  const name = nameOf(file)
  const folder = folderOf(file)
  const apis = await loadApis()
  const { api, types = folderTypes(folder) } = {
    api: apis.get(`${folder}/${name}`),
    ...options,
  }
  const { renames = NO_RENAMES } = options
  const component = analyse(
    renamed(await readComponent(source, file, api), renames),
    renames,
  )
  const { item, model } = recognize(component, api, apis)
  const groupWarning = localName(
    component.imports,
    "../dev",
    "warnGroupedChecked",
  )
  return {
    ...component,
    folder,
    item,
    model,
    name,
    typeFacts: refusalOr(() => typeFactsOf(types, name, component)),
    types,
    warnings:
      item && groupWarning !== undefined
        ? component.warnings.filter(
            ({ shape }) => !shape.calls.has(groupWarning),
          )
        : component.warnings,
  }
}

const refusalOr = <Fact>(compute: () => Fact) => {
  try {
    return compute()
  } catch (error) {
    if (!isRefusal(error)) throw error
    return { refusal: error }
  }
}

export const need = <Fact extends object>(
  fact: Fact | { refusal: Refusal },
) => {
  if ("refusal" in fact) throw fact.refusal
  return fact
}

export const meaningOf = (
  source: string,
  file: string,
  options: MeaningOptions = {},
) => {
  if (
    "api" in options ||
    options.renames !== undefined ||
    options.types !== undefined
  ) {
    return understand(source, file, options)
  }
  const key = `${file}\n${source}`
  const known = fromDisk.get(key)
  if (known) return known
  const meaning = understand(source, file, options)
  fromDisk.set(key, meaning)
  return meaning
}

let bound: Promise<Map<string, ReturnType<typeof bindingOf>>> | undefined

export const boundComponents = () =>
  (bound ??= (async () => {
    const apis = await loadApis()
    const entries: [string, ReturnType<typeof bindingOf>][] = []
    for (const api of [...apis.values()].filter(({ model }) => model)) {
      const file = `packages/opui/components/${api.source}/${api.component}.astro`
      const meaning = await meaningOf(
        await readFile(join(root, file), "utf8"),
        file,
      )
      entries.push([api.component, bindingOf(meaning)])
    }
    return new Map(entries.toSorted(([a], [b]) => byName(a, b)))
  })())
