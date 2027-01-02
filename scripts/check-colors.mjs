import { execFileSync } from "node:child_process"
import { readFileSync, realpathSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { unreleasedPart } from "../src/utils/changelog-file.ts"
import { astroSourceOf } from "./example-targets.mjs"

const root =
  process.env.OPUI_ROOT ?? fileURLToPath(new URL("..", import.meta.url))

const { browser = [], files } = JSON.parse(
  readFileSync(join(root, "scripts/generated-files.json"), "utf-8"),
)

const GENERATED = [...browser, ...files]

const SKIPPED = ["TODO.md", "tests"]

const CODE = /\.(?:cjs|css|js|json|mjs|svg|ts|tsx)$/
const MARKUP = /\.(?:astro|html|svelte|vue)$/
const MARKDOWN = /\.mdx?$/

const COLOR =
  /(?<![\w&#./[\\-])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])|\b(?:hsla?|hwb|lab|lch|rgba?)\((?!\s*\))/gi

const blank = (text) => text.replace(/[^\n]/g, " ")

const withoutComments = (text) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/(?<![:"'`\w/\\])\/\/[^\n]*/g, blank)

const keep = (text, patterns) => {
  const kept = Array.from(text, (char) => (char === "\n" ? "\n" : " "))
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      for (let index = 0; index < match[0].length; index++) {
        kept[match.index + index] = text[match.index + index]
      }
    }
  }
  return kept.join("")
}

const MARKUP_PARTS = [
  /^---\n[\s\S]*?\n---/g,
  /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
  /\sstyle=(?:"[^"]*"|'[^']*'|\{[^}]*\})/gi,
  /\s(?:bgcolor|color|fill|flood-color|lighting-color|stop-color|stroke)=(?:"[^"]*"|'[^']*'|\{[^}]*\})/gi,
]

const MARKDOWN_PARTS = [/```[\s\S]*?```/g, /`[^`\n]+`/g]

const unreleased = (file, text) =>
  file.endsWith("CHANGELOG.md") ? unreleasedPart(text) : text

const checked = (file, text) => {
  if (CODE.test(file)) return withoutComments(text)
  if (MARKUP.test(file)) return keep(withoutComments(text), MARKUP_PARTS)
  if (MARKDOWN.test(file)) {
    return keep(
      unreleased(file, text).replace(/<!--[\s\S]*?-->/g, blank),
      MARKDOWN_PARTS,
    )
  }
  return null
}

const exists = (file) => {
  try {
    return readFileSync(join(root, file), "utf8")
  } catch {
    return undefined
  }
}

export const FIX = "Write every color as oklch()."

export const colorProblems = (file, text) => {
  if (
    [...GENERATED, ...SKIPPED].some(
      (path) => file === path || file.startsWith(`${path}/`),
    )
  ) {
    return []
  }
  if (astroSourceOf(file, exists)) return []
  const source = checked(file, text)
  if (source === null) return []
  return [...source.matchAll(COLOR)].map((match) => {
    const line = source.slice(0, match.index).split("\n").length
    const found = match[0].endsWith("(") ? `${match[0]}...)` : match[0]
    return `${file}:${line}: ${found}`
  })
}

const main = () => {
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { cwd: root, encoding: "utf8" },
  )
    .split("\n")
    .filter(Boolean)

  const problems = files.flatMap((file) => {
    let text
    try {
      text = readFileSync(join(root, file), "utf8")
    } catch {
      return []
    }
    return colorProblems(file, text)
  })

  if (problems.length > 0) {
    console.error(problems.join("\n"))
    console.error(`\n${problems.length} color(s) not in OKLCH. ${FIX}`)
    process.exit(1)
  }

  console.log("Every color is OKLCH.")
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main()
}
