import { astro } from "./astro"
import { patchSubject } from "./check"
import { chromium } from "./chromium"
import { firefox } from "./firefox"
import { lightningcss } from "./lightningcss"
import { nunjucks } from "./nunjucks"
import { parse5 } from "./parse5"
import { react } from "./react"
import { commitOf, diffOf } from "./render"
import { svelte } from "./svelte"
import type { Tracker, UpstreamBug } from "./types"
import { vue } from "./vue"
import { webkit } from "./webkit"

const bugs: UpstreamBug[] = [
  ...astro,
  ...chromium,
  ...firefox,
  ...lightningcss,
  ...nunjucks,
  ...parse5,
  ...react,
  ...svelte,
  ...vue,
  ...webkit,
]

export const upstreamBugs = bugs.toSorted((a, b) => a.id.localeCompare(b.id))

export const STATUSES = {
  "to file": "Ready: search first, then file it with the copied report.",
  "to comment on": "Add the test case to an existing report.",
  "needs a repro": "Not ready to file: no minimal repro yet.",
  filed: "Filed upstream: watch the report for a fix.",
  "fixed upstream":
    "Fixed upstream, nothing to file: the expected failure goes once the version the repo tests ships the fix.",
} satisfies Record<UpstreamBug["status"], string>

const sources = import.meta.glob<string>("./cases/**/*", {
  eager: true,
  import: "default",
  query: "?raw",
})

const LANGUAGES: Record<string, string> = {
  astro: "astro",
  css: "css",
  html: "html",
  jsx: "jsx",
  mjs: "js",
  svelte: "svelte",
  tsx: "tsx",
  vue: "vue",
}

export const caseFiles = (id: string) =>
  Object.entries(sources)
    .filter(([path]) => path.startsWith(`./cases/${id}/`))
    .map(([path, code]) => {
      const name = path.slice(`./cases/${id}/`.length)
      return {
        code,
        language: LANGUAGES[name.split(".").at(-1) ?? ""] ?? "text",
        name,
      }
    })
    .toSorted((a, b) => a.name.localeCompare(b.name))

export const cases = Object.fromEntries(
  [...new Set(Object.keys(sources).map((path) => path.split("/")[2]))].map(
    (id) => [id, caseFiles(id).map((file) => file.name)],
  ),
)

const patchSources = import.meta.glob<string>("./patches/*", {
  eager: true,
  import: "default",
  query: "?raw",
})

export const patches = Object.fromEntries(
  Object.entries(patchSources).map(([path, code]) => [
    path.slice("./patches/".length),
    code,
  ]),
)

export const pullRequestOf = ({ id, pullRequest, tracker }: UpstreamBug) => {
  const patch = patches[`${id}.patch`]
  const body = patches[`${id}.md`]
  if (!pullRequest || tracker.kind !== "github" || !patch || !body) return
  return {
    ...pullRequest,
    body,
    commands: [
      `git fetch https://github.com/${tracker.repo} ${pullRequest.base}`,
      `git switch -c ${id} FETCH_HEAD`,
      `git am ${id}.patch`,
      pullRequest.test,
      `git push -u origin ${id}`,
    ].join("\n"),
    commit: commitOf(patch),
    files: diffOf(patch),
    fork: `https://github.com/${tracker.repo}/fork`,
    name: `${id}.patch`,
    patch,
    repo: tracker.repo,
    title: patchSubject(patch),
  }
}

export const pageCase = (id: string) =>
  caseFiles(id).find((file) => file.name === "index.html")

const fence = (code: string, language: string) => {
  const ticks = "`".repeat(
    Math.max(3, ...[...code.matchAll(/`{3,}/g)].map(([run]) => run.length + 1)),
  )
  return `${ticks}${language}\n${code.trimEnd()}\n${ticks}`
}

export const reportOf = (bug: UpstreamBug) => {
  const files = caseFiles(bug.id)
  return [
    bug.comment ?? bug.summary,
    ...(files.length === 1
      ? [`**Test case**\n\n${fence(files[0].code, files[0].language)}`]
      : files.map(
          (file) =>
            `**Test case: \`${file.name}\`**\n\n${fence(file.code, file.language)}`,
        )),
    bug.steps &&
      `**Steps to reproduce**\n\n${bug.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}`,
    bug.expected && `**Expected result:** ${bug.expected}`,
    bug.actual && `**Actual result:** ${bug.actual}`,
    `**Seen in:** ${bug.seenIn}.`,
    !bug.comment && bug.fix && `**Suggested fix:** ${bug.fix}`,
  ]
    .filter(Boolean)
    .join("\n\n")
}

const MAX_URL = 8000

const withQuery = (base: string, query: Record<string, string>) =>
  `${base}?${new URLSearchParams(query)}`

export const fileUrlOf = (bug: UpstreamBug) => {
  const { tracker } = bug
  if (tracker.kind === "github" && tracker.newIssue) return tracker.newIssue
  if (tracker.kind === "chromium")
    return "https://issues.chromium.org/issues/new"
  const [base, query, body] =
    tracker.kind === "github"
      ? ([
          `https://github.com/${tracker.repo}/issues/new`,
          { title: bug.title },
          "body",
        ] as const)
      : ([
          tracker.kind === "bugzilla"
            ? "https://bugzilla.mozilla.org/enter_bug.cgi"
            : "https://bugs.webkit.org/enter_bug.cgi",
          {
            component: tracker.component,
            product: tracker.kind === "bugzilla" ? "Core" : "WebKit",
            short_desc: bug.title,
          },
          "comment",
        ] as const)
  const full = withQuery(base, { ...query, [body]: reportOf(bug) })
  return full.length <= MAX_URL ? full : withQuery(base, query)
}

export const searchUrlOf = (tracker: Tracker, term: string) =>
  tracker.kind === "github"
    ? withQuery(`https://github.com/${tracker.repo}/issues`, {
        q: `is:issue ${term}`,
      })
    : tracker.kind === "chromium"
      ? withQuery("https://issues.chromium.org/issues", { q: term })
      : withQuery(
          tracker.kind === "bugzilla"
            ? "https://bugzilla.mozilla.org/buglist.cgi"
            : "https://bugs.webkit.org/buglist.cgi",
          { quicksearch: term },
        )

export const trackerLabel = (tracker: Tracker) =>
  tracker.kind === "github"
    ? `github.com/${tracker.repo}`
    : tracker.kind === "chromium"
      ? `issues.chromium.org, ${tracker.component}`
      : tracker.kind === "bugzilla"
        ? `Bugzilla, Core :: ${tracker.component}`
        : `bugs.webkit.org, WebKit :: ${tracker.component}`
