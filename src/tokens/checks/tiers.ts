import { scanStylesheet } from "../../../packages/opui/bin/stylesheet.mjs"
import { both } from "../../../packages/opui/bin/theme-rules.mjs"
import { kebab } from "../../utils/kebab.ts"
import { inTheme, type SpecToken } from "../catalog.ts"
import { sectionFile } from "../sections.ts"
import type { TokenSection } from "../spec.ts"
import { parseTokenName, sizeFamily } from "../token-names.ts"

const sheetName = (file: string) =>
  file.replace(/^.*\//, "").replace(/\.css$/, "")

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
    both([...sheets].toSorted().map((sheet) => `${sheet}.css`))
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
      `${sectionFile(left[0]!.section)}: ${both(left.map((token) => token.name))} ${left.length > 1 ? "are global tokens" : "is a global token"}, but only ${files(read)}, which one component uses, read${read.size > 1 ? "" : "s"} ${them}: give ${them} the tier component, or say in tierReason why ${they} ${stay} global`,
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
        `${sectionFile(token.section)}: ${token.name} is a ${token.tier} token, but the other steps of ${stem} are ${tier}: give it their tier, or say in tierReason why it differs`,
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
          `${sectionFile(token.section)}: ${token.name} is a component token, but ${files(read.keys())}, which several components use, read it: make it global`,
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
        `${at} reads ${token.name}, a component token of ${both(owners)}: make it global, or list ${sheet} in the readBy of ${sectionFile(token.section)} with the reason another component reads it`,
      )
    }
  }
  for (const section of sections) {
    for (const sheet of Object.keys(section.readBy ?? {})) {
      if (used.has(`${section.key} ${sheet}`)) continue
      problems.push(
        `${sectionFile(section.key)}: readBy lists ${sheet}, but ${sheet}.css reads none of the section's component tokens from outside their components: drop the entry`,
      )
    }
  }
  for (const token of themed) {
    if (token.tierReason === undefined || explained.has(token.name)) continue
    problems.push(
      `${sectionFile(token.section)}: ${token.name} says why its tier differs, but its readers and its steps agree with it: remove tierReason`,
    )
  }
  return problems
}
