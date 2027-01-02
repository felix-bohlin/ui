import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { basename, dirname, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import remapping from "@jridgewell/remapping"
import ts from "typescript"
import {
  compileScript,
  compileTemplate,
  parse,
  registerTS,
  rewriteDefault,
} from "vue/compiler-sfc"
import {
  HYDRATED_FRAMEWORK_IDS,
  isVueElementTag,
} from "../../../src/utils/framework.js"

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)

export const FRAMEWORKS = HYDRATED_FRAMEWORK_IDS

export const SERVER_ENTRIES = ["nunjucks/eleventy.ts", "nunjucks/index.ts"]

const OUTPUTS = ["components", "nunjucks", ...FRAMEWORKS]

const SPECIFIER =
  /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"']*)\2/g

const isFile = (file) => existsSync(file) && statSync(file).isFile()

const toPosix = (path) => path.split(sep).join("/")

const relativeSpecifier = (fromDir, to) => {
  const path = toPosix(relative(fromDir, to))
  return path.startsWith(".") ? path : `./${path}`
}

export const specifiersOf = (code) =>
  [...code.matchAll(SPECIFIER)].map(([, , , specifier]) => specifier)

const resolveSource = (from, specifier) => {
  const base = resolve(dirname(from), specifier)
  return [base, `${base}.ts`, `${base}.tsx`, `${base}.js`].find(isFile)
}

export const reachable = (entries) => {
  const seen = new Set()
  const queue = [...entries]
  while (queue.length > 0) {
    const file = queue.shift()
    if (seen.has(file)) continue
    seen.add(file)
    if (file.endsWith(".d.ts")) continue
    for (const specifier of specifiersOf(readFileSync(file, "utf8"))) {
      const target = resolveSource(file, specifier)
      if (!target) {
        throw new Error(`${file} imports ${specifier}, which doesn't exist`)
      }
      queue.push(target)
    }
  }
  return [...seen].toSorted()
}

const compiles = (root, file) =>
  !file.endsWith(".d.ts") &&
  OUTPUTS.includes(toPosix(relative(root, file)).split("/")[0])

const outPath = (root, dist, file) =>
  join(dist, relative(root, file)).replace(/\.tsx?$/, ".js")

const solidOutPath = (root, dist, file) =>
  file.endsWith(".solid.tsx")
    ? join(dist, relative(root, file)).replace(/\.tsx$/, ".jsx")
    : outPath(root, dist, file)

export const sourceOf = (root, target) => {
  const path = toPosix(relative(join(root, "dist"), join(root, target)))
  if (!OUTPUTS.includes(path.split("/")[0])) return undefined
  const base = join(root, path.replace(/\.(d\.ts|jsx?)$/, ""))
  return [base, `${base}.ts`, `${base}.tsx`, `${base}.js`].find(
    (file) => isFile(file) && !file.endsWith(".d.ts"),
  )
}

const write = (file, code) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, code)
}

const SOURCE_MAPPING_URL = /\n\/\/# sourceMappingURL=\S+\s*$/

const transpile = (code, fileName, jsx = ts.JsxEmit.ReactJSX) => {
  const { outputText, sourceMapText } = ts.transpileModule(code, {
    compilerOptions: {
      jsx,
      module: ts.ModuleKind.ESNext,
      sourceMap: true,
      target: ts.ScriptTarget.ES2022,
      verbatimModuleSyntax: true,
    },
    fileName,
  })
  return { code: outputText, map: JSON.parse(sourceMapText) }
}

const writeCompiled = (out, source, { code, map }) => {
  write(
    out,
    `${code.replace(SOURCE_MAPPING_URL, "")}\n//# sourceMappingURL=${basename(out)}.map\n`,
  )
  write(
    `${out}.map`,
    JSON.stringify({
      ...map,
      file: basename(out),
      sources: [toPosix(relative(dirname(out), source))],
      sourcesContent: undefined,
    }),
  )
}

const compilerOptions = (root, dist) => ({
  declaration: true,
  declarationMap: true,
  jsx: ts.JsxEmit.ReactJSX,
  lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.es2023.d.ts"],
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  outDir: dist,
  rootDir: root,
  skipLibCheck: true,
  sourceMap: true,
  strict: true,
  target: ts.ScriptTarget.ES2022,
  types: [],
  verbatimModuleSyntax: true,
})

const report = (diagnostics) => {
  if (diagnostics.length === 0) return
  throw new Error(
    ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: (name) => name,
      getCurrentDirectory: () => process.cwd(),
      getNewLine: () => "\n",
    }),
  )
}

