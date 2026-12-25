import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const SHOWN = 10

export const testsOf = (report) => {
  const suites = (report.suites ?? []).map((suite) => ({ path: [], suite }))
  for (const { path, suite } of suites) {
    for (const child of suite.suites ?? []) {
      suites.push({
        path: child.title ? [...path, child.title] : path,
        suite: child,
      })
    }
  }
  return suites.flatMap(({ path, suite }) =>
    (suite.specs ?? []).flatMap((spec) =>
      spec.tests.map((test) => ({
        duration: (test.results ?? []).reduce(
          (total, result) => total + result.duration,
          0,
        ),
        file: spec.file,
        id: [`[${test.projectName}]`, spec.file, ...path, spec.title].join(
          " › ",
        ),
      })),
    ),
  )
}

const mean = (values) =>
  values.reduce((total, value) => total + value, 0) / values.length

export const plan = (tests, shards, timings = {}) => {
  const known = tests.filter(({ id }) => id in timings)
  const byFile = Object.groupBy(known, ({ file }) => file)
  const average = (group) => mean(group.map(({ id }) => timings[id]))
  const weightOf = ({ file, id }) =>
    timings[id] ??
    (byFile[file] ? average(byFile[file]) : known.length ? average(known) : 1)
  const planned = Array.from({ length: shards }, () => ({ ids: [], weight: 0 }))
  const weighted = tests
    .map((test) => ({ id: test.id, weight: weightOf(test) }))
    .toSorted((a, b) => b.weight - a.weight)
  for (const { id, weight } of weighted) {
    const lightest = planned.reduce((best, shard) =>
      shard.weight < best.weight ||
      (shard.weight === best.weight && shard.ids.length < best.ids.length)
        ? shard
        : best,
    )
    lightest.ids.push(id)
    lightest.weight += weight
  }
  return { known: known.length, shards: planned }
}

export const problems = (tests, reports) => {
  const listed = new Set(tests.map(({ id }) => id))
  const runs = new Map()
  for (const { id } of reports.flat()) runs.set(id, (runs.get(id) ?? 0) + 1)
  const report = (label, ids) =>
    ids.length
      ? [
          `${ids.length} ${label}:`,
          ...ids.slice(0, SHOWN).map((id) => `  ${id}`),
          ...(ids.length > SHOWN ? [`  and ${ids.length - SHOWN} more`] : []),
        ]
      : []
  return [
    ...(listed.size ? [] : ["The list has no tests."]),
    ...report(
      "listed but run in no shard",
      [...listed].filter((id) => !runs.has(id)),
    ),
    ...report(
      "run in a shard but not listed",
      [...runs.keys()].filter((id) => !listed.has(id)),
    ),
    ...report(
      "run more than once",
      [...runs].filter(([, count]) => count > 1).map(([id]) => id),
    ),
  ]
}

const json = (file) => JSON.parse(readFileSync(file, "utf8"))

const minutes = (ms) => `${Math.round(ms / 6_000) / 10} min`

const writePlan = ({ list, out, shards, timings }) => {
  const tests = testsOf(json(list))
  if (!tests.length) throw new Error(`No tests in ${list}.`)
  const saved = existsSync(timings) ? json(timings) : {}
  const planned = plan(tests, Number(shards), saved)
  mkdirSync(out, { recursive: true })
  for (const [index, { ids }] of planned.shards.entries()) {
    writeFileSync(join(out, `${index + 1}.txt`), `${ids.join("\n")}\n`)
  }
  console.log(
    `${tests.length} tests in ${shards} shards, ${planned.known} with a saved time`,
  )
  for (const [index, { ids, weight }] of planned.shards.entries()) {
    console.log(
      `${index + 1}: ${ids.length} tests${planned.known ? `, ${minutes(weight)} of test time` : ""}`,
    )
  }
  if (process.env.GITHUB_OUTPUT) {
    const numbers = planned.shards.map((_, index) => index + 1)
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `shards=${JSON.stringify(numbers)}\n`,
    )
  }
}

const checkReports = ({ list, reports, timings }) => {
  const ran = readdirSync(reports, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".json"))
    .toSorted()
    .map((file) => testsOf(json(join(reports, file))))
  const tests = testsOf(json(list))
  const found = problems(tests, ran)
  if (found.length) {
    console.error(found.join("\n"))
    process.exitCode = 1
    return
  }
  const times = ran
    .flat()
    .map(({ duration, id }) => [id, Math.round(duration)])
    .toSorted(([a], [b]) => (a < b ? -1 : 1))
  writeFileSync(timings, `${JSON.stringify(Object.fromEntries(times))}\n`)
  console.log(
    `Every one of the ${tests.length} tests ran once, in ${ran.length} shards`,
  )
}

const USAGE = `Usage:
  node scripts/e2e-shards.mjs check --list <list.json> --reports <dir> --timings <timings.json>
  node scripts/e2e-shards.mjs plan --list <list.json> --out <dir> --shards <count> --timings <timings.json>`

const main = () => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      list: { type: "string" },
      out: { type: "string" },
      reports: { type: "string" },
      shards: { type: "string" },
      timings: { type: "string" },
    },
  })
  const [command] = positionals
  const { list, out, reports, shards, timings } = values
  if (command === "check" && list && reports && timings) checkReports(values)
  else if (command === "plan" && list && out && Number(shards) > 0 && timings) {
    writePlan(values)
  } else {
    console.error(USAGE)
    process.exitCode = 1
  }
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main()
}
