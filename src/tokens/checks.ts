import {
  absoluteLength,
  scanStylesheet,
  tidy,
} from "../../packages/opui/bin/stylesheet.mjs"
import {
  kebab,
  nameScale,
  parseTokenName,
  sizeFamily,
} from "../component-api/token-names.ts"
import type { DtcgToken } from "../utils/dtcg-tokens.ts"
import type { CatalogToken, SpecToken } from "./catalog.ts"
import { TOKEN_FORMAT, VENDOR } from "./format.ts"
import { localResolver } from "./local-defaults.ts"
import type { TokenSection } from "./spec.ts"
import { parseThemeTokens } from "./theme-css.ts"
import { readsScale, scaledTokens, tokenPath } from "./tokens-json.ts"

const THEME = "packages/opui/css/theme.base.css"
const specFile = (key: string) => `src/tokens/sections/${key}.ts`
const LOCAL = "--_"

const inTheme = (token: SpecToken) =>
  token.kind !== "local" && token.kind !== "palette"

const optionalLine = (token: SpecToken) => token.line !== undefined

const namesOf = (link: string) => {
  if (link.includes(LOCAL)) return []
  if (!link.includes("(")) return [link]
  return link.match(/--ui-[\w-]+/g) ?? [link]
}

export const specProblems = (tokens: SpecToken[]) => {
  const names = new Set(tokens.map((token) => token.name))
  return tokens.flatMap((token) => {
    const problems: string[] = []
    const at = `${specFile(token.section)}: ${token.name}`
    const { chain, unset } = token
    if (unset === undefined) {
      if (chain.some((link) => link.includes(LOCAL))) {
        problems.push(
          `${at} falls back to a local token, which a theme never sees, so its chain can't say what an unset theme gets: say it in the description's unset`,
        )
      }
    } else if (chain.length > 0) {
      const named = namesOf(chain[0])
      if (
        named.length > 0 &&
        !named.some((name) => unset.includes(`\`${name}\``))
      ) {
        problems.push(
          `${at} says what an unset theme gets in its own words without naming the first link of its fallback (${named.map((name) => `\`${name}\``).join(" or ")}): name it in backticks, or leave out unset to let the chain say it`,
        )
      }
    }
    if (
      token.kind === "optional" &&
      token.example === undefined &&
      chain[0]?.includes(LOCAL)
    ) {
      problems.push(
        `${at} falls back to ${chain[0]}, which reads a local token no theme can set, so theme.base.css has no value an unset theme gets to list: give the entry an example`,
      )
    }
    if (token.kind === "switch" && token.fallback !== undefined) {
      if (!token.options?.includes(token.fallback)) {
        problems.push(
          `${at} falls back to ${token.fallback}, which is none of its options`,
        )
      }
    }
    for (const against of token.promise?.against ?? []) {
      for (const name of against.match(/--ui-[\w-]+/g) ?? []) {
        if (!names.has(name)) {
          problems.push(`${at} promises contrast against ${name}, no token`)
        }
      }
    }
    return problems
  })
}

export const themeCssProblems = (
  theme: string,
  tokens: SpecToken[],
  sections: TokenSection[],
) => {
  const problems: string[] = []
  const byName = new Map(tokens.map((token) => [token.name, token]))
  const parsed = parseThemeTokens(theme)
  const keyOf = new Map(sections.map(({ key, title }) => [title, key]))
  for (const { key, title } of sections) {
    if (parsed.some((section) => section.title === title)) continue
    for (const token of tokens) {
      if (token.section !== key || !inTheme(token)) continue
      problems.push(
        `${specFile(key)} lists ${token.name}, which theme.base.css neither declares nor lists under "${title}"`,
      )
    }
  }
  for (const { title, tokens: lines } of parsed) {
    const key = keyOf.get(title)
    if (!key && lines.length === 0) continue
    if (!key) {
      problems.push(
        `${THEME} has the section "${title}", which no spec module in src/tokens/sections/ has as its title: add one and list it in src/tokens/sections.ts. Its key names the group in tokens.json, so it never changes once released`,
      )
      continue
    }
    const listed = tokens.filter(
      (token) => token.section === key && inTheme(token),
    )
    for (const line of lines) {
      const at = `${THEME}:${line.line}`
      const token = byName.get(line.name)
      if (!token) {
        problems.push(
          `${at} ${line.optional ? "lists" : "declares"} ${line.name}, which no entry in ${specFile(key)} lists: add one`,
        )
        continue
      }
      if (token.section !== key) {
        problems.push(
          `${at} ${line.name} sits under "${title}", but ${specFile(token.section)} lists it: move the line or the entry`,
        )
        continue
      }
      if (!inTheme(token)) {
        problems.push(
          `${at} ${line.name} is a ${token.kind} token in its spec, which theme.base.css neither declares nor lists`,
        )
        continue
      }
      if (line.optional && !optionalLine(token)) {
        problems.push(
          `${at} lists ${line.name} as optional, but its spec says a theme always has it: declare it, or give its entry a fallback or an example`,
        )
      } else if (!line.optional && optionalLine(token)) {
        problems.push(
          `${at} declares ${line.name}, but its spec says a theme leaves it unset: make the line a comment, or drop the entry's fallback and example`,
        )
      } else if (line.optional && tidy(line.value) !== tidy(token.line!)) {
        problems.push(
          `${at} lists ${line.name}: ${line.value}, but its spec gives ${token.line}: the line holds the first link of its fallback, or the entry's example`,
        )
      } else if (line.optional && !line.example && token.example) {
        problems.push(
          `${at} lists ${line.name}: ${line.value} as if an unset theme got it, but it is the entry's example: write /* Example: ${line.name}: ${line.value}; */`,
        )
      } else if (line.example && !token.example) {
        problems.push(
          `${at} marks ${line.name}: ${line.value} as an example, but it is what an unset theme gets, the first link of its fallback: drop "Example:"`,
        )
      }
    }
    const order = lines
      .map((line) => line.name)
      .filter((name) => byName.get(name)?.section === key)
    const expected = listed
      .map((token) => token.name)
      .filter((name) => order.includes(name))
    const moved = order.findIndex((name, index) => expected[index] !== name)
    if (moved >= 0) {
      problems.push(
        `${specFile(key)} lists ${expected[moved]} where theme.base.css has ${order[moved]}: list the entries in theme.base.css order`,
      )
    }
    for (const token of listed) {
      if (!order.includes(token.name)) {
        problems.push(
          `${specFile(key)} lists ${token.name}, which theme.base.css neither declares nor lists under "${title}"`,
        )
      }
    }
  }
  return problems
}

