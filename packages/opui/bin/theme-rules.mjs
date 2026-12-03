// @ts-check
import {
  calls,
  fallbackChain,
  isRootSelector,
  ruleSelectors,
  subjectClasses,
  tidy,
} from "./stylesheet.mjs"

/**
 * @typedef {import("./stylesheet.mjs").Declaration} Declaration
 * @typedef {import("./stylesheet.mjs").Stylesheet} Stylesheet
 * @typedef {"contrast-revert" | "deprecated-token" | "em-unit" | "every-scope" | "renamed-token" | "restated-fallback" | "scaled-size" | "switch-ancestor" | "switch-value" | "unknown-token"} RuleId
 * @typedef {"error" | "warning"} Severity
 * @typedef {{ against: string[], ratio: number }} ContrastPromise
 * @typedef {{ css?: string, fallback?: string[], followsContrast?: boolean, kind: string, options?: string[], perComponent?: boolean, presence?: boolean, promise?: ContrastPromise, queriedBy?: string[], removeIn?: string, renamedTo?: string, scaledBy?: string, scopes?: string[], since?: string, status?: string, type?: string, unit?: string, value?: string }} TokenFacts
 * @typedef {Map<string, TokenFacts>} TokenData
 * @typedef {Partial<Record<RuleId, Record<string, string>>>} Exceptions
 * @typedef {{ exceptions?: Exceptions }} RuleOptions
 * @typedef {{ line: number, message: string, token: string }} Finding
 * @typedef {{ line: number, message: string, rule: RuleId, severity: Severity, token: string, url: string }} Problem
 * @typedef {((sheet: Stylesheet, data: TokenData, options?: RuleOptions) => Problem[]) & { id: RuleId, severity: Severity }} ThemeRule
 */

export const DOCS_URL = "https://opui.dev/html/guide/customizing/#check-"

const CSS_WIDE = ["inherit", "initial", "revert", "revert-layer", "unset"]

const ABSOLUTE_LENGTH =
  /(?<![\w.]|\w-)(\d*\.?\d+)(?:px|rem|pt|pc|in|cm|mm|q)\b/gi

const FONT_RELATIVE = /(?<![\w.]|\w-)\d*\.?\d+(?:em|ex|ch|cap|ic|lh)\b|%/i

const RELATIVE_ORIGIN =
  /\bfrom\s+var\((?:[^()]|\([^()]*\))*\)\s+(?=-?\d*\.?\d+%?[\s)])/gi

/** @param {string} value */
const cssWide = (value) => CSS_WIDE.includes(value.trim().toLowerCase())

