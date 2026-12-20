export type Tracker =
  | { component: string; kind: "bugzilla" }
  | { component: string; kind: "chromium" }
  | { component: string; kind: "webkit" }
  | { kind: "github"; newIssue?: string; repo: string }

type Tracks =
  | { diagnostic: string }
  | { engineBug: string }
  | { engineGate: string }
  | { test: string }
  | { todo: string }

export type UpstreamBug = {
  actual?: string
  comment?: string
  expected?: string
  fix?: string
  id: string
  impact: string
  issues: { href: string; note: string }[]
  project: string
  pullRequest?: { base: string; test: string }
  search: string[]
  seenIn: string
  status:
    | "to comment on"
    | "filed"
    | "fixed upstream"
    | "needs a repro"
    | "to file"
  steps?: string[]
  summary: string
  title: string
  tracker: Tracker
  tracks?: Tracks
  workaround: string
}
