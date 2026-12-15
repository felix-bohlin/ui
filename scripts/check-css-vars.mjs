import { realpathSync } from "node:fs"
import { readdir, readFile, writeFile } from "node:fs/promises"
import { basename, dirname, extname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parse } from "parse5"
import { scanStylesheet } from "../packages/opui/bin/stylesheet.mjs"
import { formatCode } from "./format.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const opuiDir = join(root, "packages/opui")
const srcDir = join(root, "src")
const openPropsEntry = join(opuiDir, "css/open-props.css")
const compatDir = join(opuiDir, "css/compat")
const componentsDir = join(opuiDir, "css/components")
const docsDir = join(srcDir, "component-api/custom-properties")
const allowlistFile = join(root, "scripts/css-vars-allowlist.json")

const CONSUMER_SET = ["--ui-anchor-position-area"]
const PALETTE_STEP = /^--ui-(?:color|font-size|gray)-\d+$/
const LENGTH = /(?<![\w.-]|\/\s*)(-?\d*\.?\d+)(cm|in|mm|pc|pt|px|q|rem)\b/gi
const INPUT = /"(--_[\w-]+)":\s*\{[^}]*kind:\s*"input"/g
const PIXEL_STEP = /^\s*\d*\.?\d+px\s*$/

const BASES = {
  "accordion.css": ["card.css"],
  "badge.css": ["avatar.css"],
  "checkbox.css": ["choice.css"],
  "combobox.css": ["field.css", "list.css", "popover.css"],
  "control-group.css": ["button.css"],
  "dialog.css": ["card.css"],
  "file-upload.css": ["popover.css"],
  "menu.css": ["popover.css"],
  "meter.css": ["progress.css"],
  "one-time-code.css": ["field.css"],
  "radio.css": ["choice.css"],
  "range.css": ["field.css"],
  "select.css": ["field.css", "list.css"],
  "step-button.css": ["field.css"],
  "textarea.css": ["field.css"],
  "toggle-group.css": ["toggle-button.css"],
}

