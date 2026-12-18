// @ts-check

/**
 * @typedef {{ token: string, value: string | undefined }} StyleTest
 * @typedef {"class" | "media" | "style"} ContrastTrigger
 * @typedef {{ contrast: boolean, contrastBy: ContrastTrigger[], dark: boolean, media: string[], print: boolean, rtl: boolean, styles: StyleTest[], supportsNot: string[] }} Scope
 * @typedef {{ line: number, rules: string[], scope: Scope, text: string }} Comment
 * @typedef {{ end: number, important: boolean, layer: string | undefined, line: number, property: string, rules: string[], scope: Scope, start: number, value: string }} Declaration
 * @typedef {{ call: string, chain: string[], fallback: string | undefined, kind: "var", line: number, start: number, token: string }} VarRead
 * @typedef {{ call: string, kind: "style", line: number, start: number, token: string, value: string | undefined }} StyleRead
 * @typedef {VarRead | StyleRead} Read
 * @typedef {{ line: number, rules: string[] }} Block
 * @typedef {{ blocks: Block[], comments: Comment[], declarations: Declaration[], layers: string[], reads: Read[] }} Stylesheet
 */

/** @param {string} text */
export const tidy = (text) =>
  text
    .split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/)
    .map((part, index) =>
      index % 2
        ? part
        : part
            .replaceAll(/\s+/g, " ")
            .replaceAll(/\(\s/g, "(")
            .replaceAll(/\s\)/g, ")")
            .replaceAll(/\s?,\s?/g, ", "),
    )
    .join("")
    .trim()

const ABSOLUTE_LENGTH =
  /(?<![\w.]|\w-)(\d*\.?\d+)(?:px|rem|pt|pc|in|cm|mm|q)\b/gi

/** @param {string} value */
export const absoluteLength = (value) =>
  [...value.matchAll(ABSOLUTE_LENGTH)].some(
    ([, number]) => Number(number) !== 0,
  )

/** @param {string} text */
const collapse = (text) => text.replaceAll(/\s+/g, " ").trim()

/**
 * @param {string} text
 * @param {number} open
 */
const closing = (text, open) => {
  let depth = 0
  let quote = ""
  for (let index = open; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
    } else if (char === '"' || char === "'") quote = char
    else if (char === "(") depth++
    else if (char === ")" && --depth === 0) return index
  }
  return text.length
}

/**
 * @param {string} text
 * @param {string[]} names
 */
export const calls = (text, names) => {
  /** @type {{ call: string, name: string, start: number }[]} */
  const found = []
  let quote = ""
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      continue
    }
    const name = names.find((candidate) =>
      text.startsWith(`${candidate}(`, index),
    )
    if (!name || /[\w-]/.test(text[index - 1] ?? "")) continue
    const end = closing(text, index + name.length)
    found.push({ call: text.slice(index, end + 1), name, start: index })
  }
  return found
}

/**
 * @param {string} call
 * @param {string} name
 */
const argumentsOf = (call, name) => {
  const inner = call.slice(
    name.length + 1,
    call.endsWith(")") ? -1 : call.length,
  )
  const head = inner.match(/^\s*(--[\w-]+)\s*([,:])?/)
  if (!head) return undefined
  return {
    rest: head[2] ? tidy(inner.slice(head[0].length)) : undefined,
    separator: head[2],
    token: head[1],
  }
}

/** @param {string} value */
export const varOf = (value) => {
  const text = tidy(value)
  const [first] = calls(text, ["var"])
  if (!first || first.start !== 0 || first.call.length !== text.length) {
    return undefined
  }
  const parsed = argumentsOf(first.call, "var")
  if (!parsed || parsed.separator === ":") return undefined
  return {
    chain: parsed.rest === undefined ? [] : fallbackChain(parsed.rest),
    fallback: parsed.rest,
    token: parsed.token,
  }
}

/**
 * @param {string} value
 * @returns {string[]}
 */