export const readProblems = (
  tokens: SpecToken[],
  sheets: { css: string; file: string }[],
) => {
  const byName = new Map(tokens.map((token) => [token.name, token]))
  const problems: string[] = []
  const read = new Set<string>()
  const queried = new Set<string>()
  const fallbacks = new Map<string, Set<string>>()
  for (const { css, file } of sheets) {
    for (const found of scanStylesheet(css).reads) {
      const { line, token: name } = found
      if (!name.startsWith("--ui-")) continue
      const at = `${file}:${line}`
      const token = byName.get(name)
      if (!token) {
        problems.push(
          `${at} reads ${name}, which no token spec lists: read a token of src/tokens/sections/, or add it there`,
        )
        continue
      }
      read.add(name)
      if (found.kind === "style") {
        if (found.value === undefined) {
          queried.add(name)
          if (
            token.kind === "optional" &&
            !token.perComponent &&
            !token.presence
          ) {
            problems.push(
              `${at} queries ${name}, which a theme that leaves it unset gets the fallback of, though the query is false: mark it presence in its spec when setting it at all switches something on`,
            )
          }
        } else if (
          token.kind === "switch" &&
          !found.value.includes("(") &&
          !token.options?.includes(found.value)
        ) {
          problems.push(
            `${at} queries ${name}: ${found.value}, which is none of the options its spec lists (${token.options?.join(", ")})`,
          )
        }
        continue
      }
      if (found.fallback === undefined) {
        if (
          token.kind === "optional" &&
          !token.perComponent &&
          !token.presence &&
          !(token.override && "bareRead" in token.override)
        ) {
          problems.push(
            `${at} reads ${name} bare: an optional token is read with its fallback, ${token.read}`,
          )
        }
        continue
      }
      if (token.kind === "declared" || token.kind === "palette") {
        problems.push(
          `${at} reads ${found.call}: a declared token always has a value, so it is read without a fallback`,
        )
      } else if (token.kind === "opt-in") {
        problems.push(
          `${at} reads ${found.call}: an opt-in token is read bare or tested with style(), since setting it at all changes the output`,
        )
      } else if (token.perComponent) {
        fallbacks.set(
          name,
          (fallbacks.get(name) ?? new Set()).add(tidy(found.fallback)),
        )
      } else if (
        token.kind === "optional" &&
        tidy(found.call) !== tidy(token.read!)
      ) {
        problems.push(`${at} reads ${found.call}: its spec gives ${token.read}`)
      }
    }
  }
  for (const token of tokens) {
    if (token.kind === "declared" || token.kind === "palette") continue
    if (!read.has(token.name)) {
      problems.push(
        `${token.name} is in the token spec, but no stylesheet reads it: read it, or remove it from the spec`,
      )
    } else if (token.presence && !queried.has(token.name)) {
      problems.push(
        `${token.name} is marked presence in the token spec, but no style query tests it: remove presence`,
      )
    } else if (
      token.perComponent &&
      (fallbacks.get(token.name)?.size ?? 0) < 2
    ) {
      problems.push(
        `${token.name} has a default per component in its spec, but every stylesheet reads it with one fallback: give it that fallback instead`,
      )
    }
  }
  return problems
}

