import { execFileSync, spawnSync } from "node:child_process"
import {
  appendFileSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const REPO = fileURLToPath(new URL("..", import.meta.url))
const DIR = join(REPO, "tests/ts7")
export const KNOWN = "tests/ts7/known-errors.json"
const PROJECTS = [
  ["-p", "tests/ts7/tsconfig.json", "--runExternalCode"],
  ["-p", "tsconfig.solid.json"],
]
const TOOLS = [
  "typescript",
  "@astrojs/ts-content-mapper",
  "@sveltejs/ts-content-mapper",
  "@vue/content-mapper",
]

export const parseErrors = (output) =>
  output.split("\n").flatMap((line) => {
    const match = /^(?:(.+)\((\d+),\d+\): )?error (TS\d+): (.*)$/.exec(line)
    if (!match) return []
    const [, file = "", row, code, message] = match
    return [{ code, file, line: Number(row ?? 0), message: message.trim() }]
  })

export const keyed = (errors) => {
  const files = Object.groupBy(errors, ({ file }) => file)
  return Object.fromEntries(
    Object.keys(files)
      .sort()
      .map((file) => [
        file,
        files[file].map(({ code, message }) => `${code}: ${message}`).sort(),
      ]),
  )
}

export const compare = (errors, known) => {
  const left = Object.fromEntries(
    Object.entries(known).map(([file, messages]) => [file, [...messages]]),
  )
  const added = errors
    .filter(({ code, file, message }) => {
      const messages = left[file] ?? []
      const index = messages.indexOf(`${code}: ${message}`)
      if (index === -1) return true
      messages.splice(index, 1)
      return false
    })
    .map(
      ({ code, file, line, message }) =>
        `${file ? `${file}(${line}): ` : ""}${code}: ${message}`,
    )
  const stale = Object.entries(left).flatMap(([file, messages]) =>
    messages.map((message) => `${file ? `${file}: ` : ""}${message}`),
  )
  return { added, stale }
}

export const problems = ({ added, stale }) => [
  ...(added.length
    ? [
        `TypeScript 7 reports ${added.length} error(s) that ${KNOWN} doesn't list. Fix the code so TypeScript 6 and 7 both accept it, or, when the fix has to wait, add a TODO.md item for it and run node scripts/ts7.mjs --write:\n${added.join("\n")}`,
      ]
    : []),
  ...(stale.length
    ? [
        `${KNOWN} lists ${stale.length} error(s) TypeScript 7 no longer reports: run node scripts/ts7.mjs --write to remove them, and close the TODO.md item that waited on them:\n${stale.join("\n")}`,
      ]
    : []),
]

const typecheck = () =>
  PROJECTS.flatMap((args) => {
    const result = spawnSync(
      join(DIR, "node_modules/.bin/tsc"),
      ["--noEmit", "--pretty", "false", ...args],
      { cwd: REPO, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
    )
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`
    const errors = parseErrors(output)
    if (result.status !== 0 && errors.length === 0) {
      console.error(output || result.error?.message)
      throw new Error(`tsc ${args.join(" ")} failed without reporting errors`)
    }
    return errors
  })

const version = (name) =>
  JSON.parse(
    readFileSync(join(DIR, "node_modules", name, "package.json"), "utf8"),
  ).version

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  execFileSync("pnpm", ["install", "--frozen-lockfile"], {
    cwd: DIR,
    stdio: "inherit",
  })
  const errors = typecheck()
  const path = join(REPO, KNOWN)
  if (process.argv.includes("--write")) {
    writeFileSync(path, `${JSON.stringify(keyed(errors), null, 2)}\n`)
  }
  const known = JSON.parse(readFileSync(path, "utf8"))
  const found = problems(compare(errors, known))
  const count = Object.values(known).flat().length
  const report = [
    `${TOOLS.map((name) => `${name} ${version(name)}`).join(", ")}`,
    `${errors.length} error(s), ${count} listed in ${KNOWN}`,
    ...found,
  ].join("\n\n")
  console.log(report)
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `## TypeScript 7\n\n\`\`\`\n${report}\n\`\`\`\n`,
    )
  }
  if (found.length) process.exitCode = 1
}
