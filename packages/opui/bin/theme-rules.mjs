// @ts-check
import { contrastOf, plainColor } from "./contrast.mjs"
import {
  absoluteLength,
  calls,
  fallbackChain,
  isRootSelector,
  outranks,
  ruleSelectors,
  subjectClasses,
  tidy,
} from "./stylesheet.mjs"

/**
 * @typedef {import("./stylesheet.mjs").Declaration} Declaration
 * @typedef {import("./stylesheet.mjs").Stylesheet} Stylesheet
 * @typedef {"contrast-revert" | "deprecated-token" | "em-unit" | "every-scope" | "inherited-revert" | "renamed-token" | "restated-fallback" | "scaled-size" | "scope-hue" | "switch-ancestor" | "switch-value" | "unknown-token" | "unmeasured-contrast"} RuleId
 * @typedef {"error" | "warning"} Severity
 * @typedef {import("./token-file.mjs").TokenData} TokenData
 * @typedef {import("./token-file.mjs").TokenFacts} TokenFacts
 * @typedef {Partial<Record<RuleId, Record<string, string>>>} Exceptions
 * @typedef {{ base?: Stylesheet, exceptions?: Exceptions }} RuleOptions
 * @typedef {{ line: number, message: string, token: string }} Finding
 * @typedef {{ line: number, message: string, rule: RuleId, severity: Severity, token: string, url: string }} Problem
 * @typedef {((sheet: Stylesheet, data: TokenData, options?: RuleOptions) => Problem[]) & { id: RuleId, severity: Severity }} ThemeRule
 */

export const DOCS_URL = "https://opui.dev/html/guide/customizing/#check-"

const CSS_WIDE = ["inherit", "initial", "revert", "revert-layer", "unset"]

const FONT_RELATIVE = /(?<![\w.]|\w-)\d*\.?\d+(?:em|ex|ch|cap|ic|lh)\b|%/i

const RELATIVE_LENGTH =
  /(?<![\w.]|\w-)\d*\.?\d+(em|ex|cap|ic|lh|[sld]?v(?:[whib]|min|max)|cq(?:[whib]|min|max)|%)(?![\w-])/gi

const DIMENSION = /^(-?\d*\.?\d+)([a-z%]*)$/i

const WEAK = ["none", "transparent"]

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
export const both = (values) =>
  values.length > 1
    ? `${values.slice(0, -1).join(", ")} and ${values.at(-1)}`
    : (values[0] ?? "")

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

/** @param {string} name */
const partsOf = (name) =>
  name
    .replace(/^--ui-/, "")
    .split("-")
    .filter(Boolean)

/**
 * @param {string} a
 * @param {string} b
 */
const close = (a, b) => {
  const shorter = Math.min(a.length, b.length)
  return distance(a, b) <= (shorter < 3 ? 0 : shorter < 5 ? 1 : 2)
}

/**
 * @param {string} name
 * @param {string[]} names
 * @returns {string[]}
 */
const nearest = (name, names) => {
  const own = partsOf(name)
  const ranked = names.flatMap((candidate) => {
    const free = partsOf(candidate)
    let near = 0
    let matched = 0
    for (const part of own) {
      const exact = free.indexOf(part)
      const index =
        exact === -1 ? free.findIndex((other) => close(part, other)) : exact
      if (index === -1) continue
      matched++
      if (exact === -1) near++
      free.splice(index, 1)
    }
    const unmatched = own.length - matched + free.length
    return matched > 0 && unmatched <= 1 ? [{ candidate, near, unmatched }] : []
  })
  const [best] = ranked.toSorted(
    (a, b) => a.unmatched - b.unmatched || a.near - b.near,
  )
  if (!best) return []
  const tied = ranked
    .filter(
      ({ near, unmatched }) =>
        unmatched === best.unmatched && near === best.near,
    )
    .map(({ candidate }) => candidate)
    .toSorted()
  return tied.length <= 3 ? tied : []
}

