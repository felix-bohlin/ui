import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
} from "node:fs"
import { join, posix, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { parse } from "parse5"
import { specTokens } from "../src/tokens/catalog.ts"
import {
  FRAMEWORK_FREE_PREFIXES,
  FRAMEWORK_IDS,
} from "../src/utils/framework.js"
import { markdownPath } from "../src/utils/markdown.js"

const root = fileURLToPath(new URL("..", import.meta.url))

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

const attr = (node, name) =>
  node.attrs?.find((attribute) => attribute.name === name)?.value

const PLACEHOLDER_FRAGMENTS =
  /^\/(?:blocks\/[^/]+\/preview|[^/]+\/test\/[^/]+|dev\/tests\/[^/]+)\/$/

const COMPONENT_PAGE = /^\/[^/]+\/components\/[^/]+\/$/

const MARKDOWN_LINK = /\]\((\S+?)\)/g

const NO_MARKDOWN = /^\/[^/]+\/$|\.html$/
const NOT_IN_LLMS = /^\/[^/]+\/(?:components\/)?$/

export const NETLIFY_ORIGIN = "https://open-props-ui.netlify.app"

const ANIMATION_SHORTHAND = /(?<![\w-])animation\s*:([^;{}]+)/g
const VAR_CALL = /var\([^()]*(?:\([^()]*\)[^()]*)*\)/g
const TIMELINE = /\b(?:scroll|view)\(|(?:^|[\s,])--[\w-]/

const SPECIFIER =
  /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"']*)\1/g

const URL_LIKE = /^(?:\.{0,2}\/|[a-z][\w+.-]*:)/i

const mapped = (imports, url, base) => {
  let prefix
  for (const [key, value] of Object.entries(imports ?? {})) {
    const from = URL_LIKE.test(key) ? new URL(key, base).href : key
    if (from === url) return new URL(value, base).href
    if (
      from.endsWith("/") &&
      url.startsWith(from) &&
      from.length > (prefix?.[0].length ?? 0)
    ) {
      prefix = [from, value]
    }
  }
  return (
    prefix &&
    new URL(url.slice(prefix[0].length), new URL(prefix[1], base)).href
  )
}

const resolveImport = (map, base, specifier, referrer) => {
  const url = URL_LIKE.test(specifier)
    ? new URL(specifier, referrer).href
    : specifier
  for (const [scope, imports] of Object.entries(map.scopes ?? {}).toSorted(
    ([a], [b]) => b.length - a.length,
  )) {
    const from = new URL(scope, base).href
    if (
      from === referrer ||
      (from.endsWith("/") && referrer.startsWith(from))
    ) {
      const found = mapped(imports, url, base)
      if (found) return found
    }
  }
  return mapped(map.imports, url, base) ?? url
}

const BUILDER_PAGE = "/theme-builder/"
const MODULE_IMPORT =
  /\bimport\s*\(?\s*["']([^"']+)["']|\bfrom\s*["']([^"']+)["']/g

const descriptionProbes = (descriptions) =>
  descriptions
    .map((description) => description.slice(0, 40))
    .filter((probe) => probe.length === 40 && !/["'\\\n]/.test(probe))

const timelineShorthands = (css) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(ANIMATION_SHORTHAND)]
    .filter(([, value]) => TIMELINE.test(value.replace(VAR_CALL, "")))
    .map(([declaration]) => declaration.trim())

export const distProblems = ({
  dist,
  searchIndex,
  site,
  standardSite = { documents: {} },
  tokenDescriptions,
}) => {
  const files = walk(dist).toSorted()
  const urlPath = (file) =>
    `/${relative(dist, file).split(sep).join("/")}`.replace(
      /(^|\/)index\.html$/,
      "$1",
    )

  const pages = new Map()
  for (const file of files.filter((file) => file.endsWith(".html"))) {
    const ids = []
    const importMaps = []
    const links = []
    const scripts = []
    const standardSite = {}
    const styles = []
    let noindex = false
    let redirect
    const visit = (node, inExample = false) => {
      if (node.tagName === "template") return
      const id = attr(node, "id")
      if (id) ids.push(id)
      if (node.tagName === "style") {
        styles.push(node.childNodes.map((child) => child.value ?? "").join(""))
      }
      if (node.tagName === "script" && attr(node, "type") === "importmap") {
        importMaps.push(
          node.childNodes.map((child) => child.value ?? "").join(""),
        )
      }
      if (
        node.tagName === "script" &&
        attr(node, "type") === "module" &&
        attr(node, "src")
      ) {
        scripts.push(attr(node, "src"))
      }
      if (node.tagName === "a" && attr(node, "href") !== undefined) {
        links.push({ href: attr(node, "href"), inExample })
      }
      if (
        node.tagName === "link" &&
        attr(node, "rel")?.split(/\s+/).includes("alternate")
      ) {
        links.push({ href: attr(node, "href"), inExample })
      }
      if (
        node.tagName === "link" &&
        attr(node, "rel")?.startsWith("site.standard.")
      ) {
        standardSite[attr(node, "rel")] = attr(node, "href")
      }
      if (
        node.tagName === "meta" &&
        attr(node, "http-equiv")?.toLowerCase() === "refresh"
      ) {
        redirect = attr(node, "content")?.match(/url=(.+)$/i)?.[1]
      }
      if (
        node.tagName === "meta" &&
        attr(node, "name")?.toLowerCase() === "robots" &&
        /\bnoindex\b/i.test(attr(node, "content") ?? "")
      ) {
        noindex = true
      }
      const example =
        inExample ||
        Boolean(attr(node, "class")?.split(/\s+/).includes("example-preview"))
      for (const child of node.childNodes ?? []) visit(child, example)
    }
    visit(parse(readFileSync(file, "utf-8")))
    pages.set(urlPath(file), {
      ids: new Set(ids),
      importMaps,
      links,
      noindex,
      redirect,
      scripts,
      standardSite,
      styles,
      all: ids,
    })
  }

  const isFile = (path) => {
    const file = join(dist, decodeURIComponent(path))
    return existsSync(file) && statSync(file).isFile()
  }

  const resolvePage = (path, depth = 0) => {
    const page = pages.get(path) ?? pages.get(`${path}/`)
    if (!page?.redirect || depth > 5) return page
    const target = new URL(page.redirect, new URL(path, site))
    return resolvePage(target.pathname, depth + 1)
  }

  const problems = new Map()
  const problem = (message, from) => {
    if (!problems.has(message)) problems.set(message, new Set())
    problems.get(message).add(from)
  }

  const checkLink = (href, from, inExample = false) => {
    if (/^(?:data|javascript|mailto|tel):/i.test(href)) return
    const url = new URL(href, new URL(from, site))
    if (url.origin !== site.origin) return
    const path = url.pathname
    const hash = decodeURIComponent(url.hash.slice(1))
    const page = resolvePage(path)
    if (!page) {
      if (!isFile(path)) problem(`${path} does not exist`, from)
      return
    }
    if (
      hash &&
      hash !== "top" &&
      !page.ids.has(hash) &&
      !(
        path === from &&
        (PLACEHOLDER_FRAGMENTS.test(from) ||
          (inExample && !COMPONENT_PAGE.test(from)))
      )
    ) {
      problem(`${path}#${hash} has no element with that id`, from)
    }
  }

  for (const [path, page] of pages) {
    for (const { href, inExample } of page.links) {
      checkLink(href, path, inExample)
    }
    const seen = new Set()
    for (const id of page.all) {
      if (seen.has(id)) problem(`id "${id}" is used more than once`, path)
      seen.add(id)
    }
  }

  const importMaps = new Map()
  for (const [path, page] of pages) {
    for (const text of page.importMaps) {
      if (!importMaps.has(text)) importMaps.set(text, path)
    }
  }
  for (const [text, from] of importMaps) {
    const base = new URL(from, site)
    let map
    try {
      map = JSON.parse(text)
    } catch {
      problem("the import map isn't JSON", from)
      continue
    }
    const modules = [
      map.imports ?? {},
      ...Object.values(map.scopes ?? {}),
    ].flatMap((imports) =>
      Object.values(imports)
        .map((value) => new URL(value, base))
        .filter((url) => url.origin === site.origin),
    )
    const served = new Set(modules.map((url) => url.href))
    for (const url of served) {
      const path = new URL(url).pathname
      if (!isFile(path)) {
        problem(`${path} is in the import map but does not exist`, from)
        continue
      }
      const code = readFileSync(join(dist, decodeURIComponent(path)), "utf-8")
      for (const [, , specifier] of code.matchAll(SPECIFIER)) {
        const loaded = new URL(resolveImport(map, base, specifier, url))
        if (
          loaded.origin === site.origin &&
          !served.has(loaded.href) &&
          !isFile(loaded.pathname)
        ) {
          problem(
            `${path} imports "${specifier}", which loads ${loaded.pathname}, which does not exist: src/utils/import-map.ts scopes each module it serves to map its relative imports to the files the build emits`,
            from,
          )
        }
      }
    }
  }

  const stylesheets = [
    ...files
      .filter((file) => file.endsWith(".css"))
      .map((file) => [urlPath(file), readFileSync(file, "utf-8")]),
    ...[...pages].flatMap(([path, page]) =>
      page.styles.map((css) => [path, css]),
    ),
  ]
  for (const [from, css] of stylesheets) {
    for (const declaration of timelineShorthands(css)) {
      problem(
        `"${declaration}" puts a timeline in the animation shorthand, which browsers drop with the whole declaration: Lightning CSS folds an animation-timeline that follows the shorthand into it when Astro minifies, so write that rule with animation-* longhands`,
        from,
      )
    }
  }

  for (const item of searchIndex) checkLink(item.url, "/search-index/")

  for (const file of files.filter((file) => /\.(?:md|txt)$/.test(file))) {
    const from = urlPath(file)
    const text = readFileSync(file, "utf-8").replace(/(`+)[\s\S]*?\1/g, "")
    for (const [, href] of text.matchAll(MARKDOWN_LINK)) {
      if (/^(?:https?:)?\/\//.test(href) || href.startsWith("/")) {
        checkLink(href, from)
      }
    }
  }

  const indexable = (path) => {
    const page = pages.get(path)
    return page && !page.redirect && !page.noindex
  }

  for (const file of files.filter((file) => /sitemap-\d+\.xml$/.test(file))) {
    for (const [, loc] of readFileSync(file, "utf-8").matchAll(
      /<loc>([^<]+)<\/loc>/g,
    )) {
      const path = new URL(loc).pathname
      if (pages.get(path)?.noindex) {
        problem(
          `${path} is noindex but listed in the sitemap; the sitemap() filter in astro.config.mjs drops noindex pages`,
          urlPath(file),
        )
      }
    }
  }

  const domainRule = `${NETLIFY_ORIGIN}/* ${site.origin}/:splat 301!`
  const firstRule = isFile("/_redirects")
    ? readFileSync(join(dist, "_redirects"), "utf-8")
        .split("\n")
        .map((line) => line.trim().split(/\s+/).join(" "))
        .find((line) => line && !line.startsWith("#"))
    : undefined
  if (firstRule !== domainRule) {
    problem(
      `/_redirects doesn't start with "${domainRule}": public/_redirects sends the netlify.app address to site in astro.config.mjs, path included, ahead of every other rule`,
      "/_redirects",
    )
  }

  for (const [path] of pages) {
    const shared = FRAMEWORK_FREE_PREFIXES.some(
      (prefix) => path === `${prefix}/` || path.startsWith(`${prefix}/`),
    )
    const framework = FRAMEWORK_IDS.find((id) => path.startsWith(`/${id}/`))
    if ((!shared && !framework) || !indexable(path) || NO_MARKDOWN.test(path)) {
      continue
    }
    if (!isFile(markdownPath(path))) {
      problem(
        `${path} has no Markdown version: articleToMarkdown in src/integrations/html-to-markdown.mjs found no #main-content > article`,
        path,
      )
    }
  }

  for (const framework of FRAMEWORK_IDS) {
    const llms = `/${framework}/llms.txt`
    if (!isFile(llms)) {
      problem(`${llms} does not exist`, `/${framework}/`)
      continue
    }
    const listed = new Set(
      [...readFileSync(join(dist, llms), "utf-8").matchAll(MARKDOWN_LINK)].map(
        ([, href]) => new URL(href, site).pathname,
      ),
    )
    for (const [path] of pages) {
      if (
        !path.startsWith(`/${framework}/`) ||
        !indexable(path) ||
        NOT_IN_LLMS.test(path) ||
        !isFile(markdownPath(path))
      ) {
        continue
      }
      if (!listed.has(markdownPath(path))) {
        problem(
          `${markdownPath(path)} is not linked from ${llms}; llmsTxt in src/integrations/llms.mjs lists component, guide, blog, block and api pages`,
          path,
        )
      }
    }
  }

  const wellKnown = "/.well-known/site.standard.publication"
  const served = isFile(wellKnown)
    ? readFileSync(join(dist, wellKnown), "utf-8")
    : undefined
  if (served !== standardSite.publication) {
    problem(
      `${wellKnown} serves ${served === undefined ? "nothing" : `"${served}"`} instead of ${standardSite.publication === undefined ? "nothing" : `"${standardSite.publication}"`}: src/pages/.well-known/[record].ts serves the publication in src/utils/standard-site.json`,
      wellKnown,
    )
  }
  for (const [slug, uri] of Object.entries(standardSite.documents)) {
    const path = `/blog/${slug}/`
    const links = pages.get(path)?.standardSite
    if (
      links &&
      (links["site.standard.document"] !== uri ||
        links["site.standard.publication"] !== standardSite.publication)
    ) {
      problem(
        `${path} doesn't link its Standard Site records: Layout.astro adds <link rel="site.standard.publication"> and <link rel="site.standard.document"> from src/utils/standard-site.json`,
        path,
      )
    }
  }

  const probes = descriptionProbes(tokenDescriptions ?? [])
  if (probes.length > 0 && !pages.has(BUILDER_PAGE)) {
    problem(
      `${BUILDER_PAGE} is missing, so no check finds token descriptions in the Theme builder chunks`,
      BUILDER_PAGE,
    )
  }
  if (probes.length > 0) {
    const chunks = [...(pages.get(BUILDER_PAGE)?.scripts ?? [])]
    for (const chunk of chunks) {
      if (!isFile(chunk)) continue
      const code = readFileSync(join(dist, chunk), "utf-8")
      if (probes.some((probe) => code.includes(probe))) {
        problem(
          `${chunk}, a chunk of the Theme builder, holds token descriptions: its client code reads the token facts it needs from src/utils/theme-builder-tokens.json, which pnpm build-tokens writes, and imports nothing from src/tokens/`,
          BUILDER_PAGE,
        )
      }
      for (const [, call, from] of code.matchAll(MODULE_IMPORT)) {
        const specifier = call ?? from
        if (!/^\.{0,2}\//.test(specifier)) continue
        const next = posix.resolve(posix.dirname(chunk), specifier)
        if (!chunks.includes(next)) chunks.push(next)
      }
    }
  }

  return {
    pages: pages.size,
    problems: [...problems]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([message, sources]) => [message, [...sources].toSorted()]),
  }
}

const main = () => {
  const { pages, problems } = distProblems({
    dist: join(root, "dist"),
    searchIndex: readdirSync(join(root, "public/search-index")).flatMap(
      (file) =>
        JSON.parse(
          readFileSync(join(root, "public/search-index", file), "utf-8"),
        ),
    ),
    site: new URL(
      readFileSync(join(root, "astro.config.mjs"), "utf-8").match(
        /\bsite:\s*"([^"]+)"/,
      )[1],
    ),
    standardSite: JSON.parse(
      readFileSync(join(root, "src/utils/standard-site.json"), "utf-8"),
    ),
    tokenDescriptions: specTokens(
      readFileSync(join(root, "packages/opui/css/theme.palette.css"), "utf-8"),
    ).map((token) => token.description),
  })
  if (problems.length > 0) {
    for (const [message, list] of problems) {
      const examples = list.slice(0, 3).join(", ")
      console.error(
        `${message} (${list.length === 1 ? examples : `${list.length} pages, e.g. ${examples}`})`,
      )
    }
    console.error(`\n${problems.length} problem(s) in dist.`)
    process.exit(1)
  }

  console.log(`Checked ${pages} pages in dist.`)
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main()
}