const UNSET_KINDS = ["opt-in", "optional"]

export const fallbackProblems = (
  tokens: SpecToken[],
  sheets: { css: string; file: string }[],
) => {
  const byName = new Map(tokens.map((token) => [token.name, token]))
  const problems: string[] = []
  const { declares, fill } = localResolver(sheets)
  const localsOf = ({ override }: SpecToken): Record<string, string> => {
    if (!override || !("local" in override)) return {}
    const [name, ...value] = override.local.split(":")
    return { [name.trim()]: value.join(":").trim() }
  }
  const used = new Map(tokens.map(({ name }) => [name, new Set<string>()]))
  for (const token of tokens) {
    const at = `${specFile(token.section)}: ${token.name}`
    const exempt = token.override && "bareFallback" in token.override
    const bare = scanStylesheet(`:root { --x: ${token.fallback ?? ""}; }`)
      .reads.filter(
        (read) =>
          read.kind === "var" &&
          read.fallback === undefined &&
          UNSET_KINDS.includes(byName.get(read.token)?.kind ?? ""),
      )
      .map((read) => read.token)
    for (const name of exempt ? [] : bare) {
      problems.push(
        `${at} publishes a fallback that reads ${name} bare, but ${name} is ${byName.get(name)?.perComponent ? "an optional token with a default per component" : `an ${byName.get(name)?.kind} token`}, so a theme that leaves it unset gets no value there: publish the fallback the stylesheets read, or, where they read it bare too, say why in the entry's override, { bareFallback: true, reason }`,
      )
    }
    if (exempt && bare.length === 0) {
      problems.push(
        `${at} has a bareFallback override, but its fallback reads no unset token bare: remove the override`,
      )
    }
    for (const [local, value] of Object.entries(localsOf(token))) {
      if (!declares(local, value)) {
        problems.push(
          `${at} gives ${local}: ${value} in its override, which no component stylesheet declares: give the declaration of ${local} that its read sees`,
        )
      }
    }
  }
  for (const { css, file } of sheets) {
    const { declarations, reads } = scanStylesheet(css)
    for (const read of reads) {
      const token = byName.get(read.token)
      if (
        read.kind !== "var" ||
        read.fallback === undefined ||
        token?.read === undefined ||
        token.fallback === undefined ||
        tidy(token.read) === tidy(`var(${token.name}, ${token.fallback})`)
      ) {
        continue
      }
      const at = `${specFile(token.section)}: ${token.name}`
      const around = declarations.find(
        (declaration) =>
          declaration.start <= read.start && read.start < declaration.end,
      )
      const filled = fill(
        read.fallback,
        { file, rules: around?.rules ?? [] },
        localsOf(token),
        used.get(token.name),
      )
      if ("missing" in filled) {
        problems.push(
          `${file}:${read.line} reads ${read.call}, and neither a rule around it nor the root rule of a stylesheet for the same element declares ${filled.missing}, so ${at} can't check the fallback it publishes: name the declaration the read sees in the entry's override, { local: "${filled.missing}: <value>", reason }`,
        )
      } else if (tidy(filled.text) !== tidy(token.fallback)) {
        problems.push(
          `${at} publishes the fallback ${token.fallback}, but ${file}:${read.line} reads ${read.call}, which is ${filled.text} with its local tokens filled in: publish that`,
        )
      }
    }
  }
  for (const token of tokens) {
    for (const local of Object.keys(localsOf(token))) {
      if (!used.get(token.name)?.has(local)) {
        problems.push(
          `${specFile(token.section)}: ${token.name} gives ${local} in its override, but no read of it goes through ${local}: remove it`,
        )
      }
    }
  }
  return problems
}

