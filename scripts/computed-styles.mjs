import { execFileSync } from "node:child_process"
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"

export const PROPERTIES = [
  "accent-color",
  "align-items",
  "background-color",
  "background-image",
  "background-position",
  "background-size",
  "block-size",
  "border-block-end-color",
  "border-block-end-style",
  "border-block-end-width",
  "border-block-start-color",
  "border-block-start-style",
  "border-block-start-width",
  "border-end-end-radius",
  "border-end-start-radius",
  "border-inline-end-color",
  "border-inline-end-style",
  "border-inline-end-width",
  "border-inline-start-color",
  "border-inline-start-style",
  "border-inline-start-width",
  "border-start-end-radius",
  "border-start-start-radius",
  "box-shadow",
  "caret-color",
  "color",
  "column-gap",
  "column-rule-color",
  "column-rule-style",
  "column-rule-width",
  "content",
  "display",
  "fill",
  "filter",
  "flex-direction",
  "flex-wrap",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "grid-template-columns",
  "grid-template-rows",
  "inline-size",
  "justify-content",
  "letter-spacing",
  "line-height",
  "margin-block-end",
  "margin-block-start",
  "margin-inline-end",
  "margin-inline-start",
  "mask-image",
  "opacity",
  "outline-color",
  "outline-offset",
  "outline-style",
  "outline-width",
  "overflow-x",
  "overflow-y",
  "padding-block-end",
  "padding-block-start",
  "padding-inline-end",
  "padding-inline-start",
  "position",
  "rotate",
  "row-gap",
  "scale",
  "stroke",
  "text-align",
  "text-decoration-color",
  "text-decoration-line",
  "text-decoration-thickness",
  "text-transform",
  "text-underline-offset",
  "transform",
  "translate",
  "visibility",
  "white-space",
  "z-index",
]

export const MODES = [
  { colorScheme: "light", contrast: "no-preference" },
  { colorScheme: "dark", contrast: "no-preference" },
  { colorScheme: "light", contrast: "more" },
  { colorScheme: "dark", contrast: "more" },
]

export const OVERLAY_POPOVERS = '[popover]:not([popover="hint"])'

export const toasterModule = (root) =>
  pathToFileURL(path.join(root, "packages/opui/elements/toaster.js")).href

const STILL =
  "*, *::before, *::after { animation-delay: 0s !important; animation-duration: 0s !important; transition-delay: 0s !important; transition-duration: 0s !important; }"

export const modeName = (mode) =>
  `${mode.colorScheme}${mode.contrast === "more" ? " more contrast" : ""}`

export const themesOf = (root) => [
  "default",
  ...readdirSync(path.join(root, "packages/opui/themes"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => file.replace(/\.css$/, ""))
    .toSorted(),
]

const htmlFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) =>
      readdirSync(path.join(dir, entry.name))
        .filter((file) => file.endsWith(".html"))
        .toSorted()
        .map((file) => ({
          example: `${entry.name}/${file.replace(/\.html$/, "")}`,
          file: path.join(dir, entry.name, file),
          group: entry.name,
        })),
    )

