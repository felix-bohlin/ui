import { apiOf, readComponent } from "./component-reader.mjs"
import { folderTypes, typeFactsOf } from "./component-types.mjs"

const fromDisk = new Map()

const understand = async (source, file, options) => {
  const name = file
    .split("/")
    .at(-1)
    .replace(/\.astro$/, "")
  const folder = file.split("/").at(-2)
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

const refusalOr = (compute) => {
  try {
    return compute()
  } catch (error) {
    if (!error.code) throw error
    return { refusal: error }
  }
}

export const need = (fact) => {
  if (fact.refusal) throw fact.refusal
  return fact
}

export const meaningOf = (source, file, options = {}) => {
  if ("api" in options || options.types !== undefined) {
    return understand(source, file, options)
  }
  const key = `${file}\n${source}`
  if (!fromDisk.has(key)) fromDisk.set(key, understand(source, file, options))
  return fromDisk.get(key)
}
