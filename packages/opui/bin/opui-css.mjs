#!/usr/bin/env node
import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const packageDir = fileURLToPath(new URL("..", import.meta.url))
const { version } = JSON.parse(
  readFileSync(path.join(packageDir, "package.json"), "utf8"),
)

const USAGE = `opui-css ${version}

Usage: npx opui-css skill [--dir <path>] [--force]
       npx opui-css check <file or folder>... [--base <file>] [--exceptions <file>]

Commands:
  skill                Copy the opui agent skill into .claude/skills/opui
  check                Check the fields in HTML files and the theme in CSS files,
                       and in the .html and .css files of a folder

Options:
  --base <file>        Compare each theme with the theme it builds on, such as an example theme
  --dir <path>         Copy the skill into <path>/opui instead, for another agent's skills folder
  --exceptions <file>  Skip the theme problems a JSON file lists by rule and token, with the reason
  --force              Replace an existing copy of the skill
  --help               Show this help`

const fail = (message) => {
  if (message) console.error(`${message}\n`)
  console.error(USAGE)
  process.exit(1)
}

let parsed
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: {
      base: { type: "string" },
      dir: { type: "string" },
      exceptions: { type: "string" },
      force: { type: "boolean" },
      help: { short: "h", type: "boolean" },
    },
  })
} catch (error) {
  fail(error.message)
}

const { positionals, values } = parsed
if (values.help) fail()
if (positionals.length === 0) fail("Missing a command.")

const shownPath = (target) => {
  const relative = path.relative(process.cwd(), target)
  return relative && !relative.startsWith("..") ? relative : target
}

const checkedFiles = (target) =>
  statSync(target).isDirectory()
    ? readdirSync(target, { recursive: true })
        .map(String)
        .filter(
          (file) =>
            (file.endsWith(".html") || file.endsWith(".css")) &&
            !file
              .split(path.sep)
              .some((part) => part === "node_modules" || part.startsWith(".")),
        )
        .map((file) => path.join(target, file))
    : [target]

