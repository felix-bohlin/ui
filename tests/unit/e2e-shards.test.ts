import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "vitest"
import { plan, problems, testsOf } from "../../scripts/e2e-shards.mjs"

const SCRIPT = "scripts/e2e-shards.mjs"

const spec = (title: string, durations: number[] = [], project = "light") => ({
  file: "docs.spec.ts",
  tests: [
    {
      projectName: project,
      results: durations.map((duration) => ({ duration })),
    },
  ],
  title,
})

const reportOf = (...specs: ReturnType<typeof spec>[]) => ({
  suites: [
    { file: "docs.spec.ts", specs: [], suites: [{ specs, title: "API page" }] },
  ],
})

const id = (title: string, project = "light") =>
  `[${project}] › docs.spec.ts › API page › ${title}`

const idsOf = (tests: { id: string }[]) => tests.map((test) => test.id)

const listed = (...titles: string[]) =>
  testsOf(reportOf(...titles.map((title) => spec(title))))

describe("e2e shards", () => {
  test("names a test as --test-list reads it and adds up its attempts", () => {
    expect(testsOf(reportOf(spec("opens", [200, 300], "dark")))).toEqual([
      { duration: 500, file: "docs.spec.ts", id: id("opens", "dark") },
    ])
  })

  test("leaves out an empty describe title, as --test-list does", () => {
    const [{ suites }] = reportOf(spec("opens")).suites
    expect(
      idsOf(testsOf({ suites: [{ suites: [{ suites, title: "" }] }] })),
    ).toEqual([id("opens")])
  })

  test("spreads the tests evenly without saved times", () => {
    const tests = listed("a", "b", "c", "d", "e")
    const { known, shards } = plan(tests, 2)
    expect(known).toBe(0)
    expect(shards.map(({ ids }) => ids)).toEqual([
      [id("a"), id("c"), id("e")],
      [id("b"), id("d")],
    ])
  })

  test("balances the saved times, and gives a new test its file's average", () => {
    const { known, shards } = plan(listed("a", "b", "c", "new"), 2, {
      [id("a")]: 90,
      [id("b")]: 20,
      [id("c")]: 10,
    })
    expect(known).toBe(3)
    expect(shards).toEqual([
      { ids: [id("a")], weight: 90 },
      { ids: [id("new"), id("b"), id("c")], weight: 70 },
    ])
  })

  test("puts every test in one shard", () => {
    const tests = listed(
      ...Array.from({ length: 50 }, (_, index) => `${index}`),
    )
    const { shards } = plan(tests, 7, { [id("3")]: 500, [id("4")]: 0 })
    expect(shards.flatMap(({ ids }) => ids).toSorted()).toEqual(
      idsOf(tests).toSorted(),
    )
  })

  test("reports a test that ran in no shard, in two, or without being listed", () => {
    const tests = listed("a", "b", "c")
    expect(problems(tests, [listed("a", "b"), listed("c")])).toEqual([])
    expect(problems(tests, [listed("a", "b"), listed("b", "d")])).toEqual([
      "1 listed but run in no shard:",
      `  ${id("c")}`,
      "1 run in a shard but not listed:",
      `  ${id("d")}`,
      "1 run more than once:",
      `  ${id("b")}`,
    ])
    expect(problems([], [])).toEqual(["The list has no tests."])
  })

  test("plans the shards, then checks the reports and saves the times", () => {
    const dir = mkdtempSync(join(tmpdir(), "e2e-shards-"))
    const list = join(dir, "list.json")
    const output = join(dir, "output")
    const reports = join(dir, "reports")
    const timings = join(dir, "timings.json")
    const report = (shard: number, ...specs: ReturnType<typeof spec>[]) => {
      mkdirSync(join(reports, `${shard}`), { recursive: true })
      writeFileSync(
        join(reports, `${shard}`, "report.json"),
        JSON.stringify(reportOf(...specs)),
      )
    }
    const check = () =>
      spawnSync(
        process.execPath,
        [
          SCRIPT,
          "check",
          "--list",
          list,
          "--reports",
          reports,
          "--timings",
          timings,
        ],
        { encoding: "utf8" },
      )

    writeFileSync(list, JSON.stringify(reportOf(spec("a"), spec("b"))))
    execFileSync(
      process.execPath,
      [
        SCRIPT,
        "plan",
        "--list",
        list,
        "--out",
        dir,
        "--shards",
        "2",
        "--timings",
        timings,
      ],
      { env: { ...process.env, GITHUB_OUTPUT: output } },
    )
    expect(readFileSync(join(dir, "1.txt"), "utf8")).toBe(`${id("a")}\n`)
    expect(readFileSync(join(dir, "2.txt"), "utf8")).toBe(`${id("b")}\n`)
    expect(readFileSync(output, "utf8")).toBe("shards=[1,2]\n")

    report(1, spec("a", [120]))
    const missing = check()
    expect(missing.status).toBe(1)
    expect(missing.stderr).toContain(id("b"))

    report(2, spec("b", [80]))
    expect(check().status).toBe(0)
    expect(JSON.parse(readFileSync(timings, "utf8"))).toEqual({
      [id("a")]: 120,
      [id("b")]: 80,
    })
  })
})
