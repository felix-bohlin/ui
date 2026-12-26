import type { Node } from "@astrojs/compiler/types"
import { catalog } from "../component-api/catalog.glob"
import { chromium } from "../upstream/chromium"
import { firefox } from "../upstream/firefox"
import type { Tracker, UpstreamBug } from "../upstream/types"
import { webkit } from "../upstream/webkit"
import {
  type BrowserId,
  compareVersions,
  computeEngineBrowserSupport,
} from "./browser-support"

export const SECTION_FEATURES: Record<string, string[]> = {
  "avatar#shapes": ["corner-shape"],
  "breadcrumb#overflow-menu": ["focusgroup"],
  "control-group#overflow": ["flexbox-flex-wrap-balance"],
  "control-group#split-button": ["focusgroup"],
  "control-group#toolbar": ["focusgroup"],
  "copy#snippet": ["interest-invokers"],
  "dialog#how-to-close": ["dialog-closedby"],
  "dialog#non-modal": ["dialog-closedby"],
  "layout#bordered": ["gap-decorations"],
  "menu#basics": ["focusgroup"],
  "message#quick-reaction": ["focusgroup"],
  "message#reactions": ["focusgroup"],
  "progress#round": ["attr"],
  "stat#cards": ["text-fit"],
  "table#sorting": ["view-transitions-element-scoped"],
  "table#sticky-header": ["container-scroll-state-queries"],
  "toggle#binding": ["focusgroup"],
  "toggle#multi-select": ["focusgroup"],
  "toggle#overflow": ["flexbox-flex-wrap-balance"],
  "typography#rich-text-showcase": ["attr", "box-decoration-break"],
}

type Unbadged = { feature: string; reason: string } & (
  | { compat: string }
  | { onlyWith: string }
)

