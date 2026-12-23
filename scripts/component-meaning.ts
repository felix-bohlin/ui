import type { ComponentApi } from "../src/component-api/types.ts"
import { apiOf, readComponent } from "./component-reader.ts"
import { folderOf, isRefusal, type Refusal } from "./component-shared.ts"
import { folderTypes, typeFactsOf, type Types } from "./component-types.ts"

type Meaning = Awaited<ReturnType<typeof understand>>

export type MeaningOptions = { api?: ComponentApi; types?: Types }

export type Component = Meaning & ReturnType<typeof typeFactsOf>

const fromDisk = new Map<string, Promise<Meaning>>()

const understand = async (
  source: string,
  file: string,
  options: MeaningOptions,
) => {
  const name = file
    .split("/")
    .at(-1)!
    .replace(/\.astro$/, "")
  const folder = folderOf(file)
  const { api, types = folderTypes(folder) } = options
  const component = await readComponent(
    source,
    file,
    "api" in options ? api : await apiOf(folder, name),
  )
  return {
    ...component,
    folder,
    name,
    typeFacts: refusalOr(() => typeFactsOf(types, name, component)),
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
  if ("api" in options || options.types !== undefined) {
    return understand(source, file, options)
  }
  const key = `${file}\n${source}`
  const known = fromDisk.get(key)
  if (known) return known
  const meaning = understand(source, file, options)
  fromDisk.set(key, meaning)
  return meaning
}