export const renameProblems = (
  tokens: SpecToken[],
  renamed: Record<string, string>,
) => {
  const names = new Set(tokens.map(({ name }) => name))
  return Object.entries(renamed).flatMap(([from, to]) => [
    ...(names.has(from)
      ? [
          `src/tokens/renamed.ts: ${from} is a token again, so tokens.json can't mark it renamed to ${to}: remove the rename`,
        ]
      : []),
    ...(names.has(to)
      ? []
      : [
          `src/tokens/renamed.ts: ${from} is renamed to ${to}, which is no token: give the name it has now`,
        ]),
  ])
}

export const registrationProblems = (theme: string, tokens: CatalogToken[]) => {
  const switches = new Map(
    tokens
      .filter((token) => token.kind === "switch")
      .map((token) => [token.name, token]),
  )
  const problems: string[] = []
  const registered = new Set<string>()
  const { blocks, declarations } = scanStylesheet(theme)
  for (const { line, rules } of blocks) {
    const name = rules.at(-1)?.match(/^@property\s+(--[\w-]+)$/)?.[1]
    if (name === undefined) continue
    const at = `${THEME}:${line}`
    const token = switches.get(name)
    if (!token) {
      if (name.startsWith("--ui-")) {
        problems.push(
          `${at} registers ${name}, which is no switch in src/tokens/sections/: remove the @property rule, or make the entry a switch`,
        )
      }
      continue
    }
    registered.add(name)
    const descriptors = new Map(
      declarations
        .filter(
          (declaration) =>
            declaration.rules.length === rules.length &&
            declaration.rules.every((rule, index) => rule === rules[index]),
        )
        .map(({ property, value }) => [property, value]),
    )
    const syntax = `"${token.options?.join(" | ")}"`
    const wanted = [
      [
        "syntax",
        syntax,
        `its spec lists the options ${token.options?.join(", ")}, so a value outside them computes to what unset means`,
      ],
      [
        "inherits",
        "true",
        "the value a page or a .ui-scope sets reaches the components inside it",
      ],
      [
        "initial-value",
        token.value,
        "it is what a theme that leaves the switch unset gets",
      ],
    ]
    for (const [descriptor, value, why] of wanted) {
      const found = descriptors.get(descriptor)
      if (found === value) continue
      problems.push(
        `${at} registers ${name} with ${found === undefined ? `no ${descriptor}` : `${descriptor}: ${found}`}: write ${descriptor}: ${value}, since ${why}`,
      )
    }
  }
  for (const [name, token] of switches) {
    if (registered.has(name)) continue
    problems.push(
      `${THEME} has no @property rule for the switch ${name}: register it with syntax: "${token.options?.join(" | ")}", inherits: true and initial-value: ${token.value}, so a value outside its options computes to what unset means`,
    )
  }
  return problems
}