export const UNBADGED: Record<string, Unbadged[]> = {
  "copy#snippet": [
    {
      feature: "popover-hint",
      onlyWith: "interest-invokers",
      reason:
        "WebKit lacks interest invokers too, so the compat layer shows the tooltip on hover and focus whatever its popover type.",
    },
  ],
  "typography#heading-group": [
    {
      compat: "typography",
      feature: "if",
      reason:
        "The compat layer dims the subtitle the same way, and keeps it at full strength with more contrast.",
    },
  ],
  "typography#rich-text-showcase": [
    {
      compat: "typography",
      feature: "if",
      reason:
        "The compat layer dims the subtitle the same way, and keeps it at full strength with more contrast.",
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
  (SECTION_FEATURES[target] ?? []).flatMap((feature) =>
    computeEngineBrowserSupport([feature])
      .filter((entry) => entry.level !== "full")
      .map((entry): SectionBadge => ({
        browsers: entry.browsers.map(({ browser }) => browser),
        engine: entry.label,
        feature,
        kind: entry.level === "none" ? "none" : "partial",
        label: entry.label,
        note: catalog.fallbacksOf(target.split("#")[0])[feature] ?? "",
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

type Outline = {
  examples: { name?: string; section?: string }[]
  sections: { id: string; title: string }[]
  supports: { name?: string; section?: string }[]
}

const quoted = (node: Node, name: string) => {
  if (!("attributes" in node)) return undefined
  const found = node.attributes.find((attribute) => attribute.name === name)
  return found?.kind === "quoted" ? found.value : undefined
}

const levelOf = (node: Node) =>
  node.type === "element" ? Number(/^h([2-6])$/.exec(node.name)?.[1] ?? 0) : 0

const textOf = (node: Node): string => {
  if (node.type === "text") return node.value
  if (node.type === "expression" || !("children" in node)) return ""
  return node.children.map(textOf).join("")
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  gt: ">",
  lt: "<",
  quot: '"',
}

const titleOf = (node: Node) =>
  textOf(node)
    .replace(/&(amp|gt|lt|quot);/g, (_, name: string) => ENTITIES[name])
    .replace(/\s+/g, " ")
    .trim()

const firstHeading = (node: Node): Node | undefined => {
  if (!("children" in node)) return undefined
  for (const child of node.children) {
    const found = levelOf(child) ? child : firstHeading(child)
    if (found) return found
  }
  return undefined
}

export const pageOutline = (root: Node) => {
  const outline: Outline = { examples: [], sections: [], supports: [] }
  const layout =
    "children" in root
      ? root.children.find((node) => node.type === "component")
      : undefined
  const walk = (nodes: Node[], inherited?: string, inLayout = false) => {
    let current = inherited
    let level = Infinity
    for (const node of nodes) {
      if (!("children" in node)) continue
      const id = quoted(node, "id")
      const heading = levelOf(node)
      if (heading && id) {
        outline.sections.push({ id, title: titleOf(node) })
        current = id
        level = heading
      } else if (heading) {
        if (heading <= level) {
          current = inherited
          level = Infinity
        }
      } else if (node.type === "element" && node.name === "section") {
        if (id) {
          const title = firstHeading(node)
          outline.sections.push({ id, title: title ? titleOf(title) : "" })
        }
        walk(node.children, id ?? current)
      } else {
        if (node.type === "component" && node.name === "AutoExample") {
          outline.examples.push({
            name: quoted(node, "name"),
            section: current,
          })
        }
        if (node.type === "component" && node.name === "SectionSupport") {
          outline.supports.push({
            name: quoted(node, "section"),
            section: current,
          })
        }
        const slotted = inLayout && quoted(node, "slot") !== undefined
        walk(node.children, slotted ? undefined : current, node === layout)
      }
    }
  }
  walk([root])
  return outline
}

export const sectionTitle = (outline: Outline, id: string) =>
  outline.sections.find((section) => section.id === id)?.title

export const lackingEngines = (feature: string) =>
  computeEngineBrowserSupport([feature])
    .filter((entry) => entry.level !== "full")
    .map((entry) => entry.label)

type Repo = {
  bugs: UpstreamBug[]
  compatFeatures: (name: string) => string[]
  exampleFeatures: (page: string, example: string) => string[]
  features: typeof SECTION_FEATURES
  featuresOf: (page: string) => string[]
  ios: string
  lacking: (feature: string) => string[]
  outlines: Record<string, Outline>
  unbadged: typeof UNBADGED
}

const wantedBadges = ({
  exampleFeatures,
  featuresOf,
  lacking,
  outlines,
}: Repo) =>
  Object.entries(outlines).flatMap(([page, outline]) => {
    const examples = outline.examples.flatMap(({ name, section }) =>
      name && section
        ? [
            {
              section,
              uses: exampleFeatures(page, name).filter((feature) =>
                featuresOf(page).includes(feature),
              ),
            },
          ]
        : [],
    )
    const pageWide = (feature: string) =>
      examples[0]?.uses.includes(feature) ||
      examples.filter(({ uses }) => uses.includes(feature)).length * 2 >
        examples.length
    return examples.flatMap(({ section, uses }) =>
      uses.flatMap((feature) => {
        const engines = lacking(feature)
        return engines.length > 0 && !pageWide(feature)
          ? [{ engines, feature, target: `${page}#${section}` }]
          : []
      }),
    )
  })

const listed = (
  entries: Record<string, (string | { feature: string })[]>,
  target: string,
  feature: string,
) =>
  entries[target]?.some((entry) =>
    typeof entry === "string" ? entry === feature : entry.feature === feature,
  )

const engineList = (engines: string[]) =>
  `${engines.join(" and ")} ${engines.length === 1 ? "doesn't" : "don't"}`

const unbadgedProblems = (repo: Repo) => {
  const wanted = wantedBadges(repo)
  const premise = (entry: Unbadged) => {
    if ("compat" in entry) {
      return repo.compatFeatures(entry.compat).includes(entry.feature)
        ? undefined
        : `css/compat/${entry.compat}.css has no @supports not block for ${entry.feature} now`
    }
    const supporting = repo
      .lacking(entry.feature)
      .filter((engine) => !repo.lacking(entry.onlyWith).includes(engine))
    return supporting.length === 0
      ? undefined
      : `it only shows with ${entry.onlyWith}, and ${supporting.join(" and ")} ${supporting.length === 1 ? "supports" : "support"} ${entry.onlyWith} now`
  }
  return [
    ...new Set(
      wanted
        .filter(
          ({ feature, target }) =>
            !listed(repo.features, target, feature) &&
            !listed(repo.unbadged, target, feature),
        )
        .map(
          ({ engines, feature, target }) =>
            `${target}: its examples use ${feature}, which ${engineList(engines)} fully support, and the chips at the top of the page only cover a feature that the first example or most examples use: give the section a badge in SECTION_FEATURES of src/utils/section-support.ts, which shows the page's fallback for it from src/component-api/pages.ts, or, when nothing differs, list it in UNBADGED with the compat file that stands in for it or the feature it only shows with`,
        ),
    ),
    ...Object.entries(repo.unbadged).flatMap(([target, entries]) =>
      entries.flatMap((entry) => {
        if (listed(repo.features, target, entry.feature)) {
          return `${target}: ${entry.feature} has a badge in SECTION_FEATURES, so it needs no entry in UNBADGED of src/utils/section-support.ts: remove it`
        }
        if (
          !wanted.some(
            (want) => want.target === target && want.feature === entry.feature,
          )
        ) {
          return `${target}: the check doesn't ask for a badge for ${entry.feature} anymore, so it needs no entry in UNBADGED of src/utils/section-support.ts: remove it`
        }
        const broken = premise(entry)
        return broken
          ? `${target}: UNBADGED in src/utils/section-support.ts skips ${entry.feature}, but ${broken}: move it to SECTION_FEATURES, so the section gets a badge`
          : []
      }),
    ),
  ]
}

export const sectionSupportProblems = (repo: Repo) => {
  const { bugs, features, featuresOf, ios, lacking, outlines } = repo
  const problems: string[] = []
  const targets = targetsOf(bugs, features)
  for (const target of targets) {
    const [page, id] = target.split("#")
    const file = `src/docs/components/${page}.astro`
    const outline = outlines[page]
    if (outline === undefined) {
      problems.push(`${target}: there's no ${file}: name a component page`)
    } else if (!sectionTitle(outline, id)) {
      problems.push(
        `${target}: ${file} has no section or heading with id="${id}" and a title: name one of its sections`,
      )
    } else if (!outline.supports.some(({ name }) => name === id)) {
      problems.push(
        `${target}: add <SectionSupport section="${id}" /> under the heading of #${id} in ${file}, so its badges show`,
      )
    }
  }
  for (const [page, outline] of Object.entries(outlines)) {
    const file = `src/docs/components/${page}.astro`
    for (const { name, section } of outline.supports) {
      if (name === undefined) {
        problems.push(
          `${file}: a <SectionSupport> without a quoted section: write section="<id>" with the id of the section it sits in`,
        )
      } else if (!targets.includes(`${page}#${name}`)) {
        problems.push(
          `${file}: <SectionSupport section="${name}" /> has nothing to show: remove it, or give ${page}#${name} a feature in SECTION_FEATURES of src/utils/section-support.ts or a docs note in src/upstream/`,
        )
      } else if (section !== name) {
        problems.push(
          `${file}: <SectionSupport section="${name}" /> sits ${section ? `in #${section}` : "outside every section"}: move it under the heading of #${name}`,
        )
      }
    }
    if (outline.examples.some(({ name }) => name === undefined)) {
      problems.push(
        `${file}: an <AutoExample> without a quoted name: write name="<Example>", so the section badge check can read the features it uses`,
      )
    }
  }
  for (const [target, entries] of Object.entries(features)) {
    const [page] = target.split("#")
    for (const feature of entries) {
      if (!featuresOf(page).includes(feature)) {
        problems.push(
          `${target}: the ${page} page doesn't use ${feature}, so its badge doesn't apply: check the web-features id`,
        )
      } else if (lacking(feature).length === 0) {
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
  return [...problems, ...unbadgedProblems(repo)]
}
