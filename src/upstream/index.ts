import { execFileSync } from "node:child_process"
import { astro } from "./astro"
import { patchSubject } from "./check"
import { chromium } from "./chromium"
import { firefox } from "./firefox"
import { commentForm, formOf } from "./forms"
import type { Form, Parts } from "./forms"
import { lightningcss } from "./lightningcss"
import { nunjucks } from "./nunjucks"
import { parse5 } from "./parse5"
import { react } from "./react"
import { svelte } from "./svelte"
import type { Tracker, UpstreamBug } from "./types"
import { vue } from "./vue"
import { webkit } from "./webkit"

const registries: Record<string, UpstreamBug[]> = {
  astro,
  chromium,
  firefox,
  lightningcss,
  nunjucks,
  parse5,
  react,
  svelte,
  vue,
  webkit,
}

export const upstreamBugs = Object.values(registries)
  .flat()
  .toSorted((a, b) => a.id.localeCompare(b.id))

export const sourceOf = (id: string) =>
  `src/upstream/${Object.keys(registries).find((name) => registries[name].some((bug) => bug.id === id))}.ts`

export const STATUSES = {
  "to file": "Ready: search first, then file it with the copied report.",
  "to comment on": "Add the test case to an existing report.",
  "needs a repro": "Not ready to file: no minimal repro yet.",
  filed: "Filed upstream: watch the report for a fix.",
  "fixed upstream":
    "Fixed upstream, nothing to file: the expected failure goes once the version the repo tests ships the fix.",
} satisfies Record<UpstreamBug["status"], string>

const sources = import.meta.glob<string>(
  ["./cases/**/*", "!./cases/**/dist/**", "!./cases/**/node_modules/**"],
  {
    eager: true,
    import: "default",
    query: "?raw",
  },
)

