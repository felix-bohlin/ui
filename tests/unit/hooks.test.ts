import { execFileSync, spawnSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { afterAll, beforeEach, describe, expect, test } from "vitest"
import {
  binOf,
  customProperties,
  run,
  styledGlobs,
  suites,
  watchesCustomProperties,
  watchesUnused,
} from "../../.claude/hooks/checks.mjs"
import { checkFiles, report } from "../../scripts/check-staged.mjs"

const EM_DASH = String.fromCodePoint(0x2014)

const temps: string[] = []
const tempDir = (prefix: string) => {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  temps.push(dir)
  return dir
}

afterAll(() => {
  for (const dir of temps) rmSync(dir, { force: true, recursive: true })
})

const settings = JSON.parse(readFileSync(".claude/settings.json", "utf-8"))

const hook = (script: string, input: object, project = process.cwd()) =>
  spawnSync("node", [script], {
    encoding: "utf-8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: project },
    input: JSON.stringify(input),
  })

test("every hook command runs a file that exists", () => {
  const commands: string[] = Object.values(settings.hooks).flatMap((entries) =>
    (entries as { hooks: { command: string }[] }[]).flatMap(({ hooks }) =>
      hooks.map(({ command }) => command),
    ),
  )
  expect(
    commands
      .map(
        (command) =>
          command.match(/\$CLAUDE_PROJECT_DIR"?\/([^\s"]+)/)?.[1] ?? command,
      )
      .filter((file) => !existsSync(file)),
  ).toEqual([])
})

describe("post-edit", { timeout: 30_000 }, () => {
  const project = tempDir("opui-hook-")
  mkdirSync(join(project, "docs"))
  writeFileSync(join(project, "docs/clean.md"), "One, two.\n")
  writeFileSync(join(project, "docs/dash.md"), `One ${EM_DASH} two.\n`)

  test("reports a problem in the edited file to Claude", () => {
    const result = hook(
      ".claude/hooks/post-edit.mjs",
      { tool_input: { file_path: join(project, "docs/dash.md") } },
      project,
    )
    expect(result.status).toBe(2)
    expect(result.stderr).toContain(
      "docs/dash.md:1: em dash (U+2014). Use a comma, a slash or parentheses instead.",
    )
  })

  test("rejects an edit to a generated example and names its Astro file", () => {
    const examples = join(project, "src/component-examples/sample")
    mkdirSync(examples, { recursive: true })
    writeFileSync(join(examples, "Plain.astro"), "<p>Hi</p>\n")
    for (const file of [
      "Plain.html",
      "Plain.react.tsx",
      "Plain.svelte",
      "Plain.vue",
    ]) {
      writeFileSync(join(examples, file), "One, two.\n")
      const result = hook(
        ".claude/hooks/post-edit.mjs",
        { tool_input: { file_path: join(examples, file) } },
        project,
      )
      expect(result.status, file).toBe(2)
      expect(result.stderr, file).toContain(
        `is generated from src/component-examples/sample/${file.split(".")[0]}.astro`,
      )
    }
  })

  test("rejects an edit to a compiled component and allows a hand-written one", () => {
    const components = join(project, "packages/opui/components")
    for (const folder of ["ListItem", "Card"]) {
      mkdirSync(join(components, folder), { recursive: true })
    }
    writeFileSync(join(components, "Card/CardActions.astro"), "<p>Hi</p>\n")
    writeFileSync(join(components, "Card/CardActions.vue"), "One, two.\n")
    writeFileSync(join(components, "Card/types.astro.ts"), "export {}\n")
    writeFileSync(join(components, "Card/types.react.ts"), "export {}\n")
    writeFileSync(join(components, "ListItem/ListItem.astro"), "<p>Hi</p>\n")
    writeFileSync(join(components, "ListItem/ListItem.vue"), "One, two.\n")
    mkdirSync(join(project, "scripts"), { recursive: true })
    writeFileSync(
      join(project, "scripts/hand-written-components.json"),
      JSON.stringify({ "ListItem/ListItem.vue": "a conditional rest" }),
    )
    const run = (file: string) =>
      hook(
        ".claude/hooks/post-edit.mjs",
        { tool_input: { file_path: join(components, file) } },
        project,
      )
    expect(run("Card/CardActions.vue").stderr).toContain(
      "is compiled from packages/opui/components/Card/CardActions.astro",
    )
    expect(run("Card/types.react.ts").stderr).toContain(
      "is compiled from packages/opui/components/Card/types.astro.ts",
    )
    expect(run("Card/CardActions.astro").status).toBe(0)
    expect(run("ListItem/ListItem.vue").status).toBe(0)
  })

  test("allows edits to Astro examples and to the hand-written files in the list", () => {
    const examples = join(project, "src/component-examples/tabs")
    mkdirSync(examples, { recursive: true })
    writeFileSync(join(examples, "Binding.astro"), "<p>Hi</p>\n")
    writeFileSync(join(examples, "Binding.vue"), "One, two.\n")
    writeFileSync(join(examples, "Binding.html"), "One, two.\n")
    writeFileSync(join(examples, "Orphan.vue"), "One, two.\n")
    const status = (file: string) =>
      hook(
        ".claude/hooks/post-edit.mjs",
        { tool_input: { file_path: join(examples, file) } },
        project,
      ).status
    expect(status("Binding.astro")).toBe(0)
    expect(status("Binding.vue")).toBe(0)
    expect(status("Orphan.vue")).toBe(0)
    expect(status("Binding.html")).toBe(2)
  })

  test("stays quiet for a clean file and for files outside the project", () => {
    const elsewhere = join(tempDir("opui-elsewhere-"), "elsewhere.md")
    writeFileSync(elsewhere, `One ${EM_DASH} two.\n`)
    for (const file_path of [join(project, "docs/clean.md"), elsewhere, ""]) {
      const result = hook(
        ".claude/hooks/post-edit.mjs",
        { tool_input: { file_path } },
        project,
      )
      expect(result.status, file_path).toBe(0)
      expect(result.stderr, file_path).toBe("")
    }
  })
})

