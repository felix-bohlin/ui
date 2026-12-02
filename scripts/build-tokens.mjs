import { readFileSync, realpathSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import postcss from "postcss"
import {
  componentSlug,
  intakeRules,
  resolveTokens,
  TOKEN_SPEC_APIS,
} from "../src/component-api/tokens.ts"
import { formatCode } from "./format.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
export const THEME = "packages/opui/css/theme.css"
export const sheetFile = (sheet) => `packages/opui/css/components/${sheet}.css`

const escape = (text) => text.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")
const squash = (text) => text.replaceAll(/\s+/g, " ").trim()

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

const isIntake = (node, rule) =>
  node.type === "rule" &&
  squash(node.selector) === squash(rule.selector) &&
  node.nodes.length > 0 &&
  node.nodes.every(
    (child) => child.type === "decl" && child.prop.startsWith("--_"),
  ) &&
  node.nodes.some((child) => rule.tokens.some((t) => t.local === child.prop))

const intakeOf = (sheet, rule) =>
  sheet.nodes.find(
    (node) =>
      node.type === "atrule" &&
      node.name === "layer" &&
      node.nodes?.length === 1 &&
      isIntake(node.nodes[0], rule),
  )

export const withIntake = async (css, rule, file) => {
  const sheet = postcss.parse(css)
  const existing = intakeOf(sheet, rule)
  const layer = sheet.nodes.find(
    (node) => node.type === "atrule" && node.name === "layer" && node.nodes,
  )
  if (!layer) {
    throw new Error(`${file} has no @layer block for the token intake`)
  }
  const intake = postcss.atRule({
    name: "layer",
    nodes: [
      postcss.rule({
        nodes: rule.tokens.map((token) =>
          postcss.decl({ prop: token.local, value: token.read }),
        ),
        selector: rule.selector,
      }),
    ],
    params: layer.params,
  })
  if (existing) existing.replaceWith(intake)
  else sheet.prepend(intake)
  const next = intake.next()
  if (next) next.raws.before = "\n\n"
  return formatCode(sheet.toString(), file)
}

export const strayReads = (css, rule, tokens, file) => {
  const problems = []
  const sheet = postcss.parse(css)
  const intake = intakeOf(sheet, rule)
  const inIntake = (node) => {
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (parent === intake) return true
    }
    return false
  }
  const reads = (text, kind) =>
    tokens.filter((token) =>
      new RegExp(`${kind}\\(\\s*${escape(token.name)}(?![\\w-])`).test(text),
    )
  sheet.walkDecls((decl) => {
    if (inIntake(decl)) return
    for (const token of reads(decl.value, "var")) {
      problems.push(
        `${file} reads ${token.name} outside its token intake: read ${token.local}, which scripts/build-tokens.mjs sets from the token spec`,
      )
    }
  })
  sheet.walkAtRules("container", (atRule) => {
    for (const token of reads(atRule.params, "style")) {
      if (token.presence) continue
      problems.push(
        `${file} queries ${token.name} outside its token intake: query ${token.local}, or mark the token presence in its spec when setting it at all switches something on`,
      )
    }
  })
  return problems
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
  for (const rule of intakeRules(apis)) {
    const file = sheetFile(rule.sheet)
    const css = await withIntake(read(file), rule, file)
    outputs.set(file, css)
    problems.push(...strayReads(css, rule, tokens, file))
  }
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