const LANGUAGES: Record<string, string> = {
  astro: "astro",
  css: "css",
  html: "html",
  jsx: "jsx",
  json: "json",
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

const fence = (code: string, language: string) => {
  const ticks = "`".repeat(
    Math.max(3, ...[...code.matchAll(/`{3,}/g)].map(([run]) => run.length + 1)),
  )
  return `${ticks}${language}\n${code.trimEnd()}\n${ticks}`
}

const SCAFFOLD = ["index.html", "package.json", "src/main.jsx"]

const runnable = (files: ReturnType<typeof caseFiles>) =>
  files.some((file) => file.name === "package.json")

const shownOf = (files: ReturnType<typeof caseFiles>) =>
  runnable(files)
    ? files.filter((file) => !SCAFFOLD.includes(file.name))
    : files

export const pageCase = (id: string) => {
  const files = caseFiles(id)
  return runnable(files)
    ? undefined
    : files.find((file) => file.name === "index.html")
}

const testCaseOf = (all: ReturnType<typeof caseFiles>) => {
  const files = shownOf(all)
  return (
    (files.length === 1
      ? [`**Test case**\n\n${fence(files[0].code, files[0].language)}`]
      : files.map(
          (file) =>
            `**Test case: \`${file.name}\`**\n\n${fence(file.code, file.language)}`,
        )
    ).join("\n\n") || undefined
  )
}

const stepsOf = (bug: UpstreamBug) =>
  bug.steps?.map((step, index) => `${index + 1}. ${step}`).join("\n")

const INTRO =
  "I maintain opui-css (https://github.com/felix-bohlin/ui), a UI component library."

const contextOf = (bug: UpstreamBug) => `${INTRO} ${bug.context}`

const reportOf = (bug: UpstreamBug) =>
  [
    contextOf(bug),
    bug.comment ?? bug.summary,
    testCaseOf(caseFiles(bug.id)),
    bug.steps && `**Steps to reproduce**\n\n${stepsOf(bug)}`,
    bug.expected && `**Expected result:** ${bug.expected}`,
    bug.actual && `**Actual result:** ${bug.actual}`,
    `**Seen in:** ${bug.seenIn}.`,
    !bug.comment && bug.fix && `**Suggested fix:** ${bug.fix}`,
  ]
    .filter(Boolean)
    .join("\n\n")

const MAX_URL = 8000

const withQuery = (base: string, query: Record<string, string>) =>
  `${base}?${new URLSearchParams(query)}`

const REPO = "felix-bohlin/ui"

const refs = new Map<string, string>()

const refOf = (id: string) => {
  if (!refs.has(id)) {
    let ref = ""
    try {
      ref = execFileSync(
        "git",
        ["log", "-1", "--format=%H", "--", `src/upstream/cases/${id}`],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
      ).trim()
    } catch {}
    refs.set(id, ref || "main")
  }
  return refs.get(id)
}

const caseUrlOf = (id: string) =>
  `https://github.com/${REPO}/tree/${refOf(id)}/src/upstream/cases/${id}`

export const reproductionOf = (bug: UpstreamBug, form?: Form) => {
  const files = caseFiles(bug.id)
  if (!files.length) return
  if (bug.playground && form?.playground)
    return { kind: "playground", url: form.playground(files, bug.title) }
  if (runnable(files))
    return {
      kind: "StackBlitz",
      url: `https://stackblitz.com/github/${REPO}/tree/${refOf(bug.id)}/src/upstream/cases/${bug.id}`,
    }
}

const partsOf = (bug: UpstreamBug, form: Form): Parts => {
  const files = caseFiles(bug.id)
  return {
    actual: bug.actual,
    context: contextOf(bug),
    description: bug.comment ?? bug.summary,
    expected: bug.expected,
    fix: bug.comment ? undefined : bug.fix,
    link: files.length
      ? (reproductionOf(bug, form)?.url ?? caseUrlOf(bug.id))
      : undefined,
    report: reportOf(bug),
    seenIn: bug.seenIn,
    steps: stepsOf(bug),
    testCase: testCaseOf(files),
    title: bug.title,
  }
}

type Filled = {
  id?: string
  label: string
  required?: boolean
  value: string | undefined
}

const filled = ({ name, query, url }: Omit<Form, "fields">, all: Filled[]) => {
  const fields = all.filter((field) => field.value || field.required)
  const sent = fields.filter((field) => field.id && field.value)
  const urlOf = () =>
    sent.length || query
      ? withQuery(url, {
          ...query,
          ...Object.fromEntries(sent.map((field) => [field.id, field.value])),
        })
      : url
  while (urlOf().length > MAX_URL) {
    const longest = sent
      .filter((field) => field.id !== "title")
      .toSorted((a, b) => (b.value?.length ?? 0) - (a.value?.length ?? 0))[0]
    if (!longest) break
    sent.splice(sent.indexOf(longest), 1)
  }
  return {
    fields: fields.map((field) => ({
      label: field.label,
      prefilled: sent.includes(field),
      required: Boolean(field.required),
      value: field.value,
    })),
    name,
    url: urlOf(),
  }
}

export const issueFormOf = (bug: UpstreamBug) => {
  if (bug.status === "filed" || bug.status === "fixed upstream") return
  const form =
    bug.status === "to comment on"
      ? commentForm(bug.issues[0].href)
      : formOf(bug.tracker)
  if (!form) return
  const parts = partsOf(bug, form)
  return filled(
    form,
    form.fields.map((field) => ({ ...field, value: field.value(parts) })),
  )
}

export const pullRequestOf = ({ id, pullRequest, tracker }: UpstreamBug) => {
  const patch = patches[`${id}.patch`]
  const body = patches[`${id}.md`]
  if (!pullRequest || tracker.kind !== "github" || !patch || !body) return
  const [owner] = REPO.split("/")
  const [, name] = tracker.repo.split("/")
  return {
    ...filled(
      {
        name: "Pull request",
        query: { expand: "1" },
        url: `https://github.com/${tracker.repo}/compare/${pullRequest.base}...${owner}:${name}:${id}`,
      },
      [
        {
          id: "title",
          label: "Title",
          required: true,
          value: patchSubject(patch),
        },
        { id: "body", label: "Description", required: true, value: body },
      ],
    ),
    base: pullRequest.base,
    commands: [
      `git fetch https://github.com/${tracker.repo} ${pullRequest.base}`,
      `git switch -c ${id} FETCH_HEAD`,
      `git am ${id}.patch`,
      "git commit --amend --reset-author --no-edit",
      pullRequest.test,
      `git push -u origin ${id}`,
    ].join("\n"),
    file: `${id}.patch`,
    fork: `https://github.com/${tracker.repo}/fork`,
    patch,
  }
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
