import { execFileSync, spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import path from "node:path"
import ts from "typescript"
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest"
import * as dev from "../../packages/opui/components/dev"
import { HYDRATED_FRAMEWORK_IDS } from "../../src/utils/framework.js"
import { lightDarkSettings } from "./readme.ts"

const root = path.resolve(import.meta.dirname, "../..")
const packageDir = path.join(root, "packages/opui")
const fixturesDir = path.join(root, "tests/package/fixtures")

type Command = { args: string[]; bin?: string; package: string }

const FIXTURES: {
  build: Command
  check: Command
  framework: string
  server?: string
}[] = [
  {
    build: { args: ["build"], package: "astro" },
    check: { args: ["check"], package: "astro" },
    framework: "astro",
  },
  {
    build: { args: [], bin: "eleventy", package: "@11ty/eleventy" },
    check: { args: ["--noEmit", "-p", "."], bin: "tsc", package: "typescript" },
    framework: "nunjucks",
  },
  {
    build: { args: ["build"], package: "vite" },
    check: { args: ["--noEmit", "-p", "."], bin: "tsc", package: "typescript" },
    framework: "react",
  },
  {
    build: { args: ["build"], package: "vite" },
    check: { args: ["--noEmit", "-p", "."], bin: "tsc", package: "typescript" },
    framework: "solid",
    server: "src/entry-server.tsx",
  },
  {
    build: { args: ["build"], package: "vite" },
    check: {
      args: ["--tsconfig", "./tsconfig.json", "--fail-on-warnings"],
      package: "svelte-check",
    },
    framework: "svelte",
  },
  {
    build: { args: ["build"], package: "vite" },
    check: { args: ["--noEmit", "-p", "."], package: "vue-tsc" },
    framework: "vue",
  },
]

const run = (command: string, args: string[], cwd: string) => {
  try {
    return execFileSync(command, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    })
  } catch (error) {
    const { stderr, stdout } = error as { stderr?: string; stdout?: string }
    throw new Error(
      `${command} ${args.join(" ")} failed in ${cwd}\n${stdout ?? ""}\n${stderr ?? ""}`,
    )
  }
}

const bin = (dir: string, { bin: name, package: pkg }: Command) => {
  const manifest = JSON.parse(
    readFileSync(path.join(dir, "node_modules", pkg, "package.json"), "utf8"),
  )
  const file =
    typeof manifest.bin === "string" ? manifest.bin : manifest.bin[name ?? pkg]
  return path.join(dir, "node_modules", pkg, file)
}

const supportsNode = (range: string, version: string) => {
  const [major, minor, patch] = version.split(".").map(Number)
  return range.split("||").some((set) => {
    const match = set.trim().match(/^(>=|\^)\s*(\d+)(?:\.(\d+))?(?:\.(\d+))?$/)
    if (!match) throw new Error(`can't read the Node range "${range}"`)
    const [floorMajor, floorMinor, floorPatch] = match
      .slice(2)
      .map((part) => Number(part ?? 0))
    const atLeast =
      major !== floorMajor
        ? major > floorMajor
        : minor !== floorMinor
          ? minor > floorMinor
          : patch >= floorPatch
    return atLeast && (match[1] === ">=" || major === floorMajor)
  })
}

const nodeRefusals = (dir: string, commands: Command[], version: string) =>
  [...new Set(commands.map((command) => command.package))].flatMap((pkg) => {
    const range = JSON.parse(
      readFileSync(path.join(dir, "node_modules", pkg, "package.json"), "utf8"),
    ).engines?.node
    return range && !supportsNode(range, version)
      ? [`${pkg} needs Node ${range}`]
      : []
  })

const linkModules = (from: string, to: string) => {
  mkdirSync(to, { recursive: true })
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (entry.name === "opui-css") continue
    const source = path.join(from, entry.name)
    const target = path.join(to, entry.name)
    if (entry.isSymbolicLink()) symlinkSync(realpathSync(source), target)
    else if (entry.isDirectory() && entry.name.startsWith("@")) {
      linkModules(source, target)
    } else cpSync(source, target, { recursive: true })
  }
}

const lightDarkProblems = (css: string) =>
  css.includes("var(--lightningcss-light")
    ? [
        ...(css.includes(
          ":where(html){--lightningcss-light:initial;--lightningcss-dark: ;",
        )
          ? []
          : [
              "the build lowers light-dark() but html doesn't define --lightningcss-light and --lightningcss-dark, so every theme color is invalid: keep a literal color-scheme before color-scheme: var(--ui-color-scheme) on :where(html)",
            ]),
        ...(css.includes(
          "@media (prefers-color-scheme:dark){:where(html){--lightningcss-light: ;--lightningcss-dark:initial;",
        )
          ? []
          : [
              "the build lowers light-dark() but the prefers-color-scheme: dark block doesn't switch --lightningcss-light and --lightningcss-dark on html, so dark mode keeps the light colors: keep color-scheme: dark before color-scheme: var(--ui-color-scheme) there",
            ]),
      ]
    : []

const DEV_CHECK = String.raw`
import { createServer } from "vite"

const server = await createServer({ logLevel: "silent", server: { port: 0 } })
await server.listen()
const base = server.resolvedUrls.local[0]
const get = async (path) => {
  const response = await fetch(new URL(path, base))
  if (!response.ok) {
    throw new Error([path, response.status, await response.text()].join(" "))
  }
  return response.text()
}
const deps = new Set()
for (const entry of ["src/main.ts", "src/App.svelte"]) {
  for (const [, dep] of (await get(entry)).matchAll(
    /from "(\/node_modules\/\.vite\/deps\/[^"]+)"/g,
  )) {
    deps.add(dep)
  }
}
for (const dep of deps) await get(dep)
await server.close()
console.log([deps.size, "pre-bundled dependencies served"].join(" "))
`

const SERVER_RENDER = {
  nunjucks: String.raw`
import { readFileSync } from "node:fs"
import nunjucks from "nunjucks"
import { configure } from "opui-css/nunjucks"

const env = configure(new nunjucks.Environment(null, { autoescape: true }))
const render = (source) => env.renderString(source, {})

console.log(
  render(
    '{% from "opui/index.njk" import Button %}{% call Button({ color: "primary", type: "submit", variant: "filled" }) %}Save{% endcall %}',
  ).replace(/>\s+/g, ">").replace(/\s+</g, "<"),
)
console.log(
  render('{% import "opui/index.njk" as ui %}{% for name, macro in ui %}.{% endfor %}').length,
  "components",
)
console.log(
  "deep imports share the entry point's modules:",
  env.getTemplate("opui/DialogTitle.njk").tmplStr ===
    readFileSync("node_modules/opui-css/components/Dialog/DialogTitle.njk", "utf8"),
)
`,
  react: String.raw`
import { createElement } from "react"
import { renderToString } from "react-dom/server"
import * as opui from "opui-css/react"
import DeepDialogTitle from "opui-css/components/Dialog/DialogTitle.react"

console.log(
  renderToString(
    createElement(
      opui.Button,
      { color: "primary", type: "submit", variant: "filled" },
      "Save",
    ),
  ),
)
console.log(Object.keys(opui).length, "components")
console.log("deep imports share the entry point's modules:", DeepDialogTitle === opui.DialogTitle)
`,
  vue: String.raw`
import { createSSRApp, h } from "vue"
import { renderToString } from "vue/server-renderer"
import * as opui from "opui-css/vue"
import DeepDialogTitle from "opui-css/components/Dialog/DialogTitle.vue"

console.log(
  await renderToString(
    createSSRApp({
      render: () =>
        h(
          opui.Button,
          { color: "primary", type: "submit", variant: "filled" },
          () => "Save",
        ),
    }),
  ),
)
console.log(Object.keys(opui).length, "components")
console.log("deep imports share the entry point's modules:", DeepDialogTitle === opui.DialogTitle)
`,
}

