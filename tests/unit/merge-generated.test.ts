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
import { dirname, join, resolve } from "node:path"
import { afterAll, describe, expect, test } from "vitest"
import packageJson from "../../package.json"
import {
  DRIVER,
  GENERATORS,
  GENERATOR_SCRIPTS,
  attributeProblems,
  classifier,
  commandsFor,
  keepsOurs,
  listedAsHandWritten,
  rebuild,
} from "../../scripts/merge-generated.mjs"

const temps: string[] = []
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), "opui-merge-"))
  temps.push(dir)
  return dir
}

afterAll(() => {
  for (const dir of temps) rmSync(dir, { force: true, recursive: true })
})

const GENERATED = "src/component-examples/a/A.html"
const HAND_WRITTEN = "src/component-examples/a/Hand.vue"

const repoWith = (files: Record<string, string>) => {
  const dir = tempDir()
  const git = (...args: string[]) =>
    spawnSync("git", args, { cwd: dir, encoding: "utf-8" })
  const write = (changes: Record<string, string>) => {
    for (const [file, text] of Object.entries(changes)) {
      mkdirSync(dirname(join(dir, file)), { recursive: true })
      writeFileSync(join(dir, file), text)
    }
  }
  git("init", "--quiet", "--initial-branch=main")
  git("config", "user.email", "test@example.com")
  git("config", "user.name", "Test")
  git("config", "core.hooksPath", "/dev/null")
  git(
    "config",
    "merge.regenerate.driver",
    DRIVER.replace(
      "scripts/merge-generated.mjs",
      resolve("scripts/merge-generated.mjs"),
    ),
  )
  write({
    ".gitattributes": "src/component-examples/*/* merge=regenerate\n",
    "scripts/hand-written-examples.json": `{ "a/Hand.vue": "Written by hand" }\n`,
    ...files,
  })
  git("add", ".")
  git("commit", "--quiet", "-m", "base")
  const commit = (changes: Record<string, string>) => {
    write(changes)
    git("commit", "--quiet", "-am", "change")
  }
  return {
    branches: (
      ours: Record<string, string>,
      theirs: Record<string, string>,
    ) => {
      git("checkout", "--quiet", "-b", "theirs")
      commit(theirs)
      git("checkout", "--quiet", "main")
      commit(ours)
    },
    dir,
    git,
    list: () => {
      const path = join(dir, ".git/opui-regenerate")
      return existsSync(path) ? readFileSync(path, "utf-8") : undefined
    },
    read: (file: string) => readFileSync(join(dir, file), "utf-8"),
  }
}

describe("the regenerate merge driver", () => {
  const BASE = { [GENERATED]: "1\n2\n3\n", [HAND_WRITTEN]: "1\n2\n3\n" }

  test("keeps our side of a generated file in a merge and lists it for the rebuild", () => {
    const repo = repoWith(BASE)
    repo.branches(
      { [GENERATED]: "1\nours\n3\n" },
      { [GENERATED]: "1\ntheirs\n3\n" },
    )
    expect(repo.git("merge", "--no-edit", "theirs").status).toBe(0)
    expect(repo.read(GENERATED)).toBe("1\nours\n3\n")
    expect(repo.list()).toBe(`${GENERATED}\n`)
  })

  test("merges a generated file both sides changed apart", () => {
    const repo = repoWith(BASE)
    repo.branches(
      { [GENERATED]: "ours\n2\n3\n" },
      { [GENERATED]: "1\n2\ntheirs\n" },
    )
    expect(repo.git("merge", "--no-edit", "theirs").status).toBe(0)
    expect(repo.read(GENERATED)).toBe("ours\n2\ntheirs\n")
    expect(repo.list()).toBeUndefined()
  })

  test("leaves the conflict in a file listed as written by hand", () => {
    const repo = repoWith(BASE)
    repo.branches(
      { [HAND_WRITTEN]: "1\nours\n3\n" },
      { [HAND_WRITTEN]: "1\ntheirs\n3\n" },
    )
    expect(repo.git("merge", "--no-edit", "theirs").status).toBe(1)
    expect(repo.read(HAND_WRITTEN)).toBe(
      "1\n<<<<<<< ours\nours\n=======\ntheirs\n>>>>>>> theirs\n3\n",
    )
    expect(repo.list()).toBeUndefined()
  })

  test.each([
    ["a cherry-pick", ["cherry-pick", "theirs"]],
    ["a rebase", ["rebase", "theirs"]],
  ])(
    "leaves the conflict in %s, where our side is the other branch",
    (_, command) => {
      const repo = repoWith(BASE)
      repo.branches(
        { [GENERATED]: "1\nours\n3\n" },
        { [GENERATED]: "1\ntheirs\n3\n" },
      )
      expect(repo.git(...command).status).toBe(1)
      expect(repo.read(GENERATED)).toContain("<<<<<<< ours")
      expect(repo.list()).toBeUndefined()
    },
  )
})

test("keepsOurs holds only in a merge or a pull that merges", () => {
  expect(keepsOurs("merge theirs", false)).toBe(true)
  expect(keepsOurs("pull --no-edit origin main", false)).toBe(true)
  expect(keepsOurs("pull --rebase origin main", true)).toBe(false)
  expect(keepsOurs("", false)).toBe(false)
  expect(keepsOurs("merged", false)).toBe(false)
})

