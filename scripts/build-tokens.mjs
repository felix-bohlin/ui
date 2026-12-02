import { readFileSync, realpathSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import {
  componentSlug,
  resolveTokens,
  TOKEN_SPEC_APIS,
} from "../src/component-api/tokens.ts"

const root = fileURLToPath(new URL("..", import.meta.url))
export const THEME = "packages/opui/css/theme.css"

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

export const generate = async ({ apis = TOKEN_SPEC_APIS, read }) => {
  const tokens = resolveTokens(apis)
  const outputs = new Map()
  const problems = []
  let theme = read(THEME)
  for (const api of apis) {
    if (!api.tokens) continue
    theme = withThemeSection(
      theme,
      api.component,
      tokens.filter((token) => token.component === componentSlug(api)),
    )
  }
  outputs.set(THEME, theme)
  return { outputs, problems }
}

const main = async () => {
  const { values } = parseArgs({
    options: { check: { type: "boolean" } },
    strict: true,
  })
  const read = (file) => readFileSync(join(root, file), "utf8")
  const { outputs, problems } = await generate({ read })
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
    console.log(`Checked ${outputs.size} token files.`)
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
  console.log(`Generated the tokens of ${outputs.size} files.`)
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main().catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