const VITE_RESOLVE = String.raw`
import path from "node:path"
import { createServer } from "vite"

const ids = JSON.parse(process.argv[2])
const server = await createServer({
  appType: "custom",
  logLevel: "silent",
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true },
})
const importer = path.resolve("src/main.ts")
for (const environment of ["client", "ssr"]) {
  for (const id of ids) {
    const resolved = await server.environments[environment].pluginContainer.resolveId(id, importer)
    console.log([environment, id, resolved && path.relative("node_modules/opui-css", resolved.id.split("?")[0])].join(" "))
  }
}
await server.close()
`

const VITE_BUILD = String.raw`
import { build } from "vite"

const [outDir, settings] = process.argv.slice(2)
const config = JSON.parse(settings)
await build({ ...config, build: { ...config.build, outDir }, logLevel: "silent" })
`

const PRODUCTION_BUILD = String.raw`
process.env.NODE_ENV = "production"
const { build } = await import("vite")

const result = await build({
  build: {
    lib: { entry: process.argv[2], formats: ["es"] },
    minify: false,
    rollupOptions: {
      external: (id) => /^[^./\0]/.test(id) && !id.startsWith("opui-css"),
    },
    write: false,
  },
  logLevel: "silent",
  mode: "production",
})
process.stdout.write(
  [result]
    .flat()
    .flatMap(({ output }) => output)
    .map((chunk) => chunk.code ?? "")
    .join("\n"),
)
`

const DEV_ONLY = Object.keys(dev).filter(
  (name) => name === "hasName" || name.startsWith("warn"),
)

