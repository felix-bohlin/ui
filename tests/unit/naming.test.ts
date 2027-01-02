import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import type { ApiOption, ComponentApi } from "../../src/component-api/types"

const apis = Object.values(
  import.meta.glob<ComponentApi>("../../src/component-api/*/api.ts", {
    eager: true,
    import: "default",
  }),
)

const itemTypes = Object.values(
  import.meta.glob<string>("../../packages/opui/components/*/types.ts", {
    eager: true,
    import: "default",
    query: "?raw",
  }),
).flatMap((source) =>
  [
    ...source.matchAll(
      /export type (\w+Item)(?:<[^>]*>)? =([\s\S]*?)(?=\nexport |(?![\s\S]))/g,
    ),
  ].map(([, name, body]) => ({
    keys: [...body.matchAll(/(\w+)\??:/g)].map(([, key]) => key),
    name,
  })),
)

const vocabulary: Record<string, { group: string; values: string[] }> = {
  align: { group: "Alignment", values: ["center", "end", "start"] },
  color: {
    group: "Colors",
    values: [
      "accent",
      "critical",
      "info",
      "neutral",
      "primary",
      "success",
      "warning",
    ],
  },
  corner: {
    group: "Position",
    values: ["end-end", "end-start", "start-end", "start-start"],
  },
  density: { group: "Density", values: ["dense", "normal", "spacious"] },
  orientation: {
    group: "Orientation",
    values: ["auto", "horizontal", "vertical"],
  },
  overflow: {
    group: "Overflow",
    values: ["menu", "scroll", "shrink", "wrap"],
  },
  severity: {
    group: "Severities",
    values: ["critical", "info", "neutral", "success", "warning"],
  },
  shape: {
    group: "Shape",
    values: ["circle", "rounded", "squared", "squircle"],
  },
  side: {
    group: "Position",
    values: ["block-end", "block-start", "inline-end", "inline-start"],
  },
  size: { group: "Sizes", values: ["large", "medium", "small", "x-small"] },
  variant: {
    group: "Variants",
    values: [
      "elevated",
      "filled",
      "line",
      "outlined",
      "plain",
      "tonal",
      "transparent",
    ],
  },
}

const replaced: Record<string, string> = {
  alignment: "corner or positionArea",
  closeOnClick: "keepOpen",
  direction: "orientation",
  gutterless: "flush",
  headline: "label",
  iconOnly: "aria-label",
  inline: "orientation",
  options: "items",
  perView: "itemsPerView",
  placement: "side",
  pressed: "checked",
  scrollable: "overflow",
  selection: "multiple",
  shrink: "overflow",
  srLabel: "hideLabel or aria-label",
  stack: "orientation",
  text: "label",
  title: "label",
}

const sources = import.meta.glob<string>(
  "../../packages/opui/components/*/*.{astro,svelte,tsx,vue}",
  { eager: true, import: "default", query: "?raw" },
)

const negativeExceptions = new Set(["not-rich-text"])
const openRoots = /^(details|dialog)\b|\[popover\]/

const optionalModifiers = new Set([
  "as",
  "choice",
  "color",
  "leader",
  "popover",
  "severity",
  "state",
  "type",
])
const prefixed = new Set(["align", "overflow"])
const booleanDefaults = new Set(["false", "true"])
const groups = new Set([
  "Alignment",
  "Behavior",
  "Borders",
  "Colors",
  "Density",
  "Group",
  "Label",
  "Layout",
  "Orientation",
  "Overflow",
  "Position",
  "Severities",
  "Shape",
  "Sizes",
  "State",
  "Validation",
  "Variants",
])

const parts = new Set([
  ".ui-actions",
  ".ui-bottom",
  ".ui-content",
  ".ui-description",
  ".ui-end",
  ".ui-end-text",
  ".ui-field-container",
  ".ui-floating",
  ".ui-footer",
  ".ui-header",
  ".ui-heading",
  ".ui-icon-checked",
  ".ui-icon-complete",
  ".ui-icon-unchecked",
  ".ui-indicator",
  ".ui-input",
  ".ui-label",
  ".ui-legend",
  ".ui-marker",
  ".ui-panel",
  ".ui-separator",
  ".ui-start",
  ".ui-start-text",
  ".ui-text",
  ".ui-top",
  ".ui-value",
])
const partExceptions = new Set([".ui-card-link"])
const slots = new Set([
  "actions",
  "bottom",
  "close-icon",
  "default",
  "description",
  "end",
  "end-text",
  "icon-checked",
  "icon-complete",
  "icon-unchecked",
  "indicator",
  "label",
  "marker",
  "separator",
  "start",
  "start-actions",
  "start-text",
  "submenu",
  "top",
])
const roots = new Set(
  apis.flatMap((api) => api.root.selector.match(/\.ui-[a-z0-9-]+/g) ?? []),
)

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
const sentence = (name: string) => {
  const words = kebab(name).replaceAll("-", " ")
  return words[0].toUpperCase() + words.slice(1)
}
const negativeName = (name: string) => {
  const words = kebab(name).split("-")
  return (
    !negativeExceptions.has(words.join("-")) &&
    (["no", "non", "not", "un"].includes(words[0]) ||
      /^un[a-z]{2,}ed$/.test(words[0]) ||
      (words.at(-1) ?? "").endsWith("less"))
  )
}
const isProp = (option: ApiOption) =>
  !option.frameworks || option.frameworks.some((name) => name !== "html")