const READ = /var\(\s*(--[\w-]+)|\bstyle\(\s*(--[\w-]+)/g
const IMPORT = /@import\s+["']([^"']+)["']/g
const STYLE = /<style\b[^>]*>([\s\S]*?)<\/style>/g
const TEMPLATE_STYLE = /^\s*\{`([\s\S]*)`\}\s*$/
const FRONTMATTER = /^---\n[\s\S]*?\n---\n/
const INTERPOLATION = /\$?\{[^{}]*\}/g
const STYLE_EXPRESSION = /\bstyle=\{`([^`]*)`\}/g
const SCRIPT_DECLARATION =
  /["'`](--[\w-]+)["'`]\s*:|\b(?:setProperty\(\s*|property:\s*|cssVariable=)["'`](--[\w-]+)["'`]/g
const STYLE_DIRECTIVE = /^style:(--[\w-]+)$/
const OPTIONAL_TOKEN = /^\s*--[\w-]+\s*:[^;]*;?\s*$/

const listFiles = async (dir, extensions) => {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        return ["dist", "node_modules"].includes(entry.name)
          ? []
          : listFiles(path, extensions)
      }
      return extensions.includes(extname(entry.name)) ? [path] : []
    }),
  )
  return files.flat()
}

const resolveImport = (from, specifier) =>
  specifier.startsWith(".") || from.includes("node_modules")
    ? resolve(dirname(from), specifier)
    : join(root, "node_modules", specifier)

const collectImports = async (file, seen = new Set()) => {
  if (seen.has(file)) return seen
  seen.add(file)
  const source = await readFile(file, "utf8")
  for (const [, specifier] of source.matchAll(IMPORT)) {
    await collectImports(resolveImport(file, specifier), seen)
  }
  return seen
}

const childrenOf = (node) => [
  ...(node.childNodes ?? []),
  ...(node.content?.childNodes ?? []),
]

const markupStyles = (source) => {
  const blocks = []
  const directives = []
  const inline = []
  const walk = (node) => {
    if (node.nodeName === "style") {
      blocks.push(node.childNodes.map(({ value }) => value ?? "").join(""))
    }
    for (const { name, value } of node.attrs ?? []) {
      if (name === "style" && !value.startsWith("{")) inline.push(value)
      const directive = name.match(STYLE_DIRECTIVE)
      if (directive) directives.push(directive[1])
    }
    childrenOf(node).forEach(walk)
  }
  walk(parse(source.replace(FRONTMATTER, "")))
  return { blocks, directives, inline }
}

const declarations = (list) => `a{${list.replaceAll(INTERPOLATION, "0")}}`

const declaredProperties = (css) =>
  scanStylesheet(css)
    .declarations.map(({ property }) => property)
    .filter((property) => property.startsWith("--"))

const optionalLines = (css) =>
  scanStylesheet(css)
    .comments.map(({ text }) => text.replace(/^\s*Example:/, ""))
    .filter((text) => OPTIONAL_TOKEN.test(text))

const styleSources = (file, source) => {
  if (extname(file) === ".css") {
    return {
      css:
        basename(file) === "theme.base.css"
          ? [...optionalLines(source), source]
          : [source],
      declared: [],
      inline: [],
    }
  }
  const script = [
    ...[...source.matchAll(SCRIPT_DECLARATION)].map(
      ([, key, value]) => key ?? value,
    ),
    ...[...source.matchAll(STYLE_EXPRESSION)].flatMap(([, list]) =>
      declaredProperties(declarations(list)),
    ),
  ]
  if (extname(file) === ".tsx") {
    return {
      css: [...source.matchAll(STYLE)].map(
        ([, css]) => css.match(TEMPLATE_STYLE)?.[1] ?? css,
      ),
      declared: script,
      inline: [],
    }
  }
  const { blocks, directives, inline } = markupStyles(source)
  return {
    css: blocks,
    declared: [...script, ...directives],
    inline: inline.map(declarations),
  }
}

const readsOf = (text) =>
  [...text.matchAll(READ)].map(([, name, queried]) => name ?? queried)

const sheetReads = (css) => scanStylesheet(css).reads.map(({ token }) => token)

export const customProperties = (file, source, readEverywhere = false) => {
  const { css, declared, inline } = styleSources(file, source)
  const sheets = [...css, ...inline]
  return {
    declared: new Set([...declared, ...sheets.flatMap(declaredProperties)]),
    read: new Set(
      readEverywhere && extname(file) !== ".css"
        ? readsOf(source)
        : sheets.flatMap(sheetReads),
    ),
  }
}

const scan = async (dir, extensions, readEverywhere) =>
  Promise.all(
    (await listFiles(dir, extensions)).toSorted().map(async (file) => ({
      file,
      ...customProperties(
        relative(root, file),
        await readFile(file, "utf8"),
        readEverywhere,
      ),
    })),
  )

const declaredIn = (files) => files.flatMap(({ declared }) => [...declared])

const basesOf = (file) => {
  const names = BASES[basename(file)] ?? []
  return dirname(file) === compatDir
    ? [basename(file), ...names].map((name) => join(componentsDir, name))
    : names.map((name) => join(dirname(file), name))
}

const withoutRoundSteps = (value) => {
  let result = value
  let start = result.indexOf("round(")
  while (start !== -1) {
    let depth = 0
    let lastComma = -1
    let end = start + "round".length
    for (; end < result.length; end++) {
      if (result[end] === "(") depth++
      if (result[end] === "," && depth === 1) lastComma = end
      if (result[end] === ")" && --depth === 0) break
    }
    if (lastComma !== -1 && PIXEL_STEP.test(result.slice(lastComma + 1, end))) {
      result = result.slice(0, lastComma) + result.slice(end)
    }
    start = result.indexOf("round(", start + 1)
  }
  return result
}
const ruleOf = (rules) => rules.findLast((rule) => !rule.startsWith("@"))
export const literals = (source, inputs) =>
  scanStylesheet(source)
    .declarations.filter(
      ({ property, rules }) =>
        !rules.some((rule) => rule.startsWith("@property")) &&
        !(inputs.has(property) && ruleOf(rules)?.startsWith(":where(")),
    )
    .flatMap(({ property, value }) =>
      [...withoutRoundSteps(value).matchAll(LENGTH)]
        .filter(([, number]) => Number(number) !== 0)
        .map(([, number, unit]) => `${property}: ${number}${unit}`),
    )

export const primitives = (read, openPropsNames) =>
  [...read]
    .filter((name) => openPropsNames.has(name) || PALETTE_STEP.test(name))
    .toSorted()

export const allowlistErrors = (found, allowed) => {
  const errors = []
  for (const file of new Set([
    ...Object.keys(found),
    ...Object.keys(allowed),
  ])) {
    for (const kind of ["literals", "primitives"]) {
      const actual = new Set(found[file]?.[kind] ?? [])
      const listed = new Set(allowed[file]?.[kind] ?? [])
      for (const entry of actual) {
        if (!listed.has(entry)) {
          errors.push(
            kind === "primitives"
              ? `${entry} is read in ${file}: components read --ui-* global tokens, not scale tokens or Open Props`
              : `${entry} in ${file} is a literal length: use a --ui-* global token, an em, ex, lh or ch value, or a documented --_* input in its :where() default rule`,
          )
        }
      }
      for (const entry of listed) {
        if (!actual.has(entry)) {
          errors.push(
            `${entry} is listed for ${file} in scripts/css-vars-allowlist.json but no longer there: run node scripts/check-css-vars.mjs --update`,
          )
        }
      }
    }
  }
  return errors
}

const main = async () => {
  const update = process.argv.includes("--update")
  const openProps = await Promise.all(
    [...(await collectImports(openPropsEntry))].map(async (file) =>
      declaredProperties(await readFile(file, "utf8")),
    ),
  )
  const packageFiles = await scan(
    opuiDir,
    [".astro", ".css", ".svelte", ".tsx", ".vue"],
    true,
  )
  const srcFiles = await scan(
    srcDir,
    [".astro", ".css", ".html", ".svelte", ".tsx", ".vue"],
    false,
  )

  const packageDefined = new Set([
    ...openProps.flat(),
    ...declaredIn(packageFiles),
    ...CONSUMER_SET,
  ])
  const srcDefined = new Set([...packageDefined, ...declaredIn(srcFiles)])
  const declaredBy = new Map(
    packageFiles.map(({ declared, file }) => [file, declared]),
  )

  const undefinedReads = new Map()
  const addUndefined = (name, file) => {
    if (!undefinedReads.has(name)) undefinedReads.set(name, new Set())
    undefinedReads.get(name).add(relative(root, file))
  }

  const privateErrors = []

  for (const { declared, file, read } of packageFiles) {
    const bases = basesOf(file).map((base) => relative(dirname(file), base))
    const local = new Set([
      ...declared,
      ...bases.flatMap((base) => [
        ...(declaredBy.get(join(dirname(file), base)) ?? []),
      ]),
    ])
    for (const name of read) {
      if (!name.startsWith("--_")) {
        if (!packageDefined.has(name)) addUndefined(name, file)
      } else if (!local.has(name)) {
        privateErrors.push(
          `${name} is read in ${relative(root, file)} but not defined there${bases.length > 0 ? ` or in ${bases.join(", ")}` : ""}`,
        )
      }
    }
  }

  for (const { file, read } of srcFiles) {
    for (const name of read) {
      if (!srcDefined.has(name)) addUndefined(name, file)
    }
  }

  const openPropsNames = new Set(openProps.flat())
  const documentedInputs = async (file) => {
    const docs = [basename(file), ...(BASES[basename(file)] ?? [])].map(
      (name) => join(docsDir, `${basename(name, ".css")}.ts`),
    )
    const sources = await Promise.all(
      docs.map((doc) => readFile(doc, "utf8").catch(() => "")),
    )
    return new Set(
      sources.flatMap((source) =>
        [...source.matchAll(INPUT)].map(([, name]) => name),
      ),
    )
  }

  const found = Object.fromEntries(
    await Promise.all(
      packageFiles
        .filter(
          ({ file }) =>
            file.startsWith(componentsDir) ||
            dirname(file) === compatDir ||
            file === join(opuiDir, "css/normalize.css"),
        )
        .map(async ({ file, read }) => [
          relative(opuiDir, file),
          {
            literals: [
              ...new Set(
                literals(
                  await readFile(file, "utf8"),
                  await documentedInputs(file),
                ),
              ),
            ].toSorted(),
            primitives: primitives(read, openPropsNames),
          },
        ]),
    ),
  )

  const allowed = JSON.parse(await readFile(allowlistFile, "utf8"))
  const tierErrors = allowlistErrors(found, allowed)

  if (update) {
    const next = Object.fromEntries(
      Object.entries(found)
        .map(([file, lists]) => [
          file,
          {
            literals: lists.literals.filter((entry) =>
              allowed[file]?.literals?.includes(entry),
            ),
            primitives: lists.primitives.filter((entry) =>
              allowed[file]?.primitives?.includes(entry),
            ),
          },
        ])
        .filter(
          ([, lists]) => lists.literals.length + lists.primitives.length > 0,
        )
        .toSorted(([a], [b]) => a.localeCompare(b)),
    )
    await writeFile(
      allowlistFile,
      await formatCode(JSON.stringify(next), allowlistFile),
    )
  }

  const errors = [
    ...[...undefinedReads]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(
        ([name, files]) =>
          `${name} is read but never defined (${[...files].toSorted().join(", ")})`,
      ),
    ...privateErrors.toSorted(),
    ...(update
      ? tierErrors.filter((error) => !error.includes("no longer there"))
      : tierErrors
    ).toSorted(),
  ]

  if (errors.length > 0) {
    console.error(errors.join("\n"))
    process.exit(1)
  }

  const checked = new Set(
    [...packageFiles, ...srcFiles].flatMap(({ read }) => [...read]),
  )
  console.log(`Checked ${checked.size} custom properties`)
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main()
}