export const fallbackChain = (value) => {
  const read = varOf(value)
  return read ? [read.token, ...read.chain] : [tidy(value)]
}

/**
 * @param {string} text
 * @param {number} offset
 * @param {(offset: number) => number} lineOf
 * @returns {Read[]}
 */
const readsIn = (text, offset, lineOf) =>
  calls(text, ["style", "var"]).flatMap(
    /** @returns {Read[]} */
    ({ call, name, start }) => {
      const parsed = argumentsOf(call, name)
      if (!parsed) return []
      const line = lineOf(offset + start)
      if (name === "style") {
        if (parsed.separator === ",") return []
        return [
          {
            call: tidy(call),
            kind: /** @type {const} */ ("style"),
            line,
            start: offset + start,
            token: parsed.token,
            value: parsed.rest,
          },
        ]
      }
      if (parsed.separator === ":") return []
      return [
        {
          call: tidy(call),
          chain: parsed.rest === undefined ? [] : fallbackChain(parsed.rest),
          fallback: parsed.rest,
          kind: /** @type {const} */ ("var"),
          line,
          start: offset + start,
          token: parsed.token,
        },
      ]
    },
  )

/**
 * @param {string} text
 * @param {(char: string, index: number) => boolean} at
 * @returns {number[]}
 */
const topLevel = (text, at) => {
  /** @type {number[]} */
  const found = []
  let depth = 0
  let quote = ""
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
    } else if (char === '"' || char === "'") quote = char
    else if (char === "(" || char === "[") depth++
    else if (char === ")" || char === "]") depth = Math.max(0, depth - 1)
    else if (depth === 0 && at(char, index)) found.push(index)
  }
  return found
}

/**
 * @param {string} text
 * @param {string} separator
 * @returns {string[]}
 */
export const splitTopLevel = (text, separator) => {
  const at = topLevel(text, (char) => char === separator)
  return [-1, ...at]
    .map((index, position) => text.slice(index + 1, at[position]).trim())
    .filter(Boolean)
}

/**
 * @param {string} list
 * @returns {string[]}
 */
export const selectorsOf = (list) =>
  splitTopLevel(list, ",").flatMap((part) => {
    const inner = part.match(/^:(?:where|is)\(([\s\S]*)\)$/)?.[1]
    return inner !== undefined && closing(part, 0) === part.length - 1
      ? selectorsOf(inner)
      : [part]
  })

/**
 * @param {string} selector
 */
export const subjectOf = (selector) => {
  const text = selector.trim()
  const combinators = topLevel(text, (char) => /[\s>+~]/.test(char))
  return text.slice((combinators.at(-1) ?? -1) + 1)
}

/**
 * @param {string} text
 * @param {number} open
 */
const closingBracket = (text, open) => {
  let quote = ""
  for (let index = open + 1; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
    } else if (char === '"' || char === "'") quote = char
    else if (char === "]") return index
  }
  return text.length
}

/**
 * @param {string} compound
 * @returns {{ argument?: string, name: string }[]}
 */
