import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const REPO = fileURLToPath(new URL("..", import.meta.url))

export const LEDGERS = {
  "scripts/css-vars-allowlist.json": {
    entries: "paths",
    fix: "use a --ui-* global token or a documented local token instead of a new allowlist entry",
    grows: "never",
    holds: "Literal lengths and palette reads in component CSS",
    label: "CSS vars allowlist",
    unit: "entry",
  },
  "scripts/hand-written-components.json": {
    entries: "keys",
    gone: "compiles to what is committed",
    grows: "intended",
    holds: "Component files the compiler refuses, written by hand",
    label: "Hand-written components",
    unit: "file",
  },
  "scripts/hand-written-examples.json": {
    entries: "keys",
    grows: "intended",
    holds: "Example files the generator refuses, written by hand",
    label: "Hand-written examples",
    unit: "file",
  },
  "src/tokens/tier-counts.json": {
    entries: "counts",
    grows: "intended",
    holds: "Theme tokens in each tier",
    label: "Token tiers",
    unit: "token",
  },
  "tests/e2e/a11y-known-violations.json": {
    entries: "paths",
    gone: "axe no longer reports",
    grows: "intended",
    holds: "Known axe violations still accepted",
    label: "Accessibility ledger",
    unit: "violation",
  },
  "tests/e2e/raised-timeouts.json": {
    entries: "paths",
    gone: "no longer raises its time limit",
    grows: "intended",
    holds: "E2E tests that raise their own time limit",
    label: "Raised e2e time limits",
    unit: "test",
  },
  "tests/ts7/known-errors.json": {
    entries: "paths",
    grows: "intended",
    holds: "Type errors TypeScript 7 reports and TypeScript 6 doesn't",
    label: "TypeScript 7 errors",
    unit: "error",
  },
  "tests/unit/__snapshots__": {
    entries: "drift",
    grows: "intended",
    holds: "Accepted markup drift between frameworks",
    label: "Parity drift",
    unit: "file",
  },
  "tests/unit/example-copy-allowlist.json": {
    entries: "paths",
    fix: "write realistic copy in the example instead of allowing the placeholder",
    gone: "the example no longer has",
    grows: "never",
    holds: "Placeholder copy still in the examples",
    label: "Example copy allowlist",
    unit: "entry",
  },
  "tests/unit/example-coverage-allowlist.json": {
    entries: "keys",
    fix: "add an example that shows the prop or value instead of allowing it",
    gone: "an example shows now",
    grows: "never",
    holds: "Props and values no example shows",
    label: "Example coverage allowlist",
    unit: "entry",
  },
  "tests/unit/framework-diagnostics-allowlist.json": {
    entries: "keys",
    fix: "fix the warning in the component, its emitter or the example instead of allowing it",
    gone: "nothing reports now",
    grows: "never",
    holds: "Framework warnings still accepted",
    label: "Framework diagnostics allowlist",
    unit: "entry",
  },
  "tests/unit/todo-allowlist.json": {
    entries: "paths",
    fix: "fix the new TODO.md item instead of allowing it",
    gone: "no open item needs now",
    grows: "never",
    holds: "Old TODO.md items exempt from the headline rules",
    label: "TODO allowlist",
    unit: "entry",
  },
  "tests/unit/untested-scripts.json": {
    entries: "keys",
    fix: "add a test that imports the script or runs it by its path",
    gone: "is gone or a test reaches now",
    grows: "never",
    holds: "Scripts that only their output can test",
    label: "Untested scripts",
    unit: "script",
  },
}

const ledgerOf = (path) => {
  const ledger = LEDGERS[path]
  if (!ledger) {
    throw new Error(
      `${path} is not a ledger: add it to LEDGERS in scripts/ledgers.mjs`,
    )
  }
  return ledger
}

const isDrift = (file) => file.endsWith(".diff")

export const workingTree = (root = REPO) => ({
  list: (dir) =>
    existsSync(join(root, dir))
      ? readdirSync(join(root, dir), { recursive: true })
          .map((file) => `${dir}/${String(file).replaceAll("\\", "/")}`)
          .filter(isDrift)
          .toSorted()
      : [],
  read: (file) =>
    existsSync(join(root, file))
      ? readFileSync(join(root, file), "utf-8")
      : undefined,
})

const git = (cwd, ...args) =>
  execFileSync("git", args, {
    cwd,
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  })

export const atRef = (ref, cwd = process.cwd()) => ({
  list: (dir) =>
    git(cwd, "ls-tree", "-r", "--name-only", ref, "--", dir)
      .split("\n")
      .filter(isDrift),
  read: (file) => {
    try {
      return git(cwd, "show", `${ref}:${file}`)
    } catch {
      return undefined
    }
  },
  renames: () =>
    git(cwd, "diff", "-M", "--name-status", "--diff-filter=R", ref)
      .split("\n")
      .filter(Boolean)
      .map((line) => line.split("\t").slice(1)),
})

export const inMemory = (files, renames = []) => ({
  list: (dir) =>
    Object.keys(files)
      .filter((file) => file.startsWith(`${dir}/`) && isDrift(file))
      .toSorted(),
  read: (file) => files[file],
  renames: () => renames,
})

