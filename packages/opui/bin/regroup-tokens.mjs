// @ts-check

/**
 * @typedef {"flat" | "grouped"} Layout
 * @typedef {Record<string, unknown>} Json
 * @typedef {{ from: string[], to: string[], type?: unknown, value: Json }} Moved
 * @typedef {{ tree: Json, where: string }} Tree
 */

const VENDOR = "dev.opui"

const LAYOUTS = ["flat", "grouped"]

const ALIAS = /^\{([^{}]+)\}$/

/**
 * @param {unknown} value
 * @returns {value is Json}
 */
const isObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/** @param {unknown} value */
const factsOf = (value) => {
  const facts = isObject(value) ? value.$extensions : undefined
  const own = isObject(facts) ? facts[VENDOR] : undefined
  return isObject(own) && typeof own.cssVar === "string" ? own : undefined
}

/**
 * @param {unknown} value
 * @returns {value is Json}
 */
const isToken = (value) =>
  isObject(value) && ("$value" in value || factsOf(value) !== undefined)

/** @param {string[]} path */
const dotted = (path) => path.join(".")

/**
 * @param {unknown} document
 * @param {Map<string, string>} sections
 */
const collectSections = (document, sections) => {
  /** @param {unknown} group */
  const walk = (group) => {
    if (!isObject(group)) return
    for (const [key, value] of Object.entries(group)) {
      if (key.startsWith("$")) continue
      const facts = factsOf(value)
      if (facts && typeof facts.section === "string") {
        sections.set(String(facts.cssVar), facts.section)
      } else if (!isToken(value)) walk(value)
    }
  }
  walk(document)
  return sections
}

/**
 * @param {Json} document
 * @returns {Tree[]}
 */
const treesOf = (document) => {
  if (!Array.isArray(document.resolutionOrder)) {
    return [{ tree: document, where: "" }]
  }
  /**
   * @param {unknown} list
   * @param {string} where
   * @returns {Tree[]}
   */
  const inline = (list, where) =>
    Array.isArray(list)
      ? list.flatMap((source, index) =>
          isObject(source) && typeof source.$ref !== "string"
            ? [{ tree: source, where: `${where}[${index}]` }]
            : [],
        )
      : []
  /** @param {unknown} contexts */
  const ofContexts = (contexts) =>
    isObject(contexts)
      ? Object.entries(contexts).flatMap(([name, list]) =>
          inline(list, `contexts.${name}`),
        )
      : []
  /**
   * @param {unknown} holder
   * @param {string} where
   * @returns {Tree[]}
   */
  const ofHolder = (holder, where) =>
    isObject(holder)
      ? [
          ...inline(holder.sources, `${where}.sources`),
          ...ofContexts(holder.contexts).map((tree) => ({
            ...tree,
            where: `${where}.${tree.where}`,
          })),
        ]
      : []
  return [
    ...Object.entries(isObject(document.sets) ? document.sets : {}).flatMap(
      ([name, set]) => ofHolder(set, `sets.${name}`),
    ),
    ...Object.entries(
      isObject(document.modifiers) ? document.modifiers : {},
    ).flatMap(([name, modifier]) => ofHolder(modifier, `modifiers.${name}`)),
    ...document.resolutionOrder.flatMap((item, index) =>
      ofHolder(item, `resolutionOrder[${index}]`),
    ),
  ]
}

/**
 * @param {string} key
 * @param {Json} token
 * @param {Map<string, string>} sections
 */
const sectionOf = (key, token, sections) => {
  const facts = factsOf(token)
  if (facts && typeof facts.section === "string") return facts.section
  return sections.get(facts ? String(facts.cssVar) : `--${key}`)
}

/**
 * @param {Json} tree
 * @param {Layout} layout
 * @param {Map<string, string>} sections
 */
const plan = (tree, layout, sections) => {
  /** @type {(Moved | { group: string[], keys: Json, children: boolean } | { from: string[], value: unknown })[]} */
  const items = []
  /**
   * @param {Json} group
   * @param {string[]} path
   * @param {unknown} type
   */
  const walk = (group, path, type) => {
    const inherited = group.$type ?? type
    for (const [key, value] of Object.entries(group)) {
      if (key.startsWith("$")) continue
      const from = [...path, key]
      if (isToken(value)) {
        const section = sectionOf(key, value, sections)
        const to =
          section === undefined
            ? from
            : layout === "flat"
              ? [key]
              : [section, key]
        items.push({ from, to, type: inherited, value })
      } else if (isObject(value)) {
        items.push({
          children: Object.keys(value).some((name) => !name.startsWith("$")),
          group: from,
          keys: Object.fromEntries(
            Object.entries(value).filter(([name]) => name.startsWith("$")),
          ),
        })
        walk(value, from, inherited)
      } else {
        items.push({ from, value })
      }
    }
  }
  walk(tree, [], undefined)
  return items
}

/**
 * @param {Json} token
 * @param {unknown} type
 * @param {boolean} moved
 * @param {(path: string) => string} rename
 */
const rewritten = (token, type, moved, rename) => {
  const { $value, ...rest } = token
  const typed =
    !moved || type === undefined || "$type" in token
      ? rest
      : { ...rest, $type: type }
  return "$value" in token
    ? { ...typed, $value: renamed($value, rename) }
    : typed
}

