import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { chromium } from "@playwright/test"
import { builderTokens } from "../src/tokens/build.ts"
import { tokenCatalog } from "../src/tokens/catalog.ts"
import { deprecationNote, withoutShims } from "../src/tokens/deprecated.ts"
import { DEPRECATED_TOKENS } from "../src/tokens/renamed.ts"
import {
  exportDescription,
  formatTokens,
  resolverDocument,
  TOKEN_MODES,
  tokenProbes,
} from "../src/utils/dtcg-tokens.ts"
import { readTokens } from "../src/utils/read-tokens.ts"
import { generate as generateTokens, stylesheets } from "./build-tokens.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const HOST = "https://opui.test"
const PACKAGE = "packages/opui"
const THEMES = `${PACKAGE}/themes`
export const TOKENS = `${PACKAGE}/tokens`

export const themes = (read = (dir) => readdirSync(join(root, dir))) => [
  "default",
  ...read(THEMES)
    .filter((file) => file.endsWith(".css"))
    .map((file) => file.replace(/\.css$/, ""))
    .toSorted(),
]

export const exportFile = (theme) => `${TOKENS}/${theme}.resolver.json`

const TOKENS_JSON = `${PACKAGE}/tokens.json`

const catalogOf = (read) =>
  tokenCatalog({
    palette: withoutShims(
      read(`${PACKAGE}/core/theme.palette.css`),
      DEPRECATED_TOKENS,
    ),
    theme: withoutShims(
      read(`${PACKAGE}/css/theme.base.css`),
      DEPRECATED_TOKENS,
    ),
  })

const deprecated = Object.fromEntries(
  Object.entries(DEPRECATED_TOKENS).map(([from, deprecation]) => [
    from,
    { note: deprecationNote(deprecation), to: deprecation.to },
  ]),
)

export const generate = async ({ page, read, themes: names = themes() }) => {
  const catalog = catalogOf(read)
  const facts = builderTokens(catalog)
  const descriptions = Object.fromEntries(
    catalog.map((token) => [token.name, token.description]),
  )
  const { version } = JSON.parse(read(`${PACKAGE}/package.json`))
  const probes = tokenProbes(facts)
  await page.route(`${HOST}/**`, (route) =>
    route.fulfill({
      body: read(`${PACKAGE}${new URL(route.request().url()).pathname}`),
      contentType: "text/css",
    }),
  )
  const readings = new Map()
  const outputs = new Map()
  for (const theme of names) {
    const sheets = [
      "css/imports.css",
      ...(theme === "default" ? [] : [`themes/${theme}.css`]),
    ]
    await page.setContent(
      `<!doctype html><html><head>${sheets.map((sheet) => `<link href="${HOST}/${sheet}" rel="stylesheet">`).join("")}</head><body></body></html>`,
    )
    const reading = await page.evaluate(readTokens, {
      modes: TOKEN_MODES,
      probes,
    })
    readings.set(theme, reading)
    outputs.set(
      exportFile(theme),
      formatTokens(
        resolverDocument({
          deprecated,
          description: exportDescription(`the ${theme} theme`, "Chromium"),
          descriptions,
          facts,
          name: `opui ${theme} theme`,
          readings: reading,
          version,
        }),
      ),
    )
  }
  const built = generateTokens({
    read: (file) => outputs.get(file) ?? read(file),
    sheets: stylesheets(),
  })
  outputs.set(TOKENS_JSON, built.outputs.get(TOKENS_JSON))
  return { descriptions, facts, outputs, problems: built.problems, readings }
}

const main = async () => {
  const { values } = parseArgs({
    options: { check: { type: "boolean" } },
    strict: true,
  })
  const read = (file) => readFileSync(join(root, file), "utf8")
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
  const browser = await chromium.launch(
    executablePath ? { executablePath } : {},
  )
  try {
    const page = await browser.newPage()
    const { outputs, problems } = await generate({ page, read })
    const written = (file) =>
      existsSync(join(root, file)) ? read(file) : undefined
    const stale = [...outputs].filter(([file, code]) => written(file) !== code)
    if (values.check) {
      const errors = [
        ...problems,
        ...stale.map(
          ([file]) => `${file} is stale: run pnpm build-token-export`,
        ),
      ]
      if (errors.length > 0) {
        console.error(errors.join("\n"))
        process.exitCode = 1
        return
      }
      console.log(
        `Checked the ${outputs.size - 1} token exports in ${TOKENS} and ${TOKENS_JSON}.`,
      )
      return
    }
    for (const [file, code] of stale) {
      mkdirSync(dirname(join(root, file)), { recursive: true })
      writeFileSync(join(root, file), code)
      console.log(`Wrote ${file}`)
    }
    if (problems.length > 0) {
      console.error(problems.join("\n"))
      process.exitCode = 1
      return
    }
    console.log(
      `Exported the tokens of ${outputs.size - 1} themes to ${TOKENS}, and wrote ${TOKENS_JSON} from the default theme's.`,
    )
  } finally {
    await browser.close()
  }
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