const devLeftovers = (code: string) => [
  ...(code.includes("[OPUI") ? ["[OPUI"] : []),
  ...DEV_ONLY.filter((name) => new RegExp(`\\b${name}\\(`).test(code)),
  ...new Set(
    [...code.matchAll(/^\s*(untrack|watchEffect)\(/gm)].map(([, name]) => name),
  ),
]

const cssIn = (dist: string) =>
  readdirSync(dist, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(path.join(dist, file), "utf8"))
    .join("\n")

const DEEP_IMPORTS = {
  react: ["Dialog/Dialog.react", "Dialog/DialogTitle.react"],
  solid: ["Dialog/Dialog.solid", "Dialog/DialogTitle.solid"],
  svelte: ["Dialog/Dialog.svelte", "Dialog/DialogTitle.svelte"],
  vue: ["Dialog/Dialog.vue", "Dialog/DialogTitle.vue"],
}

test("reads the Node range a fixture tool declares", () => {
  expect(supportsNode(">=22.23.4", "22.12.0")).toBe(false)
  expect(supportsNode(">=22.23.4", "22.23.4")).toBe(true)
  expect(supportsNode(">= 18.0.0", "22.12.0")).toBe(true)
  expect(supportsNode("^20.19.0 || >=22.12.0", "21.7.3")).toBe(false)
  expect(supportsNode("^20.19.0 || >=22.12.0", "20.19.0")).toBe(true)
  expect(supportsNode("^20.19.0 || >=22.12.0", "26.10.0")).toBe(true)
  expect(() => supportsNode("22.x", "22.12.0")).toThrow('"22.x"')
})

let work: string
let tarball: string
let files: string[]
let unpacked: string

beforeAll(() => {
  work = mkdtempSync(path.join(tmpdir(), "opui-package-"))
  const output = run(
    "npm",
    ["pack", "--json", "--pack-destination", work],
    packageDir,
  )
  const [result] = JSON.parse(output.slice(output.search(/^\[/m)))
  tarball = path.join(work, result.filename)
  files = result.files
    .map((file: { path: string }) => file.path)
    .toSorted() as string[]
  unpacked = path.join(work, "package")
  run("tar", ["-xzf", tarball, "-C", work], work)
})

afterAll(() => {
  if (work) rmSync(work, { force: true, recursive: true })
})

test("the tarball ships the package and nothing else", () => {
  for (const file of [
    "LICENSE",
    "README.md",
    "THIRD-PARTY-NOTICES",
    "astro/index.ts",
    "bin/opui-css.mjs",
    "components/Button/Button.astro",
    "components/Button/Button.react.tsx",
    "components/Button/Button.solid.tsx",
    "components/Button/Button.svelte",
    "components/Button/Button.vue",
    "css/compat.css",
    "css/compat/avatar.css",
    "css/components/button.css",
    "css/imports.css",
    "css/normalize.css",
    "css/open-props.css",
    "dist/op.css",
    "dist/opui.baseline-2023.css",
    "dist/opui.components.css",
    "dist/opui.css",
    "dist/opui.no-compat.css",
    "elements/callout.js",
    "elements/character-count.js",
    "elements/checkbox.js",
    "elements/combobox.js",
    "elements/copy.js",
    "elements/file-upload.js",
    "elements/password-toggle.js",
    "elements/reactions.js",
    "elements/select-all.js",
    "elements/sortable-table.js",
    "elements/step-button.js",
    "elements/toaster.js",
    "env.d.ts",
    "icons/lucide.css",
    "package.json",
    "react/index.ts",
    "skills/opui/SKILL.md",
    "skills/opui/references/index.md",
    "solid/index.ts",
    "svelte/index.ts",
    "themes/material.css",
    "tokens.json",
    "tokens/default.resolver.json",
    "tokens/vice-city.resolver.json",
    "vue/index.ts",
  ]) {
    expect(files).toContain(file)
  }
  expect(
    files.filter((file) =>
      /(^|\/)(AGENTS\.md|CHECKS\.md|TODO\.md)$|^(scripts|tests)\//.test(file),
    ),
  ).toEqual([])
})

test("every entry point is in the tarball", () => {
  const manifest = JSON.parse(
    readFileSync(path.join(packageDir, "package.json"), "utf8"),
  )
  const targets = (entry: string, value: unknown): [string, string][] =>
    value === null
      ? []
      : typeof value === "string"
        ? [[entry, value]]
        : Object.values(value as object).flatMap((nested) =>
            targets(entry, nested),
          )
  const missing = [
    ...targets("style", manifest.style),
    ...Object.entries(manifest.bin).flatMap(([name, value]) =>
      targets(`bin ${name}`, value),
    ),
    ...Object.entries(manifest.exports).flatMap(([entry, value]) =>
      targets(entry, value),
    ),
  ].filter(([, target]) => {
    const pattern = new RegExp(
      `^${target
        .replace(/^\.\//, "")
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replaceAll("*", ".+")}$`,
    )
    return !files.some((file) => pattern.test(file))
  })
  expect(missing).toEqual([])
})

const SOURCE_FILE = /\.(astro|js|jsx|mjs|svelte|ts|tsx|vue)$/

const sideEffectImports = (file: string, code: string) =>
  [...code.matchAll(/^\s*import\s+["']([^"']+)["']/gm)].flatMap(
    ([, specifier]) =>
      specifier.startsWith(".")
        ? [path.posix.join(path.posix.dirname(file), specifier)]
        : specifier.startsWith("opui-css/")
          ? [specifier.slice("opui-css/".length)]
          : [],
  )

const keptBy = (patterns: string[], file: string) =>
  patterns.some((pattern) =>
    pattern.includes("/")
      ? path.posix.matchesGlob(file, pattern.replace(/^\.\//, ""))
      : path.posix.matchesGlob(path.posix.basename(file), pattern),
  )

test("sideEffects keeps every file the package imports for its side effects or that defines an element", () => {
  const sample = ["*.css", "./elements/*.js"]
  expect(keptBy(sample, "css/components/button.css")).toBe(true)
  expect(keptBy(sample, "elements/copy.js")).toBe(true)
  expect(keptBy(sample, "elements/internal/nullish.js")).toBe(false)
  expect(
    sideEffectImports(
      "components/Copy/Copy.vue",
      'import "../../elements/copy.js"\nimport { h } from "vue"\n',
    ),
  ).toEqual(["elements/copy.js"])

  const { sideEffects } = JSON.parse(
    readFileSync(path.join(unpacked, "package.json"), "utf8"),
  )
  const needed = new Set<string>()
  for (const file of files.filter((file) => SOURCE_FILE.test(file))) {
    const code = readFileSync(path.join(unpacked, file), "utf8")
    if (code.includes("customElements.define(")) needed.add(file)
    for (const target of sideEffectImports(file, code)) needed.add(target)
  }
  expect(needed.size).toBeGreaterThan(0)
  expect([...needed].filter((file) => !keptBy(sideEffects, file))).toEqual([])
})

test("every compiled component file has a deep import, with its types, and Node takes the server build of a Vue file", () => {
  const consumer = path.join(work, "deep-imports")
  mkdirSync(path.join(consumer, "node_modules"), { recursive: true })
  writeFileSync(path.join(consumer, "package.json"), '{ "type": "module" }')
  symlinkSync(unpacked, path.join(consumer, "node_modules/opui-css"))
  const require = createRequire(path.join(consumer, "index.js"))
  const inPackage = (file: string) =>
    path.relative(realpathSync(unpacked), realpathSync(file))
  const typesOf = (specifier: string, resolution: "Bundler" | "NodeNext") => {
    const { resolvedModule } = ts.resolveModuleName(
      specifier,
      path.join(consumer, "index.ts"),
      {
        module: ts.ModuleKind[resolution === "Bundler" ? "ESNext" : "NodeNext"],
        moduleResolution: ts.ModuleResolutionKind[resolution],
      },
      ts.sys,
    )
    return resolvedModule && inPackage(resolvedModule.resolvedFileName)
  }
  const compiled = files.filter((file) =>
    /^dist\/components\/.+\.(react\.js|svelte|svelte\.js|vue\.js)$/.test(file),
  )
  expect(compiled.length).toBeGreaterThan(0)
  expect(
    compiled.flatMap((file) => {
      const specifier = `opui-css/${file
        .replace(/^dist\//, "")
        .replace(/\.(react|vue)\.js$/, ".$1")}`
      const declaration = file.replace(/(\.svelte)?(\.js)?$/, "$1.d.ts")
      return [
        [
          specifier,
          inPackage(require.resolve(specifier)),
          file.replace(/\.vue\.js$/, ".vue.server.js"),
        ],
        ...(["Bundler", "NodeNext"] as const).map((resolution) => [
          `${specifier} (types, ${resolution})`,
          typesOf(specifier, resolution),
          declaration,
        ]),
      ]
        .filter(([, resolved, expected]) => resolved !== expected)
        .map(([name, resolved]) => `${name} resolves to ${resolved}`)
    }),
    "a deep import that misses dist loads a second copy of the component next to the one the entry point loads",
  ).toEqual([])
})

test("every entry point's types and the declarations they import resolve with bundler, node16 and nodenext", () => {
  const consumer = path.join(work, "entry-types")
  mkdirSync(path.join(consumer, "node_modules"), { recursive: true })
  writeFileSync(path.join(consumer, "package.json"), '{ "type": "module" }')
  symlinkSync(unpacked, path.join(consumer, "node_modules/opui-css"))
  const index = path.join(consumer, "index.ts")
  const entries = [
    "opui-css/package.json",
    "opui-css/react",
    "opui-css/svelte",
    "opui-css/tokens.json",
    "opui-css/tokens/default.resolver.json",
    "opui-css/vue",
    ...files
      .filter((file) => /^elements\/[^/]+\.js$/.test(file))
      .map((file) => `opui-css/${file}`),
  ]
  expect(entries).toContain("opui-css/elements/toaster.js")
  expect(entries).toContain("opui-css/elements/checkbox.js")
  expect(
    (["Bundler", "Node16", "NodeNext"] as const).flatMap((resolution) => {
      const options = {
        module: ts.ModuleKind[resolution === "Bundler" ? "ESNext" : resolution],
        moduleResolution: ts.ModuleResolutionKind[resolution],
        resolveJsonModule: true,
      }
      const seen = new Set<string>()
      const unresolved: string[] = []
      const queue = entries.map((entry) => [entry, index] as const)
      for (const [specifier, from] of queue) {
        const resolved = ts.resolveModuleName(
          specifier,
          from,
          options,
          ts.sys,
          undefined,
          undefined,
          ts.ModuleKind.ESNext,
        ).resolvedModule?.resolvedFileName
        if (!resolved) {
          const importer =
            from === index
              ? "the consumer"
              : path.relative(realpathSync(unpacked), realpathSync(from))
          unresolved.push(`${resolution}: ${specifier} from ${importer}`)
          continue
        }
        if (seen.has(resolved) || !resolved.endsWith(".d.ts")) continue
        seen.add(resolved)
        for (const { fileName } of ts.preProcessFile(
          readFileSync(resolved, "utf8"),
          true,
          true,
        ).importedFiles) {
          if (fileName.startsWith(".")) queue.push([fileName, resolved])
        }
      }
      expect(seen.size).toBeGreaterThan(entries.length)
      return unresolved
    }),
    "an import TypeScript can't resolve makes the types it brings in any, and skipLibCheck hides the error",
  ).toEqual([])
})

test("every deep import brings the element types its props read", () => {
  const importsOf = (file: string) =>
    ts
      .preProcessFile(readFileSync(path.join(unpacked, file), "utf8"))
      .importedFiles.map(({ fileName }) =>
        path.posix.join(path.posix.dirname(file), fileName),
      )
  const deep = HYDRATED_FRAMEWORK_IDS.map((framework) => ({
    elements: `dist/${framework}/elements.js`,
    files: files.filter(
      (file) =>
        file.startsWith("dist/components/") &&
        file.endsWith(`.${framework}.d.ts`),
    ),
  }))
  expect(deep.filter(({ files }) => files.length === 0)).toEqual([])
  expect(
    deep.flatMap(({ elements, files }) =>
      files.filter((file) => !importsOf(file).includes(elements)),
    ),
    "imported on its own, this component has no type for its custom element or for attributes such as commandfor",
  ).toEqual([])
})

const COMPILED = new RegExp(
  `^dist/(components|${HYDRATED_FRAMEWORK_IDS.join("|")})/.+\\.(d\\.ts|jsx?)$`,
)

test("every compiled file has a source map to a source in the package", () => {
  const compiled = files.filter(
    (file) => COMPILED.test(file) && !file.endsWith("/elements.d.ts"),
  )
  expect(compiled.length).toBeGreaterThan(0)
  expect(
    compiled.flatMap((file) => {
      const map = `${file}.map`
      const comment = `//# sourceMappingURL=${path.basename(map)}`
      const code = readFileSync(path.join(unpacked, file), "utf8")
      if (!code.trimEnd().endsWith(comment)) {
        return [`${file} doesn't end with ${comment}`]
      }
      if (!files.includes(map)) return [`${map} is missing`]
      const { sources } = JSON.parse(
        readFileSync(path.join(unpacked, map), "utf8"),
      ) as { sources: string[] }
      return sources
        .map((source) => path.posix.join(path.posix.dirname(file), source))
        .filter((source) => !files.includes(source))
        .map((source) => `${map} points to ${source}, which isn't shipped`)
    }),
  ).toEqual([])
})

test("dist/opui.css starts with the layer order", () => {
  const layers = readFileSync(path.join(packageDir, "css/layers.css"), "utf8")
    .trim()
    .split("\n")
  const css = readFileSync(path.join(unpacked, "dist/opui.css"), "utf8")
  expect(layers[0]).toMatch(/^@layer libraries, theme, /)
  expect(css.split("\n").slice(0, layers.length)).toEqual(layers)
})

test("dist/opui.no-compat.css leaves out the compat layer", () => {
  const css = (file: string) =>
    readFileSync(path.join(unpacked, "dist", file), "utf8")
  expect(css("opui.css")).toContain("@layer components.compat {")
  expect(css("opui.baseline-2023.css")).toContain("@layer components.compat {")
  expect(css("opui.no-compat.css")).not.toContain("@layer components.compat {")
})

test("dist/op.css has no palette, as MIGRATING.md promises", () => {
  const css = readFileSync(path.join(unpacked, "dist/op.css"), "utf8")
  expect(css.length).toBeGreaterThan(0)
  expect(
    [...css.matchAll(/(?<![\w-])(--(?:color|palette)-[\w-]*)\s*:/g)].map(
      ([, name]) => name,
    ),
    "css/open-props.css imports Open Props' palette again",
  ).toEqual([])
})

test("only dist/op.css declares Open Props, as MIGRATING.md promises", () => {
  const declared = (css: string) =>
    new Set(
      [...css.matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)].map(([, name]) => name),
    )
  const openProps = declared(
    readFileSync(path.join(unpacked, "dist/op.css"), "utf8"),
  )
  const leaks = (file: string, css: string) =>
    [...declared(css)]
      .filter((name) => openProps.has(name))
      .map((name) => `${file} declares ${name}`)
  expect(leaks("sample.css", ":where(html) { --size-3: 1rem; }")).toEqual([
    "sample.css declares --size-3",
  ])
  const bundles = readdirSync(path.join(unpacked, "dist")).filter(
    (file) => file.endsWith(".css") && file !== "op.css",
  )
  expect(bundles).toContain("opui.css")
  expect(
    bundles.flatMap((file) =>
      leaks(file, readFileSync(path.join(unpacked, "dist", file), "utf8")),
    ),
    "scripts/build.mjs bundles css/open-props.css again",
  ).toEqual([])
})

const specifiersIn = (text: string) => [
  ...new Set(
    [...text.matchAll(/(?<![\w@/.-])opui-css\/((?:[\w.*/-]|<[\w-]+>)+)/g)]
      .map(([, subpath = ""]) => subpath.replace(/\.+$/, ""))
      .filter(Boolean),
  ),
]

const DOCS_SOURCE = /\.(astro|html|md|mdx|svelte|ts|tsx|vue)$/

describe("every opui-css specifier resolves in the tarball", () => {
  let exported: (subpath: string) => boolean

  beforeAll(() => {
    const consumer = path.join(work, "specifiers")
    mkdirSync(path.join(consumer, "node_modules"), { recursive: true })
    symlinkSync(unpacked, path.join(consumer, "node_modules/opui-css"))
    const require = createRequire(path.join(consumer, "index.js"))
    const resolves = (subpath: string) => {
      try {
        require.resolve(`opui-css/${subpath}`)
        return true
      } catch {
        return false
      }
    }
    const PLACEHOLDER = /(\*)|<[^>]+>/
    const shipped = files.flatMap((file) => [
      file,
      file.replace(/\.[^./]+$/, ""),
    ])
    const candidates = (subpath: string) => {
      if (!PLACEHOLDER.test(subpath)) return [subpath]
      const pattern = new RegExp(
        `^${subpath
          .split(new RegExp(PLACEHOLDER, "g"))
          .map((part, index) =>
            index % 2 === 1
              ? part === "*"
                ? ".+"
                : "[^/]+"
              : (part ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          )
          .join("")}$`,
      )
      return shipped.filter((file) => pattern.test(file))
    }
    exported = (subpath) =>
      subpath.endsWith("/")
        ? files.some((file) => file.startsWith(subpath))
        : candidates(subpath).some(resolves)
    expect(candidates("components/*.react")).toContain(
      "components/Button/Button.react",
    )
    expect(candidates("components/<Name>.react")).toEqual([])
  })

  test("finds the specifiers in prose, code and markup, and flags a missing one", () => {
    expect(
      specifiersIn(
        'import "opui-css/css/imports.css" from opui-css/elements/, <code>opui-css/components/*</code>, opui-css/{script.file} and opui-css/....',
      ),
    ).toEqual(["css/imports.css", "elements/", "components/*"])
    expect(exported("css/imports.css")).toBe(true)
    expect(exported("css/components/<name>.css")).toBe(true)
    expect(exported("elements/")).toBe(true)
    expect(exported("elements/checkbox.js")).toBe(true)
    expect(exported("elements/internal/nullish.js")).toBe(false)
    expect(exported("css/nope.css")).toBe(false)
    expect(exported("nope/")).toBe(false)
  })

  test.each([
    {
      name: "the README",
      sources: () => [path.join(unpacked, "README.md")],
    },
    {
      name: "the agent skill",
      sources: () =>
        files
          .filter((file) => file.startsWith("skills/opui/"))
          .map((file) => path.join(unpacked, file)),
    },
    {
      name: "the docs",
      sources: () =>
        readdirSync(path.join(root, "src"), { recursive: true })
          .map(String)
          .filter((file) => DOCS_SOURCE.test(file))
          .map((file) => path.join(root, "src", file)),
    },
  ])("in $name", ({ sources }) => {
    const found = sources().flatMap((file) =>
      specifiersIn(readFileSync(file, "utf8")).map((subpath) => ({
        file,
        subpath,
      })),
    )
    expect(found.length).toBeGreaterThan(0)
    expect(
      found
        .filter(({ subpath }) => !exported(subpath))
        .map(
          ({ file, subpath }) =>
            `${path.relative(file.startsWith(unpacked) ? unpacked : root, file)}: ${subpath}`,
        ),
      "these opui-css/... paths aren't in the package or aren't exported",
    ).toEqual([])
  })
})

describe("the opui-css command", () => {
  let dir: string
  let skill: string[]

  const opuiIn = (cwd: string, ...args: string[]) => {
    const result = spawnSync(
      "node",
      [path.join(unpacked, "bin/opui-css.mjs"), ...args],
      { cwd, encoding: "utf8" },
    )
    return { output: `${result.stdout}${result.stderr}`, status: result.status }
  }

  const opui = (...args: string[]) => opuiIn(dir, ...args)

  const files = (folder: string) =>
    readdirSync(folder, { recursive: true })
      .map(String)
      .filter((file) => statSync(path.join(folder, file)).isFile())
      .toSorted()

  beforeAll(() => {
    dir = path.join(work, "command")
    mkdirSync(dir)
    skill = files(path.join(unpacked, "skills/opui"))
  })

  test("the package declares it as a bin", () => {
    const manifest = JSON.parse(
      readFileSync(path.join(unpacked, "package.json"), "utf8"),
    )
    expect(manifest.bin).toEqual({ "opui-css": "./bin/opui-css.mjs" })
  })

  test("skill copies the skill into .agents/skills/opui, and says how to copy it for Claude Code", () => {
    const { output, status } = opui("skill")
    const target = path.join(dir, ".agents/skills/opui")
    expect(status).toBe(0)
    expect(output).toContain(path.join(".agents", "skills", "opui"))
    expect(output).toContain("npx opui-css skill --dir .claude/skills")
    expect(existsSync(path.join(dir, ".claude"))).toBe(false)
    expect(output).toContain(
      JSON.parse(readFileSync(path.join(unpacked, "package.json"), "utf8"))
        .version,
    )
    expect(files(target)).toEqual(skill)
    expect(skill).toContain("SKILL.md")
    expect(skill).toContain(path.join("references", "index.md"))
    expect(skill).toContain(path.join("references", "button.md"))
    expect(readFileSync(path.join(target, "SKILL.md"), "utf8")).toBe(
      readFileSync(path.join(unpacked, "skills/opui/SKILL.md"), "utf8"),
    )
  })

  test("skill refuses to replace a copy without --force", () => {
    const target = path.join(dir, ".agents/skills/opui")
    writeFileSync(path.join(target, "stale.md"), "")
    const refused = opui("skill")
    expect(refused.status).not.toBe(0)
    expect(refused.output).toContain("--force")
    expect(existsSync(path.join(target, "stale.md"))).toBe(true)
    expect(opui("skill", "--force").status).toBe(0)
    expect(files(target)).toEqual(skill)
  })

  test.each([
    {
      make: (project: string) => mkdirSync(path.join(project, ".claude")),
      name: "a .claude folder",
    },
    {
      make: (project: string) =>
        writeFileSync(path.join(project, "CLAUDE.md"), ""),
      name: "a CLAUDE.md",
    },
  ])(
    "skill also copies it into .claude/skills/opui in a project with $name",
    ({ make }) => {
      const project = mkdtempSync(path.join(work, "claude-"))
      make(project)
      const { output, status } = opuiIn(project, "skill")
      expect(status).toBe(0)
      expect(output).toContain(path.join(".agents", "skills", "opui"))
      expect(output).toContain(path.join(".claude", "skills", "opui"))
      expect(output).not.toContain("--dir")
      expect(files(path.join(project, ".agents/skills/opui"))).toEqual(skill)
      expect(files(path.join(project, ".claude/skills/opui"))).toEqual(skill)
    },
  )

  test("skill names the copy that exists and writes neither without --force", () => {
    const project = mkdtempSync(path.join(work, "claude-"))
    mkdirSync(path.join(project, ".claude/skills/opui"), { recursive: true })
    const refused = opuiIn(project, "skill")
    expect(refused.status).not.toBe(0)
    expect(refused.output).toContain(path.join(".claude", "skills", "opui"))
    expect(refused.output).toContain("--force")
    expect(existsSync(path.join(project, ".agents"))).toBe(false)
  })

  test("skill --dir copies it into another skills folder only", () => {
    const { output, status } = opui("skill", "--dir", "agents/skills")
    expect(status).toBe(0)
    expect(output).toContain(path.join("agents", "skills", "opui"))
    expect(output).not.toContain(".claude")
    expect(files(path.join(dir, "agents/skills/opui"))).toEqual(skill)
  })

  test("skill --framework leaves out the other frameworks", () => {
    const { output, status } = opui(
      "skill",
      "--framework",
      "react",
      "--dir",
      "react-skill",
    )
    expect(status).toBe(0)
    expect(output).toContain("Copied the opui skill for React from opui-css")
    const target = path.join(dir, "react-skill/opui")
    expect(files(target)).toEqual(skill)
    expect(readFileSync(path.join(target, "SKILL.md"), "utf8")).toContain(
      "npx opui-css skill --framework react --force",
    )
    const refused = opui("skill", "--framework", "angular")
    expect(refused.status).not.toBe(0)
    expect(refused.output).toContain(
      "--framework takes astro, html, nunjucks, react, solid, svelte or vue.",
    )
    expect(opui("check", "x.css", "--framework", "react").output).toContain(
      "--framework is an option of skill.",
    )
  })

  test("check explains a shared problem once, in full with --format full and as JSON with --format json", () => {
    writeFileSync(
      path.join(dir, "shared.css"),
      "@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n    --ui-text: oklch(0.3 0 0);\n    --ui-text-strong: oklch(0.2 0 0);\n    --ui-text-subtle: oklch(0.4 0 0);\n  }\n}",
    )
    const compact = opui("check", "shared.css")
    const full = opui("check", "shared.css", "--format", "full")
    const json = opui("check", "shared.css", "--format", "json")
    expect([compact.status, full.status, json.status]).toEqual([0, 0, 0])
    expect(compact.output).toContain(
      "  The same goes for --ui-text-strong (line 4), --ui-text-subtle (line 5)",
    )
    expect(compact.output.length).toBeLessThan(full.output.length / 2)
    expect(full.output).toContain("shared.css:5: warning: --ui-text-subtle")
    const report = JSON.parse(json.output)
    expect(report.tokens).toBe(3)
    expect(
      report.problems.map(
        ({ file, line, rule }: { [key: string]: string }) =>
          `${file}:${line} ${rule}`,
      ),
    ).toContain("shared.css:5 unmeasured-contrast")
    expect(opui("check", "shared.css", "--format", "xml").output).toContain(
      "--format takes compact, full or json.",
    )
    rmSync(path.join(dir, "shared.css"))
  })

  test.each([
    { args: ["--help"], name: "--help" },
    { args: [], name: "no command" },
    { args: ["unknown"], name: "an unknown command" },
    { args: ["check"], name: "check without a file" },
    { args: ["check", "missing.html"], name: "check with a missing file" },
    { args: ["tokens", "--flat"], name: "tokens without a file" },
    { args: ["tokens", "mine.json"], name: "tokens without a layout" },
  ])("$name prints the usage and fails", ({ args }) => {
    const { output, status } = opui(...args)
    expect(status).not.toBe(0)
    expect(output).toContain("Usage: npx opui-css skill")
  })

  const FIELD = (id: string, labelFor = id) =>
    `<div class="ui-field"><label class="ui-label" for="${labelFor}">Quantity</label><span class="ui-field-container"><input aria-describedby="${id}-end-text" id="${id}" type="number"></span><span class="ui-end-text" id="${id}-end-text">Up to 10 per order.</span></div>`

  test("check without parse5 says how to install it", () => {
    writeFileSync(path.join(dir, "page.html"), FIELD("quantity"))
    const { output, status } = opui("check", "page.html")
    expect(status).not.toBe(0)
    expect(output).toContain("npm install --save-dev parse5")
  })

  test("check reads a theme without parse5, and names each token no style reads or mode value no style query matches", () => {
    writeFileSync(
      path.join(dir, "theme.css"),
      "@layer theme.custom {\n  :where(html) {\n    --ui-button-hover: layer;\n    --brand-accent: oklch(0.5 0.1 250);\n  }\n}",
    )
    const passed = opui("check", "theme.css")
    expect(passed.status).toBe(0)
    expect(passed.output).toContain("Checked 1 token in 1 stylesheet")
    writeFileSync(
      path.join(dir, "broken.css"),
      ":where(html) {\n  --ui-buton-hover: shade-all;\n  --ui-button-edge: shaed;\n}",
    )
    const { output, status } = opui("check", "broken.css")
    expect(status).not.toBe(0)
    expect(output).toContain("broken.css:2: --ui-buton-hover is no opui token")
    expect(output).toContain("Did you mean --ui-button-hover?")
    expect(output).toContain(
      "broken.css:3: --ui-button-edge: shaed matches no style query",
    )
    expect(output).toContain("2 problems in 2 tokens in 1 stylesheet.")
    rmSync(path.join(dir, "broken.css"))
  })

  test("check prints a theme warning with its rule's link and passes, and skips what --exceptions lists", () => {
    writeFileSync(
      path.join(dir, "keys.css"),
      "@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n    --ui-kbd-font-size: 12px;\n  }\n}",
    )
    const warned = opui("check", "keys.css")
    expect(warned.status).toBe(0)
    expect(warned.output).toContain(
      "keys.css:3: warning: --ui-kbd-font-size: 12px sizes text",
    )
    expect(warned.output).toContain("[em-unit]")
    expect(warned.output).toContain(
      "em-unit: https://opui.dev/html/guide/customizing/#check-em-unit",
    )
    expect(warned.output).toContain("1 warning in 1 token in 1 stylesheet.")
    writeFileSync(
      path.join(dir, "exceptions.json"),
      JSON.stringify({
        "contrast-revert": { "--ui-on-primary": "14.2:1 on our primary" },
        "em-unit": { "--ui-kbd-font-size": "our keys stay 12px" },
      }),
    )
    const excepted = opui(
      "check",
      "keys.css",
      "--exceptions",
      "exceptions.json",
    )
    expect(excepted.status).toBe(0)
    expect(excepted.output).not.toContain("keys.css:3")
    expect(excepted.output).toContain(
      "exceptions.json: warning: contrast-revert excepts --ui-on-primary, which no checked stylesheet needs. Remove it.",
    )
    writeFileSync(
      path.join(dir, "exceptions.json"),
      JSON.stringify({ "em-unti": { "--ui-kbd-font-size": "a reason" } }),
    )
    const refused = opui("check", "keys.css", "--exceptions", "exceptions.json")
    expect(refused.status).not.toBe(0)
    expect(refused.output).toContain(
      "exceptions.json: em-unti is no rule of the theme check.",
    )
    expect(opui("skill", "--exceptions", "exceptions.json").output).toContain(
      "--exceptions is an option of check.",
    )
    rmSync(path.join(dir, "keys.css"))
    rmSync(path.join(dir, "exceptions.json"))
  })

  test("check --base compares a theme with the theme it builds on", () => {
    writeFileSync(
      path.join(dir, "base.css"),
      "@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n    --ui-button-hover: none;\n  }\n}",
    )
    writeFileSync(
      path.join(dir, "mine.css"),
      "@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n    --ui-button-hover: shade;\n  }\n}",
    )
    expect(opui("check", "mine.css").output).toContain(
      "mine.css:3: warning: --ui-button-hover: shade repeats what the components read",
    )
    const based = opui("check", "mine.css", "base.css", "--base", "base.css")
    expect(based.status).toBe(0)
    expect(based.output).not.toContain("warning")
    expect(opui("check", "mine.css", "--base", "missing.css").output).toContain(
      "missing.css: not found",
    )
    expect(opui("skill", "--base", "base.css").output).toContain(
      "--base is an option of check.",
    )
    rmSync(path.join(dir, "base.css"))
    rmSync(path.join(dir, "mine.css"))
  })

  test("tokens moves the opui tokens of a file into a group per section and back", () => {
    const mine = {
      brand: { $type: "dimension", gap: { $value: "{ui-space-4}" } },
      "ui-card-padding": { $type: "dimension", $value: "{brand.gap}" },
    }
    writeFileSync(path.join(dir, "mine.json"), JSON.stringify(mine))
    const grouped = opui("tokens", "--grouped", "mine.json")
    expect(grouped.status).toBe(0)
    expect(JSON.parse(grouped.output)).toEqual({
      brand: { $type: "dimension", gap: { $value: "{spacing.ui-space-4}" } },
      card: {
        "ui-card-padding": { $type: "dimension", $value: "{brand.gap}" },
      },
    })
    writeFileSync(path.join(dir, "grouped.json"), grouped.output)
    const written = opui("tokens", "--flat", "grouped.json", "-o", "flat.json")
    expect(written).toEqual({
      output: "Wrote flat tokens from grouped.json to flat.json\n",
      status: 0,
    })
    expect(readFileSync(path.join(dir, "flat.json"), "utf8")).toBe(
      `${JSON.stringify(mine, null, 2)}\n`,
    )
    writeFileSync(
      path.join(dir, "both.json"),
      JSON.stringify({
        brand: { "ui-space-4": { $value: "1px" } },
        "ui-space-4": { $value: "2px" },
      }),
    )
    expect(opui("tokens", "--flat", "both.json")).toEqual({
      output:
        "both.json: brand.ui-space-4 and ui-space-4 would both be ui-space-4: rename one of them\n",
      status: 1,
    })
    expect(opui("check", "mine.json", "--grouped").output).toContain(
      "--grouped is an option of tokens.",
    )
    for (const file of [
      "both.json",
      "flat.json",
      "grouped.json",
      "mine.json",
    ]) {
      rmSync(path.join(dir, file))
    }
  })

  test("opui-css/regroup exports regroup, with its types", () => {
    mkdirSync(path.join(work, "node_modules"))
    symlinkSync(unpacked, path.join(work, "node_modules/opui-css"))
    const result = spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "--eval",
        'import { regroup } from "opui-css/regroup"\nimport tokens from "opui-css/tokens.json" with { type: "json" }\nconsole.log(JSON.stringify(regroup(tokens, "grouped").card["ui-card-padding"].$value))',
      ],
      { cwd: dir, encoding: "utf8" },
    )
    const { resolvedModule } = ts.resolveModuleName(
      "opui-css/regroup",
      path.join(dir, "index.ts"),
      {
        module: ts.ModuleKind.NodeNext,
        moduleResolution: ts.ModuleResolutionKind.NodeNext,
      },
      ts.sys,
    )
    rmSync(path.join(work, "node_modules"), { force: true, recursive: true })
    expect(result.stderr).toBe("")
    expect(JSON.parse(result.stdout)).toBe("{spacing.ui-space-4}")
    expect(
      resolvedModule &&
        path.relative(
          realpathSync(unpacked),
          realpathSync(resolvedModule.resolvedFileName),
        ),
    ).toBe(path.join("bin", "regroup.d.mts"))
  })

  test("opui-css/check exports checkTheme, which runs without parse5", () => {
    mkdirSync(path.join(work, "node_modules"))
    symlinkSync(unpacked, path.join(work, "node_modules/opui-css"))
    const result = spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "--eval",
        'import { checkTheme } from "opui-css/check"\nconsole.log(JSON.stringify(checkTheme(process.argv[1], { exceptions: { "every-scope": { "--ui-text": "a sample" } } })))',
        ":root {\n  --ui-buton-hover: none;\n  --ui-text: oklch(0.3 0 0);\n}",
      ],
      { cwd: dir, encoding: "utf8" },
    )
    rmSync(path.join(work, "node_modules"), { force: true, recursive: true })
    expect(result.stderr).toBe("")
    const { excepted, problems, tokens } = JSON.parse(result.stdout)
    expect(tokens).toBe(2)
    expect(
      problems.map(
        ({ line, rule, severity }: { [key: string]: string }) =>
          `${line} ${severity} ${rule}`,
      ),
    ).toEqual([
      "2 error unknown-token",
      "3 warning contrast-revert",
      "3 warning unmeasured-contrast",
    ])
    expect(excepted).toEqual([
      expect.objectContaining({
        reason: "a sample",
        rule: "every-scope",
        token: "--ui-text",
        url: "https://opui.dev/html/guide/customizing/#check-every-scope",
      }),
    ])
  })

  describe("with parse5 installed", () => {
    beforeAll(() => {
      mkdirSync(path.join(work, "node_modules"))
      symlinkSync(
        realpathSync(path.join(root, "node_modules/parse5")),
        path.join(work, "node_modules/parse5"),
      )
    })

    afterAll(() => {
      rmSync(path.join(work, "node_modules"), { force: true, recursive: true })
    })

    test("check passes fields that follow their control's id", () => {
      const { output, status } = opui("check", "page.html")
      expect(status).toBe(0)
      expect(output).toContain("Checked 1 field in 1 file")
    })

    test("check names the file, line and problem of each field, and fails", () => {
      writeFileSync(
        path.join(dir, "broken.html"),
        `<!doctype html>\n<main>\n${FIELD("quantity", "amount")}\n</main>`,
      )
      const { output, status } = opui("check", "broken.html")
      expect(status).not.toBe(0)
      expect(output).toContain(
        'broken.html:3: #quantity: the label\'s for is "amount", not "quantity"',
      )
      expect(output).toContain("1 problem in 1 field in 1 file.")
    })

    test("check lists the scripts the HTML needs, and passes", () => {
      mkdirSync(path.join(dir, "scripts"))
      writeFileSync(
        path.join(dir, "scripts/a.html"),
        `<opui-copy></opui-copy>${FIELD("a")}`,
      )
      writeFileSync(
        path.join(dir, "scripts/b.html"),
        '<opui-copy></opui-copy><menu class="ui-menu"><li><a href="/">Home</a></li></menu>',
      )
      const { output, status } = opui("check", "scripts")
      expect(status).toBe(0)
      expect(output).toContain(
        `  opui-css/elements/copy.js: <opui-copy> in ${path.join("scripts", "a.html")} and 1 more file\n  opui-css/elements/menu.js: a link or a submit or reset button in a menu in ${path.join("scripts", "b.html")}\n`,
      )
      expect(opui("check", "page.html").output).not.toContain("Scripts")
    })

    test("check reads the .html files of a folder and skips node_modules", () => {
      mkdirSync(path.join(dir, "site/node_modules"), { recursive: true })
      writeFileSync(path.join(dir, "site/a.html"), FIELD("a"))
      writeFileSync(path.join(dir, "site/b.html"), FIELD("b"))
      writeFileSync(
        path.join(dir, "site/node_modules/c.html"),
        FIELD("c", "elsewhere"),
      )
      const { output, status } = opui("check", "site")
      expect(status).toBe(0)
      expect(output).toContain("Checked 2 fields in 2 files")
    })

    test("opui-css/check exports checkHtml, with its types", () => {
      symlinkSync(unpacked, path.join(work, "node_modules/opui-css"))
      const result = spawnSync(
        process.execPath,
        [
          "--input-type=module",
          "--eval",
          'import { checkHtml } from "opui-css/check"\nconsole.log(JSON.stringify(checkHtml(process.argv[1])))',
          FIELD("quantity", "amount"),
        ],
        { cwd: dir, encoding: "utf8" },
      )
      expect(JSON.parse(result.stdout)).toEqual({
        fields: 1,
        problems: [
          {
            line: 1,
            message: '#quantity: the label\'s for is "amount", not "quantity"',
          },
        ],
      })
      const { resolvedModule } = ts.resolveModuleName(
        "opui-css/check",
        path.join(dir, "index.ts"),
        {
          module: ts.ModuleKind.NodeNext,
          moduleResolution: ts.ModuleResolutionKind.NodeNext,
        },
        ts.sys,
      )
      expect(
        resolvedModule &&
          path.relative(
            realpathSync(unpacked),
            realpathSync(resolvedModule.resolvedFileName),
          ),
      ).toBe(path.join("bin", "check.d.mts"))
    })

    test("check says when the HTML has no fields", () => {
      writeFileSync(path.join(dir, "empty.html"), '<div id="root"></div>')
      const { output, status } = opui("check", "empty.html")
      expect(status).toBe(0)
      expect(output).toContain("Found no fields in 1 file.")
    })
  })
})

