import { execFileSync } from "node:child_process"
import { realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { stripVTControlCharacters } from "node:util"

export const WORKFLOWS = [
  { file: "ci.yml", label: "CI" },
  { file: "engines.yml", label: "Engines" },
]

const FINISHED = new Set(["failure", "success", "timed_out"])
const FAILED = new Set(["failure", "timed_out"])
const TESTS_SHOWN = 8
const LOG_LINES = 8

export const lastFinished = (runs) => {
  const index = runs.findIndex(
    (run) => run.status === "completed" && FINISHED.has(run.conclusion),
  )
  if (index === -1) return undefined
  return {
    newer: runs.slice(0, index).filter((run) => run.status !== "completed")
      .length,
    run: runs[index],
  }
}

export const failedJobs = (jobs) =>
  jobs
    .filter((job) => FAILED.has(job.conclusion))
    .map((job) => ({
      id: job.id,
      name: job.name,
      steps: (job.steps ?? [])
        .filter((step) => FAILED.has(step.conclusion))
        .map((step) => step.name),
    }))

export const failingTests = (annotations) => [
  ...new Set(
    annotations
      .filter(
        (annotation) =>
          annotation.annotation_level === "failure" &&
          annotation.path !== ".github",
      )
      .map((annotation) =>
        (annotation.title || annotation.message.split("\n")[0])
          .replace(/^\[[\w-]+\] › /, "")
          .trim(),
      )
      .filter(Boolean),
  ),
]

const lastStepOutput = (log) => {
  let lines = []
  let grouped = false
  for (const raw of log.trimStart().split("\n")) {
    const line = stripVTControlCharacters(
      raw.replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z ?/, ""),
    ).trimEnd()
    if (line.startsWith("##[error]")) break
    if (line.startsWith("##[group]Run ")) lines = []
    if (line.startsWith("##[group]")) grouped = true
    else if (line.startsWith("##[endgroup]")) grouped = false
    else if (!grouped && line.trim() && !line.startsWith("##[")) {
      lines.push(line)
    }
  }
  return lines.filter((line) => !line.startsWith("[ELIFECYCLE]"))
}

const SUMMARY = /ERR_PNPM_RUN_FAILED|Some scripts failed|: Failed$/

const failingOutput = (lines) => {
  const scripts = lines
    .map((line) => line.match(/^ {2}help: ([\w:-]+): exit status/)?.[1])
    .filter(Boolean)
  if (!scripts.length) return undefined
  const output = lines.flatMap((line) => {
    const script = scripts.find((name) => line.startsWith(`. ${name}: `))
    return script && !SUMMARY.test(line)
      ? [{ script, text: line.slice(script.length + 4) }]
      : []
  })
  return (
    failingOutput(output.map(({ text }) => text)) ??
    output.map(({ script, text }) => `${script}: ${text}`)
  )
}

export const logTail = (log) => {
  const lines = lastStepOutput(log)
  const output = failingOutput(lines)
  if (!output) return lines.slice(-LOG_LINES)
  const errors = output.filter((line) =>
    /\berror\b(?!=)|✗|×|\bFAIL\b/i.test(line),
  )
  return errors.length ? errors.slice(0, LOG_LINES) : output.slice(-LOG_LINES)
}

const json = (api, path) => JSON.parse(api(path))

export const workflowStatus = (api, repo, branch, { file, label }) => {
  const found = lastFinished(
    json(
      api,
      `repos/${repo}/actions/workflows/${file}/runs?branch=${encodeURIComponent(branch)}&per_page=30`,
    ).workflow_runs ?? [],
  )
  if (!found) return undefined
  const { newer, run } = found
  const jobs = FAILED.has(run.conclusion)
    ? failedJobs(
        json(api, `repos/${repo}/actions/runs/${run.id}/jobs?per_page=100`)
          .jobs ?? [],
      ).map((job) => {
        const tests = failingTests(
          json(
            api,
            `repos/${repo}/check-runs/${job.id}/annotations?per_page=100`,
          ),
        )
        return {
          ...job,
          log: tests.length
            ? []
            : logTail(api(`repos/${repo}/actions/jobs/${job.id}/logs`)),
          tests,
        }
      })
    : []
  return { jobs, label, newer, run }
}

const subjectOf = (run) => run.head_commit?.message?.split("\n")[0] ?? ""

const linesOf = ({ jobs, label, newer, run }) => {
  const passed = !FAILED.has(run.conclusion)
  const lines = [
    `- ${label} ${passed ? "passed" : "failed"} on ${run.head_sha.slice(0, 9)} (${run.created_at.slice(0, 10)}, ${subjectOf(run)})${passed ? "" : `: ${run.html_url}`}${newer ? `. ${newer} newer ${newer === 1 ? "run is" : "runs are"} still going` : ""}`,
  ]
  for (const job of jobs) {
    lines.push(
      `  - ${job.name}${job.steps.length ? `, ${job.steps.join(", ")}` : ""}`,
    )
    lines.push(
      ...job.tests.slice(0, TESTS_SHOWN).map((test) => `    - ${test}`),
    )
    if (job.tests.length > TESTS_SHOWN) {
      lines.push(`    - and ${job.tests.length - TESTS_SHOWN} more`)
    }
    lines.push(...job.log.map((line) => `    | ${line}`))
  }
  return lines
}

export const report = (branch, statuses) => {
  const found = statuses.filter(Boolean)
  if (!found.length) return ""
  const failed = found.some(({ run }) => FAILED.has(run.conclusion))
  return [
    `Last finished workflow runs on ${branch}:`,
    ...found.flatMap(linesOf),
    ...(failed
      ? [
          "A failed run comes first: fix it before new work, or say why it can wait.",
        ]
      : []),
    "",
  ].join("\n")
}

export const repoOf = (url) =>
  url
    .trim()
    .replace(/\.git$/, "")
    .match(/([\w.-]+)\/([\w.-]+)$/)
    ?.slice(1)
    .join("/")

const run = (command, args) =>
  execFileSync(command, args, {
    encoding: "utf-8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
    timeout: 20_000,
  })

const main = () => {
  try {
    const branch = run("git", ["rev-parse", "--abbrev-ref", "HEAD"]).trim()
    const repo = repoOf(run("git", ["remote", "get-url", "origin"]))
    if (!repo || branch === "HEAD") return
    const api = (path) => run("gh", ["api", path])
    process.stdout.write(
      report(
        branch,
        WORKFLOWS.map((workflow) =>
          workflowStatus(api, repo, branch, workflow),
        ),
      ),
    )
  } catch {
    process.exitCode = 0
  }
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main()
}
