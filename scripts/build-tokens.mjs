import { readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { specTokens } from "../src/tokens/catalog.ts"
import {
  readProblems,
  specProblems,
  themeCssProblems,
} from "../src/tokens/checks.ts"
import { TOKEN_SECTIONS } from "../src/tokens/sections.ts"

const root = fileURLToPath(new URL("..", import.meta.url))
const THEME = "packages/opui/css/theme.css"
const PALETTE = "packages/opui/core/palette.css"
const STYLESHEET_DIRS = [
  "packages/opui/core",
  "packages/opui/css/compat",
  "packages/opui/css/components",
]

export const stylesheets = (read = (dir) => readdirSync(join(root, dir))) =>
  STYLESHEET_DIRS.flatMap((dir) =>
    read(dir)
      .filter((file) => file.endsWith(".css"))
      .toSorted()
      .map((file) => `${dir}/${file}`),
  )

export const generate = ({ read, sheets }) => {
  const css = sheets.map((file) => ({ css: read(file), file }))
  const spec = specTokens(read(PALETTE))
  return {
    outputs: new Map(),
    problems: [
      ...specProblems(spec),
      ...themeCssProblems(read(THEME), spec, TOKEN_SECTIONS).filter(
        (problem) => !problem.includes("no spec module"),
      ),
      ...readProblems(spec, css).filter(
        (problem) => !problem.includes("which no token spec lists:"),
      ),
    ],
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
    .map(([file]) => `${file} is stale: run pnpm build-tokens`)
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
