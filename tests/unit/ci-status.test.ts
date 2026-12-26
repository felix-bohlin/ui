import { describe, expect, test } from "vitest"
import {
  WORKFLOWS,
  failedJobs,
  failingTests,
  lastFinished,
  logTail,
  report,
  repoOf,
  workflowStatus,
} from "../../scripts/ci-status.mjs"

const REPO = "owner/ui"
const BRANCH = "feat/work"

const runOf = (id: number, status: string, conclusion: string | null) => ({
  conclusion,
  created_at: "2026-12-12T10:00:00Z",
  head_commit: { message: `fix: commit ${id}\n\nBody` },
  head_sha: `${id}`.repeat(12),
  html_url: `https://github.com/${REPO}/actions/runs/${id}`,
  id,
  status,
})

const logOf = (lines: string[]) =>
  `\uFEFF${lines.map((line) => `2026-12-12T10:00:00.0000000Z ${line}`).join("\n")}\n`

const SETUP = [
  "Current runner version: '2.338.2'",
  "##[group]Runner Image",
  "Image: ubuntu-26.04",
  "##[endgroup]",
  "Secret source: Actions",
  "Complete job name: check",
]

const CHECK_LOG = logOf([
  ...SETUP,
  "##[group]Run pnpm install --frozen-lockfile",
  "pnpm install --frozen-lockfile",
  "##[endgroup]",
  "Done in 9s",
  "##[group]Run pnpm check",
  "pnpm check",
  "##[endgroup]",
  ". test:  ✓ tests/unit/a.test.ts (2 tests) 3ms",
  ". typecheck: . typecheck:svelte: Error while loading config at vite.config.ts",
  ". typecheck: . typecheck:astro: src/a.ts:1:1 - error ts(2322): Type 'string' is not assignable to type 'never'.",
  ". typecheck: . typecheck:astro: \u001B[31mResult (2 files):\u001B[39m",
  ". typecheck: . typecheck:astro: Failed",
  ". typecheck: [ELIFECYCLE] Command failed with exit code 1.",
  ". typecheck: Error: ERR_PNPM_RUN_FAILED",
  ". typecheck:   × Some scripts failed: 1 of 4",
  ". typecheck:   help: typecheck:astro: exit status: 1",
  ". typecheck: Failed",
  ". test: Done",
  "Error: ERR_PNPM_RUN_FAILED",
  "  × Some scripts failed: 1 of 13",
  "  help: typecheck: exit status: 1",
  "[ELIFECYCLE] Command failed with exit code 1.",
  "##[error]Process completed with exit code 1.",
  "Post job cleanup.",
])

const api =
  (responses: Record<string, unknown>) =>
  (path: string): string => {
    const found = Object.entries(responses).find(([prefix]) =>
      path.startsWith(`repos/${REPO}/${prefix}`),
    )
    if (!found) throw new Error(`No response for ${path}`)
    return typeof found[1] === "string" ? found[1] : JSON.stringify(found[1])
  }

describe("the last finished run", () => {
  test("skips cancelled runs and counts the newer runs still going", () => {
    expect(
      lastFinished([
        runOf(5, "in_progress", null),
        runOf(4, "completed", "cancelled"),
        runOf(3, "queued", null),
        runOf(2, "completed", "failure"),
        runOf(1, "completed", "success"),
      ]),
    ).toEqual({ newer: 2, run: runOf(2, "completed", "failure") })
  })

  test("is missing when no run finished", () => {
    expect(
      lastFinished([
        runOf(2, "in_progress", null),
        runOf(1, "completed", "cancelled"),
      ]),
    ).toBeUndefined()
  })
})

test("failedJobs lists the jobs and steps that failed or timed out", () => {
  expect(
    failedJobs([
      { conclusion: "success", id: 1, name: "check", steps: [] },
      {
        conclusion: "failure",
        id: 2,
        name: "e2e (light 1/3)",
        steps: [
          { conclusion: "success", name: "Install" },
          { conclusion: "failure", name: "Run Playwright" },
        ],
      },
      { conclusion: "timed_out", id: 3, name: "e2e (dark 1/1)" },
    ]),
  ).toEqual([
    { id: 2, name: "e2e (light 1/3)", steps: ["Run Playwright"] },
    { id: 3, name: "e2e (dark 1/1)", steps: [] },
  ])
})

test("failingTests names each failing test once, without its project", () => {
  expect(
    failingTests([
      {
        annotation_level: "failure",
        message: "Error: expect(locator).toBeVisible()",
        path: "tests/e2e/menu.spec.ts",
        title: "[light] › tests/e2e/menu.spec.ts:12:3 › the menu opens",
      },
      {
        annotation_level: "failure",
        message: "Retried",
        path: "tests/e2e/menu.spec.ts",
        title: "[dark] › tests/e2e/menu.spec.ts:12:3 › the menu opens",
      },
      {
        annotation_level: "failure",
        message: "Process completed with exit code 1.",
        path: ".github",
        title: "",
      },
      {
        annotation_level: "warning",
        message: "Slow test file",
        path: "tests/e2e/slow.spec.ts",
        title: "Slow",
      },
      {
        annotation_level: "failure",
        message: "tests/unit/a.test.ts > renders\nAssertionError",
        path: "tests/unit/a.test.ts",
        title: "",
      },
    ]),
  ).toEqual([
    "tests/e2e/menu.spec.ts:12:3 › the menu opens",
    "tests/unit/a.test.ts > renders",
  ])
})