export const scaleProblems = (tokens: CatalogToken[]) => {
  const themed = tokens.filter(inTheme)
  const scaled = scaledTokens(themed)
  return themed.flatMap((token) => {
    const at = `${specFile(token.section)}: ${token.name}`
    const named = nameScale(token.name)
    const read = readsScale(token.value, scaled)
    if (token.unscaled !== undefined) {
      if (!named) {
        return [
          `${at} says why it follows neither --ui-density nor --ui-space-scale, but its name names neither a space nor the size of a part, so no theme expects it to: remove unscaled`,
        ]
      }
      return read
        ? [
            `${at} says why it follows neither --ui-density nor --ui-space-scale, but its default ${token.value} follows ${read}: remove unscaled`,
          ]
        : []
    }
    if (!named || read === named) return []
    const what = named === "--ui-space-scale" ? "a space" : "the size of a part"
    if (read) {
      return [
        `${at} names ${what}, so a theme expects it to follow ${named}, but its default ${token.value} follows ${read}: scale the default by ${named} instead`,
      ]
    }
    if (!absoluteLength(token.value)) return []
    return [
      `${at} names ${what}, so a theme expects it to follow ${named}, but its default ${token.value} is an absolute length that doesn't: scale the default by ${named}, make it relative to the text, or say in the entry's unscaled why it follows neither`,
    ]
  })
}

export const EXPORT = "packages/opui/tokens/default.resolver.json"

const LITERAL = /^(-?\d*\.?\d+)(px|rem)?$/

const literalValue = (value: string, type: string) => {
  const [, number, unit] = LITERAL.exec(tidy(value)) ?? []
  if (number === undefined) return undefined
  if (type === "number") return unit === undefined ? Number(number) : undefined
  if (type !== "dimension" || (unit === undefined && Number(number) !== 0)) {
    return undefined
  }
  return { unit: "px", value: Number(number) * (unit === "rem" ? 16 : 1) }
}

const sameValue = (a: unknown, b: unknown) =>
  typeof a === "number" && typeof b === "number"
    ? Math.abs(a - b) < 0.001
    : JSON.stringify(a) === JSON.stringify(b)

export const exportProblems = (
  tokens: CatalogToken[],
  exported: ReturnType<typeof exportedTokens>,
  version: string,
) => {
  if (!exported) return []
  const stale: string[] = []
  if (exported.version !== version || exported.format !== TOKEN_FORMAT) {
    stale.push(
      `it holds version ${exported.version} at format ${exported.format}, not ${version} at format ${TOKEN_FORMAT}`,
    )
  }
  const themed = tokens.filter((token) => token.kind !== "local")
  const paths = new Map(themed.map((token) => [tokenPath(token.name), token]))
  const names = new Set(themed.map((token) => token.name))
  const missing = themed.filter(
    (token) =>
      !exported.values.has(tokenPath(token.name)) &&
      !exported.omitted.has(token.name),
  )
  if (missing.length > 0) {
    stale.push(
      `it neither exports nor leaves out ${missing.map(({ name }) => name).join(", ")}`,
    )
  }
  const unknown = [
    ...[...exported.values]
      .filter(([path, token]) => !paths.has(path) && !token.$deprecated)
      .map(([path]) => path),
    ...[...exported.omitted].filter((name) => !names.has(name)),
  ]
  if (unknown.length > 0) {
    stale.push(`it lists ${unknown.join(", ")}, which no token is`)
  }
  const changed = [...exported.values].flatMap(([path, { $type, $value }]) => {
    const token = paths.get(path)
    if (!token) return []
    if (token.type !== $type) return [`${token.name} (a ${$type})`]
    const literal = token.optional
      ? undefined
      : literalValue(token.value, $type)
    return literal !== undefined && !sameValue(literal, $value)
      ? [`${token.name} (${JSON.stringify($value)})`]
      : []
  })
  if (changed.length > 0) {
    stale.push(`it gives another type or value to ${changed.join(", ")}`)
  }
  return stale.length > 0
    ? [
        `${EXPORT} is stale: ${stale.join("; ")}. Run pnpm build-token-export, which exports the themes again and writes tokens.json from them`,
      ]
    : []
}