const defaultValue = (option: ApiOption) =>
  option.default?.match(/^"(.*)"$/)?.[1]

const problemsOf = (api: ComponentApi) => {
  const found: string[] = []
  const report = (option: ApiOption, message: string) =>
    found.push(`${api.component} ${option.prop}: ${message}`)
  const props = api.options.filter(isProp)

  for (const option of api.options) {
    const classes = [option.class, ...Object.values(option.values ?? {})]
      .flatMap((code) => code?.match(/\.ui-[a-z0-9-]+/g) ?? [])
      .map((name) => name.slice(".ui-".length))
    for (const name of classes.filter(negativeName)) {
      report(
        option,
        `.ui-${name} names what it turns off: name what it turns on or what the element is`,
      )
    }
    if (
      option.group &&
      !groups.has(option.group) &&
      option.group !== sentence(option.prop)
    ) {
      report(option, `group "${option.group}" is not in the group list`)
    }
  }

  for (const option of props) {
    if (api.source && !option.inherited && replaced[option.prop]) {
      report(option, `use ${replaced[option.prop]}`)
    }
    if (
      option.prop === "open" &&
      !option.inherited &&
      !openRoots.test(api.root.selector)
    ) {
      report(
        option,
        "open is the state of details, dialog and popovers, use checked",
      )
    }
    if (negativeName(option.prop)) {
      report(option, "names what turning it on turns off")
    }
    if (option.default === "true") {
      report(option, "a boolean is off when it's left out")
    }
    if (/^(hide|sr|visually)[A-Z]/.test(option.prop)) {
      if (option.prop !== "hideLabel") {
        report(
          option,
          "name what turning it on shows, hideLabel is the one hide prop",
        )
      } else if (option.class !== ".ui-sr-only" || !option.part) {
        report(option, "renders no .ui-sr-only on a part")
      } else if (option.part.endsWith(".ui-label")) {
        report(option, "the hidden label has .ui-sr-only instead of .ui-label")
      }
    }

    const concept = vocabulary[option.prop]
    if (concept && option.values) {
      for (const value of Object.keys(option.values)) {
        if (!concept.values.includes(value)) {
          report(option, `"${value}" is not a ${option.prop} value`)
        }
      }
      if (option.group !== concept.group) {
        report(option, `group is not "${concept.group}"`)
      }
    }

    if (option.values && option.prop !== "as" && option.prop !== "type") {
      for (const [value, modifier] of Object.entries(option.values)) {
        if (!modifier || !/^\.ui-[a-z0-9-]+$/.test(modifier)) continue
        const shape =
          concept && !prefixed.has(option.prop)
            ? `.ui-${value}`
            : `.ui-${kebab(option.prop)}-${value}`
        if ((concept || api.source) && modifier !== shape) {
          report(option, `"${value}" renders ${modifier}, not ${shape}`)
        }
      }
    }

    if (
      option.values &&
      !optionalModifiers.has(option.prop) &&
      !booleanDefaults.has(option.default ?? "") &&
      (concept || api.source)
    ) {
      const name = defaultValue(option)
      if (!name || !(name in option.values)) {
        report(option, "names no default value")
      } else if (option.values[name] !== null) {
        report(option, `the default "${name}" adds a class`)
      }
    }

    if (
      !option.values &&
      option.class &&
      option.prop !== "hideLabel" &&
      booleanDefaults.has(option.default ?? "") &&
      !option.class.includes(`.ui-${kebab(option.prop)}`)
    ) {
      report(option, `renders ${option.class}, not .ui-${kebab(option.prop)}`)
    }
  }

  for (const part of api.parts) {
    const last = part.selector.split(/\s*[>+~\s]\s*/).at(-1) ?? ""
    const name = last.match(/\.ui-[a-z0-9-]+/g)?.at(-1)
    if (
      name &&
      !parts.has(name) &&
      !roots.has(name) &&
      !partExceptions.has(name)
    ) {
      found.push(
        `${api.component} ${part.selector}: ${name} is not a part name`,
      )
    }
  }

  for (const slot of [
    ...(api.slots ?? []).map((slot) => slot.name),
    ...api.parts.flatMap((part) => part.slots ?? []),
  ]) {
    if (!slots.has(slot)) {
      found.push(`${api.component} ${slot}: not in the slot list`)
    }
    const control = slot.match(/^([a-z]+)-icon$/)?.[1]
    if (
      control &&
      !api.options.some(({ prop }) => prop === `${control}Label`)
    ) {
      found.push(
        `${api.component} ${slot}: the icon of a generated control sits next to its ${control}Label`,
      )
    }
  }

  for (const part of api.parts) {
    const labels = (part.props ?? []).filter((prop) => prop.endsWith("Label"))
    for (const prop of part.props ?? []) {
      const option = api.options.find((each) => each.prop === prop)
      if (
        option?.default === "false" &&
        labels.length > 0 &&
        !labels.some((label) => prop.startsWith(label.slice(0, -5)))
      ) {
        report(
          option,
          `the boolean that adds a generated control starts with the word of its ${labels.join(" or ")}`,
        )
      }
    }
  }

  const names = new Set(props.map((option) => option.prop))
  for (const option of props.filter(({ values }) => !values)) {
    for (const [concept, { values }] of Object.entries(vocabulary)) {
      if (names.has(concept) && values.includes(kebab(option.prop))) {
        report(
          option,
          `has both ${option.prop} and ${concept}, never a boolean and an enum for one concept`,
        )
      }
    }
  }
  return found
}