describe.each(FIXTURES)(
  "$framework fixture",
  ({ build, check, framework, server }) => {
    let dir: string
    const refusals = nodeRefusals(
      path.join(fixturesDir, framework),
      [build, check],
      process.versions.node,
    )

    beforeEach(({ skip }) => {
      skip(refusals.length > 0, refusals.join(", "))
    })

    beforeAll(() => {
      const fixture = path.join(fixturesDir, framework)
      dir = path.join(work, framework)
      cpSync(fixture, dir, {
        filter: (source) =>
          ![".astro", "dist", "node_modules"].includes(path.basename(source)),
        recursive: true,
      })
      linkModules(
        path.join(fixture, "node_modules"),
        path.join(dir, "node_modules"),
      )
      const target = path.join(dir, "node_modules/opui-css")
      mkdirSync(target)
      run("tar", ["-xzf", tarball, "--strip-components=1", "-C", target], dir)
    })

    test("type checks against the installed package", () => {
      run("node", [bin(dir, check), ...check.args], dir)
    })

    test.runIf(framework === "react")(
      "a component imported on its own takes children and invoker attributes",
      () => {
        const index = readFileSync(
          path.join(unpacked, "react/elements.ts"),
          "utf8",
        )
        const names = [...index.matchAll(/^ {6}"opui-([\w-]+)"/gm)].map(
          ([, tag]) =>
            tag.replaceAll(/(?:^|-)(\w)/g, (_match, letter: string) =>
              letter.toUpperCase(),
            ),
        )
        expect(names).toContain("Callout")
        const sources = new Map<string, ts.SourceFile | undefined>()
        const options: ts.CompilerOptions = {
          jsx: ts.JsxEmit.ReactJSX,
          lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.es2023.d.ts"],
          module: ts.ModuleKind.NodeNext,
          moduleResolution: ts.ModuleResolutionKind.NodeNext,
          noEmit: true,
          skipLibCheck: true,
          strict: true,
          types: [],
        }
        const host = ts.createCompilerHost(options)
        const read = host.getSourceFile
        host.getSourceFile = (file, ...rest) => {
          if (!sources.has(file)) sources.set(file, read(file, ...rest))
          return sources.get(file)
        }
        const errorsOf = (name: string, code: string) => {
          const file = path.join(dir, "src", `Deep${name}.ts`)
          writeFileSync(file, code)
          return ts
            .getPreEmitDiagnostics(ts.createProgram([file], options, host))
            .map(
              ({ messageText }) =>
                `${name}: ${ts.flattenDiagnosticMessageText(messageText, "\n")}`,
            )
        }
        const sample = (name: string, prop: string) =>
          `import type { ComponentProps } from "react"\nimport type Deep from "opui-css/components/${name}/${name}.react"\nexport type Value = ComponentProps<typeof Deep>["${prop}"]\n`
        expect(errorsOf("Unknown", sample("Callout", "unknown"))).toHaveLength(
          1,
        )
        expect([
          ...names.flatMap((name) => errorsOf(name, sample(name, "id"))),
          ...errorsOf("Children", sample("Callout", "children")),
          ...errorsOf("Button", sample("Button", "commandfor")),
        ]).toEqual([])
      },
    )

    test("builds with the installed package", () => {
      run("node", [bin(dir, build), ...build.args], dir)
      const dist = path.join(dir, "dist")
      const html = readFileSync(path.join(dist, "index.html"), "utf8")
      expect(html).toMatch(
        framework === "astro" || framework === "nunjucks"
          ? /class="ui-button/
          : /<script type="module"/,
      )
      const css = cssIn(dist)
      expect(css).toContain("@layer libraries")
      expect(css).toContain(".ui-button")
      expect(lightDarkProblems(css)).toEqual([])
    })

    test.runIf(framework === "react")(
      "the README's vite.config setting keeps light-dark(), which the default build rewrites",
      () => {
        const { vite } = lightDarkSettings(
          readFileSync(path.join(unpacked, "README.md"), "utf8"),
        )
        writeFileSync(path.join(dir, "vite-build.mjs"), VITE_BUILD)
        const built = (outDir: string, settings: object) => {
          run("node", ["vite-build.mjs", outDir, JSON.stringify(settings)], dir)
          return cssIn(path.join(dir, outDir))
        }
        expect(
          built("dist-default", {}),
          "Vite's default build keeps light-dark() now: remove the vite.config block from the README's Builds that rewrite light-dark() section",
        ).not.toContain("light-dark(")
        const css = built("dist-readme", vite)
        expect(
          css,
          "the vite.config block in the README's Builds that rewrite light-dark() section no longer keeps light-dark()",
        ).toContain("light-dark(")
        expect(lightDarkProblems(css)).toEqual([])
      },
    )

    test.runIf(HYDRATED_FRAMEWORK_IDS.some((id) => id === framework))(
      "a production build leaves out the dev warnings and the code that computes what they check",
      () => {
        writeFileSync(path.join(dir, "production-build.mjs"), PRODUCTION_BUILD)
        writeFileSync(
          path.join(dir, "production-entry.js"),
          `export * from "opui-css/${framework}"\n`,
        )
        expect(
          devLeftovers(
            run("node", ["production-build.mjs", "production-entry.js"], dir),
          ),
          `the ${framework} components still call these in a production build: put each warning behind \`if (DEV)\` from components/dev.ts`,
        ).toEqual([])
      },
    )

    test.runIf(framework === "vue")(
      "the production check flags a warning without the flag, and an effect that only ran one",
      () => {
        writeFileSync(path.join(dir, "production-build.mjs"), PRODUCTION_BUILD)
        const leftovers = (name: string, call: string) => {
          writeFileSync(
            path.join(dir, `${name}.js`),
            `import { watchEffect } from "vue"\nimport { DEV, hasName, warnUnnamed } from "opui-css/dist/components/dev.js"\nexport const sample = (props) => {\n  ${call}\n  return [watchEffect, props.label]\n}\n`,
          )
          return devLeftovers(
            run("node", ["production-build.mjs", `${name}.js`], dir),
          )
        }
        expect(
          leftovers(
            "unguarded",
            'warnUnnamed("Sample", hasName(props, undefined))',
          ),
        ).toEqual(["hasName"])
        expect(
          leftovers(
            "effect",
            'watchEffect(() => warnUnnamed("Sample", props.label))',
          ),
        ).toEqual(["watchEffect"])
        expect(
          leftovers(
            "guarded",
            'if (DEV) warnUnnamed("Sample", hasName(props, undefined))',
          ),
        ).toEqual([])
      },
    )

    test.runIf(framework in SERVER_RENDER)(
      "renders on the server in Node, without a bundler",
      () => {
        writeFileSync(
          path.join(dir, "server-render.mjs"),
          SERVER_RENDER[framework as keyof typeof SERVER_RENDER],
        )
        const output = run("node", ["server-render.mjs"], dir).replaceAll(
          /<!--[[\]]-->/g,
          "",
        )
        expect(output).toMatch(
          /^<button class="ui-button ui-primary ui-filled" type="submit">Save<\/button>$/m,
        )
        expect(output).toMatch(/^[1-9]\d* components$/m)
        expect(output).toMatch(
          /^deep imports share the entry point's modules: true$/m,
        )
      },
    )

    test.runIf(framework in DEEP_IMPORTS)(
      "Vite resolves the entry point and deep imports into dist, on the client and the server",
      () => {
        writeFileSync(path.join(dir, "vite-resolve.mjs"), VITE_RESOLVE)
        const ids = [
          `opui-css/${framework}`,
          ...DEEP_IMPORTS[framework as keyof typeof DEEP_IMPORTS].map(
            (file) => `opui-css/components/${file}`,
          ),
        ]
        const lines = run(
          "node",
          ["vite-resolve.mjs", JSON.stringify(ids)],
          dir,
        )
          .trim()
          .split("\n")
        expect(lines).toHaveLength(ids.length * 2)
        expect(
          lines.filter((line) => !/ dist\/\S+\.(jsx?|svelte)$/.test(line)),
          "these resolve outside dist, so a deep import and the entry point would load two copies",
        ).toEqual([])
      },
    )

    test.runIf(server)("renders hydratable markup on the server", () => {
      run(
        "node",
        [bin(dir, build), "build", "--ssr", server!, "--outDir", "dist-server"],
        dir,
      )
      const html = run(
        "node",
        [
          "--input-type=module",
          "--eval",
          'const { render } = await import("./dist-server/entry-server.js"); process.stdout.write(render())',
        ],
        dir,
      )
      expect(html).toContain('class="ui-button')
      expect(html).toMatch(/<button _hk=\S+/)
    })

    test.runIf(framework === "svelte")(
      "the dev server pre-bundles the package and serves it",
      () => {
        writeFileSync(path.join(dir, "dev-check.mjs"), DEV_CHECK)
        expect(run("node", ["dev-check.mjs"], dir)).toMatch(
          /^[1-9]\d* pre-bundled dependencies served$/m,
        )
      },
    )
  },
)

test("a build that lowers light-dark() needs its variables on html", () => {
  const token = "--x:var(--lightningcss-light,a)var(--lightningcss-dark,b)"
  expect(
    lightDarkProblems(
      `:where(html){color-scheme:var(--ui-color-scheme);${token}}`,
    ),
  ).toHaveLength(2)
  expect(
    lightDarkProblems(
      `:where(html){--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;color-scheme:var(--ui-color-scheme);${token}}@media (prefers-color-scheme:dark){:where(html){--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark}}`,
    ),
  ).toEqual([])
  expect(lightDarkProblems(":where(html){--x:light-dark(a,b)}")).toEqual([])
})