describe("stop", { timeout: 30_000 }, () => {
  test("lets Claude stop when a stop hook already made it continue", () => {
    const result = hook(".claude/hooks/stop.mjs", { stop_hook_active: true })
    expect(result.status).toBe(0)
    expect(result.stderr).toBe("")
  })

  test("checks the files changed since the upstream branch", () => {
    const remote = tempDir("opui-remote-")
    const clone = tempDir("opui-clone-")
    const git = (...args: string[]) =>
      execFileSync(
        "git",
        ["-c", "user.email=a@example.com", "-c", "user.name=A", ...args],
        { cwd: clone, encoding: "utf-8", stdio: "pipe" },
      )
    execFileSync("git", ["init", "-q", "--bare", remote])
    git("clone", "-q", remote, ".")
    writeFileSync(join(clone, "a.md"), "One, two.\n")
    git("add", ".")
    git("commit", "-q", "-m", "chore: add a")
    git("push", "-q", "-u", "origin", "HEAD")
    const stop = () =>
      hook(".claude/hooks/stop.mjs", { stop_hook_active: false }, clone)

    expect(stop().status).toBe(0)

    writeFileSync(join(clone, "dash.md"), `One ${EM_DASH} two.\n`)
    const untracked = stop()
    expect(untracked.status).toBe(2)
    expect(untracked.stderr).toContain("dash.md:1: em dash (U+2014)")

    rmSync(join(clone, "dash.md"))
    writeFileSync(join(clone, "color.css"), ".a {\n  color: #fff;\n}\n")
    git("add", ".")
    git("commit", "-q", "-m", "chore: add color")
    const unpushed = stop()
    expect(unpushed.status).toBe(2)
    expect(unpushed.stderr).toContain("color.css:2: #fff is not OKLCH")

    git("push", "-q")
    expect(stop().status).toBe(0)
  })

  test("reports oxfmt, oxlint and ratchet problems in their groups", () => {
    const remote = tempDir("opui-remote-")
    const clone = tempDir("opui-clone-")
    const git = (...args: string[]) =>
      execFileSync(
        "git",
        ["-c", "user.email=a@example.com", "-c", "user.name=A", ...args],
        { cwd: clone, encoding: "utf-8", stdio: "pipe" },
      )
    execFileSync("git", ["init", "-q", "--bare", remote])
    git("clone", "-q", remote, ".")
    mkdirSync(join(clone, "tests/unit"), { recursive: true })
    writeFileSync(
      join(clone, "tests/unit/todo-allowlist.json"),
      '{ "citations": [], "prefixes": [] }\n',
    )
    git("add", ".")
    git("commit", "-q", "-m", "chore: start")
    git("push", "-q", "-u", "origin", "HEAD")

    writeFileSync(join(clone, "loose.md"), "One,   two.\n\n\n\nThree.\n")
    writeFileSync(join(clone, "debug.mjs"), "debugger\n")
    writeFileSync(
      join(clone, "tests/unit/todo-allowlist.json"),
      '{ "citations": [], "prefixes": ["Nope:"] }\n',
    )
    const result = hook(
      ".claude/hooks/stop.mjs",
      { stop_hook_active: false },
      clone,
    )
    expect(result.status).toBe(2)
    expect(result.stderr).toMatch(/oxfmt:\n(.*\n)*.*loose\.md/)
    expect(result.stderr).toMatch(/oxlint:\n(.*\n)*.*no-debugger/)
    expect(result.stderr).toMatch(
      /Ratchets:\n(.*\n)*.*todo-allowlist\.json gained "prefixes: Nope:"/,
    )
  })
})

