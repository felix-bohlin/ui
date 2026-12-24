import { readdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { test } from "@playwright/test"
import { HYDRATED_FRAMEWORK_IDS } from "../src/utils/framework.js"

const REASONS = {
  ANCHORS_VISIBLE: {
    text: "A Chromium that takes anchor-visible warns about the anchors-visible fallback in css/compat/anchor.css and copy.css when a page links them unbundled, as the Nunjucks getting-started page does, until Firefox takes anchor-visible and the fallback goes",
  },
  CHROMIUM_FOCUSGROUP_REMOVE_ERROR: {
    engine: "chromium",
    text: "Chromium logs the console error that focusgroup requires a recognized behavior token when the focusgroup attribute is removed, though an element without the attribute asks for no focusgroup",
  },
  CHROMIUM_SCOPED_TRANSITION_TABLE_BORDER: {
    engine: "chromium",
    text: "Chromium doesn't paint the border of a table with overflow: clip while a view transition scoped to the table runs, though a div with overflow: clip and a table without it keep theirs",
  },
  CHROMIUM_SELECTEDCONTENT_RESET: {
    engine: "chromium",
    fixedIn: 158,
    text: "Chromium before 158 keeps showing the option the user picked in the <selectedcontent> of a customizable select after a form reset returns the select to an option with the selected attribute",
  },
  CONTENTS_ROOT_STATUS: {
    text: "the root is display: contents, so it has no box to hold its status text",
  },
  CONTROL_GROUP_BUTTON: {
    text: "a positioned Button would paint over the border of its neighbor in a ControlGroup",
  },
  FIREFOX_DOWNLOAD_NAVIGATE: {
    engine: "firefox",
    text: "Firefox fires a second navigate event for a link with download, without the downloadRequest the first one carries, though the page doesn't navigate",
  },
  FIREFOX_SELF_RTL: {
    engine: "firefox",
    text: "Firefox places a popover with self- position-area keywords toward the wrong inline side in a right-to-left part of a left-to-right page",
  },
  FIREFOX_STALE_FALLBACK_OPACITY: {
    engine: "firefox",
    text: "Firefox's getComputedStyle keeps an opacity from partway through a fade, while it paints the end value, on a popover that a position-try fallback moved after a hover rule started the fade",
  },
  FIREFOX_STICKY_ANCHOR_SCROLL: {
    engine: "firefox",
    text: "Firefox moves a fixed element whose insets use anchor() down by the page scroll when it lays the element out again on a scrolled page and the anchor is inside a sticky header at the top, instead of keeping it on the stuck header",
  },
  HYDRATING: {
    text: "the root of a component that listens for events and is a custom element, or a tag that can be one, carries data-hydrating in the server markup, so the element ignores clicks until the framework has attached the listeners and takes it off: useHydrated in React, hydrated in the root's ref in Solid, the hydrated attachment in Svelte and v-hydrated in Vue. The contract and parity tests render Solid with NoHydration, where hydrating() leaves it out",
  },
  SOLID_ONE_WAY: {
    text: "Solid writes a checked prop only when it changes, so a choice the parent doesn't store stays on screen, as on a native input",
  },
  SVELTE_DEFAULT: {
    text: "Svelte never sets the checked attribute of a native input with bind: or checked= on a client render, so a form reset unchecks it and the bound value becomes empty, where every component's input keeps its first state as defaultChecked and a reset returns to it",
  },
  SVELTE_ONE_WAY: {
    text: "a value passed without bind: is a starting value: the group keeps the selection itself until the parent passes another",
  },
  SVELTE_OPEN_HYDRATION: {
    text: "Svelte writes the bind:open of a native details again when it hydrates, which undoes a toggle made before hydration, where the Accordion renders open on the server only and hands the toggle to the binding",
  },
  SVELTE_SELECT_PROBE: {
    text: "Svelte builds one select it never inserts, to test whether the browser keeps elements inside an option",
  },
  SVELTE_SPREAD: {
    text: "Svelte drops the server's checked attribute from a native input with bind: or checked= when it hydrates, so a form reset unchecks it, and checked= also puts back a choice made before hydration, where every component's input keeps the attribute and the choice, as a native input with a spread does",
  },
  VUE_ONE_WAY: {
    text: "a model-value passed without a listener is a starting value: the group keeps the selection itself until the parent passes another",
  },
  VUE_OPEN_HYDRATION: {
    text: "Vue writes the bound :open of a native details again when it hydrates, which undoes a toggle made before hydration, where the Accordion gets open as a fallthrough attribute, which Vue leaves alone when it hydrates, so the toggle stays",
  },
  WEBKIT_ARROW_FOCUS_SCROLL: {
    engine: "webkit",
    text: "WebKit doesn't bring the label of a clipped radio that the arrow keys focus fully into view in its scroll container",
  },
  WEBKIT_DIALOG_EXIT_TRANSITION: {
    engine: "webkit",
    text: "WebKit never runs a display exit transition on a <dialog>, modal or not, or on a popover, so they disappear at once when they close, though a div with the same transition fades out",
  },
  WEBKIT_HALF_PIXEL_ANCHOR: {
    engine: "webkit",
    text: "WebKit moves a scroll container back and forth by a pixel on every layout after scroll anchoring adjusts it by half a pixel",
  },
  WEBKIT_HIGHLIGHT_HIDDEN_TEXT: {
    engine: "webkit",
    text: "WebKit doesn't paint a custom highlight of static ranges on text that was inside a display: none element for a rendered frame after the ranges were added, once the element is shown",
  },
  WEBKIT_INNER_TEXT_HIDDEN_NODES: {
    engine: "webkit",
    text: "WebKit's innerText reads the same rendered elements differently depending on the whitespace and comments between them, which don't render",
  },
  WEBKIT_RADIO_NO_WRAP: {
    engine: "webkit",
    text: "WebKit stops at the last radio of a group instead of wrapping to the first with the arrow keys",
  },
  WEBKIT_RADIO_RTL_ARROWS: {
    engine: "webkit",
    text: "WebKit takes Left Arrow as the previous radio of a group in right-to-left text too, instead of following the reading direction",
  },
  WEBKIT_SELECTEDCONTENT_RESET: {
    engine: "webkit",
    text: "WebKit keeps showing the option the user picked in the <selectedcontent> of a customizable select after a form reset returns the select to its default option",
  },
  WEBKIT_SELECT_MULTIPLE_DROPDOWN: {
    engine: "webkit",
    text: 'WebKit on desktop shows a <select multiple size="1"> as a list one row high instead of a drop-down, also with appearance: base-select',
  },
  WEBKIT_TOP_LAYER_ANCHOR: {
    engine: "webkit",
    text: "WebKit moves a popover up by the page scroll when its anchor is in the top layer too, inside a modal dialog or another popover",
  },
} satisfies Record<
  string,
  { engine?: "chromium" | "firefox" | "webkit"; fixedIn?: number; text: string }
>

export type Reason = keyof typeof REASONS

export type EngineBug = {
  [name in Reason]: (typeof REASONS)[name] extends { engine: string }
    ? name
    : never
}[Reason]

export const ENGINE_BUGS = Object.entries(REASONS).flatMap(([name, reason]) =>
  "engine" in reason
    ? [
        {
          engine: reason.engine,
          fixedIn: "fixedIn" in reason ? reason.fixedIn : undefined,
          name: name as EngineBug,
        },
      ]
    : [],
)

export const textOf = (reason: Reason) => REASONS[reason].text

export const playwrightBrowsers = () => {
  const require = createRequire(import.meta.url)
  const playwright = createRequire(require.resolve("@playwright/test"))
  const core = createRequire(playwright.resolve("playwright"))
  const manifest = core.resolve("playwright-core/package.json")
  const { version } = JSON.parse(readFileSync(manifest, "utf-8"))
  const { browsers } = JSON.parse(
    readFileSync(manifest.replace(/package\.json$/, "browsers.json"), "utf-8"),
  )
  return {
    version,
    versions: Object.fromEntries(
      browsers.map(
        (browser: { browserVersion: string; name: string }) =>
          [browser.name, browser.browserVersion] as const,
      ),
    ),
  }
}

export const shippedFixes = (
  versions: Record<string, string>,
  bugs = ENGINE_BUGS,
) =>
  bugs
    .filter(
      ({ engine, fixedIn }) =>
        Number.parseInt(versions[engine]) >= (fixedIn ?? Infinity),
    )
    .map(
      ({ engine, name }) =>
        `Playwright runs ${engine} ${versions[engine]}, which fixes ${name}: remove the reason, its uses, its fixedIn version and its entry in src/upstream/`,
    )

type Check =
  | "apps"
  | "apps-console"
  | "contract"
  | "contract-attribute"
  | "example-state"
  | "example-text"
  | "hidden-text"
  | "hydration"
  | "hydration-late"
  | "hydration-probe"
  | "models"
  | "native"
  | "parity"
  | "updates"

const KEYS = [
  "app",
  "framework",
  "engine",
  "component",
  "example",
  "aspect",
] as const

type Where = { check: Check } & {
  [key in (typeof KEYS)[number]]?: string
}

type Expectation = { check: Check } & {
  [key in (typeof KEYS)[number]]?: string | readonly string[]
} & {
  on?: string[]
  reason: Reason
  source?: string
}

const SVELTE_BOUND_CASES = [
  "checkbox-bound",
  "group-bound",
  "radio-bound",
  "rating-bound",
  "rating-default",
  "tabs-bound",
  "toggle-bound",
]

export const EXPECTED: Expectation[] = [
  {
    app: "eleventy",
    aspect: "`position-visibility: anchors-visible` value has been deprecated",
    check: "apps-console",
    reason: "ANCHORS_VISIBLE",
  },
  {
    check: "example-text",
    engine: "webkit",
    example: ["anchor", "checkbox", "message", "stepper", "tooltip"],
    reason: "WEBKIT_INNER_TEXT_HIDDEN_NODES",
  },
  {
    aspect: ".ui-button > .ui-sr-only",
    check: "hidden-text",
    reason: "CONTROL_GROUP_BUTTON",
  },
  {
    aspect: ":is(opui-copy, opui-toaster) > .ui-sr-only",
    check: "hidden-text",
    reason: "CONTENTS_ROOT_STATUS",
  },
  {
    aspect: "select",
    check: "hydration-probe",
    framework: "svelte",
    reason: "SVELTE_SELECT_PROBE",
  },
  { check: "models", framework: "solid", reason: "SOLID_ONE_WAY" },
  { check: "models", framework: "svelte", reason: "SVELTE_ONE_WAY" },
  { check: "models", framework: "vue", reason: "VUE_ONE_WAY" },
  {
    app: "nuxt",
    aspect: "accordion-bound",
    check: "native",
    reason: "VUE_OPEN_HYDRATION",
  },
  {
    app: "sveltekit",
    aspect: "accordion-bound",
    check: "native",
    reason: "SVELTE_OPEN_HYDRATION",
  },
  {
    app: "sveltekit",
    aspect: SVELTE_BOUND_CASES,
    check: "native",
    reason: "SVELTE_SPREAD",
  },
  {
    app: "vite-svelte",
    aspect: SVELTE_BOUND_CASES,
    check: "native",
    reason: "SVELTE_DEFAULT",
  },
  {
    aspect: SVELTE_BOUND_CASES,
    check: "native",
    framework: "svelte",
    reason: "SVELTE_SPREAD",
  },
  {
    aspect: "accordion-bound",
    check: "native",
    framework: "svelte",
    reason: "SVELTE_OPEN_HYDRATION",
  },
  {
    aspect: "accordion-bound",
    check: "native",
    framework: "vue",
    reason: "VUE_OPEN_HYDRATION",
  },
  {
    aspect:
      "console: focusgroup requires a recognized behavior token (toolbar, tablist, radiogroup, listbox, menu, menubar).",
    check: "updates",
    component: "ToggleGroup",
    engine: "chromium",
    reason: "CHROMIUM_FOCUSGROUP_REMOVE_ERROR",
  },
]

const COMPONENTS_DIR = new URL("../packages/opui/components/", import.meta.url)

const BLOCKS_DIR = new URL("../src/blocks/", import.meta.url)

const EXAMPLES_DIR = new URL("../src/component-examples/", import.meta.url)

const foldersIn = (dir: URL) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()

const filesIn = (dir: URL, folder: string, extension: string) =>
  readdirSync(new URL(`${folder}/`, dir))
    .filter((file) => file.endsWith(extension))
    .toSorted()

export const derivedExpectations = async (): Promise<Expectation[]> => {
  const [
    { meaningOf, need },
    { tagNamesOf },
    { hydratingRoots },
    { htmlMarkup },
  ] = await Promise.all([
    import("../scripts/component-meaning.ts"),
    import("../scripts/component-analysis.ts"),
    import("../scripts/component-emit.ts"),
    import("./unit/example-markup"),
  ])
  const hydrating = new Map<string, string[]>()
  for (const folder of foldersIn(COMPONENTS_DIR)) {
    for (const file of filesIn(COMPONENTS_DIR, folder, ".astro")) {
      const meaning = await meaningOf(
        readFileSync(new URL(`${folder}/${file}`, COMPONENTS_DIR), "utf8"),
        `packages/opui/components/${folder}/${file}`,
      )
      const component = { ...meaning, ...need(meaning.typeFacts) }
      const tags = [...hydratingRoots(component).keys()].flatMap((node) =>
        tagNamesOf(component, node).filter((tag) => tag.includes("-")),
      )
      if (tags.length > 0) hydrating.set(component.name, tags)
    }
  }
  const tags = [...hydrating.values()].flat().toSorted()
  const examplesRendering = (dir: URL, prefix = "") =>
    foldersIn(dir).flatMap((slug) =>
      filesIn(dir, slug, ".html")
        .filter((file) =>
          htmlMarkup(
            readFileSync(new URL(`${slug}/${file}`, dir), "utf8"),
          ).tags.some(({ name }) => tags.includes(name)),
        )
        .map((file) => `${prefix}${slug}/${file.slice(0, -".html".length)}`),
    )
  const examples = examplesRendering(EXAMPLES_DIR)
  const source = "hydratingRoots() in scripts/component-emit.ts"
  return [
    ...[...hydrating].map(([component, on]): Expectation => ({
      aspect: "data-hydrating",
      check: "contract-attribute",
      component,
      framework: HYDRATED_FRAMEWORK_IDS.filter((id) => id !== "solid"),
      on,
      reason: "HYDRATING",
      source,
    })),
    {
      aspect: "data-hydrating",
      check: "hydration-late",
      example: examples,
      framework: HYDRATED_FRAMEWORK_IDS,
      on: tags,
      reason: "HYDRATING",
      source,
    },
    {
      aspect: "data-hydrating",
      check: "parity",
      example: [
        ...examplesRendering(BLOCKS_DIR, "blocks/"),
        ...examples,
      ].toSorted(),
      framework: HYDRATED_FRAMEWORK_IDS.filter((id) => id !== "solid"),
      on: tags,
      reason: "HYDRATING",
      source,
    },
  ]
}

const fits = (entry: Expectation, where: Partial<Where>, exact: boolean) =>
  KEYS.every((key) => {
    const value = entry[key]
    if (value === undefined) return true
    const wanted = where[key]
    if (wanted === undefined) return !exact
    return typeof value === "string" ? value === wanted : value.includes(wanted)
  })

export const expectation = (where: Where, entries = EXPECTED) =>
  entries.find(
    (entry) => entry.check === where.check && fits(entry, where, true),
  )

export const expectations = (
  where: Partial<Where> & Pick<Where, "check">,
  entries = EXPECTED,
) =>
  entries.filter(
    (entry) => entry.check === where.check && fits(entry, where, false),
  )

type Soft = {
  soft: (
    actual: boolean,
    message: string,
  ) => { toBe: (expected: boolean) => unknown }
}

export const expectStill = (
  expect: Soft,
  happens: boolean,
  entry: Expectation,
  where: Where,
) => {
  const name = entry.reason
  const label = KEYS.flatMap((key) => where[key] ?? []).join(" ")
  expect
    .soft(
      happens,
      `${where.check} ${label}: ${name} no longer happens, so remove its entry from ${entry.source ?? "tests/expectations.ts"} (${name}: ${textOf(name)})`,
    )
    .toBe(true)
}

export const failsIn = (
  browserName: string,
  bugs: EngineBug | EngineBug[] = [],
  version = "",
) => {
  const bug = ENGINE_BUGS.find(
    ({ engine, name }) =>
      engine === browserName && [bugs].flat().includes(name),
  )
  const fixed = bug && Number.parseInt(version) >= (bug.fixedIn ?? Infinity)
  test.fail(bug !== undefined && !fixed, bug && textOf(bug.name))
}

export const failsWhere = (where: Where) => {
  const entry = expectation(where)
  test.fail(entry !== undefined, entry && textOf(entry.reason))
}

export const unusedReasons = (sources: string[], entries: Expectation[]) =>
  Object.keys(REASONS).filter(
    (name) =>
      !entries.some((entry) => entry.reason === name) &&
      !sources.some((source) => new RegExp(`\\b${name}\\b`).test(source)),
  )
