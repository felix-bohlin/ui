export type Tracker =
  | { component: string; kind: "bugzilla" }
  | { component: string; kind: "chromium" }
  | { component: string; kind: "webkit" }
  | { kind: "github"; repo: string }

type Tracks =
  | { diagnostic: string }
  | { engineBug: string }
  | { engineGate: string }
  | { test: string }
  | { todo: string }

export type UpstreamBug = {
  actual?: string
  beforeFiling?: string
  checkedIn?: string
  comment?: string
  context: string
  docs?: { note: string; section: string }[]
  expected?: string
  fix?: string
  id: string
  issues: { href: string; note: string }[]
  playground?: boolean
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