const problems = apis.flatMap(problemsOf)

const button = apis.find(({ component }) => component === "Button")!
const option = (fields: {
  default?: string
  group?: string
  prop: string
  values?: Record<string, string | null>
}) => ({ description: "", group: "Behavior", ...fields })

test.each([
  [
    "a negative boolean",
    "names what turning it on turns off",
    { options: [option({ prop: "noArrow" })] },
  ],
  [
    "a boolean that is on by default",
    "a boolean is off when it's left out",
    { options: [option({ default: "true", prop: "arrow" })] },
  ],
  [
    "a value outside its set",
    '"huge" is not a size value',
    {
      options: [
        option({
          default: '"medium"',
          group: "Sizes",
          prop: "size",
          values: { huge: ".ui-huge", medium: null },
        }),
      ],
    },
  ],
  [
    "a default that adds a class",
    'the default "medium" adds a class',
    {
      options: [
        option({
          default: '"medium"',
          group: "Sizes",
          prop: "size",
          values: { medium: ".ui-medium", small: ".ui-small" },
        }),
      ],
    },
  ],
  [
    "a dense boolean next to density",
    "has both dense and density",
    {
      options: [
        option({ group: "Density", prop: "dense" }),
        option({
          default: '"normal"',
          group: "Density",
          prop: "density",
          values: { dense: ".ui-dense", normal: null },
        }),
      ],
    },
  ],
  [
    "a vertical boolean next to orientation",
    "has both vertical and orientation",
    {
      options: [
        option({ default: "false", group: "Vertical", prop: "vertical" }),
        option({
          default: '"horizontal"',
          group: "Orientation",
          prop: "orientation",
          values: { horizontal: null, vertical: ".ui-vertical" },
        }),
      ],
    },
  ],
  [
    "a group outside the list",
    'group "Looks" is not in the group list',
    { options: [option({ group: "Looks", prop: "round" })] },
  ],
  [
    "a part class outside the list",
    ".ui-gadget is not a part name",
    {
      options: [],
      parts: [{ description: "", selector: ".ui-button > .ui-gadget" }],
    },
  ],
  [
    "a slot outside the list",
    "gadget: not in the slot list",
    { options: [], slots: [{ description: "", name: "gadget" }] },
  ],
  [
    "a control icon without its label",
    "close-icon: the icon of a generated control sits next to its closeLabel",
    { options: [], slots: [{ description: "", name: "close-icon" }] },
  ],
  [
    "a control's boolean named apart from its label",
    "dismissible: the boolean that adds a generated control starts with the word of its closeLabel",
    {
      options: [
        option({ prop: "closeLabel" }),
        option({ default: "false", prop: "dismissible" }),
      ],
      parts: [
        {
          description: "",
          props: ["closeLabel", "dismissible"],
          selector: ".ui-callout > .ui-button",
        },
      ],
    },
  ],
])("the naming model flags %s", (_, message, fields) => {
  expect(
    problemsOf({ ...button, parts: [], slots: [], ...fields }).join("\n"),
  ).toContain(message)
  expect(problemsOf({ ...button, options: [], parts: [], slots: [] })).toEqual(
    [],
  )
})