export const exportDescriptionProblems = (
  tokens: CatalogToken[],
  exports: { file: string; resolver: unknown }[],
) => {
  const descriptions = new Map(
    tokens.map((token) => [tokenPath(token.name), token.description]),
  )
  return exports.flatMap(({ file, resolver }) => {
    const stale = [...(exportedTokens(resolver)?.values ?? [])]
      .filter(
        ([path, token]) =>
          descriptions.has(path) &&
          token.$description !== descriptions.get(path),
      )
      .map(([path]) => `--${path}`)
      .toSorted()
    return stale.length > 0
      ? [
          `${file} is stale: it describes ${listed(stale)} in other words than the token catalog. Run pnpm build-token-export, which exports the themes again with the catalog's descriptions`,
        ]
      : []
  })
}

export const exportedTokens = (resolver: unknown) => {
  if (!resolver) return undefined
  const { sets } = resolver as {
    sets: {
      base: {
        $extensions: Record<
          string,
          {
            format: number
            omitted: Record<string, { tokens: string[] }>
            version: string
          }
        >
        sources: Record<string, DtcgToken>[]
      }
    }
  }
  const { format, omitted, version } = sets.base.$extensions[VENDOR]
  return {
    format,
    omitted: new Set(Object.values(omitted).flatMap(({ tokens }) => tokens)),
    values: new Map(Object.entries(sets.base.sources[0])),
    version,
  }
}