const groupPages = (prefix, files) =>
  Object.entries(Object.groupBy(files, (file) => file.group))
    .map(([group, members]) => ({
      body: members
        .map(
          ({ example, file }) =>
            `<section data-example="${example}">${readFileSync(file, "utf8")}</section>`,
        )
        .join("\n"),
      name: `${prefix}/${group}`,
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name))

export const pagesOf = (root) => {
  const stress = path.join(root, "src/stress-tests")
  return [
    ...readdirSync(stress)
      .filter((file) => file.endsWith(".html"))
      .toSorted()
      .map((file) => ({
        body: `<main>${readFileSync(path.join(stress, file), "utf8")}</main>`,
        name: `stress/${file.replace(/\.html$/, "")}`,
      })),
    ...groupPages(
      "examples",
      htmlFiles(path.join(root, "src/component-examples")),
    ),
    ...groupPages("blocks", htmlFiles(path.join(root, "src/blocks"))),
  ]
}

export const stressCss = (root) => {
  const page = readFileSync(
    path.join(root, "src/pages/dev/tests/[name].astro"),
    "utf8",
  )
  return page.match(/<style is:global>([\s\S]*?)<\/style>/)?.[1] ?? ""
}

export const pageHtml = ({ body, pageCss, root, theme }) => {
  const href = (file) =>
    pathToFileURL(path.join(root, "packages/opui", file)).href
  const openProps = existsSync(
    path.join(root, "packages/opui/css/open-props.css"),
  )
    ? "css/open-props.css"
    : "open-props.css"
  const themeLink =
    theme === "default"
      ? ""
      : `<link rel="stylesheet" href="${href(`themes/${theme}.css`)}">`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${href(openProps)}">
<link rel="stylesheet" href="${href("css/imports.css")}">
${themeLink}
<style>${pageCss}</style>
<style>${STILL}</style>
</head>
<body>${body}</body>
</html>
`
}

const collect = async ({ prefix, properties, select }) => {
  await document.fonts.ready
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )
  const pseudo = ["::before", "::after"]
  const keyOf = (element) => {
    const parts = []
    for (let node = element; node && node !== document.documentElement;) {
      const parent = node.parentElement
      const index = parent ? [...parent.children].indexOf(node) + 1 : 1
      parts.unshift(`${node.localName}:${index}`)
      if (node.dataset?.example) {
        parts.unshift(node.dataset.example)
        break
      }
      node = parent
    }
    return `${prefix ? `${prefix}: ` : ""}${parts.join(" > ") || "html"}`
  }
  const read = (style) =>
    Object.fromEntries(
      properties.map((property) => [
        property,
        style.getPropertyValue(property),
      ]),
    )
  const picked =
    select === undefined
      ? undefined
      : document.querySelectorAll("select")[select]
  const result = {}
  for (const element of picked
    ? [picked, ...picked.querySelectorAll("*")]
    : [document.documentElement, ...document.body.querySelectorAll("*")]) {
    const key = keyOf(element)
    const rect = element.getBoundingClientRect()
    result[key] = {
      ...read(getComputedStyle(element)),
      rect: [rect.x, rect.y, rect.width, rect.height]
        .map((value) => Math.round(value * 100) / 100)
        .join(" "),
    }
    for (const name of [
      ...pseudo,
      ...(element === picked ? ["::picker(select)"] : []),
    ]) {
      const style = getComputedStyle(element, name)
      const content = style.getPropertyValue("content")
      if (
        name.startsWith("::picker") ||
        (content && content !== "none" && content !== "normal")
      ) {
        result[`${key}${name}`] = read(style)
      }
    }
  }
  return result
}

const openOverlays = async ({ popovers, toaster }) => {
  const toasters = document.querySelectorAll("opui-toaster")
  if (toasters.length > 0) {
    await import(toaster)
    for (const element of toasters) {
      const limit = Number(element.getAttribute("limit")) || 3
      const triggers = [
        ...document.querySelectorAll(
          `[commandfor="${element.id}"][data-toast]`,
        ),
      ].slice(0, limit)
      for (const trigger of triggers) {
        element.show(trigger.dataset.toast, {
          duration: Infinity,
          severity: trigger.dataset.toastSeverity,
        })
      }
      if (triggers.length === 0) {
        element.show("Saved", { action: { label: "Undo" }, duration: Infinity })
      }
    }
  }
  for (const dialog of document.querySelectorAll("dialog")) {
    try {
      if (!dialog.open) dialog.showModal()
    } catch {}
  }
  for (const popover of document.querySelectorAll(popovers)) {
    try {
      popover.popover = "manual"
      if (!popover.matches(":popover-open")) popover.showPopover()
    } catch {}
  }
}

const renderedSelects = () =>
  [...document.querySelectorAll("select")].flatMap((select, index) =>
    select.checkVisibility() ? [index] : [],
  )

const showPicker = (index) => {
  try {
    document.querySelectorAll("select")[index].showPicker()
  } catch {}
}

export const diffStyles = (before, after) => {
  const differences = []
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const was = before[key]
    const now = after[key]
    if (!was || !now) {
      differences.push({
        after: now ? "present" : "missing",
        before: was ? "present" : "missing",
        element: key,
        property: "element",
      })
      continue
    }
    for (const property of Object.keys({ ...was, ...now })) {
      if (was[property] !== now[property]) {
        differences.push({
          after: now[property],
          before: was[property],
          element: key,
          property,
        })
      }
    }
  }
  return differences.toSorted(
    (a, b) =>
      a.element.localeCompare(b.element) ||
      a.property.localeCompare(b.property),
  )
}

export const confirmed = (first, second) => {
  const key = (difference) =>
    JSON.stringify([
      difference.element,
      difference.property,
      difference.before,
      difference.after,
    ])
  const repeated = new Set(second.map(key))
  return first.filter((difference) => repeated.has(key(difference)))
}

/**
 * @param {{ differences: object[], mode: string, page: string, theme: string }[]} results
 * @param {{ expect?: string[], limit?: number }} [options]
 */
export const summarize = (results, options = {}) => {
  const { expect = [], limit = 10 } = options
  const lines = []
  const byTheme = Object.groupBy(results, (result) => result.theme)
  /** @type {string[]} */
  const unexpected = []
  for (const [theme, entries] of Object.entries(byTheme).toSorted(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const count = entries.reduce(
      (total, entry) => total + entry.differences.length,
      0,
    )
    const expected = expect.includes(theme)
    lines.push(`${theme}: ${count} differences${expected ? " (expected)" : ""}`)
    if (count === 0) continue
    if (!expected) unexpected.push(theme)
    const properties = Object.entries(
      Object.groupBy(
        entries.flatMap((entry) => entry.differences),
        (difference) => difference.property,
      ),
    )
      .map(([property, list]) => [property, list.length])
      .toSorted(([a, x], [b, y]) => y - x || a.localeCompare(b))
    lines.push(
      `  by property: ${properties.map(([property, n]) => `${property} ${n}`).join(", ")}`,
    )
    const samples = entries
      .flatMap((entry) =>
        entry.differences.map((difference) => ({ ...entry, difference })),
      )
      .slice(0, limit)
    for (const { difference, mode, page } of samples) {
      lines.push(
        `  ${mode} ${page} ${difference.element} ${difference.property}: ${difference.before} -> ${difference.after}`,
      )
    }
  }
  return { text: `${lines.join("\n")}\n`, unexpected }
}

/**
 * @param {{ differences: object[], mode: string, page: string, theme: string }[]} results
 */
export function* jsonLines(results) {
  for (const { differences, mode, page, theme } of results) {
    for (const difference of differences) {
      yield `${JSON.stringify({ theme, mode, page, ...difference })}\n`
    }
  }
}

const writeLines = (file, lines) =>
  new Promise((resolve, reject) => {
    const stream = createWriteStream(file)
    stream.on("error", reject)
    stream.on("finish", resolve)
    for (const line of lines) stream.write(line)
    stream.end()
  })

const worktree = (ref) => {
  const dir = mkdtempSync(path.join(tmpdir(), "computed-styles-"))
  execFileSync("git", ["worktree", "add", "--detach", dir, ref], {
    stdio: "ignore",
  })
  return {
    dir,
    remove: () =>
      execFileSync("git", ["worktree", "remove", "--force", dir], {
        stdio: "ignore",
      }),
  }
}

const compare = async ({
  base,
  head,
  modes,
  pages,
  themes,
  width,
  workers,
}) => {
  const { chromium } = await import("@playwright/test")
  const out = mkdtempSync(path.join(tmpdir(), "computed-styles-pages-"))
  const pageCss = stressCss(head)
  const fileFor = (root, side, theme, page) => {
    const file = path.join(out, side, theme, `${page.name}.html`)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, pageHtml({ body: page.body, pageCss, root, theme }))
    return pathToFileURL(file).href
  }
  const jobs = themes.flatMap((theme) =>
    pages.map((page) => ({
      after: fileFor(head, "after", theme, page),
      before: fileFor(base, "before", theme, page),
      page: page.name,
      theme,
    })),
  )
  const toaster = toasterModule(head)
  const browser = await chromium.launch({
    args: ["--allow-file-access-from-files"],
  })
  const results = []
  try {
    for (const mode of modes) {
      const context = await browser.newContext({
        ...mode,
        reducedMotion: "reduce",
        viewport: { height: 900, width },
      })
      const queue = [...jobs]
      await Promise.all(
        Array.from({ length: workers }, async () => {
          const tab = await context.newPage()
          for (let job = queue.shift(); job; job = queue.shift()) {
            const measure = async (url) => {
              await tab.goto(url)
              const closed = await tab.evaluate(collect, {
                properties: PROPERTIES,
              })
              await tab.evaluate(openOverlays, {
                popovers: OVERLAY_POPOVERS,
                toaster,
              })
              const open = await tab.evaluate(collect, {
                prefix: "open",
                properties: PROPERTIES,
              })
              const pickers = {}
              for (const select of await tab.evaluate(renderedSelects)) {
                await tab.evaluate(showPicker, select)
                Object.assign(
                  pickers,
                  await tab.evaluate(collect, {
                    prefix: "picker",
                    properties: PROPERTIES,
                    select,
                  }),
                )
              }
              return { ...closed, ...open, ...pickers }
            }
            let differences = diffStyles(
              await measure(job.before),
              await measure(job.after),
            )
            if (differences.length > 0) {
              const again = diffStyles(
                await measure(job.before),
                await measure(job.after),
              )
              differences = confirmed(differences, again)
            }
            results.push({
              differences,
              mode: modeName(mode),
              page: job.page,
              theme: job.theme,
            })
          }
          await tab.close()
        }),
      )
      await context.close()
    }
  } finally {
    await browser.close()
    rmSync(out, { force: true, recursive: true })
  }
  return results.toSorted(
    (a, b) =>
      a.theme.localeCompare(b.theme) ||
      a.mode.localeCompare(b.mode) ||
      a.page.localeCompare(b.page),
  )
}

const usage = () => {
  console.log(`Usage: node scripts/computed-styles.mjs (--base <dir> | --ref <git ref>) [options]

Compares the computed styles of every element on the stress pages and in
every HTML example and block, for every theme, in light and dark and at
normal and more contrast, between the CSS of a base checkout and of this
one. Both sides render this checkout's markup, so only CSS differences show.
Each page is measured closed, then again with every dialog and drawer open
as a modal, every menu and other popover but a tooltip open, and a toast in
every toaster (keys starting "open:"), then with each select picker open in
turn (keys starting "picker:").

  --expect <theme>   a theme whose differences are intended (repeatable)
  --theme <theme>    only this theme (repeatable)
  --page <prefix>    only pages whose name starts with it (repeatable)
  --width <px>       viewport width (1280)
  --workers <n>      pages loaded at once (4)
  --limit <n>        sample differences printed per theme (10)
  --out <file>       write every difference as JSON Lines, one per line

Exits with 1 when a theme not named by --expect has differences.`)
  process.exitCode = 1
}

const main = async () => {
  const { values } = parseArgs({
    options: {
      base: { type: "string" },
      expect: { multiple: true, type: "string" },
      limit: { type: "string" },
      out: { type: "string" },
      page: { multiple: true, type: "string" },
      ref: { type: "string" },
      theme: { multiple: true, type: "string" },
      width: { type: "string" },
      workers: { type: "string" },
    },
  })
  if (!values.base === !values.ref) return usage()
  const head = fileURLToPath(new URL("..", import.meta.url))
  const tree = values.ref ? worktree(values.ref) : undefined
  try {
    const base = tree?.dir ?? path.resolve(values.base)
    const themes = themesOf(head).filter(
      (theme) => !values.theme || values.theme.includes(theme),
    )
    const pages = pagesOf(head).filter(
      (page) =>
        !values.page ||
        values.page.some((prefix) => page.name.startsWith(prefix)),
    )
    const results = await compare({
      base,
      head,
      modes: MODES,
      pages,
      themes,
      width: Number(values.width ?? 1280),
      workers: Number(values.workers ?? 4),
    })
    if (values.out) await writeLines(values.out, jsonLines(results))
    const { text, unexpected } = summarize(results, {
      expect: values.expect ?? [],
      limit: Number(values.limit ?? 10),
    })
    process.stdout.write(text)
    if (unexpected.length > 0) process.exitCode = 1
  } finally {
    tree?.remove()
  }
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main()
}
