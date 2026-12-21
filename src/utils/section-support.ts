import { chromium } from "../upstream/chromium"
import { firefox } from "../upstream/firefox"
import type { Tracker, UpstreamBug } from "../upstream/types"
import { webkit } from "../upstream/webkit"
import {
  type BrowserId,
  compareVersions,
  computeEngineBrowserSupport,
} from "./browser-support"

type SectionFeature = { feature: string; note: string }

export const SECTION_FEATURES: Record<string, SectionFeature[]> = {
  "control-group#overflow": [
    {
      feature: "flexbox-flex-wrap-balance",
      note: "A group that wraps fills each row before it starts the next, instead of spreading its items evenly over the rows.",
    },
  ],
  "control-group#toolbar": [
    {
      feature: "focusgroup",
      note: "Each control is a tab stop, and the arrow keys don't move between them.",
    },
  ],
  "menu#basics": [
    {
      feature: "focusgroup",
      note: "The arrow keys don't move between the items: Tab and Shift+Tab do.",
    },
  ],
  "stat#cards": [
    {
      feature: "text-fit",
      note: "A value that can't wrap doesn't shrink to fit a narrow card.",
    },
  ],
  "table#sorting": [
    {
      feature: "view-transitions-element-scoped",
      note: "The rows jump to their new places instead of sliding.",
    },
  ],
  "toggle#multi-select": [
    {
      feature: "focusgroup",
      note: "Each button is a tab stop, and the arrow keys don't move between them.",
    },
  ],
  "toggle#overflow": [
    {
      feature: "flexbox-flex-wrap-balance",
      note: "A group that wraps fills each row before it starts the next, instead of spreading its items evenly over the rows.",
    },
  ],
}

const ENGINES: Partial<
  Record<Tracker["kind"], { browsers: BrowserId[]; label: string }>
> = {
  bugzilla: { browsers: ["firefox"], label: "Gecko" },
  chromium: { browsers: ["chrome", "edge"], label: "Chromium" },
  webkit: { browsers: ["safari"], label: "WebKit" },
}

const BROWSER_BUGS: UpstreamBug[] = [...chromium, ...firefox, ...webkit]

type SectionBadge = {
  browsers: BrowserId[]
  engine: string
  feature?: string
  kind: "bug" | "none" | "partial"
  label: string
  note: string
  report?: string
  target: string
}

const featureBadges = (target: string) =>
  (SECTION_FEATURES[target] ?? []).flatMap(({ feature, note }) =>
    computeEngineBrowserSupport([feature])
      .filter((entry) => entry.level !== "full")
      .map((entry): SectionBadge => ({
        browsers: entry.browsers.map(({ browser }) => browser),
        engine: entry.label,
        feature,
        kind: entry.level === "none" ? "none" : "partial",
        label: entry.label,
        note,
        target,
      })),
  )

const bugBadges = (target: string) =>
  BROWSER_BUGS.flatMap((bug) => {
    const engine = ENGINES[bug.tracker.kind]
    if (!engine || bug.status === "fixed upstream") return []
    return (bug.docs ?? [])
      .filter((doc) => doc.section === target)
      .map((doc): SectionBadge => ({
        browsers: engine.browsers,
        engine: engine.label,
        kind: "bug",
        label:
          bug.project === "iOS Safari"
            ? `${engine.label} on iOS`
            : engine.label,
        note: doc.note,
        report: bug.status === "filed" ? bug.issues[0]?.href : undefined,
        target,
      }))
  })

const byLabel = (a: SectionBadge, b: SectionBadge) =>
  a.label.localeCompare(b.label) || a.kind.localeCompare(b.kind)

export const sectionBadges = (target: string) =>
  [...featureBadges(target), ...bugBadges(target)].toSorted(byLabel)

const targetsOf = (bugs: UpstreamBug[], features: typeof SECTION_FEATURES) =>
  [
    ...new Set([
      ...Object.keys(features),
      ...bugs.flatMap((bug) => (bug.docs ?? []).map((doc) => doc.section)),
    ]),
  ].toSorted()