/** @param {Stylesheet} sheet */
const themeTokens = (sheet) =>
  sheet.declarations.filter(({ property }) => property.startsWith("--ui-"))

/** @param {Stylesheet} sheet */
const byToken = (sheet) =>
  Map.groupBy(themeTokens(sheet), ({ property }) => property)

/**
 * @param {RuleId} id
 * @param {Severity} severity
 * @param {(sheet: Stylesheet, data: TokenData, options: RuleOptions) => Finding[]} find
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
      find(sheet, data, options)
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
    .filter(([, facts]) => facts.status === undefined)
    .map(([name]) => name)
  return themeTokens(sheet)
    .filter(({ property }) => !data.has(property))
    .map(({ line, property }) => {
      const near = nearest(property, names)
      return {
        line,
        message: `${property} is no opui token: theme.base.css neither declares it nor lists it as optional, and no stylesheet reads it, so setting it changes nothing.${near.length > 0 ? ` Did you mean ${listed(near)}?` : ""} A property your own CSS reads takes a prefix of its own, like --brand-, since --ui- names the library's tokens`,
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

/** @param {Declaration["scope"]} scope */
const conditions = ({ dark, media, print, rtl, styles, supportsNot }) =>
  JSON.stringify({
    dark,
    media,
    print,
    rtl,
    styles: styles.filter(
      ({ token, value }) => token !== "--ui-contrast" || value !== "more",
    ),
    supportsNot,
  })

export const everyScope = rule("every-scope", "warning", (sheet, data) => {
  const set = themeTokens(sheet).filter(
    ({ property }) => data.get(property)?.scopes,
  )
  const groups = Map.groupBy(
    set,
    ({ property, scope }) => `${property} ${conditions(scope)}`,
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
    const root = declarations.filter(
      ({ rules, value }) =>
        !cssWide(value) && ruleSelectors(rules).some(isRootSelector),
    )
    const base = root.filter(({ scope }) => !scope.contrast)
    return (base.length > 0 ? base : root).map(({ line }) => ({
      line,
      message: `${property} is set on the root element but not on ${both(missing)}, where theme.base.css sets it again from the primitives, so inside ${missing.length > 1 ? "those elements" : `a ${missing[0]} element`} it takes the default. Set it on :where(html, ${scopes.join(", ")}), as the example themes do`,
      token: property,
    }))
  })
})

/** @param {TokenFacts | undefined} facts */
const unsetByBase = (facts) =>
  facts?.kind === "optional" || facts?.kind === "opt-in"

export const inheritedRevert = rule(
  "inherited-revert",
  "warning",
  (sheet, data) =>
    themeTokens(sheet).flatMap(({ line, property, scope, value }) =>
      scope.contrastBy.includes("class") &&
      tidy(value).toLowerCase() === "revert-layer" &&
      unsetByBase(data.get(property))
        ? [
            {
              line,
              message: `${property}: revert-layer hands it back to theme.base.css, which doesn't set it, so a .ui-contrast-more section keeps the value it inherits from the page. Write initial, which unsets it on the section too`,
              token: property,
            },
          ]
        : [],
    ),
)

const TRIGGERS = /** @type {const} */ ([
  ["media", "@media (prefers-contrast: more)"],
  ["class", ".ui-contrast-more"],
])

/**
 * @param {Declaration} contrast
 * @param {Declaration} line
 */
const appliesWherever = (contrast, line) => {
  const own = JSON.parse(conditions(contrast.scope))
  const other = JSON.parse(conditions(line.scope))
  return (
    (!own.dark || other.dark) &&
    (!own.print || other.print) &&
    (!own.rtl || other.rtl) &&
    own.media.every((/** @type {string} */ query) =>
      other.media.includes(query),
    ) &&
    own.supportsNot.every((/** @type {string} */ test) =>
      other.supportsNot.includes(test),
    ) &&
    own.styles.every((/** @type {{ token: string, value?: string }} */ style) =>
      other.styles.some(
        (/** @type {{ token: string, value?: string }} */ test) =>
          test.token === style.token && test.value === style.value,
      ),
    )
  )
}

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

