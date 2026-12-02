import { readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import postcss from "postcss"
import {
  componentSlug,
  resolveTokens,
  TOKEN_SPEC_APIS,
} from "../src/component-api/tokens.ts"

const root = fileURLToPath(new URL("..", import.meta.url))
export const THEME = "packages/opui/css/theme.css"
const STYLESHEET_DIRS = [
  "packages/opui/css/compat",
  "packages/opui/css/components",
]

const escape = (text) => text.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")

export const withThemeSection = (css, title, tokens) => {
  const header = new RegExp(
    `^( *)/\\* ${escape(title)} \\*/\\n(?:\\1/\\* --ui-[^\\n]*\\*/\\n)*`,
    "gm",
  )
  const found = css.match(header) ?? []
  if (found.length !== 1) {
    throw new Error(
      `${THEME} has ${found.length} "/* ${title} */" sections followed by optional tokens; scripts/build-tokens.mjs writes the ${title} tokens under exactly one`,
    )
  }
  return css.replace(header, (_, indent) =>
    [
      `${indent}/* ${title} */`,
      ...tokens
        .toSorted((a, b) => (a.name < b.name ? -1 : 1))
        .map((token) => `${indent}/* ${token.name}: ${token.theme}; */`),
      "",
    ].join("\n"),
  )
}

const tidy = (text) =>
  text
    .replaceAll(/\s+/g, " ")
    .replaceAll(/\(\s/g, "(")
    .replaceAll(/\s\)/g, ")")
    .replaceAll(/\s?,\s?/g, ", ")
    .trim()

export const calls = (text, names) => {
  const found = []
  let quote = ""
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === "\\") index++
      else if (char === quote) quote = ""
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      continue
    }
    const name = names.find((candidate) =>
      text.startsWith(`${candidate}(`, index),
    )
    if (!name || /[\w-]/.test(text[index - 1] ?? "")) continue
    let depth = 0
    let end = index + name.length
    for (; end < text.length; end++) {
      if (text[end] === "(") depth++
      else if (text[end] === ")" && --depth === 0) break
    }
    found.push({ call: text.slice(index, end + 1), name })
  }
  return found
}

export const tokenReads = (css) => {
  const reads = []
  postcss.parse(css).walk((node) => {
    const text =
      node.type === "decl"
        ? node.value
        : node.type === "atrule"
          ? node.params
          : undefined
    if (text === undefined) return
    for (const { call, name: kind } of calls(text, ["style", "var"])) {
      const name = call.match(/^[a-z]+\(\s*(--[\w-]+)/)?.[1]
      if (name) {
        reads.push({
          call: tidy(call),
          kind,
          line: node.source.start.line,
          name,
        })
      }
    }
  })
  return reads
}

export const readProblems = (tokens, sheets) => {
  const byName = new Map(tokens.map((token) => [token.name, token]))
  const prefixes = [...new Set(tokens.map(({ component }) => component))].map(
    (component) => `--ui-${component}-`,
  )
  const problems = []
  const read = new Set()
  const queried = new Set()
  for (const { css, file } of sheets) {
    for (const { call, kind, line, name } of tokenReads(css)) {
      const at = `${file}:${line}`
      const token = byName.get(name)
      if (!token) {
        if (prefixes.some((prefix) => name.startsWith(prefix))) {
          problems.push(
            `${at} reads ${name}, which no token spec derives: read a token src/component-api/<component>/api.ts lists, or add it there`,
          )
        }
        continue
      }
      read.add(name)
      if (kind === "style") {
        queried.add(name)
        if (token.kind === "optional" && !token.presence) {
          problems.push(
            `${at} queries ${name}, which a theme that leaves it unset gets the fallback of, though the query is false: mark it presence in its spec when setting it at all switches something on`,
          )
        }
      } else if (call !== token.read) {
        problems.push(
          `${at} reads ${call}: the token spec derives ${token.read}`,
        )
      }
    }
  }
  for (const token of tokens) {
    if (!read.has(token.name)) {
      problems.push(
        `${token.name} is in the token spec, but no component stylesheet reads it: read it, or remove it from the spec`,
      )
    } else if (token.presence && !queried.has(token.name)) {
      problems.push(
        `${token.name} is marked presence in the token spec, but no style query tests it: remove presence`,
      )
    }
  }
  return problems
}

export const stylesheets = (read = (dir) => readdirSync(join(root, dir))) =>
  STYLESHEET_DIRS.flatMap((dir) =>
    read(dir)
      .filter((file) => file.endsWith(".css"))
      .toSorted()
      .map((file) => `${dir}/${file}`),
  )

export const generate = ({ apis = TOKEN_SPEC_APIS, read, sheets }) => {
  const tokens = resolveTokens(apis)
  let theme = read(THEME)
  for (const api of apis) {
    if (!api.tokens) continue
    theme = withThemeSection(
      theme,
      api.component,
      tokens.filter((token) => token.component === componentSlug(api)),
    )
  }
  return {
    outputs: new Map([[THEME, theme]]),
    problems: readProblems(
      tokens,
      sheets.map((file) => ({ css: read(file), file })),
    ),
  }
}

const main = () => {
  const { values } = parseArgs({
    options: { check: { type: "boolean" } },
    strict: true,
  })
  const read = (file) => readFileSync(join(root, file), "utf8")
  const sheets = stylesheets()
  const { outputs, problems } = generate({ read, sheets })
  const stale = [...outputs]
    .filter(([file, code]) => read(file) !== code)
    .map(
      ([file]) =>
        `${file} is stale: edit the tokens in src/component-api/<component>/api.ts and run pnpm build-tokens`,
    )
  if (values.check) {
    const errors = [...problems, ...stale]
    if (errors.length > 0) {
      console.error(errors.join("\n"))
      process.exit(1)
    }
    console.log(
      `Checked ${THEME} and the token reads of ${sheets.length} stylesheets.`,
    )
    return
  }
  for (const [file, code] of outputs) {
    if (read(file) === code) continue
    writeFileSync(join(root, file), code)
    console.log(`Wrote ${file}`)
  }
  if (problems.length > 0) {
    console.error(problems.join("\n"))
    process.exit(1)
  }
  console.log(`Generated the tokens of ${THEME}.`)
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main()
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
