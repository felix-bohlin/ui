import { existsSync, readFileSync, realpathSync } from "node:fs"
import { readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import {
  exampleExtension,
  HYDRATED_FRAMEWORK_IDS,
  TYPES_FILES,
} from "../src/utils/framework.js"
import {
  DIAGNOSTICS,
  explain,
  type Sample,
  SAMPLE_FILE,
} from "./component-diagnostics.ts"
import { toReact } from "./component-react.ts"
import {
  type Component,
  type Meaning,
  meaningOf,
  type MeaningOptions,
  need,
} from "./component-meaning.ts"
import { withFreeNames } from "./component-names.ts"
import { loadApis, readComponent } from "./component-reader.ts"
import {
  compileNunjucksComponent,
  componentFiles,
  NUNJUCKS_DIR,
  nunjucksOutputs,
} from "./component-nunjucks.ts"
import { folderOf, isRefusal, root, unsupported } from "./component-shared.ts"
import { toSolid } from "./component-solid.ts"
import { toSvelte } from "./component-svelte.ts"
import {
  folderTypes,
  readTypes,
  toTypes,
  type Types,
} from "./component-types.ts"
import { toVue } from "./component-vue.ts"
import { formatStably } from "./format.ts"
import { load } from "./ledgers.ts"

export { loadApis, readComponent, readTypes, toTypes }

type HandWritten = Record<string, unknown>

type Exists = (file: string) => boolean

type CaughtError = Error & { code?: string }

const componentsDir = join(root, "packages/opui/components")

const asError = (error: unknown): CaughtError =>
  error instanceof Error ? error : new Error(String(error))

export const PORTS = Object.fromEntries(
  HYDRATED_FRAMEWORK_IDS.map((framework) => [
    framework,
    `.${exampleExtension(framework)}`,
  ]),
)

export const TYPE_FILES = Object.fromEntries(
  HYDRATED_FRAMEWORK_IDS.map((framework) => [
    framework,
    TYPES_FILES[framework],
  ]),
)

export const EMITTERS = {
  react: toReact,
  solid: toSolid,
  svelte: toSvelte,
  vue: toVue,
}

export const compileComponent = async (
  source: string,
  file: string,
  options: MeaningOptions = {},
) => {
  const meaning = await meaningOf(source, file, options)
  const withTypes = (known: Meaning) => ({ ...known, ...need(known.typeFacts) })
  const named = withTypes(meaning)
  const { folder, name } = named
  const outputs = new Map<string, string>()
  const refused = new Map<string, CaughtError>()
  for (const framework of HYDRATED_FRAMEWORK_IDS) {
    const target = `packages/opui/components/${folder}/${name}${PORTS[framework]}`
    try {
      const { text } = await withFreeNames(
        framework,
        named,
        EMITTERS[framework],
        async (renames) =>
          withTypes(await meaningOf(source, file, { ...options, renames })),
      )
      outputs.set(target, await formatStably(text, target))
    } catch (error) {
      refused.set(target, asError(error))
    }
  }
  if (refused.size === HYDRATED_FRAMEWORK_IDS.length)
    throw [...refused.values()][0]
  return { component: named, outputs, refused }
}

export const handWrittenProblems = (
  handWritten: HandWritten,
  exists: Exists,
) => {
  const files = Object.keys(handWritten)
  const list = "scripts/hand-written-components.json"
  return [
    ...(files.every((file, index) => !index || files[index - 1] < file)
      ? []
      : [`${list} is not sorted`]),
    ...files.flatMap((file) =>
      exists(`packages/opui/components/${file}`)
        ? []
        : [`${list} names ${file}, which doesn't exist`],
    ),
  ]
}

export const NUNJUCKS_EXTENSION = `.${exampleExtension("nunjucks")}`

const COMPILED_FILE = new RegExp(
  `^packages/opui/components/([^/]+)/(?:([^/]+)(${[
    ...Object.values(PORTS),
    NUNJUCKS_EXTENSION,
  ]
    .map((extension) => extension.replace(/\./g, "\\."))
    .join("|")})|(${Object.values(TYPE_FILES).join("|")}))$`,
)

const NUNJUCKS_FILES = new Set([
  `${NUNJUCKS_DIR}/index.njk`,
  `${NUNJUCKS_DIR}/macros.ts`,
])

export const isNunjucksLibrary = (file: string) => NUNJUCKS_FILES.has(file)

export const astroSourceOf = (
  file: string,
  exists: Exists,
  handWritten: HandWritten = load("scripts/hand-written-components.json"),
) => {
  const match = COMPILED_FILE.exec(file)
  if (!match) return undefined
  const [, folder, name, , typeFile] = match
  if (file.replace("packages/opui/components/", "") in handWritten) {
    return undefined
  }
  const source = typeFile
    ? `packages/opui/components/${folder}/types.astro.ts`
    : `packages/opui/components/${folder}/${name}.astro`
  return exists(source) ? source : undefined
}

const folderTypeFiles = (
  types: Types,
  components: readonly Component[],
  allCompiled: boolean,
) => {
  if (!allCompiled) {
    throw unsupported(
      "BC606",
      types.file,
      "a folder with a hand-written component",
    )
  }
  return toTypes(types, components)
}

export const refusalsOf = async (sample: Sample) => {
  const { api, astro, file = SAMPLE_FILE, types } = sample
  const folder = folderOf(file)
  const read = types ? readTypes(folder, types) : folderTypes(folder)
  const refusals: CaughtError[] = []
  const attempt = async <Result>(run: () => Promise<Result> | Result) => {
    try {
      return await run()
    } catch (error) {
      if (!isRefusal(error)) throw error
      refusals.push(error)
    }
  }
  const compiled = await attempt(() =>
    compileComponent(astro, file, { ...(api && { api }), types: read }),
  )
  refusals.push(...(compiled?.refused.values() ?? []))
  if (types) {
    await attempt(() =>
      folderTypeFiles(
        read,
        compiled ? [compiled.component] : [],
        compiled?.refused.size === 0,
      ),
    )
  }
  await attempt(() =>
    compileNunjucksComponent(astro, file, { ...(api && { api }), types: read }),
  )
  return refusals
}

export const generate = async ({
  only = [],
  handWritten = load("scripts/hand-written-components.json"),
}: { handWritten?: HandWritten; only?: readonly string[] } = {}) => {
  const folders = (await readdir(componentsDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()
  const unknown = only.filter((name) => !folders.includes(name))
  if (unknown.length > 0) {
    throw new Error(`--only names no component folder: ${unknown.join(", ")}`)
  }
  const outputs = new Map<string, string>()
  const problems = handWrittenProblems(handWritten, (file) =>
    existsSync(join(root, file)),
  )
  const skipped: string[] = []
  for (const folder of folders) {
    if (only.length > 0 && !only.includes(folder)) continue
    const files = (await readdir(join(componentsDir, folder))).toSorted()
    const types = folderTypes(folder)
    const components: Component[] = []
    let allCompiled = true
    for (const file of files.filter((entry) => entry.endsWith(".astro"))) {
      const key = `${folder}/${file}`
      const relative = `packages/opui/components/${key}`
      try {
        const {
          component,
          outputs: compiled,
          refused,
        } = await compileComponent(
          await readFile(join(componentsDir, key), "utf8"),
          relative,
        )
        for (const [target, error] of refused) {
          allCompiled = false
          const ledgerKey = target.replace("packages/opui/components/", "")
          const message = `${relative}: ${error.message}`
          if (ledgerKey in handWritten) skipped.push(message)
          else problems.push(message)
        }
        components.push(component)
        for (const [target, code] of compiled) {
          const ledgerKey = target.replace("packages/opui/components/", "")
          if (ledgerKey in handWritten) continue
          outputs.set(target, code)
        }
      } catch (error) {
        allCompiled = false
        const ledgerKeys = Object.values(PORTS).map(
          (extension) => `${folder}/${file.replace(/\.astro$/, extension)}`,
        )
        const { message: told } = asError(error)
        const message = told.startsWith(relative)
          ? told
          : `${relative}: ${told}`
        if (ledgerKeys.every((ledgerKey) => ledgerKey in handWritten)) {
          skipped.push(message)
        } else {
          problems.push(message)
        }
      }
    }
    try {
      const typeFiles = folderTypeFiles(types, components, allCompiled)
      for (const framework of HYDRATED_FRAMEWORK_IDS) {
        const typeFile = TYPE_FILES[framework]
        const target = `packages/opui/components/${folder}/${typeFile}`
        if (`${folder}/${typeFile}` in handWritten) continue
        outputs.set(target, await formatStably(typeFiles[framework], target))
      }
    } catch (error) {
      const { message: told } = asError(error)
      const message = told.startsWith(types.file)
        ? told
        : `${types.file}: ${told}`
      if (
        Object.values(TYPE_FILES).every(
          (typeFile) => `${folder}/${typeFile}` in handWritten,
        )
      ) {
        skipped.push(message)
      } else {
        problems.push(message)
      }
    }
  }
  try {
    for (const [target, code] of await nunjucksOutputs(
      await componentFiles(),
    )) {
      const [, folder] = COMPILED_FILE.exec(target) ?? []
      if (folder && only.length > 0 && !only.includes(folder)) continue
      outputs.set(
        target,
        target.endsWith(".ts") ? await formatStably(code, target) : code,
      )
    }
  } catch (error) {
    problems.push(asError(error).message)
  }
  return { outputs, problems, skipped }
}

const explainHint = (problems: readonly string[]) =>
  problems.some((problem) => / \[BC\d{3}\]$/.test(problem))
    ? [
        "\nRun pnpm build-components --explain <code> for what a [BC...] code refuses and how to fix it.",
      ]
    : []

const main = async () => {
  const { values } = parseArgs({
    options: {
      check: { type: "boolean" },
      explain: { type: "string" },
      only: { type: "string" },
      report: { type: "boolean" },
    },
    strict: true,
  })
  if (values.explain) {
    console.log(explain(values.explain))
    if (!(values.explain in DIAGNOSTICS)) process.exitCode = 1
    return
  }
  const { outputs, problems, skipped } = await generate({
    only: values.only?.split(",") ?? [],
  })
  const read = (file: string) => {
    try {
      return readFileSync(join(root, file), "utf8")
    } catch {
      return undefined
    }
  }
  if (values.report) {
    console.log(skipped.join("\n"))
    console.log(
      `\n${outputs.size} files compile, ${skipped.length} stay hand-written.`,
    )
  }
  const stale = [...outputs]
    .filter(([file, code]) => read(file) !== code)
    .map(([file]) =>
      isNunjucksLibrary(file)
        ? `${file} is stale: run pnpm build-components`
        : `${file} is stale: edit ${astroSourceOf(file, () => true, {})} and run pnpm build-components`,
    )
  if (values.check) {
    const errors = [...problems, ...stale]
    if (errors.length > 0) {
      console.error([...errors, ...explainHint(problems)].join("\n"))
      process.exit(1)
    }
    console.log(`Checked ${outputs.size} component files.`)
    return
  }
  for (const [file, code] of outputs) {
    if (read(file) === code) continue
    await writeFile(join(root, file), code)
    console.log(`Wrote ${file}`)
  }
  if (problems.length > 0) {
    console.error([...problems, ...explainHint(problems)].join("\n"))
    process.exit(1)
  }
  console.log(`Generated ${outputs.size} component files.`)
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main().catch((error) => {
    console.error(asError(error).message)
    process.exit(1)
  })
}
