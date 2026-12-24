import { existsSync, readFileSync, realpathSync } from "node:fs"
import { readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import {
  exampleExtension,
  HYDRATED_FRAMEWORK_IDS,
  type HydratedFrameworkId,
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
  componentFiles,
  type Macro,
  NUNJUCKS_DIR,
  nunjucksOutputs,
  toMacro,
} from "./component-nunjucks.ts"
import {
  folderOf,
  isRefusal,
  type Refusal,
  root,
  unsupported,
} from "./component-shared.ts"
import { toSolid } from "./component-solid.ts"
import { toSvelte } from "./component-svelte.ts"
import { folderTypes, readTypes, type Types } from "./component-types.ts"
import { type TypedComponent, typedFolder } from "./component-types-folder.ts"
import { rewrittenTypes } from "./component-types-rewrite.ts"
import { vueTypes } from "./component-types-vue.ts"
import { toVue } from "./component-vue.ts"
import { formatStably } from "./format.ts"
import { load } from "./ledgers.ts"

export { loadApis, readComponent, readTypes }

type HandWritten = Record<string, unknown>

type Exists = (file: string) => boolean

type Target = HydratedFrameworkId | "nunjucks"

type Outcomes = {
  outputs: Map<string, string>
  refused: Map<string, Refusal>
}

const COMPONENTS = "packages/opui/components/"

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

export const NUNJUCKS_EXTENSION = `.${exampleExtension("nunjucks")}`

const TARGETS: readonly Target[] = [...HYDRATED_FRAMEWORK_IDS, "nunjucks"]

const isPort = (target: Target) => target !== "nunjucks"

const targetFile = (file: string, target: Target) =>
  file.replace(/\.astro$/, isPort(target) ? PORTS[target] : NUNJUCKS_EXTENSION)

const attempting =
  ({ refused }: Outcomes) =>
  async <Result>(
    files: readonly string[],
    run: () => Promise<Result> | Result,
  ) => {
    try {
      return await run()
    } catch (error) {
      if (!isRefusal(error)) {
        throw new Error(`The compiler crashed on ${files.join(", ")}`, {
          cause: error,
        })
      }
      for (const file of files) refused.set(file, error)
      return undefined
    }
  }

export const compileComponent = async (
  source: string,
  file: string,
  {
    targets = TARGETS,
    ...options
  }: MeaningOptions & { targets?: readonly Target[] } = {},
) => {
  const outcomes: Outcomes = { outputs: new Map(), refused: new Map() }
  const attempt = attempting(outcomes)
  const ports = targets.filter(isPort)
  const filesOf = (wanted: readonly Target[]) =>
    wanted.map((target) => targetFile(file, target))
  const withTypes = (meaning: Meaning) => ({
    ...meaning,
    ...need(meaning.typeFacts),
  })
  const meaning = await attempt(filesOf(targets), () =>
    meaningOf(source, file, options),
  )
  const component =
    meaning && (await attempt(filesOf(ports), () => withTypes(meaning)))
  if (component) {
    for (const framework of ports) {
      const target = targetFile(file, framework)
      await attempt([target], async () => {
        const { text } = await withFreeNames(
          framework,
          component,
          EMITTERS[framework],
          async (renames) =>
            withTypes(await meaningOf(source, file, { ...options, renames })),
        )
        outcomes.outputs.set(target, await formatStably(text, target))
      })
    }
  }
  let macro: Macro | undefined
  if (meaning && targets.includes("nunjucks")) {
    const target = targetFile(file, "nunjucks")
    macro = await attempt([target], () => toMacro(meaning))
    if (macro) outcomes.outputs.set(target, macro.template)
  }
  return { ...outcomes, component, macro }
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
    ...files.flatMap((file) =>
      file.endsWith(NUNJUCKS_EXTENSION)
        ? [
            `${list} names ${file}, but a macro can't be written by hand: ${NUNJUCKS_DIR}/macros.ts ships the compiled ones. Support the construct in scripts/component-nunjucks.ts`,
          ]
        : [],
    ),
  ]
}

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
  if (file.replace(COMPONENTS, "") in handWritten) {
    return undefined
  }
  const source = typeFile
    ? `packages/opui/components/${folder}/types.astro.ts`
    : `packages/opui/components/${folder}/${name}.astro`
  return exists(source) ? source : undefined
}

export const toTypes = (
  types: Types,
  components: readonly TypedComponent[],
) => {
  const folder = typedFolder(types, components)
  return {
    react: rewrittenTypes("react", folder),
    solid: rewrittenTypes("solid", folder),
    svelte: rewrittenTypes("svelte", folder),
    vue: vueTypes(folder),
  }
}