/**
 * @param {string} value
 * @param {TokenFacts | undefined} facts
 */
const asStrong = (value, facts) => {
  const more = facts?.modes?.["more-contrast"]
  if (more === undefined || facts?.value === undefined) return false
  const [own, normal, strong] = [value, facts.value, more].map((text) =>
    tidy(text).toLowerCase().match(DIMENSION),
  )
  if (!own || !normal || !strong) return false
  if (own[2] !== normal[2] || normal[2] !== strong[2]) return false
  const direction = Math.sign(Number(strong[1]) - Number(normal[1]))
  return (
    direction !== 0 && (Number(own[1]) - Number(strong[1])) * direction >= 0
  )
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
    /**
     * @param {string} name
     * @param {string} entry
     * @param {number} depth
     */
    const standsFor = (name, entry, depth) => {
      const links = fallbackChain(entry).filter((link) => link.startsWith("--"))
      const link = depth === -1 ? name : data.get(name)?.fallback?.[depth]
      return link !== undefined && links.includes(link)
    }
    /** @param {string} name */
    const fillOfPinned = (name) =>
      [...set.keys()].some((other) => {
        if (other === name || !pinned(other)) return false
        const found = promiseOf(other, data)
        return (
          found !== undefined &&
          found.promise.against.some((entry) =>
            standsFor(name, entry, found.depth),
          )
        )
      })
    return [...set].flatMap(([name, declarations]) => {
      const facts = data.get(name)
      const found = promiseOf(name, data)
      if (!found && !facts?.followsContrast) return []
      if (
        found?.promise.against.every((entry) =>
          pinnedAgainst(entry, found.depth),
        ) ||
        fillOfPinned(name)
      ) {
        return []
      }
      return declarations.flatMap((line) => {
        const { scope, value } = line
        if (
          scope.contrast ||
          !literal(value, found ? "color" : facts?.type) ||
          WEAK.includes(tidy(value).toLowerCase()) ||
          asStrong(value, facts)
        ) {
          return []
        }
        const under = TRIGGERS.map(([trigger, shown]) => {
          const lines = declarations.filter(
            (other) =>
              other.scope.contrast &&
              other.scope.contrastBy.every(
                (by) => by === trigger || by === "style",
              ) &&
              appliesWherever(other, line),
          )
          return {
            losing: lines.at(-1),
            shown,
            wins: lines.some((other) => outranks(other, line, sheet.layers)),
          }
        }).filter(({ wins }) => !wins)
        if (under.length === 0) return []
        const missing = under.map(({ shown }) => shown)
        const losing = under.flatMap(({ losing, shown }) =>
          losing ? [`${shown} on line ${losing.line}`] : [],
        )
        const fix =
          losing.length === under.length
            ? `Move ${losing.length > 1 ? "those lines" : "that line"} after this one, in the same or a later layer, at the same or a higher specificity`
            : `Set it again, or to ${unsetByBase(facts) ? "initial" : "revert-layer"}, under ${both(missing)}`
        const loses =
          losing.length > 0
            ? ` The ${losing.length > 1 ? "lines" : "line"} under ${both(losing)} ${losing.length > 1 ? "lose" : "loses"} to this one in the cascade.`
            : ""
        return [
          {
            line: line.line,
            message: found
              ? `${name}: ${value} is a literal color, so it keeps this value under ${both(missing)}, where the colors theme.base.css derives get more contrast.${loses} ${found.from === name ? name : `${name}, which stands in for ${found.from},`} promises ${found.promise.ratio}:1 against ${both(found.promise.against)}. ${fix}, set what it sits on to a literal color too, or except it with the ratio you measured`
              : `${name}: ${value} is a literal, so it keeps this value under ${both(missing)}, where more contrast changes what ${name} resolves to: theme.base.css sets it, or what it reads, again there, and a literal freezes it.${loses} ${fix}, or except it with the reason it may stay`,
            token: name,
          },
        ]
      })
    })
  },
)

