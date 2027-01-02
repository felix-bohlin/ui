import { siteOf } from "./trackers"
import type { UpstreamBug } from "./types"

type Repo = {
  cases: Record<string, string[]>
  diagnostics: string[]
  engineBugs: {
    engine: keyof typeof TRACKERS
    fixedIn?: number
    name: string
  }[]
  engineGates: string[]
  openTodos: string[]
  patches: Record<string, string>
  toolingTests: string[]
}

export const patchSubject = (patch: string) =>
  patch.match(/^From [\da-f]{40} /gm)?.length === 1
    ? patch
        .match(/^Subject: \[PATCH\] (.+(?:\n .+)*)/m)?.[1]
        .replaceAll("\n ", " ")
    : undefined

const TRACKERS = {
  chromium: { kind: "chromium", name: "issues.chromium.org" },
  firefox: { kind: "bugzilla", name: "Bugzilla" },
  webkit: { kind: "webkit", name: "bugs.webkit.org" },
}

const REPORTS = ["to comment on", "to file"]

const EXISTING = ["filed", "to comment on"]

export const upstreamProblems = (bugs: UpstreamBug[], repo: Repo) => {
  const problems: string[] = []
  const ids = bugs.map((bug) => bug.id)
  for (const id of new Set(ids)) {
    if (ids.filter((other) => other === id).length > 1) {
      problems.push(`${id}: two entries share this id: give each its own`)
    }
  }
  const tracking = (key: string, value: string) =>
    bugs.filter(
      (bug) =>
        (bug.tracks as Record<string, string> | undefined)?.[key] === value,
    )
  for (const { engine, fixedIn, name } of repo.engineBugs) {
    const entries = tracking("engineBug", name)
    if (entries.length !== 1) {
      problems.push(
        `${name}: ${entries.length} entries in src/upstream/ track this engine bug of tests/expectations.ts: give it exactly one, with tracks: { engineBug: "${name}" }`,
      )
    }
    for (const bug of entries) {
      const tracker = TRACKERS[engine]
      if (bug.tracker.kind !== tracker.kind) {
        problems.push(
          `${bug.id}: tracks ${name}, a ${engine} bug, so file it on ${tracker.name}: set tracker.kind to "${tracker.kind}"`,
        )
      }
      if (fixedIn && bug.status !== "fixed upstream") {
        problems.push(
          `${bug.id}: tracks ${name}, whose fixedIn in tests/expectations.ts says ${engine} ${fixedIn} fixes it: set status to "fixed upstream"`,
        )
      }
      if (!fixedIn && bug.status === "fixed upstream") {
        problems.push(
          `${bug.id}: is "fixed upstream", but ${name} in tests/expectations.ts has no fixedIn: add the ${engine} version that fixes it, so its repro expects the failure only in older versions`,
        )
      }
    }
  }
  for (const title of repo.toolingTests) {
    const entries = tracking("test", title)
    if (entries.length !== 1) {
      problems.push(
        `"${title}": ${entries.length} entries in src/upstream/ track this test of tests/unit/tooling-bugs.test.ts: give it exactly one, with tracks: { test } set to its title`,
      )
    }
  }
  for (const bug of bugs) {
    const { tracks } = bug
    if (!tracks) {
      if (bug.status !== "needs a repro" && bug.project !== "iOS Safari") {
        problems.push(
          `${bug.id}: is "${bug.status}" and tracks nothing in the repo: record it as an expected failure in tests/expectations.ts or a test in tests/unit/tooling-bugs.test.ts, and track that`,
        )
      }
    } else if ("diagnostic" in tracks) {
      if (!repo.diagnostics.includes(tracks.diagnostic)) {
        problems.push(
          `${bug.id}: tracks the diagnostic "${tracks.diagnostic}", which tests/unit/framework-diagnostics-allowlist.json doesn't allow: track its pattern, or remove the entry once the framework has fixed it`,
        )
      }
    } else if ("engineBug" in tracks) {
      if (!repo.engineBugs.some(({ name }) => name === tracks.engineBug)) {
        problems.push(
          `${bug.id}: tracks ${tracks.engineBug}, which no reason in tests/expectations.ts names with an engine: add it to REASONS with its engine and a repro in tests/e2e/engines.spec.ts, or remove the entry once the engine has fixed it`,
        )
      }
    } else if ("engineGate" in tracks) {
      if (!repo.engineGates.includes(tracks.engineGate)) {
        problems.push(
          `${bug.id}: tracks the engine gate in ${tracks.engineGate}, which has no @supports block with a condition from ENGINE_GATES in packages/opui/scripts/features.mjs: track the compat file that has it, or remove the entry once the engine has fixed it`,
        )
      }
    } else if ("test" in tracks) {
      if (!repo.toolingTests.includes(tracks.test)) {
        problems.push(
          `${bug.id}: tracks "${tracks.test}", which tests/unit/tooling-bugs.test.ts doesn't have: track its title, or remove the entry once the dependency has fixed it`,
        )
      }
    } else {
      const items = repo.openTodos.filter((text) =>
        text.startsWith(tracks.todo),
      )
      if (items.length !== 1) {
        problems.push(
          `${bug.id}: tracks the TODO item starting "${tracks.todo}", which matches ${items.length} open items in TODO.md: quote the start of exactly one, or remove the entry once the item is done`,
        )
      }
    }
    const { form } = siteOf(bug.tracker)
    if (!form && bug.tracker.kind === "github") {
      problems.push(
        `${bug.id}: files on github.com/${bug.tracker.repo}, which has no form in src/upstream/forms.ts: copy the fields of its issue form or template from its .github/ISSUE_TEMPLATE, or a blank issue if it has none, with the part of the entry that goes in each`,
      )
    }
    if (bug.playground && form && !form.playground) {
      problems.push(
        `${bug.id}: has playground, but its tracker's form in src/upstream/forms.ts has no playground link: link the test case instead, or add the playground's link format to the form`,
      )
    }
    if (bug.seenIn.endsWith(".")) {
      problems.push(
        `${bug.id}: seenIn ends with a period, which the copied report adds: drop it`,
      )
    }
    if (EXISTING.includes(bug.status) && !bug.issues.length) {
      problems.push(
        `${bug.id}: is "${bug.status}" without the report it belongs to: put that report first in issues`,
      )
    }
    const files = repo.cases[bug.id]
    if (REPORTS.includes(bug.status)) {
      if (!files) {
        problems.push(
          `${bug.id}: is "${bug.status}" without a test case: add its files in src/upstream/cases/${bug.id}/`,
        )
      }
      if (!bug.steps?.length || !bug.expected || !bug.actual) {
        problems.push(
          `${bug.id}: is "${bug.status}" without steps, expected and actual results: write all three, which the copied report needs`,
        )
      }
    }
    if (
      bug.status === "to file" &&
      files &&
      form?.asksForReproduction &&
      !(bug.playground && form.playground) &&
      !files.includes("package.json")
    ) {
      problems.push(
        `${bug.id}: its tracker's form asks for a link to a reproduction that runs, which a folder of files on GitHub isn't: add a package.json to src/upstream/cases/${bug.id}/ whose stackblitz.startCommand shows the bug, so the link opens it on StackBlitz, or set playground if the form has a playground link`,
      )
    }
    if (
      tracks &&
      "engineBug" in tracks &&
      files &&
      !files.includes("index.html")
    ) {
      problems.push(
        `${bug.id}: an engine bug's test case is one page: name it src/upstream/cases/${bug.id}/index.html`,
      )
    }
    if (bug.pullRequest) {
      const patch = repo.patches[`${bug.id}.patch`]
      if (bug.tracker.kind !== "github") {
        problems.push(
          `${bug.id}: has a pullRequest, which goes to a GitHub repo: set tracker.kind to "github", or remove pullRequest`,
        )
      }
      if (patch === undefined) {
        problems.push(
          `${bug.id}: has a pullRequest without its fix: add it as src/upstream/patches/${bug.id}.patch, written by git format-patch`,
        )
      } else if (!patchSubject(patch)) {
        problems.push(
          `${bug.id}: src/upstream/patches/${bug.id}.patch isn't one commit written by git format-patch, whose subject the page takes as the pull request's title: write it with git format-patch -1`,
        )
      }
      if (repo.patches[`${bug.id}.md`] === undefined) {
        problems.push(
          `${bug.id}: has a pullRequest without its description: write it in src/upstream/patches/${bug.id}.md`,
        )
      }
    }
  }
  for (const name of Object.keys(repo.patches)) {
    const id = name.replace(/\.(?:md|patch)$/, "")
    if (id === name) {
      problems.push(
        `src/upstream/patches/${name}: a pull request has a <id>.patch and a <id>.md: rename it, or delete it`,
      )
    } else if (!bugs.some((bug) => bug.id === id && bug.pullRequest)) {
      problems.push(
        `src/upstream/patches/${name}: no entry in src/upstream/ with the id "${id}" has a pullRequest: add one, or delete the file`,
      )
    }
  }
  for (const id of Object.keys(repo.cases)) {
    if (!ids.includes(id)) {
      problems.push(
        `src/upstream/cases/${id}/: no entry in src/upstream/ has the id "${id}": add one, or delete the folder`,
      )
    }
  }
  return problems
}
