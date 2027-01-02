import { execFileSync, spawnSync } from "node:child_process"
import {
  appendFileSync,
  existsSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))

export const GENERATOR_SCRIPTS = {
  "build-components": "scripts/build-components.ts",
  "build-examples": "scripts/build-examples.mjs",
}

export const GENERATORS = Object.keys(GENERATOR_SCRIPTS)

export const DRIVER = "node scripts/merge-generated.mjs %O %A %B %P"

const gitPath = (name, cwd) =>
  resolve(
    cwd,
    execFileSync("git", ["rev-parse", "--git-path", name], {
      cwd,
      encoding: "utf-8",
    }).trim(),
  )

const rebasing = (cwd) =>
  ["rebase-apply", "rebase-merge", "sequencer"].some((name) =>
    existsSync(gitPath(name, cwd)),
  )

export const keepsOurs = (action, inRebase) =>
  /^(?:merge|pull)\b/.test(action) && !inRebase

export const HAND_WRITTEN = {
  "packages/opui/components/": "scripts/hand-written-components.json",
  "src/component-examples/": "scripts/hand-written-examples.json",
}

const ledgerAt = (path, cwd) => {
  try {
    return JSON.parse(readFileSync(join(cwd, path), "utf-8"))
  } catch {
    return undefined
  }
}

export const listedAsHandWritten = (file, cwd = root) =>
  Object.entries(HAND_WRITTEN).some(([dir, ledger]) => {
    if (!file.startsWith(dir)) return false
    const entries = ledgerAt(ledger, cwd)
    return !entries || file.slice(dir.length) in entries
  })

export const merge = (
  [base, ours, theirs, path],
  { action = process.env.GIT_REFLOG_ACTION ?? "", cwd = process.cwd() } = {},
) => {
  const merged = spawnSync(
    "git",
    [
      "merge-file",
      "-p",
      "-L",
      "ours",
      "-L",
      "base",
      "-L",
      "theirs",
      ours,
      base,
      theirs,
    ],
    { cwd, encoding: "utf-8", maxBuffer: 256 * 1024 * 1024 },
  )
  if (merged.status === 0) {
    writeFileSync(ours, merged.stdout)
    return 0
  }
  if (merged.status === null || merged.status > 127) return 1
  if (keepsOurs(action, rebasing(cwd)) && !listedAsHandWritten(path, cwd)) {
    appendFileSync(gitPath("opui-regenerate", cwd), `${path}\n`)
    return 0
  }
  writeFileSync(ours, merged.stdout)
  return 1
}

export const commandsFor = (files, generatorOf) =>
  GENERATORS.flatMap((name) => {
    const own = files.filter((file) => generatorOf(file) === name)
    if (!own.length) return []
    if (name !== "build-examples") return [[name]]
    const folders = [...new Set(own.map((file) => file.split("/")[2]))]
    return [[name, "--only", folders.toSorted().join(",")]]
  })

export const classifier = async (cwd = root) => {
  const components = await import("./build-components.ts")
  const examples = await import("./example-targets.mjs")
  const { load, workingTree } = await import("./ledgers.ts")
  const exists = (path) => existsSync(join(cwd, path))
  const handWritten = load(
    "scripts/hand-written-components.json",
    workingTree(cwd),
  )
  return (file) =>
    components.astroSourceOf(file, exists, handWritten) ||
    components.isNunjucksLibrary(file)
      ? "build-components"
      : examples.astroSourceOf(file, (path) => (exists(path) ? "" : undefined))
        ? "build-examples"
        : undefined
}

export const attributeProblems = (attributes, generatorOf, handWritten) =>
  [...attributes].flatMap(([file, value]) => {
    const generator = generatorOf(file)
    if (generator && value !== "regenerate") {
      return [
        `${file} is written by pnpm ${generator}, yet .gitattributes merges it with merge=${value}: add a merge=regenerate glob that matches it`,
      ]
    }
    if (!generator && value === "regenerate" && !handWritten(file)) {
      return [
        `${file} is written by hand, yet .gitattributes merges it with merge=regenerate: add "${file} merge=text" below the glob that matches it, or list it in ${Object.values(HAND_WRITTEN).join(" or ")}`,
      ]
    }
    return []
  })

const runScript =
  (cwd) =>
  ([name, ...args]) =>
    spawnSync(process.execPath, [join(cwd, GENERATOR_SCRIPTS[name]), ...args], {
      cwd,
      stdio: "inherit",
    }).status

export const rebuild = async ({
  cwd = root,
  classify = classifier,
  run = runScript(cwd),
} = {}) => {
  const list = gitPath("opui-regenerate", cwd)
  if (!existsSync(list) || rebasing(cwd)) return []
  const files = [
    ...new Set(readFileSync(list, "utf-8").split("\n").filter(Boolean)),
  ].toSorted()
  rmSync(list)
  const commands = commandsFor(files, await classify(cwd))
  const failed = commands.filter((command) => run(command) !== 0)
  const named = (list) => list.map((command) => `pnpm ${command.join(" ")}`)
  return [
    `The merge kept our side of ${files.length} generated ${files.length === 1 ? "file" : "files"} both sides changed (${files.join(", ")}).`,
    ...(failed.length
      ? [
          `${named(failed).join(" and ")} failed: fix it, run it again and commit what it writes.`,
        ]
      : commands.length
        ? [`Ran ${named(commands).join(" and ")}: commit what it wrote.`]
        : []),
  ]
}

const main = async () => {
  const args = process.argv.slice(2)
  if (args[0] === "--rebuild") {
    const lines = await rebuild()
    if (lines.length) console.error(lines.join("\n"))
    return
  }
  process.exitCode = merge(args)
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main()
}