const MODES = /** @type {const} */ ([
  { contrast: false, dark: false, shown: "light mode" },
  { contrast: false, dark: true, shown: "dark mode" },
  { contrast: true, dark: false, shown: "light mode with more contrast" },
  { contrast: true, dark: true, shown: "dark mode with more contrast" },
])

const MODE_SELECTOR = /(?:^|[\s(,])\.ui-(?:contrast-more|dark)(?=\s*(?:[),]|$))/

/** @param {Declaration} declaration */
const onEveryPage = ({ rules, scope }) =>
  scope.media.length === 0 &&
  scope.supportsNot.length === 0 &&
  !scope.print &&
  !scope.rtl &&
  !scope.styles.some(
    ({ token, value }) => token !== "--ui-contrast" || value !== "more",
  ) &&
  ruleSelectors(rules).some(
    (selector) => isRootSelector(selector) || MODE_SELECTOR.test(selector),
  )

/**
 * @param {Declaration[]} declarations
 * @param {{ contrast: boolean, dark: boolean }} mode
 * @param {string[]} layers
 */
const valueIn = (declarations, mode, layers) =>
  declarations
    .filter(
      ({ scope }) =>
        (!scope.dark || mode.dark) && (!scope.contrast || mode.contrast),
    )
    .reduce(
      (/** @type {Declaration | undefined} */ last, next) =>
        last && !outranks(next, last, layers) ? last : next,
      undefined,
    )?.value

/** @param {string} name */
const pairName = (name) =>
  partsOf(name)
    .filter((part) => !["bg", "color", "on", "text"].includes(part))
    .join(" ")

/**
 * @param {string} name
 * @param {NonNullable<ReturnType<typeof promiseOf>>} found
 * @param {Map<string, Declaration[]>} set
 * @param {TokenData} data
 * @returns {string[] | undefined}
 */
const surfacesOf = (name, found, set, data) => {
  const surfaces = found.promise.against.map((entry) => {
    const links = fallbackChain(entry).filter((link) => link.startsWith("--"))
    if (found.depth === -1) {
      return links.find((link) => set.has(link) || !unsetByBase(data.get(link)))
    }
    return [...set.keys()].find(
      (other) =>
        other !== name &&
        pairName(other) === pairName(name) &&
        links.includes(data.get(other)?.fallback?.[found.depth] ?? ""),
    )
  })
  return surfaces.every((surface) => surface !== undefined && set.has(surface))
    ? /** @type {string[]} */ (surfaces)
    : undefined
}

/**
 * @param {string} name
 * @param {NonNullable<ReturnType<typeof promiseOf>>} found
 * @param {Map<string, Declaration[]>} set
 * @param {{ data: TokenData, layers: string[] }} options
 * @returns {{ ratio: number, shown: string, surface: string }[] | undefined}
 */
const measured = (name, found, set, { data, layers }) => {
  const surfaces = surfacesOf(name, found, set, data)
  const own = set.get(name) ?? []
  if (!surfaces || !own.every(onEveryPage)) return undefined
  const results = surfaces.flatMap((surface) => {
    const declarations = set.get(surface) ?? []
    return MODES.map((mode) => {
      const [text, back] = [own, declarations].map((lines) =>
        valueIn(lines, mode, layers),
      )
      if (!text || !back || !declarations.every(onEveryPage)) return undefined
      if (cssWide(text) && cssWide(back)) {
        return { ...mode, ratio: Infinity, surface }
      }
      const [fore, under] = [text, back].map((value) =>
        plainColor(value, mode.dark),
      )
      const ratio = fore && under && contrastOf(fore, under)
      return ratio === undefined ? undefined : { ...mode, ratio, surface }
    })
  })
  return results.every((result) => result !== undefined) ? results : undefined
}