if (positionals[0] === "check") {
  if (values.dir !== undefined || values.force) {
    fail("--dir and --force are options of skill.")
  }
  if (positionals.length === 1) fail("Missing a file or folder to check.")
  const missing = positionals.slice(1).filter((target) => !existsSync(target))
  if (missing.length > 0) fail(`Not found: ${missing.join(", ")}`)
  const files = [
    ...new Set(
      positionals
        .slice(1)
        .flatMap((target) => checkedFiles(path.resolve(target))),
    ),
  ].toSorted()
  const stylesheets = files.filter((file) => file.endsWith(".css"))
  const pages = files.filter((file) => !file.endsWith(".css"))
  const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`
  let exceptions = {}
  const exceptionsFile =
    values.exceptions === undefined
      ? undefined
      : path.resolve(values.exceptions)
  if (exceptionsFile !== undefined) {
    try {
      exceptions = JSON.parse(readFileSync(exceptionsFile, "utf8"))
    } catch (error) {
      console.error(
        `${shownPath(exceptionsFile)}: ${error.code === "ENOENT" ? "not found" : `no JSON: ${error.message}`}`,
      )
      process.exit(1)
    }
    const { exceptionProblems } = await import("./theme-rules.mjs")
    const invalid = exceptionProblems(exceptions)
    if (invalid.length > 0) {
      for (const message of invalid) {
        console.error(`${shownPath(exceptionsFile)}: ${message}`)
      }
      process.exit(1)
    }
  }
  const baseFile =
    values.base === undefined ? undefined : path.resolve(values.base)
  let base
  if (baseFile !== undefined) {
    try {
      base = readFileSync(baseFile, "utf8")
    } catch (error) {
      console.error(
        `${shownPath(baseFile)}: ${error.code === "ENOENT" ? "not found" : error.message}`,
      )
      process.exit(1)
    }
  }
  const { checkHtml, checkTheme } = await import("./check.mjs")
  if (pages.length > 0 || stylesheets.length === 0) {
    try {
      checkHtml("")
    } catch (error) {
      if (
        error?.code !== "ERR_MODULE_NOT_FOUND" ||
        !/parse5/.test(error.message)
      ) {
        throw error
      }
      console.error(
        "The check reads HTML with parse5. Install it with npm install --save-dev parse5, then run the command again.",
      )
      process.exit(1)
    }
  }
  let fields = 0
  let tokens = 0
  let problems = 0
  let warnings = 0
  const excepted = new Set()
  const rules = new Map()
  for (const file of files) {
    const css = file.endsWith(".css")
    const result = css
      ? checkTheme(readFileSync(file, "utf8"), {
          base: file === baseFile ? undefined : base,
          exceptions,
        })
      : checkHtml(readFileSync(file, "utf8"))
    if (css) {
      tokens += result.tokens
      for (const { rule, token } of result.excepted) {
        excepted.add(`${rule} ${token}`)
      }
    } else fields += result.fields
    for (const { line, message, rule, severity, url } of result.problems) {
      if (severity === "warning") warnings++
      else problems++
      if (rule) rules.set(rule, url)
      console.error(
        `${shownPath(file)}:${line}: ${severity === "warning" ? "warning: " : ""}${message}${rule ? ` [${rule}]` : ""}`,
      )
    }
  }
  if (exceptionsFile !== undefined && stylesheets.length > 0) {
    for (const [rule, set] of Object.entries(exceptions)) {
      for (const token of Object.keys(set)) {
        if (excepted.has(`${rule} ${token}`)) continue
        warnings++
        console.error(
          `${shownPath(exceptionsFile)}: warning: ${rule} excepts ${token}, which no checked stylesheet needs. Remove it.`,
        )
      }
    }
  }
  if (rules.size > 0) {
    console.error(
      `\n${[...rules]
        .toSorted(([a], [b]) => a.localeCompare(b))
        .map(([rule, url]) => `${rule}: ${url}`)
        .join("\n")}`,
    )
  }
  const checked = [
    pages.length > 0 || stylesheets.length === 0
      ? `${plural(fields, "field", "fields")} in ${plural(pages.length, "file", "files")}`
      : undefined,
    stylesheets.length > 0
      ? `${plural(tokens, "token", "tokens")} in ${plural(stylesheets.length, "stylesheet", "stylesheets")}`
      : undefined,
  ].filter(Boolean)
  const counted = [
    problems > 0 ? plural(problems, "problem", "problems") : undefined,
    warnings > 0 ? plural(warnings, "warning", "warnings") : undefined,
  ].filter(Boolean)
  if (counted.length > 0) {
    console.error(`\n${counted.join(" and ")} in ${checked.join(" and ")}.`)
  }
  if (problems > 0) process.exit(1)
  if (pages.length > 0 || stylesheets.length === 0) {
    console.log(
      fields > 0
        ? `Checked ${checked[0]}: each one follows its control's id.`
        : `Found no fields in ${plural(pages.length, "file", "files")}. A page that renders in the browser has no fields in its HTML file: save the rendered page, document.documentElement.outerHTML, to a file and check that.`,
    )
  }
  if (stylesheets.length > 0) {
    console.log(
      tokens > 0
        ? `Checked ${checked.at(-1)}: no errors${warnings > 0 ? `, and the ${plural(warnings, "warning", "warnings")} above` : ""}.`
        : `Found no --ui- tokens in ${plural(stylesheets.length, "stylesheet", "stylesheets")}.`,
    )
  }
  process.exit(0)
}

if (positionals[0] !== "skill" || positionals.length > 1) {
  fail(`Unknown command: ${positionals.join(" ")}`)
}

const checkOptions = ["base", "exceptions"].filter(
  (name) => values[name] !== undefined,
)
if (checkOptions.length > 0) {
  fail(
    `${checkOptions.map((name) => `--${name}`).join(" and ")} ${checkOptions.length > 1 ? "are options" : "is an option"} of check.`,
  )
}

const source = path.join(packageDir, "skills", "opui")
const target = path.resolve(
  values.dir ?? path.join(".claude", "skills"),
  "opui",
)
const shown = shownPath(target)

if (existsSync(target) && !values.force) {
  console.error(
    `${shown} already exists. Run the command again with --force to replace it.`,
  )
  process.exit(1)
}

rmSync(target, { force: true, recursive: true })
cpSync(source, target, { recursive: true })
console.log(`Copied the opui skill from opui-css ${version} to ${shown}`)