/** @param {string} value */
const varsIn = (value) =>
  calls(value, ["var"]).flatMap(
    ({ call }) => call.match(/^var\(\s*(--[\w-]+)/)?.slice(1) ?? [],
  )

/** @param {string} value */
const absoluteLength = (value) =>
  [...value.matchAll(ABSOLUTE_LENGTH)].some(
    ([, number]) => Number(number) !== 0,
  )

/** @param {string} value */
const literalColor = (value) => {
  const text = tidy(value)
  if (cssWide(text) || /^currentcolor$/i.test(text)) return false
  return !/\bvar\(/i.test(text.replaceAll(RELATIVE_ORIGIN, "from none "))
}

/**
 * @param {string} value
 * @param {string | undefined} type
 */
const literal = (value, type) =>
  type === "color"
    ? literalColor(value)
    : !cssWide(tidy(value)) && !/\bvar\(/i.test(value)

/** @param {string} selector */
const classesOf = (selector) =>
  [...selector.matchAll(/\.((?:\\.|[\w-])+)/g)].map(([, name]) => name)

/** @param {string[]} values */
const listed = (values) =>
  values.length > 1
    ? `${values.slice(0, -1).join(", ")} or ${values.at(-1)}`
    : values[0]

/** @param {string[]} values */
const both = (values) =>
  values.length > 1
    ? `${values.slice(0, -1).join(", ")} and ${values.at(-1)}`
    : values[0]

/**
 * @param {string[]} chain
 * @returns {string}
 */
const nested = (chain) => {
  const [head, ...rest] = chain
  if (!head.startsWith("--")) return head
  return rest.length > 0 ? `var(${head}, ${nested(rest)})` : `var(${head})`
}

/**
 * @param {string} a
 * @param {string} b
 */
const distance = (a, b) => {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    previous = current
  }
  return previous[b.length]
}

/**
 * @param {string} name
 * @param {string[]} names
 */
const nearest = (name, names) =>
  names
    .map((candidate) => ({ candidate, steps: distance(name, candidate) }))
    .filter(({ steps }) => steps <= 3)
    .toSorted(
      (a, b) => a.steps - b.steps || a.candidate.localeCompare(b.candidate),
    )[0]?.candidate

/** @param {Stylesheet} sheet */
const themeTokens = (sheet) =>
  sheet.declarations.filter(({ property }) => property.startsWith("--ui-"))

/** @param {Stylesheet} sheet */
const byToken = (sheet) =>
  Map.groupBy(themeTokens(sheet), ({ property }) => property)

const VENDOR = "dev.opui"

/**
 * @param {any} token
 * @returns {any}
 */
const factsOf = (token) => {
  const facts = token?.$extensions?.[VENDOR]
  return typeof facts?.cssVar === "string" ? facts : undefined
}

/**
 * @param {any} facts
 * @param {unknown} $value
 * @param {Map<string, string>} paths
 * @returns {string | undefined}
 */
const cssValue = (facts, $value, paths) => {
  if (typeof facts.css === "string") return facts.css
  const alias =
    typeof $value === "string" ? $value.match(/^\{(.+)\}$/)?.[1] : undefined
  const target = alias === undefined ? undefined : paths.get(alias)
  return target === undefined ? undefined : `var(${target})`
}

/**
 * @param {unknown} tokens
 * @returns {TokenData}
 */
export const tokenData = (tokens) => {
  /** @type {TokenData} */
  const data = new Map()
  /** @param {unknown} value */
  const entries = (value) =>
    value && typeof value === "object"
      ? Object.entries(value).filter(([key]) => !key.startsWith("$"))
      : []
  const groups = entries(tokens).flatMap(([key, group]) =>
    entries(group).flatMap(([name, token]) =>
      factsOf(token) ? [{ path: `${key}.${name}`, token }] : [],
    ),
  )
  const paths = new Map(
    groups.map(({ path, token }) => [path, factsOf(token).cssVar]),
  )
  for (const { token } of groups) {
    const facts = factsOf(token)
    const value = cssValue(facts, token.$value, paths)
    data.set(facts.cssVar, {
      ...facts,
      kind: facts.kind ?? "renamed",
      ...(typeof token.$type === "string" && { type: token.$type }),
      ...(value !== undefined && { value }),
    })
  }
  return data
}

/**
 * @param {RuleId} id
 * @param {Severity} severity
 * @param {(sheet: Stylesheet, data: TokenData) => Finding[]} find
 * @returns {ThemeRule}
 */
const rule = (id, severity, find) =>
  Object.assign(
    /**
     * @param {Stylesheet} sheet
     * @param {TokenData} data
     * @param {RuleOptions} [options]
     * @returns {Problem[]}
     */
    (sheet, data, options = {}) =>
      find(sheet, data)
        .filter(({ token }) => options.exceptions?.[id]?.[token] === undefined)
        .map(({ line, message, token }) => ({
          line,
          message,
          rule: id,
          severity,
          token,
          url: `${DOCS_URL}${id}`,
        })),
    { id, severity },
  )

export const unknownToken = rule("unknown-token", "error", (sheet, data) => {
  const names = [...data]
    .filter(([, facts]) => facts.kind !== "renamed")
    .map(([name]) => name)
  return themeTokens(sheet)
    .filter(({ property }) => !data.has(property))
    .map(({ line, property }) => {
      const near = nearest(property, names)
      return {
        line,
        message: `${property} is no opui token: theme.css neither declares it nor lists it as optional, and no stylesheet reads it, so setting it changes nothing.${near ? ` Did you mean ${near}?` : ""} A property your own CSS reads takes a prefix of its own, like --brand-, since --ui- names the library's tokens`,
        token: property,
      }
    })
})

export const deprecatedToken = rule(
  "deprecated-token",
  "warning",
  (sheet, data) =>
    themeTokens(sheet).flatMap(({ line, property }) => {
      const facts = data.get(property)
      if (facts?.status !== "deprecated") return []
      return [
        {
          line,
          message: `${property} is renamed to ${facts.renamedTo} since ${facts.since}. The old name still works, but ${facts.removeIn} removes it: set ${facts.renamedTo} instead`,
          token: property,
        },
      ]
    }),
)

export const renamedToken = rule("renamed-token", "error", (sheet, data) =>
  themeTokens(sheet).flatMap(({ line, property }) => {
    const facts = data.get(property)
    if (facts?.status !== "renamed") return []
    return [
      {
        line,
        message: `${property} is renamed to ${facts.renamedTo}: set that instead, since no stylesheet reads ${property} any more`,
        token: property,
      },
    ]
  }),
)

export const switchValue = rule("switch-value", "error", (sheet, data) =>
  themeTokens(sheet).flatMap(({ line, property, value }) => {
    const options = data.get(property)?.options
    if (
      !options ||
      options.includes(value) ||
      cssWide(value) ||
      /\bvar\(/i.test(value)
    ) {
      return []
    }
    return [
      {
        line,
        message: `${property}: ${value} matches no style query, so the components treat ${property} as unset. It takes ${listed(options.toSorted())}, a CSS-wide keyword such as revert-layer, or a var() that holds one of them`,
        token: property,
      },
    ]
  }),
)

export const switchAncestor = rule("switch-ancestor", "error", (sheet, data) =>
  themeTokens(sheet).flatMap(({ line, property, rules }) => {
    const queriedBy = data.get(property)?.queriedBy
    if (!queriedBy) return []
    for (const selector of ruleSelectors(rules)) {
      const classes = subjectClasses(selector)
      const component = queriedBy.find((element) =>
        classesOf(element).every((name) => classes.includes(name)),
      )
      if (!component) continue
      return [
        {
          line,
          message: `${property} is set on ${selector}, a ${component} element itself, but ${component} tests ${property} with @container style(), which reads the value of the parent, so it doesn't change. Set it on an ancestor, like a wrapper around the ${component} elements or html`,
          token: property,
        },
      ]
    }
    return []
  }),
)

export const everyScope = rule("every-scope", "error", (sheet, data) => {
  const set = themeTokens(sheet).filter(
    ({ property, scope, value }) =>
      data.get(property)?.scopes && !scope.contrast && !cssWide(value),
  )
  const groups = Map.groupBy(
    set,
    ({ property, scope }) => `${property} ${JSON.stringify(scope)}`,
  )
  return [...groups.values()].flatMap((declarations) => {
    const { property } = declarations[0]
    const covered = new Set(
      declarations.flatMap(({ rules }) =>
        ruleSelectors(rules).flatMap(subjectClasses),
      ),
    )
    const scopes = data.get(property)?.scopes ?? []
    const missing = scopes.filter(
      (scope) => !classesOf(scope).every((name) => covered.has(name)),
    )
    if (missing.length === 0) return []
    return declarations
      .filter(({ rules }) => ruleSelectors(rules).some(isRootSelector))
      .map(({ line }) => ({
        line,
        message: `${property} is set on the root element but not on ${both(missing)}, where theme.css sets it again from the primitives, so inside ${missing.length > 1 ? "those elements" : `a ${missing[0]} element`} it takes the default. Set it on :where(html, ${scopes.join(", ")}), as the example themes do`,
        token: property,
      }))
  })
})

/**
 * @param {Declaration[]} declarations
 * @param {"class" | "media"} trigger
 */
const coversTrigger = (declarations, trigger) =>
  declarations.some(
    ({ scope }) =>
      scope.contrast &&
      scope.contrastBy.every((by) => by === trigger || by === "style"),
  )

const TRIGGERS = /** @type {const} */ ([
  ["media", "@media (prefers-contrast: more)"],
  ["class", ".ui-contrast-more"],
])

/**
 * @param {string} name
 * @param {TokenData} data
 */
const promiseOf = (name, data) => {
  const facts = data.get(name)
  if (facts?.promise) return { depth: -1, from: name, promise: facts.promise }
  for (const [depth, link] of (facts?.fallback ?? []).entries()) {
    if (!link.startsWith("--")) return undefined
    const promise = data.get(link)?.promise
    if (promise) return { depth, from: link, promise }
  }
  return undefined
}

export const contrastRevert = rule(
  "contrast-revert",
  "warning",
  (sheet, data) => {
    const set = byToken(sheet)
    /** @param {string} name */
    const pinned = (name) => {
      const own = set.get(name) ?? []
      return (
        own.length > 0 &&
        own.every(({ scope, value }) => !scope.contrast && literalColor(value))
      )
    }
    /**
     * @param {string} entry
     * @param {number} depth
     */
    const pinnedAgainst = (entry, depth) => {
      const links = fallbackChain(entry).filter((link) => link.startsWith("--"))
      if (depth === -1) {
        const first = links.find((link) => set.has(link))
        return first !== undefined && pinned(first)
      }
      return [...data].some(
        ([name, facts]) =>
          facts.fallback !== undefined &&
          links.includes(facts.fallback[depth]) &&
          pinned(name),
      )
    }
    return [...set].flatMap(([name, declarations]) => {
      const facts = data.get(name)
      const found = promiseOf(name, data)
      if (!found && !facts?.followsContrast) return []
      const missing = TRIGGERS.filter(
        ([trigger]) => !coversTrigger(declarations, trigger),
      ).map(([, shown]) => shown)
      if (missing.length === 0) return []
      if (
        found &&
        found.promise.against.every((entry) =>
          pinnedAgainst(entry, found.depth),
        )
      ) {
        return []
      }
      const fix = `Set it again, or to revert-layer, under ${both(missing)}`
      return declarations
        .filter(
          ({ scope, value }) =>
            !scope.contrast && literal(value, found ? "color" : facts?.type),
        )
        .map(({ line, value }) => ({
          line,
          message: found
            ? `${name}: ${value} is a literal color, so it keeps this value under ${both(missing)}, where the colors theme.css derives get more contrast. ${found.from === name ? name : `${name}, which stands in for ${found.from},`} promises ${found.promise.ratio}:1 against ${both(found.promise.against)}. ${fix}, set what it sits on to a literal color too, or except it with the ratio you measured`
            : `${name}: ${value} is a literal, so it keeps this value under ${both(missing)}, where more contrast changes what ${name} resolves to: theme.css sets it, or what it reads, again there, and a literal freezes it. ${fix}, or except it with the reason it may stay`,
          token: name,
        }))
    })
  },
)

/**
 * @param {string} value
 * @param {TokenData} data
 * @param {number} depth
 * @returns {string}
 */
const expanded = (value, data, depth = 0) => {
  if (depth > 8) return value
  let text = value
  for (const { call } of calls(value, ["var"]).toReversed()) {
    const token = call.match(/^var\(\s*(--ui-[\w-]+)/)?.[1]
    const replacement = token && data.get(token)?.value
    if (replacement !== undefined) {
      text = text.replace(call, expanded(replacement, data, depth + 1))
    }
  }
  return text
}

export const emUnit = rule("em-unit", "warning", (sheet, data) =>
  themeTokens(sheet).flatMap(({ line, property, value }) => {
    if (data.get(property)?.unit !== "em" || cssWide(value)) return []
    const text = expanded(value, data)
    if (
      FONT_RELATIVE.test(text) ||
      /\bvar\(/i.test(text) ||
      !absoluteLength(text)
    ) {
      return []
    }
    return [
      {
        line,
        message: `${property}: ${value} sizes text that sits inside other text, so it takes a multiple of em, like 0.875em, and scales with the text around it`,
        token: property,
      },
    ]
  }),
)

/**
 * @param {string[]} chain
 * @param {Set<string>} set
 * @param {TokenData} data
 * @returns {string[]}
 */
const unsetValues = (chain, set, data) => {
  const [head, ...rest] = chain
  if (!head.startsWith("--")) return [tidy(head)]
  const facts = data.get(head)
  const stops =
    set.has(head) ||
    rest.length === 0 ||
    (facts?.kind !== "optional" &&
      facts?.kind !== "opt-in" &&
      facts?.value !== undefined)
  return [
    nested(chain),
    `var(${head})`,
    ...(stops ? [] : unsetValues(rest, set, data)),
  ]
}

export const restatedFallback = rule(
  "restated-fallback",
  "warning",
  (sheet, data) => {
    const set = byToken(sheet)
    return [...set].flatMap(([name, declarations]) => {
      const facts = data.get(name)
      const chain = facts?.fallback
      if (
        !chain ||
        facts.presence ||
        (facts.kind !== "optional" && facts.kind !== "switch") ||
        chain.some((link) => link.startsWith("--_"))
      ) {
        return []
      }
      const same = new Set(unsetValues(chain, new Set(set.keys()), data))
      if (!declarations.every(({ value }) => same.has(tidy(value)))) return []
      return declarations.map(({ line, value }) => ({
        line,
        message: `${name}: ${tidy(value)} repeats what the components read when ${name} is unset (${nested(chain)}). Drop the line: set a component token only where it differs from the global or the chain it falls back to`,
        token: name,
      }))
    })
  },
)

export const scaledSize = rule("scaled-size", "warning", (sheet, data) =>
  themeTokens(sheet).flatMap(({ line, property, value }) => {
    const primitive = data.get(property)?.scaledBy
    if (!primitive || cssWide(value) || !absoluteLength(value)) return []
    if (
      varsIn(value).some(
        (token) => token === primitive || data.get(token)?.scaledBy,
      )
    ) {
      return []
    }
    return [
      {
        line,
        message: `${property}: ${value} drops ${primitive}, so the size stops following it. Write calc(<length> * var(${primitive})), or calc(<length> * var(${primitive}) / <your ${primitive}>) for the length it has at the value your theme sets, or build it from another scaled token`,
        token: property,
      },
    ]
  }),
)

/** @type {ThemeRule[]} */
export const THEME_RULES = [
  contrastRevert,
  deprecatedToken,
  emUnit,
  everyScope,
  renamedToken,
  restatedFallback,
  scaledSize,
  switchAncestor,
  switchValue,
  unknownToken,
]

/**
 * @param {unknown} exceptions
 * @returns {string[]}
 */
export const exceptionProblems = (exceptions) => {
  if (
    !exceptions ||
    typeof exceptions !== "object" ||
    Array.isArray(exceptions)
  ) {
    return [
      'Exceptions are an object of rule ids, each an object of tokens and the reason, like { "contrast-revert": { "--ui-text": "7.1:1 on its own surface" } }',
    ]
  }
  const ids = THEME_RULES.map(({ id }) => id)
  return Object.entries(exceptions).flatMap(([id, tokens]) => {
    if (!ids.includes(/** @type {RuleId} */ (id))) {
      return [
        `${id} is no rule of the theme check. The rules are ${listed(ids)}`,
      ]
    }
    if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) {
      return [
        `${id} takes an object of tokens and the reason each one is excepted`,
      ]
    }
    return Object.entries(tokens).flatMap(([token, reason]) => [
      ...(token.startsWith("--")
        ? []
        : [`${id}: ${token} is no custom property`]),
      ...(typeof reason === "string" && reason.trim() !== ""
        ? []
        : [`${id}: ${token} needs the reason it is excepted`]),
    ])
  })
}