const simpleSelectors = (compound) => {
  /** @type {{ argument?: string, name: string }[]} */
  const found = []
  let index = 0
  while (index < compound.length) {
    if (compound[index] === "[") {
      index = closingBracket(compound, index) + 1
      continue
    }
    const head = compound
      .slice(index)
      .match(/^(?:::?|\.|#)?(?:\\.|[\w-])+(\()?|^\*/)
    if (!head) {
      index++
      continue
    }
    if (!head[1]) {
      found.push({ name: head[0] })
      index += head[0].length
      continue
    }
    const end = closing(compound, index + head[0].length - 1)
    found.push({
      argument: compound.slice(index + head[0].length, end),
      name: head[0].slice(0, -1),
    })
    index = end + 1
  }
  return found
}

/**
 * @param {string} selector
 * @returns {string[]}
 */
export const subjectClasses = (selector) => {
  const simple = simpleSelectors(subjectOf(selector))
  if (simple.some(({ name }) => name.startsWith("::"))) return []
  return [
    ...new Set(
      simple.flatMap(({ argument, name }) => {
        if (name.startsWith(".")) return [name.slice(1)]
        if (argument === undefined || !/^:(?:is|where)$/.test(name)) return []
        const [first = [], ...rest] = splitTopLevel(argument, ",").map(
          subjectClasses,
        )
        return first.filter((value) =>
          rest.every((classes) => classes.includes(value)),
        )
      }),
    ),
  ].toSorted()
}

/**
 * @param {string} selector
 * @returns {boolean}
 */
export const isRootSelector = (selector) => {
  const text = selector.trim()
  if (subjectOf(text) !== text) return false
  return simpleSelectors(text).some(
    ({ argument, name }) =>
      /^html$/i.test(name) ||
      name === ":root" ||
      (argument !== undefined &&
        /^:(?:is|where)$/.test(name) &&
        splitTopLevel(argument, ",").every(isRootSelector)),
  )
}

const QUOTED = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/

/**
 * @param {string} selector
 * @param {RegExp} mark
 * @param {string} replacement
 */
const replaceMark = (selector, mark, replacement) =>
  selector
    .split(QUOTED)
    .map((part, index) =>
      index % 2 ? part : part.replaceAll(mark, replacement),
    )
    .join("")

/**
 * @param {string} selector
 * @param {RegExp} mark
 */
const hasMark = (selector, mark) =>
  selector
    .split(QUOTED)
    .some(
      (part, index) => index % 2 === 0 && new RegExp(mark.source).test(part),
    )

/**
 * @param {string[]} selectors
 */
const asOne = (selectors) =>
  selectors.length === 1 && subjectOf(selectors[0]) === selectors[0]
    ? selectors[0]
    : `:is(${selectors.join(", ")})`

const NESTING = /&/g
const SCOPE = /:scope(?![\w-])/g

/**
 * @param {string[]} rules
 * @returns {string[]}
 */
export const ruleSelectors = (rules) => {
  /** @type {string[]} */
  let selectors = []
  /** @type {string[]} */
  let roots = []
  /**
   * @param {string} list
   * @returns {string[]}
   */
  const nested = (list) =>
    selectorsOf(list).flatMap((child) => {
      const own =
        roots.length > 0 && hasMark(child, SCOPE)
          ? replaceMark(child, SCOPE, asOne(roots))
          : child
      if (selectors.length > 0 && hasMark(own, NESTING)) {
        return selectors.map((parent) =>
          replaceMark(own, NESTING, asOne([parent])),
        )
      }
      return selectors.length === 0 || own !== child
        ? [own]
        : selectors.map((parent) => `${parent} ${own}`)
    })
  for (const rule of rules) {
    const scope = rule.match(/^@scope\s*\(/)
    if (scope) {
      const open = rule.indexOf("(")
      roots = nested(rule.slice(open + 1, closing(rule, open)))
      selectors = roots
      continue
    }
    if (rule === "" || rule.startsWith("@")) continue
    selectors = nested(rule)
  }
  return selectors
}

const PSEUDO_ELEMENTS = ["after", "before", "first-letter", "first-line"]

/**
 * @typedef {[number, number, number]} Specificity
 */

/**
 * @param {Specificity} a
 * @param {Specificity} b
 */
const bySpecificity = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

/**
 * @param {string} selector
 * @returns {Specificity}
 */
export const specificity = (selector) => {
  /** @type {Specificity} */
  const total = [0, 0, 0]
  /** @param {Specificity} part */
  const add = (part) => part.forEach((count, index) => (total[index] += count))
  /** @param {string} list */
  const most = (list) =>
    splitTopLevel(list, ",")
      .map(specificity)
      .toSorted(bySpecificity)
      .at(-1) ?? [0, 0, 0]
  let index = 0
  while (index < selector.length) {
    if (selector[index] === "[") {
      total[1]++
      index = closingBracket(selector, index) + 1
      continue
    }
    const head = selector
      .slice(index)
      .match(/^(::?|\.|#)?((?:\\.|[\w-])+)(\()?/)
    if (!head) {
      index++
      continue
    }
    const [whole, mark = "", name, open] = head
    let argument = ""
    if (open) {
      const end = closing(selector, index + whole.length - 1)
      argument = selector.slice(index + whole.length, end)
      index = end + 1
    } else index += whole.length
    const lower = name.toLowerCase()
    if (mark === "#") total[0]++
    else if (mark === ".") total[1]++
    else if (
      mark === "::" ||
      (mark === ":" && PSEUDO_ELEMENTS.includes(lower))
    ) {
      total[2]++
    } else if (mark === "") total[2]++
    else if (/^(?:is|matches|not|has)$/.test(lower)) add(most(argument))
    else if (/^nth-(?:last-)?child$/.test(lower)) {
      total[1]++
      const of = argument.match(/\bof\s+([\s\S]*)$/)?.[1]
      if (of !== undefined) add(most(of))
    } else if (lower !== "where") total[1]++
  }
  return total
}

/**
 * @param {string | undefined} layer
 * @param {string[]} layers
 * @returns {number[]}
 */
const layerRank = (layer, layers) => {
  if (layer === undefined) return [Infinity]
  const parts = layer.split(".")
  return [
    ...parts.map((_, depth) => {
      const parent = parts.slice(0, depth).join(".")
      return layers
        .filter(
          (name) =>
            name.split(".").length === depth + 1 &&
            (depth === 0 || name.startsWith(`${parent}.`)),
        )
        .indexOf(parts.slice(0, depth + 1).join("."))
    }),
    Infinity,
  ]
}

/**
 * @param {number[]} a
 * @param {number[]} b
 */
const byRank = (a, b) => {
  for (let index = 0; index < Math.min(a.length, b.length); index++) {
    if (a[index] !== b[index]) return a[index] < b[index] ? -1 : 1
  }
  return 0
}

/**
 * @param {string[]} rules
 * @returns {Specificity[]}
 */
const ruleSpecificities = (rules) => {
  /** @type {Specificity[]} */
  let found = []
  for (const rule of rules) {
    if (/^@scope\b/.test(rule)) found = []
    if (rule === "" || rule.startsWith("@")) continue
    const [parent] = found.toSorted(bySpecificity).toReversed()
    found = splitTopLevel(rule, ",").map((part) => {
      const own = specificity(part.replaceAll("&", " "))
      return parent
        ? /** @type {Specificity} */ (
            own.map((count, index) => count + parent[index])
          )
        : own
    })
  }
  return found
}

/**
 * @param {Declaration} declaration
 * @param {"least" | "most"} end
 * @returns {Specificity}
 */
const specificityOf = (declaration, end) => {
  const sorted = ruleSpecificities(declaration.rules).toSorted(bySpecificity)
  return (end === "least" ? sorted[0] : sorted.at(-1)) ?? [0, 0, 0]
}

/**
 * @param {Declaration} later
 * @param {Declaration} earlier
 * @param {string[]} layers
 */
export const outranks = (later, earlier, layers) => {
  if (later.important !== earlier.important) return later.important
  const layer = byRank(
    layerRank(later.layer, layers),
    layerRank(earlier.layer, layers),
  )
  if (layer !== 0) return later.important ? layer < 0 : layer > 0
  const [scoped, scopedBefore] = [later, earlier].map(({ rules }) =>
    rules.some((rule) => /^@scope\b/.test(rule)),
  )
  if (scoped !== scopedBefore) return scoped
  const order = bySpecificity(
    specificityOf(later, "least"),
    specificityOf(earlier, "most"),
  )
  return order === 0 ? later.start > earlier.start : order > 0
}

/** @param {string} selector */
const withoutNot = (selector) => {
  let text = selector
  let start = text.indexOf(":not(")
  while (start !== -1) {
    text = text.slice(0, start) + text.slice(closing(text, start + 4) + 1)
    start = text.indexOf(":not(")
  }
  return text
}

/**
 * @param {string} list
 * @param {RegExp} mark
 */
const everySelector = (list, mark) =>
  selectorsOf(list).every((selector) => mark.test(withoutNot(selector)))

/** @type {Scope} */
const ROOT_SCOPE = {
  contrast: false,
  contrastBy: [],
  dark: false,
  media: [],
  print: false,
  rtl: false,
  styles: [],
  supportsNot: [],
}

/**
 * @param {Scope} scope
 * @param {ContrastTrigger} trigger
 * @param {boolean} met
 * @returns {Partial<Scope>}
 */
const contrastBy = (scope, trigger, met) =>
  met
    ? {
        contrast: true,
        contrastBy: scope.contrastBy.includes(trigger)
          ? scope.contrastBy
          : [...scope.contrastBy, trigger],
      }
    : {}

const DARK_QUERY = /(?<!\bnot\s*\(\s*)prefers-color-scheme:\s*dark\b/
const MORE_QUERY = /(?<!\bnot\s*\(\s*)prefers-contrast:\s*more\b/

/**
 * @param {string} params
 * @param {RegExp} feature
 */
const asserts = (params, feature) =>
  params
    .split(",")
    .some((query) => !/^\s*not\b/.test(query) && feature.test(query))

/**
 * @param {Scope} scope
 * @param {string} prelude
 * @returns {Scope}
 */
const within = (scope, prelude) => {
  const at = prelude.match(/^@([\w-]+)\s*([\s\S]*)$/)
  if (!at) {
    return {
      ...scope,
      ...contrastBy(
        scope,
        "class",
        everySelector(prelude, /\.ui-contrast-more(?![\w-])/),
      ),
      dark: scope.dark || everySelector(prelude, /\.ui-dark(?![\w-])/),
      rtl: scope.rtl || everySelector(prelude, /:dir\(rtl\)/),
    }
  }
  const [, name, params] = at
  if (name === "media") {
    const more = asserts(params, MORE_QUERY)
    const dark = asserts(params, DARK_QUERY)
    const print = params
      .split(",")
      .some((query) => /^\s*(?:only\s+)?print\b/.test(query))
    return {
      ...scope,
      ...contrastBy(scope, "media", more),
      dark: scope.dark || dark,
      media:
        more || dark || print ? scope.media : [...scope.media, tidy(params)],
      print: scope.print || print,
    }
  }
  if (name === "supports" && /^not\b/.test(params)) {
    return {
      ...scope,
      supportsNot: [...scope.supportsNot, params.replace(/^not\s*/, "")],
    }
  }
  if (name === "container") {
    const styles = readsIn(params, 0, () => 0).flatMap((read) =>
      read.kind === "style" ? [{ token: read.token, value: read.value }] : [],
    )
    return {
      ...scope,
      ...contrastBy(
        scope,
        "style",
        styles.some(
          ({ token, value }) => token === "--ui-contrast" && value === "more",
        ),
      ),
      styles: [...scope.styles, ...styles],
    }
  }
  return scope
}

/** @param {string} css */
const commentsIn = (css) => {
  /** @type {{ start: number, text: string }[]} */
  const found = []
  let clean = ""
  let last = 0
  let quote = ""
  for (let index = 0; index < css.length; index++) {
    const char = css[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      continue
    }
    if (char !== "/" || css[index + 1] !== "*") continue
    const close = css.indexOf("*/", index + 2)
    const end = close === -1 ? css.length : close + 2
    found.push({
      start: index,
      text: css.slice(index + 2, close === -1 ? css.length : close),
    })
    clean +=
      css.slice(last, index) + css.slice(index, end).replaceAll(/[^\n]/g, " ")
    last = end
    index = end - 1
  }
  clean += css.slice(last)
  return { clean, found }
}

/** @param {string} css */
export const blankComments = (css) => commentsIn(css).clean

/**
 * @param {string} css
 * @returns {Stylesheet}
 */
export const scanStylesheet = (css) => {
  const starts = [0]
  for (let index = 0; index < css.length; index++) {
    if (css[index] === "\n") starts.push(index + 1)
  }
  /** @param {number} offset */
  const lineOf = (offset) => {
    let low = 0
    let high = starts.length - 1
    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      if (starts[middle] <= offset) low = middle
      else high = middle - 1
    }
    return low + 1
  }

  const { clean, found } = commentsIn(css)

  /** @type {Block[]} */
  const blocks = []
  /** @type {Comment[]} */
  const comments = []
  /** @type {Declaration[]} */
  const declarations = []
  /** @type {Read[]} */
  const reads = []
  /** @type {string[]} */
  const layers = []
  let anonymous = 0
  /** @type {{ layer: string | undefined, rules: string[], scope: Scope }[]} */
  const stack = [{ layer: undefined, rules: [], scope: ROOT_SCOPE }]
  const current = () => stack[stack.length - 1]
  /** @param {string} name */
  const layerOf = (name) => {
    let full = current().layer
    for (const part of name.split(".")) {
      full = full === undefined ? part : `${full}.${part}`
      if (!layers.includes(full)) layers.push(full)
    }
    return full
  }

  /**
   * @param {number} from
   * @param {number} to
   * @param {string} terminator
   */
  const segment = (from, to, terminator) => {
    const text = clean.slice(from, to)
    const lead = text.search(/\S/)
    if (lead === -1) {
      if (terminator === "{") {
        stack.push({ ...current(), rules: [...current().rules, ""] })
      }
      return
    }
    const body = text.slice(lead).trimEnd()
    const start = from + lead
    if (terminator === "{") {
      const prelude = tidy(body)
      if (prelude.startsWith("@")) reads.push(...readsIn(body, start, lineOf))
      const layer = prelude.match(/^@layer\b\s*(.*)$/)?.[1]
      const rules = [...current().rules, prelude]
      blocks.push({ line: lineOf(start), rules })
      stack.push({
        layer:
          layer === undefined
            ? current().layer
            : layerOf(layer || `(anonymous ${++anonymous})`),
        rules,
        scope: within(current().scope, prelude),
      })
      return
    }
    if (body.startsWith("@")) {
      reads.push(...readsIn(body, start, lineOf))
      const names = tidy(body).match(/^@layer\b\s*(.*)$/)?.[1]
      for (const name of names ? splitTopLevel(names, ",") : []) layerOf(name)
      return
    }
    const head = body.match(/^(--[\w-]*|-?[A-Za-z_][\w-]*)\s*:/)
    if (!head) return
    const raw = body.slice(head[0].length)
    const important = /!\s*important\s*$/i.test(raw)
    declarations.push({
      end: start + body.length,
      important,
      layer: current().layer,
      line: lineOf(start),
      property: head[1],
      rules: current().rules,
      scope: current().scope,
      start,
      value: collapse(important ? raw.replace(/!\s*important\s*$/i, "") : raw),
    })
    reads.push(...readsIn(raw, start + head[0].length, lineOf))
  }

  let next = 0
  /** @param {number} offset */
  const commentsBefore = (offset) => {
    for (; next < found.length && found[next].start <= offset; next++) {
      comments.push({
        line: lineOf(found[next].start),
        rules: current().rules,
        scope: current().scope,
        text: found[next].text,
      })
    }
  }

  let from = 0
  let depth = 0
  let quote = ""
  for (let index = 0; index < clean.length; index++) {
    const char = clean[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
      continue
    }
    commentsBefore(index)
    if (char === '"' || char === "'") quote = char
    else if (char === "(" || char === "[") depth++
    else if (char === ")" || char === "]") depth = Math.max(0, depth - 1)
    else if (depth === 0 && (char === ";" || char === "{" || char === "}")) {
      segment(from, index, char)
      if (char === "}" && stack.length > 1) stack.pop()
      from = index + 1
    }
  }
  segment(from, clean.length, "")
  commentsBefore(clean.length)
  return { blocks, comments, declarations, layers, reads }
}
