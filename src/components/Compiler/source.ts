import { readFileSync } from "node:fs"

export type Marker = string | { all?: boolean; end?: string; start: string }

export const read = (path: string) => readFileSync(path, "utf8")

const lineAt = (source: string, offset: number) =>
  source.slice(0, offset).split("\n").length

export const linesOf = (
  owner: string,
  file: string,
  source: string,
  marker: Marker,
) => {
  const {
    all = false,
    end,
    start,
  } = typeof marker === "string" ? { start: marker } : marker
  const fail = (what: string): never => {
    throw new Error(`${owner}: ${file} no longer has ${what}`)
  }
  if (all) {
    const lines = source
      .split("\n")
      .flatMap((line, index) => (line.includes(start) ? [index + 1] : []))
    return lines.length > 0 ? lines : fail(JSON.stringify(start))
  }
  const from = source.indexOf(start)
  if (from === -1) fail(JSON.stringify(start))
  const to = end === undefined ? from : source.indexOf(end, from)
  if (to === -1) {
    fail(`${JSON.stringify(end)} after ${JSON.stringify(start)}`)
  }
  const first = lineAt(source, from)
  return Array.from(
    { length: lineAt(source, to) - first + 1 },
    (_, index) => first + index,
  )
}
