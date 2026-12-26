import { scanStylesheet, tidy } from "../../../packages/opui/bin/stylesheet.mjs"
import type { SpecToken } from "../catalog.ts"
import { localResolver } from "../local-defaults.ts"
import { sectionFile } from "../sections.ts"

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
    const { declarations, reads } = scanStylesheet(css)
    for (const found of reads) {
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
    for (const { line, property } of declarations) {
      if (property.startsWith("--ui-") && !byName.has(property)) {
        problems.push(
          `${file}:${line} sets ${property}, which no token spec lists, so nothing reads what it sets: set a token of src/tokens/sections/, or add it there`,
        )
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
    const at = `${sectionFile(token.section)}: ${token.name}`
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
      const at = `${sectionFile(token.section)}: ${token.name}`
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
          `${sectionFile(token.section)}: ${token.name} gives ${local} in its override, but no read of it goes through ${local}: remove it`,
        )
      }
    }
  }
  return problems
}