export const unmeasuredContrast = rule(
  "unmeasured-contrast",
  "warning",
  (sheet, data) => {
    const set = byToken(sheet)
    return [...set].flatMap(([name, declarations]) => {
      const found = promiseOf(name, data)
      const line = declarations.find(
        ({ value }) =>
          literalColor(value) && !WEAK.includes(tidy(value).toLowerCase()),
      )
      if (!found || !line) return []
      const { against, ratio } = found.promise
      const results = measured(name, found, set, { data, layers: sheet.layers })
      if (results) {
        const lowest = results.reduce((a, b) => (b.ratio < a.ratio ? b : a))
        if (lowest.ratio >= ratio) return []
        return [
          {
            line: line.line,
            message: `${name}: ${tidy(line.value)} measures ${Math.floor(lowest.ratio * 100) / 100}:1 against ${lowest.surface} in ${lowest.shown}, and it needs ${ratio}:1. Change one of the two, or except it with the reason it may stay`,
            token: name,
          },
        ]
      }
      return [
        {
          line: line.line,
          message:
            found.from === name
              ? `${name}: ${tidy(line.value)} is a literal color, so theme.base.css no longer derives it to keep its promise of ${ratio}:1 against ${both(against)}. The check measures contrast only when the theme sets both colors to plain values: paste the theme into the Theme builder (https://opui.dev/theme-builder), whose contrast report measures it in light and dark mode at both contrast levels, and whose export writes theme-exceptions.json with the lowest ratio for each color that passes`
              : `${name}: ${tidy(line.value)} is a literal color, and it stands in for ${found.from}, which theme.base.css derives to keep ${ratio}:1 against ${both(against)}. The check measures contrast only when the theme sets both colors to plain values, and the Theme builder's contrast report measures ${found.from}, not ${name}: measure it on what it sits on in a browser, in light and dark mode at both contrast levels, then except it with the ratio you measured`,
          token: name,
        },
      ]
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
  /** @type {ReturnType<typeof calls>} */
  const outer = []
  for (const found of calls(value, ["var"])) {
    const last = outer.at(-1)
    if (!last || found.start >= last.start + last.call.length) outer.push(found)
  }
  let text = value
  for (const { call, start } of outer.toReversed()) {
    const token = call.match(/^var\(\s*(--ui-[\w-]+)/)?.[1]
    const replacement = token && data.get(token)?.value
    const inner =
      replacement === undefined
        ? `var(${expanded(call.slice(4), data, depth)}`
        : expanded(replacement, data, depth + 1)
    text = text.slice(0, start) + inner + text.slice(start + call.length)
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
  (sheet, data, { base }) => {
    const set = byToken(sheet)
    const below = byToken(base ?? { ...sheet, declarations: [] })
    const known = new Set([...set.keys(), ...below.keys()])
    const reads = [...sheet.reads, ...(base?.reads ?? [])]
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
      const lines = below.get(name)
      if (lines) {
        const repeated = declarations.map(({ scope, value }) =>
          lines.find(
            (line) =>
              tidy(line.value) === tidy(value) &&
              JSON.stringify(line.scope) === JSON.stringify(scope),
          ),
        )
        if (!repeated.every(Boolean)) return []
        return declarations.map(({ line, value }, index) => ({
          line,
          message: `${name}: ${tidy(value)} repeats what the base theme sets on its line ${repeated[index]?.line}. Drop the line: the base's value applies without it`,
          token: name,
        }))
      }
      const same = new Set(unsetValues(chain, known, data))
      if (!declarations.every(({ value }) => same.has(tidy(value)))) return []
      const needed = reads.some(
        (read) =>
          read.token === name &&
          (read.kind === "style" ||
            (read.fallback !== nested(chain) &&
              declarations.some(({ value }) => tidy(value) !== read.fallback))),
      )
      if (needed) return []
      return declarations.map(({ line, value }) => ({
        line,
        message: `${name}: ${tidy(value)} repeats what the components read when ${name} is unset (${nested(chain)}). Drop the line: set a component token only where it differs from the global or the chain it falls back to`,
        token: name,
      }))
    })
  },
)

/**
 * @param {TokenFacts} facts
 * @param {TokenData} data
 * @returns {string | undefined}
 */
const unsetValue = (facts, data) => {
  if (facts.value !== undefined) return facts.value
  for (const link of facts.fallback ?? []) {
    if (!link.startsWith("--")) return link
    const value = data.get(link)?.value
    if (value !== undefined) return value
  }
  return undefined
}

const FOLLOWS = /** @type {const} */ ([
  [/^(?:em|ex|cap|ic|lh)$/, "the font size"],
  [/^[sld]?v/, "the viewport"],
  [/^cq/, "the container"],
  [/^%$/, "the size it is a percentage of"],
])

const FONT_STEP = /^--ui-font-size-\d00$/

/** @type {Record<string, string>} */
const KEEP_LENGTH = {
  "--ui-density":
    "Write the length for a density of 1: the page sets the density, and it multiplies the theme's sizes",
  "--ui-font-scale":
    "Write the length for a font scale of 1: --ui-font-scale multiplies the theme's font sizes",
  "--ui-space-scale":
    "The scaled-size section of the Customizing guide shows how to keep the length you want at the --ui-space-scale your theme sets",
}

export const scaledSize = rule("scaled-size", "warning", (sheet, data) =>
  themeTokens(sheet).flatMap(({ line, property, value }) => {
    const facts = data.get(property)
    if (!facts || cssWide(value)) return []
    const primitive = facts.scaledBy
    const readsStep =
      primitive === "--ui-font-scale" &&
      varsIn(value).some((token) => FONT_STEP.test(token))
    if (!absoluteLength(value) && !readsStep) return []
    if (primitive) {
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
          message: `${property}: ${value} drops ${primitive}, so the size stops following it. Multiply the length by var(${primitive}), or build it from another scaled token. ${KEEP_LENGTH[primitive] ?? ""}`,
          token: property,
        },
      ]
    }
    if (
      facts.type !== "dimension" ||
      facts.unit === "em" ||
      /\bvar\(/i.test(value) ||
      value.match(RELATIVE_LENGTH)
    ) {
      return []
    }
    const unset = unsetValue(facts, data)
    const shown = unset === undefined ? "" : expanded(unset, data)
    const units = [
      ...new Set(
        [...shown.matchAll(RELATIVE_LENGTH)].map(([, unit]) =>
          unit.toLowerCase(),
        ),
      ),
    ]
    if (units.length === 0 || absoluteLength(shown) || /\bvar\(/i.test(shown)) {
      return []
    }
    const follows = [
      ...new Set(
        units.flatMap(
          (unit) => FOLLOWS.find(([pattern]) => pattern.test(unit))?.[1] ?? [],
        ),
      ),
    ]
    return [
      {
        line,
        message: `${property}: ${value} is a fixed length, but its default, ${tidy(shown)}, follows ${both(follows)}, which ${value} doesn't. Write it in ${listed(units)}, as the default does`,
        token: property,
      },
    ]
  }),
)

export const scopeHue = rule("scope-hue", "warning", (sheet) =>
  themeTokens(sheet).flatMap(({ line, property, rules, value }) => {
    if (
      property !== "--ui-palette-source" ||
      cssWide(value) ||
      varsIn(value).includes("--ui-palette-hue") ||
      !ruleSelectors(rules).some((selector) =>
        subjectClasses(selector).includes("ui-scope"),
      )
    ) {
      return []
    }
    return [
      {
        line,
        message: `${property}: ${value} is set on .ui-scope without --ui-palette-hue, so a .ui-scope that sets --ui-palette-hue keeps this color and its palette doesn't change. Write the hue as var(--ui-palette-hue), like oklch(0.5 0.13 var(--ui-palette-hue)), and set --ui-palette-hue to your hue on :where(html), as the example themes do`,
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
  inheritedRevert,
  renamedToken,
  restatedFallback,
  scaledSize,
  scopeHue,
  switchAncestor,
  switchValue,
  unknownToken,
  unmeasuredContrast,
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