test("the session-start hook does nothing outside a remote session", () => {
  const result = spawnSync("bash", [".claude/hooks/session-start.sh"], {
    encoding: "utf-8",
    env: { ...process.env, CLAUDE_CODE_REMOTE: "" },
  })
  expect(result.status).toBe(0)
  expect(result.stdout + result.stderr).toBe("")
})

test("the stop hook lints the stylesheets the lint script names", () => {
  expect(styledGlobs()).toEqual(["packages/opui/**/*.css", "src/**/*.css"])
})

test.each(["knip", "oxfmt", "oxlint", "stylelint", "vitest"])(
  "the checks start %s with Node, which also works on Windows",
  (name) => {
    expect(binOf(name)).not.toContain(".bin")
    expect(run(name, ["--version"])).toEqual([])
  },
)

test("the hooks run the TODO.md and guide tests for those files", () => {
  expect(suites(["TODO.md"])).toEqual(["tests/unit/todo.test.ts"])
  expect(
    suites(["src/docs/components/AGENTS.md", ".claude/agents/css.md"]),
  ).toEqual(["tests/unit/agents.test.ts", "tests/unit/instructions.test.ts"])
  expect(suites(["scripts/a.mjs"])).toEqual([])
})

test("the stop hook runs Knip when code, a package.json or knip.json changed", () => {
  expect(watchesUnused(["src/utils/a.ts"])).toBe(true)
  expect(watchesUnused(["src/components/A.astro"])).toBe(true)
  expect(watchesUnused(["packages/opui/package.json"])).toBe(true)
  expect(watchesUnused(["knip.json"])).toBe(true)
  expect(watchesUnused(["TODO.md", "packages/opui/css/a.css"])).toBe(false)
})

test("the hooks check custom properties when a file check-css-vars reads changed", () => {
  expect(watchesCustomProperties(["packages/opui/css/components/a.css"])).toBe(
    true,
  )
  expect(watchesCustomProperties(["packages/opui/components/A/A.vue"])).toBe(
    true,
  )
  expect(watchesCustomProperties(["scripts/css-vars-allowlist.json"])).toBe(
    true,
  )
  expect(watchesCustomProperties(["src/blocks/a/A.html"])).toBe(true)
  expect(
    watchesCustomProperties(["src/component-api/custom-properties/a.ts"]),
  ).toBe(true)
  expect(
    watchesCustomProperties(["TODO.md", "a.css", "scripts/a.mjs", "src/a.ts"]),
  ).toBe(false)
})

test("customProperties skips a project without check-css-vars", () => {
  expect(
    customProperties(["packages/opui/css/a.css"], tempDir("opui-")),
  ).toEqual([])
})