/**
 * @param {unknown} value
 * @param {(path: string) => string} rename
 * @returns {unknown}
 */
const renamed = (value, rename) => {
  if (typeof value === "string") {
    const alias = ALIAS.exec(value)?.[1]
    return alias === undefined ? value : `{${rename(alias)}}`
  }
  if (Array.isArray(value)) return value.map((item) => renamed(item, rename))
  if (!isObject(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => {
      if (
        key !== "$ref" ||
        typeof item !== "string" ||
        !item.startsWith("#/")
      ) {
        return [key, renamed(item, rename)]
      }
      const parts = item
        .slice(2)
        .split("/")
        .map((part) => part.replaceAll("~1", "/").replaceAll("~0", "~"))
      const at = parts.findIndex((part) => part.startsWith("$"))
      const path = at === -1 ? parts : parts.slice(0, at)
      const rest = at === -1 ? [] : parts.slice(at)
      return [
        key,
        `#/${[...rename(dotted(path)).split("."), ...rest]
          .map((part) => part.replaceAll("~", "~0").replaceAll("/", "~1"))
          .join("/")}`,
      ]
    }),
  )
}

/**
 * @param {object} document
 * @param {Layout} layout
 * @param {{ tokens?: object }} [options]
 * @returns {Json}
 */
export const regroup = (document, layout, { tokens } = {}) => {
  if (!LAYOUTS.includes(layout)) {
    throw new TypeError(`${layout} is no layout: use "flat" or "grouped"`)
  }
  if (!isObject(document)) {
    throw new TypeError("The document is no JSON object")
  }
  const copy = /** @type {Json} */ (structuredClone(document))
  const trees = treesOf(copy)
  const sections = collectSections(tokens, new Map())
  for (const { tree } of trees) collectSections(tree, sections)
  const plans = trees.map(({ tree, where }) => ({
    items: plan(tree, layout, sections),
    tree,
    where,
  }))
  /** @type {Map<string, string>} */
  const paths = new Map()
  for (const { items } of plans) {
    for (const item of items) {
      if ("to" in item) paths.set(dotted(item.from), dotted(item.to))
    }
  }
  /** @param {string} path */
  const rename = (path) => {
    const known = paths.get(path)
    if (known !== undefined) return known
    const key = path.split(".").at(-1) ?? path
    const section = sections.get(`--${key}`)
    if (
      section === undefined ||
      (path !== key && path !== `${section}.${key}`)
    ) {
      return path
    }
    return layout === "flat" ? key : `${section}.${key}`
  }
  for (const { items, tree, where } of plans) {
    /** @type {Json} */
    const out = Object.fromEntries(
      Object.entries(tree).filter(([key]) => key.startsWith("$")),
    )
    /** @type {Map<string, string>} */
    const placed = new Map()
    const at = where === "" ? "" : `${where}: `
    /**
     * @param {string[]} path
     * @param {string} from
     */
    const parentOf = (path, from) => {
      let group = out
      for (let index = 0; index < path.length - 1; index++) {
        const key = path[index]
        const next = group[key]
        if (next === undefined) {
          group[key] = {}
        } else if (!isObject(next) || isToken(next)) {
          throw new Error(
            `${at}${from} can't go in ${dotted(path.slice(0, index + 1))}, which is a token`,
          )
        }
        group = /** @type {Json} */ (group[key])
      }
      return group
    }
    /**
     * @param {string[]} path
     * @param {string} from
     * @param {unknown} value
     */
    const put = (path, from, value) => {
      const key = /** @type {string} */ (path.at(-1))
      const parent = parentOf(path, from)
      if (key in parent) {
        const other = placed.get(dotted(path)) ?? dotted(path)
        throw new Error(
          `${at}${other} and ${from} would both be ${dotted(path)}: rename one of them`,
        )
      }
      parent[key] = value
      placed.set(dotted(path), from)
    }
    /** @type {string[][]} */
    const groups = []
    for (const item of items) {
      if ("group" in item) {
        const parent = parentOf(item.group, dotted(item.group))
        const key = /** @type {string} */ (item.group.at(-1))
        if (!(key in parent)) {
          parent[key] = { ...item.keys }
          placed.set(dotted(item.group), dotted(item.group))
          if (item.children) groups.push(item.group)
        } else if (!isObject(parent[key]) || isToken(parent[key])) {
          throw new Error(
            `${at}${placed.get(dotted(item.group))} and ${dotted(item.group)} would both be ${dotted(item.group)}: rename one of them`,
          )
        } else {
          Object.assign(/** @type {Json} */ (parent[key]), item.keys)
        }
      } else if ("to" in item) {
        const moved = dotted(item.from) !== dotted(item.to)
        put(
          item.to,
          dotted(item.from),
          rewritten(item.value, item.type, moved, rename),
        )
      } else {
        put(item.from, dotted(item.from), item.value)
      }
    }
    for (const path of groups.toReversed()) {
      const parent = /** @type {Json} */ (
        path
          .slice(0, -1)
          .reduce((group, key) => /** @type {Json} */ (group[key]), out)
      )
      const key = /** @type {string} */ (path.at(-1))
      const group = /** @type {Json} */ (parent[key])
      if (Object.keys(group).every((name) => name.startsWith("$"))) {
        delete parent[key]
      }
    }
    for (const key of Object.keys(tree)) delete tree[key]
    Object.assign(tree, out)
  }
  return copy
}
