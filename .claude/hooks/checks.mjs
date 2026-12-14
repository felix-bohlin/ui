import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join, matchesGlob } from "node:path"
import { fileURLToPath } from "node:url"

export const code = fileURLToPath(new URL("../..", import.meta.url))
export const project = process.env.CLAUDE_PROJECT_DIR ?? code

export const input = () => {
  const text = readFileSync(0, "utf-8")
  return text.trim() ? JSON.parse(text) : {}
}

const GUIDES = ["**/AGENTS.md", ".claude/agents/**", ".claude/skills/**"]

export const styledGlobs = () =>
  [
    ...((
      JSON.parse(readFileSync(`${code}package.json`, "utf-8")).scripts.lint ??
      ""
    )
      .split("&&")
      .map((command) => command.trim())
      .find((command) => command.startsWith("stylelint "))
      ?.matchAll(/"([^"]+)"/g) ?? []),
  ].map(([, glob]) => glob)

export const suites = (files) =>
  [
    ...(files.includes("TODO.md") ? ["tests/unit/todo.test.ts"] : []),
    ...(files.some((file) => GUIDES.some((glob) => matchesGlob(file, glob)))
      ? ["tests/unit/agents.test.ts", "tests/unit/instructions.test.ts"]
      : []),
  ].toSorted()

const KNIP_INPUTS = [
  "**/*.{astro,cjs,js,jsx,mjs,svelte,ts,tsx,vue}",
  "**/package.json",
  "knip.json",
]

export const watchesUnused = (files) =>
  files.some((file) => KNIP_INPUTS.some((glob) => matchesGlob(file, glob)))

export const binOf = (name) => {
  const folder = join(code, "node_modules", name)
  const { bin } = JSON.parse(
    readFileSync(join(folder, "package.json"), "utf-8"),
  )
  return join(folder, typeof bin === "string" ? bin : bin[name])
}

const CUSTOM_PROPERTY_INPUTS = [
  "packages/opui/**/*.{astro,css,svelte,tsx,vue}",
  "scripts/css-vars-allowlist.json",
  "src/**/*.{astro,css,html,svelte,tsx,vue}",
  "src/component-api/custom-properties/*.ts",
]

export const watchesCustomProperties = (files) =>
  files.some((file) =>
    CUSTOM_PROPERTY_INPUTS.some((glob) => matchesGlob(file, glob)),
  )

export const runScript = (file, args, cwd = code) => {
  try {
    execFileSync(process.execPath, [file, ...args], {
      cwd,
      encoding: "utf-8",
      env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    })
    return []
  } catch (error) {
    if (error.status === undefined || error.status === null) throw error
    return `${error.stdout ?? ""}${error.stderr ?? ""}`
      .split("\n")
      .map((line) => line.trimEnd())
      .filter(Boolean)
  }
}

export const run = (name, args, cwd = code) => runScript(binOf(name), args, cwd)

export const customProperties = (files, cwd = code) => {
  const script = join(cwd, "scripts/check-css-vars.mjs")
  return watchesCustomProperties(files) && existsSync(script)
    ? runScript(script, [], cwd)
    : []
}

export const unused = (files) =>
  watchesUnused(files) ? run("knip", ["--no-progress"]) : []

export const vitest = (files) => {
  if (!files.length) return []
  const output = run("vitest", ["run", ...files])
  const failed = output.findIndex((line) => line.includes("Failed Tests"))
  return output.slice(failed === -1 ? 0 : failed).slice(0, 60)
}