describe("the log tail", () => {
  test("shows the errors of the script that failed, nested scripts included", () => {
    expect(logTail(CHECK_LOG)).toEqual([
      "typecheck:astro: src/a.ts:1:1 - error ts(2322): Type 'string' is not assignable to type 'never'.",
    ])
  })

  test("shows the last lines of the failed step when no script names its failure", () => {
    expect(
      logTail(
        logOf([
          ...SETUP,
          "##[group]Run pnpm build",
          "pnpm build",
          "##[endgroup]",
          "$ node scripts/check-dist.mjs",
          "/dev/a.md does not exist (/dev/)",
          "",
          "1 problem(s) in dist.",
          "[ELIFECYCLE] Command failed with exit code 1.",
          "##[error]Process completed with exit code 1.",
        ]),
      ),
    ).toEqual([
      "$ node scripts/check-dist.mjs",
      "/dev/a.md does not exist (/dev/)",
      "1 problem(s) in dist.",
    ])
  })

  test("shows the script's last lines when none of them is an error", () => {
    expect(
      logTail(
        logOf([
          "##[group]Run pnpm check",
          "##[endgroup]",
          ". check-ports: packages/opui/components/Menu/Menu.vue is stale",
          ". check-ports: Run pnpm build-components",
          ". check-ports: Failed",
          "  help: check-ports: exit status: 1",
          "##[error]Process completed with exit code 1.",
        ]),
      ),
    ).toEqual([
      "check-ports: packages/opui/components/Menu/Menu.vue is stale",
      "check-ports: Run pnpm build-components",
    ])
  })

  test("reads a job that failed before its first step", () => {
    expect(
      logTail(
        logOf([
          "Unable to resolve action owner/missing@v1",
          "##[error]Process completed with exit code 1.",
        ]),
      ),
    ).toEqual(["Unable to resolve action owner/missing@v1"])
  })

  test("is empty for a step with no output of its own", () => {
    expect(
      logTail(
        logOf([
          ...SETUP,
          '##[group]Run test "$RESULT" = success',
          'test "$RESULT" = success',
          "##[endgroup]",
          "##[error]Process completed with exit code 1.",
          "Cleaning up orphan processes",
        ]),
      ),
    ).toEqual([])
  })
})

describe("the workflow status", () => {
  const RUNS = `actions/workflows/${WORKFLOWS[0].file}/runs`

  test("lists the failing tests of a job, else the tail of its log", () => {
    const status = workflowStatus(
      api({
        "actions/jobs/2/logs": CHECK_LOG,
        "actions/runs/7/jobs": {
          jobs: [
            {
              conclusion: "failure",
              id: 1,
              name: "e2e (light 1/3)",
              steps: [{ conclusion: "failure", name: "Run Playwright" }],
            },
            {
              conclusion: "failure",
              id: 2,
              name: "check",
              steps: [{ conclusion: "failure", name: "Run pnpm check" }],
            },
          ],
        },
        "check-runs/1/annotations": Array.from({ length: 10 }, (_, n) => ({
          annotation_level: "failure",
          message: "",
          path: "tests/e2e/menu.spec.ts",
          title: `[light] › tests/e2e/menu.spec.ts:${n + 1}:3 › case ${n + 1}`,
        })),
        "check-runs/2/annotations": [],
        [RUNS]: {
          workflow_runs: [
            runOf(8, "in_progress", null),
            runOf(7, "completed", "failure"),
          ],
        },
      }),
      REPO,
      BRANCH,
      WORKFLOWS[0],
    )
    expect(report(BRANCH, [status, undefined])).toBe(
      [
        `Last finished workflow runs on ${BRANCH}:`,
        `- CI failed on 777777777 (2026-12-12, fix: commit 7): https://github.com/${REPO}/actions/runs/7. 1 newer run is still going`,
        "  - e2e (light 1/3), Run Playwright",
        ...Array.from(
          { length: 8 },
          (_, n) => `    - tests/e2e/menu.spec.ts:${n + 1}:3 › case ${n + 1}`,
        ),
        "    - and 2 more",
        "  - check, Run pnpm check",
        "    | typecheck:astro: src/a.ts:1:1 - error ts(2322): Type 'string' is not assignable to type 'never'.",
        "A failed run comes first: fix it before new work, or say why it can wait.",
        "",
      ].join("\n"),
    )
  })

  test("reads no jobs of a run that passed", () => {
    const status = workflowStatus(
      api({
        [`actions/workflows/${WORKFLOWS[1].file}/runs`]: {
          workflow_runs: [runOf(3, "completed", "success")],
        },
      }),
      REPO,
      BRANCH,
      WORKFLOWS[1],
    )
    expect(report(BRANCH, [status])).toBe(
      [
        `Last finished workflow runs on ${BRANCH}:`,
        "- Engines passed on 333333333 (2026-12-12, fix: commit 3)",
        "",
      ].join("\n"),
    )
  })

  test("says nothing for a branch with no finished run", () => {
    const status = workflowStatus(
      api({ [RUNS]: { workflow_runs: [] } }),
      REPO,
      BRANCH,
      WORKFLOWS[0],
    )
    expect(status).toBeUndefined()
    expect(report(BRANCH, [status])).toBe("")
  })
})

test("repoOf reads the repository from an HTTPS, SSH or proxy remote", () => {
  expect(repoOf("https://github.com/owner/ui.git\n")).toBe("owner/ui")
  expect(repoOf("git@github.com:owner/ui.git")).toBe("owner/ui")
  expect(repoOf("http://local_proxy@127.0.0.1:12345/git/owner/ui")).toBe(
    "owner/ui",
  )
  expect(repoOf("")).toBeUndefined()
})