const pathsOf = (value, path = []) =>
  typeof value === "string"
    ? [[...path, value]]
    : Array.isArray(value)
      ? value.flatMap((item) => pathsOf(item, path))
      : Object.entries(value).flatMap(([key, item]) =>
          pathsOf(item, [...path, key]),
        )

const listed = ({ entries }, json) =>
  entries === "keys" ? Object.keys(json).map((key) => [key]) : pathsOf(json)

const entry = (path) => path.join(": ")

const readAt = (path, source) => {
  if (ledgerOf(path).entries === "drift") {
    return Object.fromEntries(
      source.list(path).map((file) => [file, source.read(file) ?? ""]),
    )
  }
  const text = source.read(path)
  if (text === undefined) return undefined
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new Error(`${path} is not valid JSON: ${error.message}`, {
      cause: error,
    })
  }
}

export const load = (path, source = workingTree()) => readAt(path, source) ?? {}

export const stale = (path, live, source = workingTree()) => {
  const ledger = ledgerOf(path)
  if (!ledger.gone) {
    throw new Error(
      `${path} has no stale-entry check: give it a gone text in scripts/ledgers.mjs`,
    )
  }
  const json = load(path, source)
  const keys = Object.keys(json)
  const set = typeof live === "function" ? undefined : new Set(live)
  const keeps = (parts) =>
    set ? set.has(entry(parts)) : live(entry(parts), parts)
  return [
    ...(keys.every((key, index) => !index || keys[index - 1] < key)
      ? []
      : [`${path} is not sorted`]),
    ...listed(ledger, json)
      .filter((parts) => !keeps(parts))
      .map(
        (parts) =>
          `${path} lists "${entry(parts)}", which ${ledger.gone}: remove it`,
      ),
  ]
}

const followRenames = (list, renames) =>
  list.map((entry) => {
    const [key = ""] = entry.split(": ")
    const moved = renames.find(
      ([from, to]) =>
        key !== "" &&
        (from === key || from.endsWith(`/${key}`)) &&
        to.startsWith(from.slice(0, from.length - key.length)),
    )
    return moved
      ? `${moved[1].slice(moved[0].length - key.length)}${entry.slice(key.length)}`
      : entry
  })

const added = (before, after) => {
  const seen = new Set(before)
  return after.filter((entry) => !seen.has(entry))
}

const driftLines = (diff) => {
  const lines = diff.split("\n")
  const start = lines.findIndex((line) => line.startsWith("@@"))
  return start === -1
    ? []
    : lines.slice(start).filter((line) => /^[+-]/.test(line))
}

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`

const gained = {
  counts: (path, before, after) =>
    Object.entries(after).flatMap(([tier, count]) => {
      const more = count - (before[tier] ?? 0)
      return more > 0
        ? [`${path} counts ${count} ${tier} tokens, ${more} more than the base`]
        : []
    }),
  drift: (_, before, after) =>
    Object.entries(after).flatMap(([file, diff]) => {
      if (before[file] === undefined) return [`${file} records new drift`]
      const lines = added(driftLines(before[file]), driftLines(diff))
      return lines.length > 0
        ? [`${file} gained ${plural(lines.length, "drift line")}`]
        : []
    }),
}

export const growth = (base, head) => {
  const renames = base.renames?.() ?? []
  const found = { intended: [], never: [] }
  for (const [path, ledger] of Object.entries(LEDGERS)) {
    const before = readAt(path, base)
    if (before === undefined) continue
    const after = load(path, head)
    const messages =
      gained[ledger.entries]?.(path, before, after) ??
      added(
        followRenames(listed(ledger, before).map(entry), renames),
        listed(ledger, after).map(entry),
      ).map((item) =>
        ledger.fix
          ? `${path} gained "${item}". The list only shrinks: ${ledger.fix}.`
          : `${path} gained "${item}"`,
      )
    found[ledger.grows].push(...messages)
  }
  return found
}

export const intended = (trailers) =>
  trailers
    .split("\n")
    .some((value) => value.trim().toLowerCase() === "intended")

export const summary = (source = workingTree()) =>
  Object.entries(LEDGERS)
    .map(([path, { entries, grows, holds, label, unit }]) => {
      const json = readAt(path, source)
      if (json === undefined) throw new Error(`${path} is missing`)
      const values = Object.values(json)
      const [count, detail] =
        entries === "drift"
          ? [
              values.length,
              plural(
                values.reduce((sum, diff) => sum + driftLines(diff).length, 0),
                "drift line",
              ),
            ]
          : entries === "counts"
            ? [
                values.reduce((sum, value) => sum + value, 0),
                plural(values.length, "tier"),
              ]
            : [listed({ entries }, json).length, undefined]
      return {
        count,
        detail,
        file: entries === "drift" ? `${path}/**/*.diff` : path,
        grows,
        holds,
        label,
        unit,
      }
    })
    .toSorted((a, b) => a.label.localeCompare(b.label, "en"))