test("component props follow the naming model", () => {
  expect(
    problems,
    "rename to follow the naming model in packages/opui/components/AGENTS.md",
  ).toEqual([])
})

test("boolean props are off when left out, in every framework", () => {
  expect(
    Object.entries(sources).flatMap(([file, source]) =>
      [
        ...source.matchAll(/[{,]\s*(\w+)\s*=\s*(?:\$bindable\()?true\b/g),
        ...(source.match(/withDefaults\([\s\S]*?\n\)/)?.[0] ?? "").matchAll(
          /\b(\w+):\s*true\b/g,
        ),
      ].map(([, name]) => `${file.split("/components/")[1]} ${name}`),
    ),
    "props that default to true",
  ).toEqual([])
})

const guide = (path: string) => readFileSync(path, "utf8")
const listIn = (text: string, label: string) =>
  [
    ...(text
      .match(new RegExp(`^- \\*\\*${label}:\\*\\* (.*)$`, "m"))?.[1]
      .split(/\.\s/)[0]
      .matchAll(/`([^`]+)`/g) ?? []),
  ].map(([, name]) => name)

test("the guides list the same names as the test", () => {
  const names = guide("src/component-api/AGENTS.md")
  expect(listIn(names, "Groups")).toEqual([...groups])
  expect(listIn(names, "Part classes")).toEqual([...parts])
  expect(listIn(names, "Slots")).toEqual([...slots])

  const table = Object.fromEntries(
    guide("packages/opui/components/AGENTS.md")
      .split("\n")
      .filter((line) => line.startsWith("| ") && !line.startsWith("| --"))
      .flatMap((line) => {
        const [, , props = "", values = ""] = line.split("|")
        const named = [...values.matchAll(/`([^`]+)`/g)].map(([, v]) => v)
        return [...props.matchAll(/`([^`]+)`/g)].map(
          ([, prop]) => [prop, named.toSorted()] as const,
        )
      }),
  )
  for (const [prop, { values }] of Object.entries(vocabulary)) {
    expect(table[prop], prop).toEqual(values.toSorted())
  }
})

test("item keys follow the naming model", () => {
  expect(itemTypes.map(({ name }) => name)).toEqual(
    expect.arrayContaining(["MenuItem"]),
  )
  expect(
    itemTypes.flatMap(({ keys, name }) =>
      keys
        .filter((key) => replaced[key])
        .map((key) => `${name} ${key}: use ${replaced[key]}`),
    ),
    "item keys",
  ).toEqual([])
})

const dom = readFileSync("node_modules/typescript/lib/lib.dom.d.ts", "utf8")
const nativeEvents = new Set(
  [
    "ElementEventMap",
    "GlobalEventHandlersEventMap",
    "HTMLElementEventMap",
  ].flatMap((map) =>
    [
      ...(
        dom.match(new RegExp(`interface ${map}\\b[^{]*\\{([^}]*)\\}`))?.[1] ??
        ""
      ).matchAll(/"([^"]+)":/g),
    ].map(([, name]) => name),
  ),
)

const eventProblems = (elements: NonNullable<ComponentApi["elements"]>) =>
  elements.flatMap(({ members, tag }) =>
    members
      .filter(({ kind }) => kind === "event")
      .flatMap(({ name }) => [
        ...(name === name.toLowerCase()
          ? []
          : [
              `${tag} ${name}: write the event in lowercase, since React and Svelte listen for an on<event> prop of a custom element as it is spelled`,
            ]),
        ...(nativeEvents.has(name)
          ? [
              `${tag} ${name}: native elements fire an event of this name, which bubbles to the same listeners and which React maps to its own: pick another`,
            ]
          : []),
      ]),
  )

test("element events are lowercase and no native event name", () => {
  expect(nativeEvents).toContain("select")
  expect(eventProblems(apis.flatMap(({ elements = [] }) => elements))).toEqual(
    [],
  )
  expect(
    eventProblems([
      {
        members: [
          { description: "", kind: "event", name: "Add" },
          { description: "", kind: "event", name: "select" },
          { description: "", kind: "method", name: "toggle()" },
        ],
        tag: "opui-sample",
      },
    ]),
  ).toEqual([
    "opui-sample Add: write the event in lowercase, since React and Svelte listen for an on<event> prop of a custom element as it is spelled",
    "opui-sample select: native elements fire an event of this name, which bubbles to the same listeners and which React maps to its own: pick another",
  ])
})

test.each([
  ["noBorder", true],
  ["gutterless", true],
  ["unused", true],
  ["un-checked", true],
  ["not-rich-text", false],
  ["underline", false],
  ["suggested", false],
])("negativeName(%s) is %s", (name, negative) => {
  expect(negativeName(name)).toBe(negative)
})