export const isAugmentation = (code) => /^declare (global|module)\b/m.test(code)

const buildReact = (root, dist, files) => {
  const augmentations = new Set(
    files.filter((file) => isAugmentation(readFileSync(file, "utf8"))),
  )
  const program = ts.createProgram(
    [join(root, "react/index.ts")],
    compilerOptions(root, dist),
  )
  report(
    [
      ...ts.getPreEmitDiagnostics(program),
      ...program.emit().diagnostics,
    ].filter(({ file }) => !file || !augmentations.has(resolve(file.fileName))),
  )
}

export const withImports = (code, lines) => {
  const missing = lines.filter((line) => !code.includes(line))
  if (missing.length === 0) return code
  const mapping = code.match(SOURCE_MAPPING_URL)?.[0] ?? ""
  return `${code.slice(0, code.length - mapping.length).trimEnd()}\n${missing.join("\n")}${mapping || "\n"}`
}

const keepAugmentations = (root, dist, files) => {
  for (const file of files) {
    const code = readFileSync(file, "utf8")
    if (isAugmentation(code)) {
      const out = outPath(root, dist, file)
      const declaration = out.replace(/\.js$/, ".d.ts")
      for (const emitted of [out, `${out}.map`, `${declaration}.map`]) {
        rmSync(emitted, { force: true })
      }
      write(declaration, code)
      continue
    }
    const imports = [
      ...code.matchAll(/^import type \{\} from (["'])(\.{1,2}\/[^"']*)\1$/gm),
    ]
      .filter(([, , specifier]) =>
        isAugmentation(readFileSync(resolveSource(file, specifier), "utf8")),
      )
      .map(([line]) => line)
    if (imports.length === 0) continue
    const declaration = outPath(root, dist, file).replace(/\.js$/, ".d.ts")
    writeFileSync(
      declaration,
      withImports(readFileSync(declaration, "utf8"), imports),
    )
  }
}

const typeDeepImports = (dist, framework) => {
  const elements = join(dist, framework, "elements")
  for (const file of filesIn(join(dist, "components"))) {
    if (!file.endsWith(`.${framework}.d.ts`)) continue
    const specifier = relativeSpecifier(dirname(file), elements)
    writeFileSync(
      file,
      withImports(readFileSync(file, "utf8"), [
        `import type {} from "${specifier}"`,
      ]),
    )
  }
}

const typeConfig = (root, dist, entry, extra = {}) => ({
  compilerOptions: {
    declaration: true,
    declarationMap: true,
    emitDeclarationOnly: true,
    jsx: "preserve",
    lib: ["DOM", "DOM.Iterable", "ES2023"],
    module: "ESNext",
    moduleResolution: "Bundler",
    outDir: dist,
    rootDir: root,
    skipLibCheck: true,
    strict: true,
    target: "ES2022",
    types: [],
    verbatimModuleSyntax: true,
    ...extra,
  },
  files: [join(root, entry)],
})

const withWarnings = (file, compile) => {
  const warnings = []
  const { warn } = console
  console.warn = (...args) => warnings.push(args.join(" "))
  let result
  try {
    result = compile()
  } finally {
    console.warn = warn
  }
  if (warnings.length > 0) {
    throw new Error(`${file}\n${warnings.join("\n")}`)
  }
  return result
}

export const serverVue = (descriptor, file, id, fs) => {
  const script = compileScript(descriptor, {
    fs,
    id,
    inlineTemplate: false,
    isProd: true,
    sourceMap: true,
  })
  const template = (ssr) => {
    const { code, errors, map } = compileTemplate({
      compilerOptions: {
        bindingMetadata: script.bindings,
        isCustomElement: isVueElementTag,
        isTS: true,
      },
      filename: file,
      id,
      inMap: descriptor.template.map,
      isProd: true,
      source: descriptor.template.content,
      ssr,
      ssrCssVars: [],
    })
    if (errors.length > 0) throw new Error(`${file}\n${errors.join("\n")}`)
    return { code, map }
  }
  const name = basename(file)
  return {
    render: template(false),
    server: {
      code: [
        rewriteDefault(script.content, "_sfc_main", ["typescript"]),
        `import { render } from "./${name}.render.js"`,
        `import { ssrRender } from "./${name}.ssr.js"`,
        "_sfc_main.render = render",
        "_sfc_main.ssrRender = ssrRender",
        "export default _sfc_main",
      ].join("\n"),
      map: script.map,
    },
    ssr: template(true),
  }
}

const serverSpecifiers = (code, file) =>
  code.replace(SPECIFIER, (match, before, quote, specifier) =>
    specifier.endsWith(".vue") && isFile(resolve(dirname(file), specifier))
      ? `${before}${quote}${specifier}.server.js${quote}`
      : match,
  )

export const parsedVue = (source, file) => {
  const parsed = parse(source, { filename: file })
  const { script, scriptSetup } = parsed.descriptor
  return script || scriptSetup || parsed.errors.length > 0
    ? parsed
    : parse(`<script setup lang="ts"></script>${source}`, {
        filename: file,
        ignoreEmpty: false,
      })
}

const buildVue = (root, dist, files) => {
  registerTS(() => ts)
  const fs = {
    fileExists: isFile,
    readFile: (file) => (isFile(file) ? readFileSync(file, "utf8") : undefined),
    realpath: ts.sys.realpath,
  }
  for (const file of files) {
    const source = readFileSync(file, "utf8")
    if (file.endsWith(".vue")) {
      const { descriptor, errors } = parsedVue(source, file)
      if (errors.length > 0) throw errors[0]
      const { content, map } = withWarnings(file, () =>
        compileScript(descriptor, {
          fs,
          id: relative(root, file),
          inlineTemplate: true,
          isProd: true,
          sourceMap: true,
        }),
      )
      const compiled = transpile(content, `${file}.ts`)
      writeCompiled(`${join(dist, relative(root, file))}.js`, file, {
        code: compiled.code,
        map: remapping(compiled.map, (source) =>
          source === basename(`${file}.ts`) ? map : null,
        ),
      })
      const parts = withWarnings(file, () =>
        serverVue(descriptor, file, relative(root, file), fs),
      )
      for (const [suffix, part] of Object.entries(parts)) {
        const name = `${file}.${suffix}.ts`
        const built = transpile(part.code, name)
        writeCompiled(
          `${join(dist, relative(root, file))}.${suffix}.js`,
          file,
          {
            code:
              suffix === "server"
                ? serverSpecifiers(built.code, file)
                : built.code,
            map: remapping(built.map, (source) =>
              source === basename(name) ? part.map : null,
            ),
          },
        )
      }
    } else if (compiles(root, file)) {
      writeCompiled(outPath(root, dist, file), file, transpile(source, file))
      if (file.endsWith(".vue.ts")) {
        const compiled = `./${basename(outPath(root, dist, file))}`
        writeCompiled(
          outPath(root, dist, file).replace(/\.js$/, ".server.js"),
          file,
          {
            code: [
              `export * from "${compiled}"`,
              ...(/^export default /m.test(source)
                ? [`export { default } from "${compiled}"`]
                : []),
            ].join("\n"),
            map: { mappings: "", names: [], sources: [], version: 3 },
          },
        )
      }
    }
  }
  emitVueTypes(root, dist, "vue/index.ts")
}

export const emitVueTypes = (root, dist, entry) => {
  const config = join(tmpdir(), `opui-vue-${process.pid}.json`)
  writeFileSync(
    config,
    JSON.stringify({
      ...typeConfig(root, dist, entry),
      vueCompilerOptions: {
        checkUnknownComponents: true,
        inferComponentDollarEl: true,
      },
    }),
  )
  try {
    execFileSync(
      process.execPath,
      [require.resolve("vue-tsc/bin/vue-tsc.js"), "-p", config],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    )
  } catch (error) {
    throw new Error(`vue-tsc failed\n${error.stdout}\n${error.stderr}`)
  } finally {
    rmSync(config, { force: true })
  }
}

const buildSvelte = async (root, dist, files) => {
  for (const file of files) {
    const source = readFileSync(file, "utf8")
    if (file.endsWith(".svelte")) {
      write(join(dist, relative(root, file)), source)
    } else if (compiles(root, file)) {
      writeCompiled(outPath(root, dist, file), file, transpile(source, file))
    }
  }
  const config = join(root, `tsconfig.svelte-dts-${process.pid}.json`)
  writeFileSync(
    config,
    JSON.stringify(
      typeConfig(root, dist, "svelte/index.ts", { allowJs: true }),
    ),
  )
  const { emitDts } = await import("svelte2tsx")
  try {
    await emitDts({
      declarationDir: dist,
      libRoot: root,
      svelteShimsPath: require.resolve("svelte2tsx/svelte-shims-v4.d.ts"),
      tsconfig: config,
    })
  } finally {
    rmSync(config, { force: true })
  }
}

const buildNunjucks = (root, dist) => {
  const program = ts.createProgram(
    SERVER_ENTRIES.map((entry) => join(root, entry)),
    { ...compilerOptions(root, dist), jsx: undefined },
  )
  report([...ts.getPreEmitDiagnostics(program), ...program.emit().diagnostics])
}

const buildSolid = (root, dist, files) => {
  for (const file of files) {
    if (!compiles(root, file)) continue
    writeCompiled(
      solidOutPath(root, dist, file),
      file,
      transpile(readFileSync(file, "utf8"), file, ts.JsxEmit.Preserve),
    )
  }
  const augmentations = new Set(
    files.filter((file) => isAugmentation(readFileSync(file, "utf8"))),
  )
  const program = ts.createProgram([join(root, "solid/index.ts")], {
    ...compilerOptions(root, dist),
    emitDeclarationOnly: true,
    jsx: ts.JsxEmit.Preserve,
    jsxImportSource: "@solidjs/web",
    sourceMap: false,
  })
  report(
    [
      ...ts.getPreEmitDiagnostics(program),
      ...program.emit().diagnostics,
    ].filter(({ file }) => !file || !augmentations.has(resolve(file.fileName))),
  )
}

const filesIn = (dir) =>
  readdirSync(dir, { recursive: true })
    .map((file) => join(dir, String(file)))
    .filter(isFile)

export const rewriteSpecifiers = (code, file, root, dist) =>
  code.replace(SPECIFIER, (_match, before, quote, specifier) => {
    const fromDir = dirname(file)
    const base = resolve(fromDir, specifier)
    const declaration = [`${base}.d.ts`, `${specifier}.js`]
    const inDist = [
      ...(file.endsWith(".d.ts") ? [declaration] : []),
      [base, specifier],
      [`${base}.js`, `${specifier}.js`],
      [`${base}.jsx`, `${specifier}.jsx`],
      declaration,
    ].find(([target]) => isFile(target))
    if (inDist) return `${before}${quote}${inDist[1]}${quote}`
    const source = resolve(join(root, relative(dist, fromDir)), specifier)
    if (!isFile(source)) {
      throw new Error(`${file} imports ${specifier}, which doesn't exist`)
    }
    return `${before}${quote}${relativeSpecifier(fromDir, source)}${quote}`
  })

export const buildFrameworks = async (root = resolve(here, "..")) => {
  const dist = join(root, "dist")
  for (const folder of OUTPUTS) {
    rmSync(join(dist, folder), { force: true, recursive: true })
  }
  const files = Object.fromEntries(
    FRAMEWORKS.map((framework) => [
      framework,
      reachable([join(root, framework, "index.ts")]),
    ]),
  )
  buildReact(root, dist, files.react)
  buildSolid(root, dist, files.solid)
  await buildSvelte(root, dist, files.svelte)
  buildVue(root, dist, files.vue)
  buildNunjucks(root, dist)
  for (const framework of FRAMEWORKS) {
    keepAugmentations(root, dist, files[framework])
    typeDeepImports(dist, framework)
  }
  for (const entry of readdirSync(dist, { withFileTypes: true })) {
    if (entry.isDirectory() && !OUTPUTS.includes(entry.name)) {
      rmSync(join(dist, entry.name), { force: true, recursive: true })
    }
  }
  for (const folder of OUTPUTS) {
    for (const file of filesIn(join(dist, folder))) {
      if (!/\.(jsx?|svelte|d\.ts)$/.test(file)) continue
      const code = readFileSync(file, "utf8")
      const rewritten = rewriteSpecifiers(code, file, root, dist)
      if (rewritten !== code) writeFileSync(file, rewritten)
    }
  }
  const vueIndex = join(dist, "vue", "index.js")
  writeCompiled(
    join(dist, "vue", "index.server.js"),
    join(root, "vue", "index.ts"),
    {
      code: readFileSync(vueIndex, "utf8").replace(
        SPECIFIER,
        (match, before, quote, specifier) =>
          specifier.endsWith(".vue.js") &&
          isFile(
            resolve(dirname(vueIndex), `${specifier.slice(0, -3)}.server.js`),
          )
            ? `${before}${quote}${specifier.slice(0, -3)}.server.js${quote}`
            : match,
      ),
      map: JSON.parse(readFileSync(`${vueIndex}.map`, "utf8")),
    },
  )
}
