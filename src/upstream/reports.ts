import type { Tracker, UpstreamBug } from "./types"

export type Entry = {
  firstIssue?: string
  id: string
  pull?: boolean
  source: string
  status: UpstreamBug["status"]
}

export type Saved = {
  existing?: boolean
  href?: string
  note?: string
  status: UpstreamBug["status"]
}

export const trackerHosts = (tracker: Tracker) =>
  tracker.kind === "github"
    ? ["github.com"]
    : tracker.kind === "chromium"
      ? ["issues.chromium.org", "crbug.com"]
      : tracker.kind === "bugzilla"
        ? ["bugzilla.mozilla.org"]
        : ["bugs.webkit.org"]

const FORMS =
  /enter_bug\.cgi|buglist\.cgi|\/issues\/new|\/issues\/?$|\/compare\/|\/fork$/

export const linkProblem = (hosts: string[], href: string) => {
  const url = URL.parse(href.trim())
  if (!url || !/^https?:$/.test(url.protocol))
    return "Paste the whole link, starting with https://."
  if (FORMS.test(url.pathname) || url.search.includes("q="))
    return "That's a search or a form: paste the link of the report itself."
  if (!hosts.includes(url.hostname))
    return `That link isn't on ${hosts[0]}: check that it's the report you filed or found.`
  return undefined
}

const RECORDED = ["to comment on", "to file"]

export const changeOf = (entry: Entry, saved: Saved | undefined) => {
  if (!saved || saved.status !== entry.status) return undefined
  const url = RECORDED.includes(entry.status)
    ? saved.href && URL.parse(saved.href.trim())
    : undefined
  const href = url && /^https?:$/.test(url.protocol) ? url.href : undefined
  const note = saved.note?.trim()
  if (!href && !note) return undefined
  return {
    existing: Boolean(
      href && saved.existing && entry.status === "to file" && !entry.pull,
    ),
    href,
    note,
  }
}

const actionOf = (
  entry: Entry,
  { existing, href }: NonNullable<ReturnType<typeof changeOf>>,
) =>
  !href
    ? `a note on this "${entry.status}" entry:`
    : entry.status === "to comment on"
      ? `I commented on ${entry.firstIssue}, the first of its \`issues\`, at ${href}. Set its \`status\` to "filed" and mention the comment in that report's note.`
      : entry.pull
        ? `I opened the pull request ${href}. Put the link first in its \`issues\` with a note that says it's the fix, and set its \`status\` to "filed".`
        : existing
          ? `it was already reported as ${href}, and I commented there with the report. Put the link first in its \`issues\` with a note that says how it relates, and set its \`status\` to "filed".`
          : `I filed it as ${href}. Put the link first in its \`issues\` with the note "filed: subscribe and wait for a release with the fix", and set its \`status\` to "filed".`

export const reportsText = (
  list: { entry: Entry; saved: Saved | undefined }[],
) => {
  const lines = list.flatMap(({ entry, saved }) => {
    const change = changeOf(entry, saved)
    if (!change) return []
    return [
      [
        `- \`${entry.id}\` in \`${entry.source}\`: ${actionOf(entry, change)}`,
        ...(change.note
          ? change.note.split("\n").map((line) => `  > ${line}`.trimEnd())
          : []),
      ],
    ]
  })
  return {
    count: lines.length,
    text: [
      "src/upstream/ with my reports",
      "",
      "Make each change in its entry and do what each `> ` note asks, then run `pnpm vitest run tests/unit/upstream.test.ts`.",
      "",
      ...lines.flat(),
    ].join("\n"),
  }
}
