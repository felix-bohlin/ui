import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { stylesheetsOf } from "../src/component-api/catalog.ts"
import { buildTokens } from "../src/tokens/build.ts"
import { EXPORT } from "../src/tokens/checks/export.ts"
import { SHARED_SHEETS } from "./shared-sheets.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const THEME = "packages/opui/css/theme.base.css"
const PALETTE = "packages/opui/css/theme.palette.css"
const PACKAGE = "packages/opui/package.json"
const COMPONENT_API = "src/component-api"
const TOKEN_EXPORTS = "packages/opui/tokens"
const STYLESHEET_DIRS = [
  "packages/opui/css/compat",
  "packages/opui/css/components",
]

export const stylesheets = (read = (dir) => readdirSync(join(root, dir))) => [
  ...SHARED_SHEETS.filter((file) => file !== THEME),
  ...STYLESHEET_DIRS.flatMap((dir) =>
    read(dir)
      .filter((file) => file.endsWith(".css"))
      .toSorted()
      .map((file) => `${dir}/${file}`),
  ),
]

export const tokenExports = (read = (dir) => readdirSync(join(root, dir))) =>
  read(TOKEN_EXPORTS)
    .filter((file) => file.endsWith(".resolver.json"))
    .toSorted()
    .map((file) => `${TOKEN_EXPORTS}/${file}`)

export const componentPages = async () => {
  const pages = []
  for (const entry of readdirSync(join(root, COMPONENT_API), {
    withFileTypes: true,
  }).toSorted((a, b) => a.name.localeCompare(b.name))) {
    const file = join(root, COMPONENT_API, entry.name, "api.ts")
    if (!entry.isDirectory() || !existsSync(file)) continue
    const { default: api } = await import(file)
    pages.push({
      name: api.component,
      page: api.page ?? entry.name,
      stylesheets: stylesheetsOf(api),
    })
  }
  return pages
}

/**
 * @param {{ components?: { name: string, page: string, stylesheets: string[] }[], deprecated?: Record<string, import("../src/tokens/deprecated.ts").DeprecatedToken>, exports?: string[], read: (file: string) => string, renamed?: Record<string, string>, sheets: string[] }} options
 */
export const generate = ({
  components,
  deprecated,
  exports = [],
  read,
  renamed,
  sheets,
}) =>
  buildTokens({
    components,
    deprecated,
    exports: exports.map((file) => ({
      file,
      resolver: JSON.parse(read(file)),
    })),
    palette: read(PALETTE),
    renamed,
    resolver: JSON.parse(read(EXPORT)),
    sheets: sheets.map((file) => ({ css: read(file), file })),
    theme: read(THEME),
    version: JSON.parse(read(PACKAGE)).version,
  })

const main = async () => {
  const { values } = parseArgs({
    options: { check: { type: "boolean" } },
    strict: true,
  })
  const read = (file) => readFileSync(join(root, file), "utf8")
  const written = (file) =>
    existsSync(join(root, file)) ? read(file) : undefined
  const sheets = stylesheets()
  const { outputs, problems } = generate({
    components: await componentPages(),
    exports: tokenExports(),
    read,
    sheets,
  })
  const stale = [...outputs]
    .filter(([file, code]) => written(file) !== code)
    .map(([file]) => `${file} is stale: run pnpm build-tokens`)
  if (values.check) {
    const errors = [...problems, ...stale]
    if (errors.length > 0) {
      console.error(errors.join("\n"))
      process.exit(1)
    }
    console.log(
      `Checked ${THEME}, the token reads of ${sheets.length} stylesheets and ${outputs.size} generated files.`,
    )
    return
  }
  for (const [file, code] of outputs) {
    if (written(file) === code) continue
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
  main().catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