describe("the rebuild after a merge", () => {
  const generatorOf = (file: string) =>
    file.startsWith("packages/")
      ? "build-components"
      : file.startsWith("src/")
        ? "build-examples"
        : undefined
  const classify = async () => generatorOf

  test("runs the generators of the files the merge kept and empties the list", async () => {
    const repo = repoWith({})
    writeFileSync(
      join(repo.dir, ".git/opui-regenerate"),
      "src/blocks/b/B.html\nsrc/component-examples/a/A.vue\nsrc/blocks/b/B.html\n",
    )
    const ran: string[][] = []
    const run = (command: string[]) => {
      ran.push(command)
      return 0
    }
    expect(await rebuild({ classify, cwd: repo.dir, run })).toEqual([
      "The merge kept our side of 2 generated files both sides changed (src/blocks/b/B.html, src/component-examples/a/A.vue).",
      "Ran pnpm build-examples --only a,b: commit what it wrote.",
    ])
    expect(ran).toEqual([["build-examples", "--only", "a,b"]])
    expect(repo.list()).toBeUndefined()
    expect(await rebuild({ classify, cwd: repo.dir, run })).toEqual([])
  })

  test("says which generator failed", async () => {
    const repo = repoWith({})
    writeFileSync(
      join(repo.dir, ".git/opui-regenerate"),
      "packages/opui/components/A/A.vue\n",
    )
    expect(await rebuild({ classify, cwd: repo.dir, run: () => 1 })).toEqual([
      "The merge kept our side of 1 generated file both sides changed (packages/opui/components/A/A.vue).",
      "pnpm build-components failed: fix it, run it again and commit what it writes.",
    ])
  })

  test("runs the generators in the order they depend on", () => {
    expect(
      commandsFor(
        ["src/component-examples/a/A.html", "packages/opui/components/A/A.vue"],
        generatorOf,
      ).map(([name]) => name),
    ).toEqual(GENERATORS)
  })

  test.each(Object.entries(GENERATOR_SCRIPTS))(
    "runs the script of pnpm %s",
    (name, script) => {
      expect(
        packageJson.scripts[name as keyof typeof packageJson.scripts],
      ).toBe(`node ${script}`)
      expect(existsSync(script)).toBe(true)
    },
  )
})

test("pnpm install registers the merge driver", () => {
  expect(packageJson.scripts.prepare).toContain(
    `git config merge.regenerate.driver "${DRIVER}"`,
  )
})

describe("the merge attribute", () => {
  test("git merges every file a generator writes with the regenerate driver", async () => {
    const files = execFileSync("git", ["ls-files"], { encoding: "utf-8" })
    const attributes = new Map(
      execFileSync("git", ["check-attr", "merge", "--stdin"], {
        encoding: "utf-8",
        input: files,
        maxBuffer: 64 * 1024 * 1024,
      })
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [file, , value] = line.split(": ")
          return [file, value] as const
        }),
    )
    expect(
      attributeProblems(attributes, await classifier(), (file: string) =>
        listedAsHandWritten(file),
      ),
    ).toEqual([])
  })

  test("the generators and the ledgers tell generated files from those written by hand", async () => {
    const generatorOf = await classifier()
    expect(generatorOf("packages/opui/components/Button/Button.vue")).toBe(
      "build-components",
    )
    expect(generatorOf("packages/opui/components/Button/types.react.ts")).toBe(
      "build-components",
    )
    expect(generatorOf("packages/opui/nunjucks/macros.ts")).toBe(
      "build-components",
    )
    expect(generatorOf("src/component-examples/callout/Dismissible.html")).toBe(
      "build-examples",
    )
    expect(
      generatorOf("src/component-examples/callout/Dismissible.vue"),
    ).toBeUndefined()
    expect(
      listedAsHandWritten("src/component-examples/callout/Dismissible.vue"),
    ).toBe(true)
    expect(
      listedAsHandWritten("src/component-examples/callout/Dismissible.html"),
    ).toBe(false)
  })

  test("attributeProblems flags a generated file without the driver and a hand-written one with it", () => {
    const generatorOf = (file: string) =>
      file.endsWith(".vue") ? "build-examples" : undefined
    const handWritten = (file: string) => file === "a/Listed.html"
    expect(
      attributeProblems(
        new Map([
          ["a/A.vue", "unspecified"],
          ["a/B.vue", "regenerate"],
          ["a/Listed.html", "regenerate"],
          ["a/notes.md", "regenerate"],
          ["a/other.md", "unspecified"],
        ]),
        generatorOf,
        handWritten,
      ),
    ).toEqual([
      "a/A.vue is written by pnpm build-examples, yet .gitattributes merges it with merge=unspecified: add a merge=regenerate glob that matches it",
      'a/notes.md is written by hand, yet .gitattributes merges it with merge=regenerate: add "a/notes.md merge=text" below the glob that matches it, or list it in scripts/hand-written-components.json or scripts/hand-written-examples.json',
    ])
  })
})