const sheetName = (file: string) =>
  file.replace(/^.*\//, "").replace(/\.css$/, "")

const listed = (items: string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
    : (items[0] ?? "")

const mostOf = (items: string[]) =>
  [...Map.groupBy(items, (item) => item)].toSorted(
    ([, a], [, b]) => b.length - a.length,
  )[0]?.[0]

export const tierProblems = ({
  components,
  sections,
  sheets,
  themes,
  tokens,
}: {
  components: { name: string; page: string; stylesheets: string[] }[]
  sections: TokenSection[]
  sheets: { css: string; file: string }[]
  themes: string[]
  tokens: SpecToken[]
}) => {
  const themed = tokens.filter(inTheme)
  const byName = new Map(themed.map((token) => [token.name, token]))
  const reads = new Map<string, Map<string, string>>()
  for (const { css, file } of sheets) {
    const sheet = sheetName(file)
    for (const { line, token } of scanStylesheet(css).reads) {
      const at = reads.get(token) ?? new Map<string, string>()
      if (!at.has(sheet)) at.set(sheet, `${file}:${line}`)
      reads.set(token, at)
    }
  }
  const readers = new Map<string, Set<string>>()
  const link = (from: string, value: string) => {
    for (const name of value.match(/--ui-[\w-]+/g) ?? []) {
      if (name !== from) {
        readers.set(name, (readers.get(name) ?? new Set()).add(from))
      }
    }
  }
  for (const css of themes) {
    for (const { property, value } of scanStylesheet(css).declarations) {
      if (property.startsWith("--ui-")) link(property, value)
    }
  }
  for (const token of themed) {
    if (token.fallback !== undefined) link(token.name, token.fallback)
  }
  const sheetsOf = (name: string, seen = new Set([name])) => {
    const found = new Set(reads.get(name)?.keys())
    for (const by of readers.get(name) ?? []) {
      if (seen.has(by)) continue
      seen.add(by)
      for (const sheet of sheetsOf(by, seen)) found.add(sheet)
    }
    return found
  }
  const pages = new Map<string, Set<string>>()
  for (const { page, stylesheets } of components) {
    for (const sheet of stylesheets) {
      pages.set(sheet, (pages.get(sheet) ?? new Set()).add(page))
    }
  }
  const pagesOf = (sheets: Iterable<string>) =>
    new Set([...sheets].flatMap((sheet) => [...(pages.get(sheet) ?? [sheet])]))
  const homes = new Map(
    components.map((component) => [component.name, component.stylesheets]),
  )
  const sectionOf = new Map(sections.map((section) => [section.key, section]))
  const files = (sheets: Iterable<string>) =>
    listed([...sheets].toSorted().map((sheet) => `${sheet}.css`))
  const problems: string[] = []
  const explained = new Set<string>()

  const families = Map.groupBy(
    themed.filter((token) => token.tier === "global"),
    (token) => parseTokenName(token.name)?.family ?? token.name,
  )
  for (const members of families.values()) {
    const read = new Set(members.flatMap((token) => [...sheetsOf(token.name)]))
    if (pagesOf(read).size !== 1) continue
    for (const token of members) explained.add(token.name)
    const left = members.filter((token) => token.tierReason === undefined)
    if (left.length === 0) continue
    const [them, they, stay] =
      left.length > 1 ? ["them", "they", "stay"] : ["it", "it", "stays"]
    problems.push(
      `${specFile(left[0]!.section)}: ${listed(left.map((token) => token.name))} ${left.length > 1 ? "are global tokens" : "is a global token"}, but only ${files(read)}, which one component uses, read${read.size > 1 ? "" : "s"} ${them}: give ${them} the tier component, or say in tierReason why ${they} ${stay} global`,
    )
  }

  const steps = Map.groupBy(
    themed,
    (token) => sizeFamily(token.name)?.[0] ?? token.name,
  )
  for (const [stem, members] of steps) {
    const tier =
      byName.get(stem)?.tier ?? mostOf(members.map((token) => token.tier))
    for (const token of members) {
      if (token.tier === tier) continue
      explained.add(token.name)
      if (token.tierReason !== undefined) continue
      problems.push(
        `${specFile(token.section)}: ${token.name} is a ${token.tier} token, but the other steps of ${stem} are ${tier}: give it their tier, or say in tierReason why it differs`,
      )
    }
  }

  const used = new Set<string>()
  for (const token of themed) {
    if (token.tier === "scale") {
      for (const at of reads.get(token.name)?.values() ?? []) {
        problems.push(
          `${at} reads ${token.name}, a scale token, which no component reads: read a global token, or make it global`,
        )
      }
    }
    if (token.tier !== "component") continue
    const read = reads.get(token.name) ?? new Map<string, string>()
    const parsed = parseTokenName(token.name)
    if (parsed?.kind !== "component") {
      if (pagesOf(read.keys()).size > 1) {
        problems.push(
          `${specFile(token.section)}: ${token.name} is a component token, but ${files(read.keys())}, which several components use, read it: make it global`,
        )
      }
      continue
    }
    const owners = parsed.components ?? []
    const home = new Set(
      owners.flatMap((owner) => homes.get(owner) ?? [kebab(owner)]),
    )
    for (const [sheet, at] of read) {
      if (home.has(sheet)) continue
      if (sectionOf.get(token.section)?.readBy?.[sheet] !== undefined) {
        used.add(`${token.section} ${sheet}`)
        continue
      }
      problems.push(
        `${at} reads ${token.name}, a component token of ${listed(owners)}: make it global, or list ${sheet} in the readBy of ${specFile(token.section)} with the reason another component reads it`,
      )
    }
  }
  for (const section of sections) {
    for (const sheet of Object.keys(section.readBy ?? {})) {
      if (used.has(`${section.key} ${sheet}`)) continue
      problems.push(
        `${specFile(section.key)}: readBy lists ${sheet}, but ${sheet}.css reads none of the section's component tokens from outside their components: drop the entry`,
      )
    }
  }
  for (const token of themed) {
    if (token.tierReason === undefined || explained.has(token.name)) continue
    problems.push(
      `${specFile(token.section)}: ${token.name} says why its tier differs, but its readers and its steps agree with it: remove tierReason`,
    )
  }
  return problems
}