const compileTypes = async (
  types: Types,
  components: readonly Component[],
  allCompiled: boolean,
) => {
  const outcomes: Outcomes = { outputs: new Map(), refused: new Map() }
  const fileOf = (framework: HydratedFrameworkId) =>
    `${COMPONENTS}${types.folder}/${TYPE_FILES[framework]}`
  await attempting(outcomes)(HYDRATED_FRAMEWORK_IDS.map(fileOf), async () => {
    if (!allCompiled) {
      throw unsupported(
        "BC606",
        types.file,
        "a folder with a hand-written component",
      )
    }
    const typeFiles = toTypes(types, components)
    for (const framework of HYDRATED_FRAMEWORK_IDS) {
      const file = fileOf(framework)
      outcomes.outputs.set(file, await formatStably(typeFiles[framework], file))
    }
  })
  return outcomes
}

const allPortsCompiled = ({ outputs }: Outcomes, file: string) =>
  HYDRATED_FRAMEWORK_IDS.every((framework) =>
    outputs.has(targetFile(file, framework)),
  )

export const refusalsOf = async (sample: Sample) => {
  const { api, astro, file = SAMPLE_FILE, types } = sample
  const folder = folderOf(file)
  const read = types ? readTypes(folder, types) : folderTypes(folder)
  const compiled = await compileComponent(astro, file, {
    ...(api && { api }),
    types: read,
  })
  const { component, refused } = compiled
  const folderFiles =
    types &&
    (await compileTypes(
      read,
      component ? [component] : [],
      allPortsCompiled(compiled, file),
    ))
  return [
    ...new Set([...refused.values(), ...(folderFiles?.refused.values() ?? [])]),
  ]
}

export const compileAll = async ({
  only = [],
  targets = TARGETS,
}: { only?: readonly string[]; targets?: readonly Target[] } = {}) => {
  const folders = Map.groupBy(await componentFiles(), folderOf)
  const unknown = only.filter((name) => !folders.has(name))
  if (unknown.length > 0) {
    throw new Error(`--only names no component folder: ${unknown.join(", ")}`)
  }
  const outputs = new Map<string, string>()
  const refused = new Map<string, Refusal>()
  const macros: Macro[] = []
  const add = (outcomes: Outcomes) => {
    for (const [file, code] of outcomes.outputs) outputs.set(file, code)
    for (const [file, refusal] of outcomes.refused) refused.set(file, refusal)
  }
  for (const [folder, files] of folders) {
    const selected = only.length === 0 || only.includes(folder)
    const wanted = targets.filter((target) => selected || !isPort(target))
    const components: Component[] = []
    let allCompiled = true
    for (const file of files) {
      const { component, macro, ...outcomes } = await compileComponent(
        await readFile(join(root, file), "utf8"),
        file,
        { targets: wanted },
      )
      allCompiled &&= allPortsCompiled(outcomes, file)
      if (component) components.push(component)
      if (macro) macros.push(macro)
      add(selected ? outcomes : { ...outcomes, outputs: new Map() })
    }
    if (wanted.some(isPort)) {
      add(await compileTypes(folderTypes(folder), components, allCompiled))
    }
  }
  if (targets.includes("nunjucks")) {
    for (const [file, code] of nunjucksOutputs(macros)) {
      outputs.set(
        file,
        file.endsWith(".ts") ? await formatStably(code, file) : code,
      )
    }
  }
  return { macros, outputs, refused }
}

export const withLedger = (
  { outputs, refused }: Outcomes,
  handWritten: HandWritten,
  exists: Exists,
) => {
  const isListed = (file: string) => file.replace(COMPONENTS, "") in handWritten
  const refusals = [...Map.groupBy(refused, ([, { message }]) => message)].map(
    ([message, files]) => ({
      message,
      skipped: files.every(([file]) => isListed(file)),
    }),
  )
  const messages = (skipped: boolean) =>
    refusals
      .filter((refusal) => refusal.skipped === skipped)
      .map(({ message }) => message)
  return {
    outputs: new Map([...outputs].filter(([file]) => !isListed(file))),
    problems: [...handWrittenProblems(handWritten, exists), ...messages(false)],
    skipped: messages(true),
  }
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
  const { outputs, problems, skipped } = withLedger(
    await compileAll({ only: values.only?.split(",") ?? [] }),
    load("scripts/hand-written-components.json"),
    (file) => existsSync(join(root, file)),
  )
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
    console.error(error.cause ? error : error.message)
    process.exit(1)
  })
}