describe("commit-msg", () => {
  const dir = tempDir("opui-commit-")
  const commit = (message: string) => {
    writeFileSync(join(dir, "MSG"), `${message}\n`)
    return spawnSync("sh", [".githooks/commit-msg", join(dir, "MSG")], {
      encoding: "utf-8",
    }).status
  }

  test("accepts a message with a prefix and a short subject", () => {
    expect(commit("chore: add a test")).toBe(0)
  })

  test.each([
    ["no prefix", "add a test"],
    ["a long subject", `chore: ${"a".repeat(100)}`],
    ["an em dash", `chore: one ${EM_DASH} two`],
  ])("rejects %s", (_, message) => {
    expect(commit(message)).toBe(1)
  })
})

describe("Git LFS hooks", () => {
  const bin = tempDir("opui-lfs-")
  writeFileSync(join(bin, "git"), '#!/bin/sh\necho "$@"\n', { mode: 0o755 })
  const run = (hook: string) =>
    spawnSync("/bin/sh", [hook, "origin", "main"], {
      encoding: "utf-8",
      env: { ...process.env, PATH: bin },
    })
  const hooks = [
    ".githooks/post-checkout",
    ".githooks/post-commit",
    ".githooks/post-merge",
    ".githooks/pre-push",
  ]

  test.each(hooks)("%s stops when git-lfs is missing", (hook) => {
    rmSync(join(bin, "git-lfs"), { force: true })
    const result = run(hook)
    expect(result.status).toBe(2)
    expect(result.stderr).toContain("'git-lfs' was not found on your path")
  })

  test.each(hooks)("%s passes its arguments to git lfs", (hook) => {
    writeFileSync(join(bin, "git-lfs"), "#!/bin/sh\n", { mode: 0o755 })
    const result = run(hook)
    expect(result.status).toBe(0)
    expect(result.stdout).toBe(
      `lfs ${hook.replace(".githooks/", "")} origin main\n`,
    )
  })
})

describe("pre-commit", () => {
  const dir = tempDir("opui-staged-")
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: dir, encoding: "utf-8" })
  git("init", "--quiet")
  const stage = (file: string, text: string) => {
    writeFileSync(join(dir, file), text)
    git("add", file)
  }
  const run = () =>
    spawnSync("sh", [resolve(".githooks/pre-commit")], {
      cwd: dir,
      encoding: "utf-8",
    })

  beforeEach(() => {
    git("read-tree", "--empty")
    git("clean", "-fdq")
  })

  test("passes with nothing staged", () => {
    expect(run().status).toBe(0)
  })

  test("passes clean staged files", () => {
    stage("notes.md", "# Notes\n")
    expect(run().status).toBe(0)
  })

  test("rejects a staged file with a forbidden character", () => {
    stage("notes.md", `# Notes ${EM_DASH} more\n`)
    const result = run()
    expect(result.status).toBe(1)
    expect(result.stderr).toContain("notes.md:1")
    expect(result.stderr).toContain("git commit --no-verify")
  })

  test("checkFiles groups the problems by check", async () => {
    stage("notes.md", `# Notes ${EM_DASH} more\n`)
    stage("styles.css", "a{color:red}\n")
    const groups = await checkFiles(["notes.md", "styles.css"], dir)
    expect(groups.map(([name]) => name)).toEqual([
      "Characters, colors and declaration order",
      "oxfmt",
    ])
    expect(report(groups, "Intro")).toMatch(/^Intro\n\nCharacters/)
  })

  test("checkFiles reports what check-css-vars finds", async () => {
    mkdirSync(join(dir, "scripts"), { recursive: true })
    writeFileSync(
      join(dir, "scripts/check-css-vars.mjs"),
      'console.error("--ui-x is read but never defined (a.css)")\nprocess.exit(1)\n',
    )
    stage("scripts/css-vars-allowlist.json", "{}\n")
    expect(await checkFiles(["scripts/css-vars-allowlist.json"], dir)).toEqual([
      ["Custom properties", ["--ui-x is read but never defined (a.css)"]],
    ])
    stage("notes.md", "# Notes\n")
    expect(await checkFiles(["notes.md"], dir)).toEqual([])
  })
})
