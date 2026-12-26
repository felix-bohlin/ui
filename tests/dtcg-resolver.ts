type Json = Record<string, unknown>

type Token = { $type?: string; $value: unknown }

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const isToken = (value: unknown): value is Token =>
  isObject(value) && "$value" in value

const pointer = (document: Json, ref: string) => {
  if (!ref.startsWith("#/")) {
    throw new Error(`${ref} is no reference within the document`)
  }
  return ref
    .slice(2)
    .split("/")
    .map((part) => part.replaceAll("~1", "/").replaceAll("~0", "~"))
    .reduce<unknown>((target, part) => {
      if (!isObject(target) || !(part in target)) {
        throw new Error(`${ref} points to nothing`)
      }
      return target[part]
    }, document)
}

const merge = (target: Json, source: Json) => {
  for (const [key, value] of Object.entries(source)) {
    if (isToken(value) || !isObject(value) || !isObject(target[key])) {
      target[key] = structuredClone(value)
    } else if (isToken(target[key])) {
      target[key] = structuredClone(value)
    } else {
      merge(target[key] as Json, value)
    }
  }
}

const flatten = (
  group: Json,
  path: string[] = [],
  type?: string,
): [string, Token][] => {
  const inherited = typeof group.$type === "string" ? group.$type : type
  return Object.entries(group).flatMap(([key, value]): [string, Token][] => {
    if (key.startsWith("$") || !isObject(value)) return []
    if (isToken(value)) {
      const $type = value.$type ?? inherited
      return [[[...path, key].join("."), { ...value, ...($type && { $type }) }]]
    }
    return flatten(value, [...path, key], inherited)
  })
}

const ALIAS = /^\{([^{}]+)\}$/

export const resolveAliases = (tokens: Map<string, Token>) => {
  const resolve = (path: string, seen: string[]): Token => {
    const token = tokens.get(path)
    if (!token) throw new Error(`${seen.at(-1)} refers to ${path}, no token`)
    const alias =
      typeof token.$value === "string" ? ALIAS.exec(token.$value)?.[1] : null
    if (!alias) return token
    if (seen.includes(alias)) {
      throw new Error(`${[...seen, path].join(" -> ")} is circular`)
    }
    const target = resolve(alias, [...seen, path])
    if (token.$type && target.$type && token.$type !== target.$type) {
      throw new Error(
        `${path} is a ${token.$type} and refers to ${alias}, a ${target.$type}`,
      )
    }
    return { $type: token.$type ?? target.$type, $value: target.$value }
  }
  return new Map([...tokens.keys()].map((path) => [path, resolve(path, [])]))
}

export const flattenTokens = (document: Json) => new Map(flatten(document))

export const resolveDocument = (
  document: Json,
  input: Record<string, string> = {},
) => {
  if (document.version !== "2025.10") {
    throw new Error(`version ${String(document.version)} is not 2025.10`)
  }
  const modifiers = (document.modifiers ?? {}) as Record<
    string,
    { contexts: Record<string, Json[]>; default?: string }
  >
  for (const [name, context] of Object.entries(input)) {
    if (typeof context !== "string") throw new Error(`${name} is no string`)
    if (!(name in modifiers)) throw new Error(`no modifier ${name}`)
    if (!(context in modifiers[name].contexts)) {
      throw new Error(`modifier ${name} has no context ${context}`)
    }
  }
  for (const [name, modifier] of Object.entries(modifiers)) {
    if (!(name in input) && modifier.default === undefined) {
      throw new Error(`modifier ${name} needs an input`)
    }
    if (
      modifier.default !== undefined &&
      !(modifier.default in modifier.contexts)
    ) {
      throw new Error(`modifier ${name} defaults to no context`)
    }
  }
  const sources = (list: Json[], seen: string[]): Json[] =>
    list.flatMap((source) => {
      if (typeof source.$ref !== "string") return [source]
      const ref = source.$ref
      if (!ref.startsWith("#/sets/")) {
        throw new Error(`${ref} is not a set, and sources only refer to sets`)
      }
      if (seen.includes(ref)) throw new Error(`${ref} refers to itself`)
      const set = pointer(document, ref) as { sources: Json[] }
      return sources(set.sources, [...seen, ref])
    })
  const tokens: Json = {}
  for (const item of document.resolutionOrder as Json[]) {
    const ref = typeof item.$ref === "string" ? item.$ref : undefined
    const target = (ref ? pointer(document, ref) : item) as Json
    const modifier = ref
      ? ref.startsWith("#/modifiers/")
      : item.type === "modifier"
    if (ref && !modifier && !ref.startsWith("#/sets/")) {
      throw new Error(`${ref} is neither a set nor a modifier`)
    }
    const name = ref ? ref.split("/").at(-1)! : String(item.name)
    const list = modifier
      ? (target as (typeof modifiers)[string]).contexts[
          input[name] ?? (target as (typeof modifiers)[string]).default!
        ]
      : (target.sources as Json[])
    for (const source of sources(list, [])) merge(tokens, source)
  }
  return resolveAliases(flattenTokens(tokens))
}
