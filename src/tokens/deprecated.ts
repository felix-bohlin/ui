import {
  blankComments,
  calls,
  scanStylesheet,
  varOf,
} from "../../packages/opui/bin/stylesheet.mjs"
import type { SpecToken } from "./catalog.ts"

export type DeprecatedToken = { removeIn: string; since: string; to: string }

const RENAMED = "src/tokens/renamed.ts"
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-[\w.-]+)?$/

export const deprecationNote = ({ removeIn, to }: DeprecatedToken) =>
  `Renamed to ${to}. The old name works until ${removeIn}.`

const breaks = (text: string) => text.replaceAll(/[^\n]/g, "")

const head = (call: string, token: string) =>
  new RegExp(`^var\\(\\s*${token}\\s*(,|\\))`).exec(call)

export const withoutShims = (
  css: string,
  deprecated: Record<string, DeprecatedToken>,
) => {
  if (Object.keys(deprecated).length === 0) return css
  const found = calls(blankComments(css), ["var"])
  const at = new Map(found.map(({ call, start }) => [start, call]))
  const { declarations } = scanStylesheet(css)
  const edits = Object.entries(deprecated).flatMap(([from, { to }]) => [
    ...found.flatMap(({ call, start }) => {
      const outer = new RegExp(`^var\\(\\s*${to}\\s*(,\\s*)`).exec(call)
      const inner = outer && at.get(start + outer[0].length)
      const read = inner && head(inner, from)
      if (!outer || !inner || !read) return []
      const begin = start + outer[0].length
      return read[1] === ","
        ? [
            {
              end: begin + inner.length,
              start: begin,
              text: `${breaks(read[0])}${css.slice(begin + read[0].length, begin + inner.length - 1)}`,
            },
          ]
        : [
            {
              end: begin + inner.length,
              start: begin - outer[1].length,
              text: breaks(
                css.slice(begin - outer[1].length, begin + inner.length),
              ),
            },
          ]
    }),
    ...declarations
      .filter(({ property }) => property === to)
      .flatMap(({ end, start }) => {
        const shim = found.find(
          (call) =>
            call.start > start &&
            call.start < end &&
            new RegExp(`^${to}\\s*:\\s*$`).test(css.slice(start, call.start)),
        )
        const read = shim && head(shim.call, from)
        if (!shim || !read || read[1] !== ",") return []
        return [
          {
            end: shim.start + shim.call.length,
            start: shim.start,
            text: `${breaks(read[0])}${css.slice(shim.start + read[0].length, shim.start + shim.call.length - 1)}`,
          },
        ]
      }),
  ])
  return edits
    .toSorted((a, b) => b.start - a.start)
    .reduce(
      (text, edit) =>
        `${text.slice(0, edit.start)}${edit.text}${text.slice(edit.end)}`,
      css,
    )
}

const reached = (version: string, removeIn: string) => {
  const [, ...have] = VERSION.exec(version) ?? []
  const [, ...need] = VERSION.exec(removeIn) ?? []
  const at = have.findIndex((part, index) => part !== need[index])
  return at === -1 || Number(have[at]) > Number(need[at])
}

export const deprecationProblems = ({
  declared,
  deprecated,
  names,
  renamed,
  sheets,
  sources,
  version,
}: {
  declared: Set<string>
  deprecated: Record<string, DeprecatedToken>
  names: Set<string>
  renamed: Record<string, string>
  sheets: { css: string; file: string }[]
  sources: { css: string; file: string }[]
  version: string
}) => {
  if (Object.keys(deprecated).length === 0) return []
  const files = [
    ...sources,
    ...sheets.filter(({ file }) => !sources.some((it) => it.file === file)),
  ].map(({ css, file }) => ({
    file,
    plain: scanStylesheet(withoutShims(css, deprecated)),
    sheet: scanStylesheet(css),
    source: sources.some((it) => it.file === file),
  }))
  return Object.entries(deprecated).flatMap(([from, token]) => {
    const { removeIn, since, to } = token
    const at = `${RENAMED}: ${from}`
    const keeps = `so a theme that sets ${from} keeps working until ${removeIn}`
    const problems: string[] = []
    if (names.has(from)) {
      problems.push(
        `${at} is a token again, so tokens.json can't mark it deprecated in favor of ${to}: remove the deprecation`,
      )
    }
    if (!names.has(to)) {
      problems.push(
        `${at} is deprecated in favor of ${to}, which is no token: give the name it has now`,
      )
    }
    if (from in renamed) {
      problems.push(
        `${at} is both renamed and deprecated: keep the deprecation until ${removeIn}, then only the rename`,
      )
    }
    const major = VERSION.exec(since)?.[1]
    if (
      major === undefined ||
      since.includes("-") ||
      removeIn !== `${Number(major) + 1}.0.0`
    ) {
      problems.push(
        `${at} is deprecated since ${since} and removed in ${removeIn}, but a deprecated name works until the next major: give since the release that deprecates it and removeIn the major after it, like 6.1.0 and 7.0.0`,
      )
    } else if (reached(version, removeIn)) {
      problems.push(
        `${at} is deprecated until ${removeIn}, and the package is at ${version}: turn it into a renamed entry in RENAMED_TOKENS, drop the var(${from}, …) fallbacks from theme.base.css and the stylesheets, and name ${from} in a Breaking entry of packages/opui/CHANGELOG.md`,
      )
    }
    for (const { file, plain, sheet, source } of files) {
      if (declared.has(to) && source) {
        for (const { line, property, value } of sheet.declarations) {
          const read = varOf(value)
          if (
            property !== to ||
            (read?.token === from && read.fallback !== undefined)
          ) {
            continue
          }
          problems.push(
            `${file}:${line} declares ${to}: ${value}, but ${from} is its deprecated name: declare ${to}: var(${from}, ${value}), ${keeps}`,
          )
        }
      }
      for (const read of sheet.reads) {
        if (read.token !== to) continue
        if (read.kind === "style") {
          problems.push(
            `${file}:${read.line} queries ${to} with style(), which doesn't see a theme that sets ${from}, its deprecated name: a token a style query reads keeps its name until the next major, which renames it in RENAMED_TOKENS`,
          )
        } else if (!declared.has(to) && read.chain[0] !== from) {
          problems.push(
            `${file}:${read.line} reads ${read.call}, but ${from} is the deprecated name of ${to}: read var(${to}, var(${from}${read.fallback === undefined ? "" : `, ${read.fallback}`})), ${keeps}`,
          )
        }
      }
      for (const { line } of [
        ...plain.reads.filter((read) => read.token === from),
        ...plain.declarations.filter(({ property }) => property === from),
      ]) {
        problems.push(
          `${file}:${line} uses ${from}, the deprecated name of ${to}, outside the fallback that keeps it working: use ${to}`,
        )
      }
    }
    return problems
  })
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