export const allSectionBadges = () =>
  targetsOf(BROWSER_BUGS, SECTION_FEATURES).flatMap(sectionBadges)

const SECTION_START = /<(?:section|h[2-6])\b[^>]*\bid="([^"]+)"/g

const sectionSource = (source: string, id: string) => {
  const starts = [...source.matchAll(SECTION_START)]
  const index = starts.findIndex((match) => match[1] === id)
  if (index === -1) return undefined
  return source.slice(starts[index].index, starts[index + 1]?.index)
}

export const sectionTitle = (source: string, id: string) => {
  const part = sectionSource(source, id)
  const heading = part?.match(/<(h[2-6])\b[^>]*>([\s\S]*?)<\/\1>/)?.[2]
  return heading
    ?.replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
}

const USES = /<SectionSupport\s+section="([^"]+)"/g

type Repo = {
  bugs: UpstreamBug[]
  features: typeof SECTION_FEATURES
  featuresOf: (page: string) => string[]
  ios: string
  pages: Record<string, string>
}

export const sectionSupportProblems = ({
  bugs,
  features,
  featuresOf,
  ios,
  pages,
}: Repo) => {
  const problems: string[] = []
  const targets = targetsOf(bugs, features)
  for (const target of targets) {
    const [page, id] = target.split("#")
    const file = `src/docs/components/${page}.astro`
    const source = pages[page]
    if (source === undefined) {
      problems.push(`${target}: there's no ${file}: name a component page`)
      continue
    }
    const part = sectionSource(source, id)
    if (part === undefined) {
      problems.push(
        `${target}: ${file} has no section or heading with id="${id}": name one of its sections`,
      )
    } else if (
      ![...part.matchAll(USES)].some(([, section]) => section === id)
    ) {
      problems.push(
        `${target}: add <SectionSupport section="${id}" /> under the heading of #${id} in ${file}, so its badges show`,
      )
    }
  }
  for (const [page, source] of Object.entries(pages)) {
    for (const [, id] of source.matchAll(USES)) {
      if (!targets.includes(`${page}#${id}`)) {
        problems.push(
          `src/docs/components/${page}.astro: <SectionSupport section="${id}" /> has nothing to show: remove it, or give ${page}#${id} a feature in SECTION_FEATURES of src/utils/section-support.ts or a docs note in src/upstream/`,
        )
      }
    }
  }
  for (const [target, entries] of Object.entries(features)) {
    const [page] = target.split("#")
    for (const { feature } of entries) {
      if (!featuresOf(page).includes(feature)) {
        problems.push(
          `${target}: the ${page} page doesn't use ${feature}, so its badge doesn't apply: check the web-features id`,
        )
      } else if (
        computeEngineBrowserSupport([feature]).every(
          (entry) => entry.level === "full",
        )
      ) {
        problems.push(
          `${target}: every engine supports ${feature} now: remove it from SECTION_FEATURES in src/utils/section-support.ts`,
        )
      }
    }
  }
  for (const bug of bugs) {
    if (!bug.docs?.length) continue
    if (!ENGINES[bug.tracker.kind]) {
      problems.push(
        `${bug.id}: docs notes show only for browser bugs: remove them`,
      )
    } else if (bug.project === "iOS Safari") {
      if (!bug.checkedIn) {
        problems.push(
          `${bug.id}: its docs notes show a badge for a bug the tests can't run: set checkedIn to the iOS version you last saw it in`,
        )
      } else if (compareVersions(ios, bug.checkedIn) > 0) {
        problems.push(
          `${bug.id}: last checked in iOS ${bug.checkedIn}, and iOS ${ios} is out: check it on an iPhone with its steps and set checkedIn, or remove the entry and its docs notes once it's fixed`,
        )
      }
    } else if (!bug.tracks || !("engineBug" in bug.tracks)) {
      problems.push(
        `${bug.id}: its docs notes need a bug the tests check, so the badge goes once the browser fixes it: track an engine bug of tests/expectations.ts`,
      )
    }
  }
  return problems
}
