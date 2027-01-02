import { readFileSync } from "node:fs"
import { spreadAttributes } from "astro/runtime/server/index.js"
import nunjucks from "nunjucks"
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest"
import { compileAll } from "../../scripts/build-components.ts"
import { createRenderer } from "../../scripts/astro-renderer.mjs"
import { nunjucksExpression } from "../../scripts/component-nunjucks-expression.ts"
import { LIMIT } from "../../scripts/component-nunjucks-layout.ts"
import {
  type Known,
  NOTHING_KNOWN,
} from "../../scripts/component-nunjucks-values.ts"
import type { SourceImport } from "../../scripts/component-imports.ts"
import { readComponent } from "../../scripts/component-reader.ts"
import { formatCode } from "../../scripts/format.ts"
import { BOOLEAN_ATTRIBUTES as HTML_BOOLEAN_ATTRIBUTES } from "../../scripts/html-tokens.ts"
import {
  compileNunjucks,
  compileNunjucksComponent,
  helperEntries,
  HELPERS,
  nunjucksLibrary,
  nunjucksOutputs,
} from "../../scripts/component-nunjucks.ts"
import eleventy from "../../packages/opui/nunjucks/eleventy"
import { configure } from "../../packages/opui/nunjucks/index"
import {
  BOOLEAN_ATTRIBUTES,
  BOOLEAN_WHEN_BOOLEAN,
} from "../../packages/opui/nunjucks/attributes"
import {
  attributes,
  templates as shipped,
} from "../../packages/opui/nunjucks/macros"
import { normalizeProps, restProps } from "../../packages/opui/nunjucks/props"
import { slotProp } from "../../src/component-api/frameworks"
import { counter } from "../../packages/opui/components/id"
import { apis, casesOf, partCasesOf, type Case } from "./component-cases"
import { normalize } from "./normalize"
import { contentOf } from "./renderers"

const TARGETS = ["Button", "Dialog", "DialogTitle", "Field", "Tabs", "TabsItem"]

const { macros, refused } = await compileAll({ targets: ["nunjucks"] })

const COMPILED = macros.map(({ name }) => name)

const FILES = macros.map(({ file }) => file)

const fileOf = (name: string) =>
  macros.find((macro) => macro.name === name)!.file

const { components, templates } = nunjucksLibrary(macros)

const CASES = Object.values(apis)
  .flatMap((api) => [...casesOf(api), ...partCasesOf(api)])
  .filter((entry) => COMPILED.includes(entry.component))
  .toSorted((a, b) => a.component.localeCompare(b.component, "en"))

let renderer: Awaited<ReturnType<typeof createRenderer>>

beforeAll(async () => {
  renderer = await createRenderer()
}, 60_000)

afterAll(() => renderer?.close())

const createEnvironment = (
  sources: Record<string, string>,
  options: Parameters<typeof configure>[1] = {},
) =>
  configure(
    new nunjucks.Environment(
      {
        getSource: (name: string) =>
          Object.hasOwn(sources, name)
            ? { noCache: true, path: name, src: sources[name] }
            : null!,
      },
      { autoescape: true },
    ),
    options,
  )

const renderNunjucks = (source: string, context = {}) =>
  createEnvironment(templates, { id: counter() }).renderString(source, context)

const renderAstro = (name: string, source: string, props = {}) =>
  renderer.renderSource(`tests/unit/.nunjucks/${name}.astro`, source, {
    locals: {
      $id: counter(),
      framework: "astro",
      link: (path: string) => path,
    },
    props: { props },
  })

const astroCase = ({ component, props, slots }: Case) => {
  const content = JSON.stringify(contentOf(component))
  const children = slots
    .map((slot) =>
      slot === "default"
        ? `<Fragment set:html={${content}} />`
        : `<Fragment slot="${slot}" set:html={${content}} />`,
    )
    .join("")
  return renderAstro(
    `${component}.${slots.join(".") || "bare"}`,
    `---\nimport Component from "../../../${fileOf(component)}"\n\nconst { props } = Astro.props\n---\n\n<Component {...props}>${children}</Component>\n`,
    props,
  )
}

const nunjucksCase = ({ component, props, slots }: Case, template = "") => {
  const content = contentOf(component)
  const named = slots.filter((slot) => slot !== "default")
  const context = {
    content,
    props: {
      ...props,
      ...(named.length && {
        slots: Object.fromEntries(
          named.map((slot) => [slotProp(slot), content]),
        ),
      }),
    },
  }
  const source = slots.includes("default")
    ? `{% call ${component}(props) %}{{ content | safe }}{% endcall %}`
    : `{{ ${component}(props) }}`
  if (template) {
    return createEnvironment(
      { ...templates, [`opui/${component}.njk`]: template },
      { id: counter() },
    ).renderString(
      `{% from "opui/${component}.njk" import ${component} %}${source}`,
      context,
    )
  }
  return renderNunjucks(
    `{% from "opui/${component}.njk" import ${component} %}${source}`,
    context,
  )
}

const UNDEFINED_CASES: Case[] = [
  ["Button", { type: undefined }],
  ["Button", { as: "a", disabled: true, href: "/" }],
  ["Button", { disabled: true }],
  ["Dialog", { "aria-labelledby": undefined }],
  ["Dialog", { "aria-label": "Settings" }],
  ["Dialog", { id: "settings" }],
  ["Field", { for: "email", label: "Email", startText: "To" }],
  ["Tabs", { name: "pets", role: "radiogroup" }],
  ["TabsItem", { checked: true, id: "cat", value: "cat" }],
].map(([component, props]) => ({
  component: component as string,
  name: JSON.stringify(props),
  props: props as Record<string, unknown>,
  slots: ["default"],
  types: {} as Case["types"],
}))

describe("every compiled macro renders what Astro renders", () => {
  test.each([...CASES, ...UNDEFINED_CASES])(
    "$component with $name",
    async (entry) => {
      expect(normalize(nunjucksCase(entry))).toBe(
        normalize(await astroCase(entry)),
      )
    },
  )

  test("a tampered macro renders differently, so the comparison catches a broken emitter", async () => {
    const [entry] = CASES.filter((item) => item.component === "Button")
    const tampered = templates["opui/Button.njk"].replace(
      '"ui-button"',
      '"ui-buttons"',
    )
    expect(tampered).not.toBe(templates["opui/Button.njk"])
    expect(normalize(nunjucksCase(entry, tampered))).not.toBe(
      normalize(await astroCase(entry)),
    )
  })
})

const COMPOSITIONS = [
  {
    astro: `<Tabs value="dog" aria-label="Pets"><TabsItem value="cat">Cat</TabsItem><TabsItem value="dog">Dog</TabsItem></Tabs>`,
    name: "Tabs with a value",
    nunjucks: `{% call Tabs({ value: "dog", "aria-label": "Pets" }) %}{% call TabsItem({ value: "cat" }) %}Cat{% endcall %}{% call TabsItem({ value: "dog" }) %}Dog{% endcall %}{% endcall %}`,
  },
  {
    astro: `<Tabs aria-label="Pets"><TabsItem value="cat" checked>Cat</TabsItem><TabsItem value="dog">Dog</TabsItem></Tabs><Tabs aria-label="Plants"><TabsItem>Fern</TabsItem></Tabs>`,
    name: "two Tabs without a name",
    nunjucks: `{% call Tabs({ "aria-label": "Pets" }) %}{% call TabsItem({ value: "cat", checked: true }) %}Cat{% endcall %}{% call TabsItem({ value: "dog" }) %}Dog{% endcall %}{% endcall %}{% call Tabs({ "aria-label": "Plants" }) %}{% call TabsItem() %}Fern{% endcall %}{% endcall %}`,
  },
  {
    astro: `<Dialog><DialogTitle>Settings</DialogTitle></Dialog>`,
    name: "Dialog with a DialogTitle",
    nunjucks: `{% call Dialog() %}{% call DialogTitle() %}Settings{% endcall %}{% endcall %}`,
  },
  {
    astro: `<Dialog id="settings"><DialogTitle>Settings</DialogTitle></Dialog>`,
    name: "Dialog with an id",
    nunjucks: `{% call Dialog({ id: "settings" }) %}{% call DialogTitle() %}Settings{% endcall %}{% endcall %}`,
  },
  {
    astro: `<Dialog aria-label="Settings"><DialogTitle id="title">Settings</DialogTitle></Dialog>`,
    name: "Dialog with an aria-label",
    nunjucks: `{% call Dialog({ "aria-label": "Settings" }) %}{% call DialogTitle({ id: "title" }) %}Settings{% endcall %}{% endcall %}`,
  },
  {
    astro: `<Field for="email" label="Email"><Fragment slot="start" set:html={"<b>@</b>"} /><Fragment slot="label" set:html={" <i>Work</i> "} /><input id="email"></Field>`,
    name: "Field with named slots",
    nunjucks: `{% set start %}<b>@</b>{% endset %}{% set label %} <i>Work</i> {% endset %}{% call Field({ for: "email", label: "Email", slots: { start: start, label: label } }) %}<input id="email">{% endcall %}`,
  },
  {
    astro: `<Rating label="Quality" name="quality" value={3} />`,
    name: "Rating with a name and a value",
    nunjucks: `{{ Rating({ label: "Quality", name: "quality", value: 3 }) }}`,
  },
  {
    astro: `<Rating label="Quality" max="3" name="quality" required value="2" />`,
    name: "Rating that is required, with string numbers",
    nunjucks: `{{ Rating({ label: "Quality", max: "3", name: "quality", required: true, value: "2" }) }}`,
  },
  {
    astro: `<Rating label="Quality" value={4} /><Rating label="Unrated" max="many" />`,
    name: "Rating as a meter",
    nunjucks: `{{ Rating({ label: "Quality", value: 4 }) }}{{ Rating({ label: "Unrated", max: "many" }) }}`,
  },
  {
    astro: `<Reactions aria-label="Reactions" items={[{ "aria-label": "Thumbs up", checked: true, label: "Up", value: "up" }, { "aria-label": "Heart", label: "Heart", value: "heart" }]} quick={{ "aria-label": "Thumbs up", label: "Up", value: "up" }} />`,
    name: "Reactions with a quick reaction among the items",
    nunjucks: `{{ Reactions({ "aria-label": "Reactions", items: [{ "aria-label": "Thumbs up", checked: true, label: "Up", value: "up" }, { "aria-label": "Heart", label: "Heart", value: "heart" }], quick: { "aria-label": "Thumbs up", label: "Up", value: "up" } }) }}`,
  },
  {
    astro: `<Reactions aria-labelledby="reactions" items={[{ "aria-label": "Heart", label: "Heart", value: "heart" }]} name="post" quick={{ "aria-label": "Party", label: "Party", value: "party" }}><p id="reactions">React</p></Reactions>`,
    name: "Reactions with a new quick reaction",
    nunjucks: `{% call Reactions({ "aria-labelledby": "reactions", items: [{ "aria-label": "Heart", label: "Heart", value: "heart" }], name: "post", quick: { "aria-label": "Party", label: "Party", value: "party" } }) %}<p id="reactions">React</p>{% endcall %}`,
  },
  {
    astro: `<Stepper current={1} items={[{ label: "Cart", state: "complete" }, { description: "Address and method", label: "Shipping" }, { href: "/pay", label: "Pay", state: "error" }]} />`,
    name: "Stepper with items",
    nunjucks: `{{ Stepper({ current: 1, items: [{ label: "Cart", state: "complete" }, { description: "Address and method", label: "Shipping" }, { href: "/pay", label: "Pay", state: "error" }] }) }}`,
  },
  {
    astro: `<Timeline items={[{ description: "Paid by card", label: "Ordered", time: "Monday" }, { current: true, label: "Shipped" }]} tracked />`,
    name: "Timeline with items",
    nunjucks: `{{ Timeline({ items: [{ description: "Paid by card", label: "Ordered", time: "Monday" }, { current: true, label: "Shipped" }], tracked: true }) }}`,
  },
  {
    astro: `<FileUpload description="Up to 5 MB" items={[{ label: "beach.png", state: "complete", value: "a" }, { label: "dunes.png", progress: 40, state: "uploading", value: "b" }, { label: "pier.png", state: "queued", value: "c" }, { description: "Too large", label: "map.png", state: "error", value: "d" }]} label="Add photos" multiple />`,
    name: "FileUpload with an item in each state",
    nunjucks: `{{ FileUpload({ description: "Up to 5 MB", items: [{ label: "beach.png", state: "complete", value: "a" }, { label: "dunes.png", progress: 40, state: "uploading", value: "b" }, { label: "pier.png", state: "queued", value: "c" }, { description: "Too large", label: "map.png", state: "error", value: "d" }], label: "Add photos", multiple: true }) }}`,
  },
  {
    astro: `<Menu id="actions" items={[{ label: "Edit", shortcut: "E" }, { href: "/open", label: "Open" }, { "data-action": "copy", keepOpen: true, label: "Copy" }, { borderTop: true, color: "critical", label: "Delete" }, { disabled: true, href: "/archive", label: "Archive" }]} />`,
    name: "Menu with items",
    nunjucks: `{{ Menu({ id: "actions", items: [{ label: "Edit", shortcut: "E" }, { href: "/open", label: "Open" }, { "data-action": "copy", keepOpen: true, label: "Copy" }, { borderTop: true, color: "critical", label: "Delete" }, { disabled: true, href: "/archive", label: "Archive" }] }) }}`,
  },
  {
    astro: `<Badge color="critical" label="3 new"><button>Inbox</button><Fragment slot="indicator">3</Fragment></Badge><Badge dot label="Online"><span>Ada</span></Badge>`,
    name: "Badge with an indicator and as a dot",
    nunjucks: `{% set indicator %}3{% endset %}{% call Badge({ color: "critical", label: "3 new", slots: { indicator: indicator } }) %}<button>Inbox</button>{% endcall %}{% call Badge({ dot: true, label: "Online" }) %}<span>Ada</span>{% endcall %}`,
  },
  {
    astro: `<Tooltip arrow id="save-tip">Saves the draft</Tooltip>`,
    name: "Tooltip",
    nunjucks: `{% call Tooltip({ arrow: true, id: "save-tip" }) %}Saves the draft{% endcall %}`,
  },
  {
    astro: `<Callout closeButton closeLabel="Dismiss" severity="info"><p>Saved</p><Fragment slot="close-icon"><b>x</b></Fragment></Callout><Callout closeButton><p>Sent</p></Callout>`,
    name: "Callout with a close button",
    nunjucks: `{% set closeIcon %}<b>x</b>{% endset %}{% call Callout({ closeButton: true, closeLabel: "Dismiss", severity: "info", slots: { closeIcon: closeIcon } }) %}<p>Saved</p>{% endcall %}{% call Callout({ closeButton: true }) %}<p>Sent</p>{% endcall %}`,
  },
  {
    astro: `<Callout><p>Saved</p></Callout><Callout closeButton><p>Sent</p></Callout><Callout closeButton id="kept"><p>Kept</p></Callout>`,
    name: "Callouts that do and don't take an id",
    nunjucks: `{% call Callout() %}<p>Saved</p>{% endcall %}{% call Callout({ closeButton: true }) %}<p>Sent</p>{% endcall %}{% call Callout({ closeButton: true, id: "kept" }) %}<p>Kept</p>{% endcall %}`,
  },
  {
    astro: `<Dialog id="settings"><DialogHeader closeButton><DialogTitle>Settings</DialogTitle></DialogHeader></Dialog>`,
    name: "Dialog with a closing header",
    nunjucks: `{% call Dialog({ id: "settings" }) %}{% call DialogHeader({ closeButton: true }) %}{% call DialogTitle() %}Settings{% endcall %}{% endcall %}{% endcall %}`,
  },
  {
    astro: `<Dialog id="settings"><DialogHeader><Fragment set:html={"  <h2>Settings</h2>  "} /></DialogHeader><DialogHeader><Fragment set:html={""} /></DialogHeader></Dialog>`,
    name: "DialogHeader trims its content",
    nunjucks: `{% call Dialog({ id: "settings" }) %}{% call DialogHeader() %}  <h2>Settings</h2>  {% endcall %}{% call DialogHeader() %}{% endcall %}{% endcall %}`,
  },
  {
    astro: `<Badge label="3 new" /><Tooltip id="save-tip" />`,
    name: "Badge and Tooltip without content to pass on",
    nunjucks: `{{ Badge({ label: "3 new" }) }}{{ Tooltip({ id: "save-tip" }) }}`,
  },
  {
    astro: `<Switch name="wifi"><Fragment set:html={"  Wi-Fi  "} /></Switch><Switch aria-label="Bluetooth" name="bluetooth"><Fragment set:html={""} /></Switch>`,
    name: "Switch trims its label and drops an empty one",
    nunjucks: `{% call Switch({ name: "wifi" }) %}  Wi-Fi  {% endcall %}{% call Switch({ "aria-label": "Bluetooth", name: "bluetooth" }) %}{% endcall %}`,
  },
]

const idsIn = (html: string) =>
  [...html.matchAll(/\sid="([^"]*)"/g)].map(([, id]) => id)

const markedSafe = (value: unknown): unknown =>
  typeof value === "string"
    ? new nunjucks.runtime.SafeString(value)
    : Array.isArray(value)
      ? value.map(markedSafe)
      : value && typeof value === "object"
        ? Object.fromEntries(
            Object.entries(value).map(([key, item]) => [key, markedSafe(item)]),
          )
        : value

describe("props are text, and none counts as a prop not given", () => {
  test("every case renders the same with its strings marked safe", () => {
    expect(
      CASES.filter(
        (entry) =>
          normalize(
            nunjucksCase({
              ...entry,
              props: markedSafe(entry.props) as Case["props"],
            }),
          ) !== normalize(nunjucksCase(entry)),
      ).map(({ component, name }) => `${component} with ${name}`),
    ).toEqual([])
  })

  test("a value marked safe stays inside the attribute it fills", () => {
    expect(
      renderNunjucks(
        `{% from "opui/Field.njk" import Field %}{% call Field({ for: name, label: "Email" }) %}<input>{% endcall %}`,
        { name: new nunjucks.runtime.SafeString('email" data-x="1') },
      ),
    ).toContain('for="email&quot; data-x=&quot;1"')
  })

  test("none renders as a prop not given, for every prop, kept ones too", () => {
    expect(
      COMPILED.filter((name) => {
        const source = `{% from "opui/${name}.njk" import ${name} %}{{ ${name}(props) }}`
        const nones = Object.fromEntries(
          components[name].omit.map((prop) => [prop, null]),
        )
        return (
          normalize(renderNunjucks(source, { props: nones })) !==
          normalize(renderNunjucks(source, { props: {} }))
        )
      }),
    ).toEqual([])
  })

  test("a prop that keeps none renders as Astro renders null", async () => {
    const different = []
    for (const name of COMPILED) {
      for (const prop of components[name].keepsNone) {
        const entry = {
          component: name,
          name: `${prop}: null`,
          props: { [prop]: null },
          slots: [],
          types: {} as Case["types"],
        }
        if (
          normalize(nunjucksCase(entry)) !== normalize(await astroCase(entry))
        ) {
          different.push(`${name} ${prop}`)
        }
      }
    }
    expect(different).toEqual([])
  })
})

describe("the props boundary", () => {
  const { SafeString } = nunjucks.runtime
  const meta = {
    depths: { items: Infinity, pair: 1 },
    keepsNone: [],
    props: ["items", "label", "pair"],
    slots: ["start"],
  }

  test("a value of a cyclic type is made text once per object and keeps its cycle", () => {
    const item: Record<string, unknown> = { label: new SafeString("Open") }
    item.self = item
    const { items } = normalizeProps({ items: [item] }, meta, "Sample") as {
      items: Record<string, unknown>[]
    }
    expect(items[0].label).toBe("Open")
    expect(items[0].self).toBe(items[0])
  })

  test("a value is made text only as deep as its type nests, and a key the type lacks only at the top", () => {
    const deep = { inner: { label: new SafeString("Deep") } }
    const pair = [new SafeString("a"), [new SafeString("b")]]
    const props = normalizeProps(
      { data: deep, extra: new SafeString("x"), pair },
      meta,
      "Sample",
    )
    expect(props.data).toBe(deep)
    expect(props.extra).toBe("x")
    expect(props.pair).toEqual(["a", pair[1]])
  })

  test("the rest of the props reads a missing dict as empty and refuses any other non-dict", () => {
    expect(restProps(undefined, meta, "Sample", new Set())).toEqual({})
    expect(() => restProps("x", meta, "Sample", new Set())).toThrow(
      "[OPUI Sample] Pass the props as one dict",
    )
  })

  test("configure refuses an Environment from another copy of nunjucks", () => {
    const other = { loaders: [], opts: { autoescape: true } }
    expect(() => configure(other as unknown as nunjucks.Environment)).toThrow(
      "comes from another copy of nunjucks",
    )
  })
})

describe("a default slot with whitespace around it", () => {
  test.each([
    ["Checkbox", { endText: "Hint", spread: true }],
    ["DialogHeader", { closeButton: true, commandfor: "dialog" }],
    ["Radio", { endText: "Hint", spread: true }],
    ["Switch", { endText: "Hint", spread: true }],
  ] as const)("%s trims it as Astro does", async (component, props) => {
    const content = "\n  Text\n  "
    const expected = await renderAstro(
      `${component}.padded`,
      `---\nimport Component from "../../../${fileOf(component)}"\n\nconst { props } = Astro.props\n---\n\n<Component {...props}>${content}</Component>\n`,
      props,
    )
    expect(
      normalize(
        renderNunjucks(
          `{% from "opui/${component}.njk" import ${component} %}{% call ${component}(props) %}${content}{% endcall %}`,
          { props },
        ),
      ),
    ).toBe(normalize(expected))
  })
})

describe("a class given as a list", () => {
  test.each(["Card", "CardContent", "Checkbox"])(
    "%s renders it as Astro does",
    async (component) => {
      const props = { class: ["a", { b: true, c: false }, ["d"]] }
      const expected = await renderAstro(
        `${component}.class-list`,
        `---\nimport Component from "../../../${fileOf(component)}"\n\nconst { props } = Astro.props\n---\n\n<Component {...props}>Text</Component>\n`,
        props,
      )
      expect(expected).toContain("a b d")
      expect(
        normalize(
          renderNunjucks(
            `{% from "opui/${component}.njk" import ${component} %}{% call ${component}(props) %}Text{% endcall %}`,
            { props },
          ),
        ),
      ).toBe(normalize(expected))
    },
  )
})

describe("a named slot captured empty", () => {
  const field = (slot: string) =>
    renderNunjucks(
      `{% from "opui/Field.njk" import Field %}{% set end %}${slot}{% endset %}{% call Field({ for: "w", slots: { end: end } }) %}<input id="w">{% endcall %}`,
    )
  const bare = () =>
    renderNunjucks(
      `{% from "opui/Field.njk" import Field %}{% call Field({ for: "w" }) %}<input id="w">{% endcall %}`,
    )

  test.each([
    ["empty", ""],
    ["a false condition", "{% if false %}kg{% endif %}"],
    ["whitespace", "\n  \n"],
  ])("counts as no slot when %s", (_, slot) => {
    expect(normalize(field(slot))).toBe(normalize(bare()))
  })

  test("renders its wrapper when it has content", () => {
    expect(field("kg")).toContain('<span class="ui-end" id="w-end">kg</span>')
  })
})

describe("compositions render what Astro renders", () => {
  test.each(COMPOSITIONS)("$name", async ({ astro, name, nunjucks }) => {
    const used = [
      ...new Set([...astro.matchAll(/<([A-Z]\w*)/g)].map(([, tag]) => tag)),
    ].filter((tag) => tag !== "Fragment")
    const imports = used
      .map((target) => `import ${target} from "../../../${fileOf(target)}"`)
      .join("\n")
    const expected = await renderAstro(
      `composition-${name.replace(/\W+/g, "-")}`,
      `---\n${imports}\n---\n\n${astro}\n`,
    )
    const macros = used
      .map((target) => `{% from "opui/${target}.njk" import ${target} %}`)
      .join("")
    const rendered = renderNunjucks(`${macros}${nunjucks}`)
    expect(normalize(rendered)).toBe(normalize(expected))
    expect(idsIn(rendered), "the generated ids follow Astro's").toEqual(
      idsIn(expected),
    )
  })
})

describe("opuiAttributes writes what Astro writes", () => {
  const KEYS = [
    "class",
    "class:list",
    "className",
    "data-x",
    "disabled",
    "download",
    "hidden",
    "popover",
    "set:html",
    "style",
    'x"y',
  ]
  const VALUES = [
    "",
    'a&b"c<d>',
    "auto",
    0,
    1,
    ["a", { b: true, c: false }],
    false,
    null,
    true,
    undefined,
    { "--x": "1", fontSize: "2px", gap: 3, margin: "" },
  ]
  const rows = KEYS.flatMap((key) => VALUES.map((value) => ({ key, value })))
  const opuiAttributes = createEnvironment({}).getFilter("opuiAttributes")

  test.each(rows)("$key = $value", ({ key, value }) => {
    const part = { [key]: value }
    expect(String(opuiAttributes(part))).toBe(
      String(spreadAttributes({ ...part })),
    )
    for (const tag of ["div", "x-el"]) {
      expect(String(opuiAttributes(part, tag))).toBe(
        String(spreadAttributes({ ...part }, tag)),
      )
    }
  })

  test("the attributes it writes as booleans are the ones Astro writes as booleans", () => {
    const names = [
      ...new Set([
        ...BOOLEAN_ATTRIBUTES,
        ...BOOLEAN_WHEN_BOOLEAN,
        ...HTML_BOOLEAN_ATTRIBUTES,
        ...attributes,
      ]),
    ].toSorted()
    const booleansOf = (written: string) =>
      names.filter((name) => new RegExp(` ${name}(?= |$)`).test(written))
    const part = (value: unknown) =>
      Object.fromEntries(names.map((name) => [name, value]))
    expect(booleansOf(String(spreadAttributes(part("x"))))).toEqual(
      [...BOOLEAN_ATTRIBUTES].toSorted(),
    )
    expect(booleansOf(String(spreadAttributes(part(true))))).toEqual(
      [...BOOLEAN_ATTRIBUTES, ...BOOLEAN_WHEN_BOOLEAN].toSorted(),
    )
    expect(booleansOf(String(opuiAttributes(part("x"))))).toEqual(
      booleansOf(String(spreadAttributes(part("x")))),
    )
  })
})

describe("the expression translator", () => {
  const LOCALS = ["a", "b", "c", "index", "size"]
  const knowing = (
    values: Record<string, ReturnType<Known["values"]["get"]>>,
  ) => ({ ...NOTHING_KNOWN, values: new Map(Object.entries(values)) }) as Known
  const scope = {
    file: "Sample.astro",
    helpers: new Set(Object.keys(HELPERS)),
    known: knowing({
      a: { members: new Map([["b", new Set(["string"])]]) },
      index: { isPresent: true, kinds: new Set(["number"]) },
      size: { kinds: new Set(["string"]) },
    }),
    locals: new Set(LOCALS),
  }
  const EXPRESSIONS = [
    "!(a && b)",
    "!a",
    "!a === b",
    "(a ? b : c) || a",
    "(a || b) && c",
    "-1",
    "[a, b]",
    "`${a}-${b}x`",
    "`ui-${a}`",
    "a !== 'x'",
    "a?.b === 'q'",
    "a && !b || c",
    "a && b",
    "a ? b : c",
    "a ? undefined : 'x'",
    "a + 1",
    "a + b - c",
    "a - (b + c)",
    "a == null",
    "a === b",
    "a === null",
    "a === undefined",
    "a !== null",
    "a !== undefined",
    "a ?? b",
    "a || (b && c)",
    "a || b",
    "a?.b ?? c",
    "a?.length",
    "Boolean(a || b)",
    'cx(["x", { y: a }, b && `z-${b}`])',
    "null",
    "String(a)",
    "index === 0",
    "index !== -1",
    "index === size",
    "size !== 'medium'",
    "size === 'medium' && `ui-${size}`",
    "undefined",
    "{ ...a, x: b }",
    "{ x: a, 'y-z': { w: b } }",
  ]
  const VALUES = [
    undefined,
    null,
    "",
    "x",
    0,
    1,
    true,
    false,
    ["x"],
    { b: "q" },
  ]
  const env = createEnvironment({})
  env.addGlobal("opui", { ...env.getGlobal("opui"), ...HELPERS })
  let captured: unknown
  env.addGlobal("capture", (value: unknown) => {
    captured = value
    return ""
  })

  test.each(EXPRESSIONS)("%s evaluates as in JavaScript", (code) => {
    const translated = nunjucksExpression(code, scope)
    for (const a of VALUES) {
      for (const b of [undefined, "", "y", 0]) {
        for (const c of [null, "z"]) {
          for (const index of [0, 1]) {
            for (const size of [undefined, "medium", "small"]) {
              const values = { a, b, c, index, size }
              const expected = new Function(
                ...LOCALS,
                "cx",
                `return (${code})`,
              )(a, b, c, index, size, HELPERS.cx)
              captured = Symbol("unset")
              env.renderString(`{{ capture(${translated}) }}`, values)
              expect(
                captured,
                `${translated} with ${JSON.stringify(values)}`,
              ).toStrictEqual(expected)
            }
          }
        }
      }
    }
  })

  test.each([
    ["a.map((x) => x)", "a function"],
    ["[...a]", "an array spread"],
    ["typeof a", "TypeOfExpression"],
    ["Math.max(a, b)", "the global Math"],
    ["(a || b) ?? c", "?? after an expression that isn't a name"],
    ["a?.()", "an optional call"],
    ["0x10", "a number Nunjucks can't read"],
  ])("refuses %s as %s", (code, what) => {
    expect(() => nunjucksExpression(code, scope)).toThrow(
      expect.objectContaining({
        code: "BC701",
        message: expect.stringContaining(`Sample.astro uses ${what} in \``),
      }),
    )
  })

  test("writes === as == only where both sides have one kind and one of them can't be none", () => {
    expect(nunjucksExpression("size === 'medium'", scope)).toBe(
      'size == "medium"',
    )
    expect(nunjucksExpression("index !== -1", scope)).toBe("index != -1")
    expect(nunjucksExpression("a?.b === 'q'", scope)).toBe('a.b == "q"')
    expect(nunjucksExpression("a === 'x'", scope)).toBe('a === "x"')
    expect(nunjucksExpression("index === size", scope)).toBe("index === size")
    expect(nunjucksExpression("size === a?.b", scope)).toBe("size === a.b")
  })

  test("writes a ?? b as a | default(b) only where none can't reach a and b has no call to evaluate early", () => {
    const props = {
      ...scope,
      helpers: new Set(["pick"]),
      props: new Map([["role", "role"]]),
    }
    expect(nunjucksExpression('role ?? "group"', props)).toBe(
      'props.role | default("group")',
    )
    expect(
      nunjucksExpression('role ?? "group"', {
        ...props,
        known: knowing({ role: { keepsNone: true } }),
      }),
    ).toBe('props.role if props.role != none else "group"')
    expect(nunjucksExpression("role ?? pick(a)", props)).toBe(
      "props.role if props.role != none else opui.pick(a)",
    )
    expect(nunjucksExpression('a ?? "group"', props)).toBe(
      'a if a != none else "group"',
    )
  })

  test("refuses a helper the runtime doesn't register", () => {
    expect(() =>
      nunjucksExpression("pick(a)", { ...scope, imports: new Set(["pick"]) }),
    ).toThrow(
      expect.objectContaining({
        code: "BC702",
        message: expect.stringContaining("Sample.astro uses the helper pick"),
      }),
    )
  })
})

const FRONTMATTER = 'import type { Props } from "./types.astro"\n'

const SAMPLE_FILE = "packages/opui/components/Tabs/Sample.astro"

const SAMPLES = [
  {
    name: "a loop const named like a frontmatter local",
    props: { items: [{ label: "Fern" }, { label: "Moss" }], title: "Plants" },
    source: `---\n${FRONTMATTER}const { items, title, ...rest } = Astro.props\nconst label = title || "List"\n---\n\n<div {...rest} title={label}>{items.map((item) => {\n  const label = item.label\n  return <span>{label}</span>\n})}<b>{label}</b></div>\n`,
  },
  {
    name: "a loop item named like the condition of a guarded local",
    props: { items: ["Fern"] },
    source: `---\n${FRONTMATTER}const { items, title, ...rest } = Astro.props\nconst titleId = title ? \`\${title}-id\` : undefined\n---\n\n<div {...rest} aria-labelledby={titleId}>{items.map((title) => <span>{title && <i aria-describedby={titleId}>{title}</i>}</span>)}</div>\n`,
  },
  {
    name: "a derived value that can be false, printed as text",
    props: { open: false },
    source: `---\n${FRONTMATTER}const { open, ...rest } = Astro.props\nconst note = open && "Open"\n---\n\n<div {...rest} title={note}>{note}</div>\n`,
  },
  {
    body: ` Say "hi" <b>now</b> `,
    name: "a trimmed slot written into an attribute",
    props: {},
    source: `---\n${FRONTMATTER}import { trimEdges } from "../whitespace"\nconst { ...rest } = Astro.props\nconst label = Astro.slots.has("default")\n  ? trimEdges(await Astro.slots.render("default"))\n  : ""\n---\n\n<div {...rest} title={label}><Fragment set:html={label} /></div>\n`,
  },
  {
    body: '<b class="q">Hi</b> "you" & me',
    name: "a trimmed slot with a fallback, written into an attribute",
    props: {},
    source: `---\n${FRONTMATTER}import { trimEdges } from "../whitespace"\nconst { ...rest } = Astro.props\nconst label = Astro.slots.has("default")\n  ? trimEdges(await Astro.slots.render("default"))\n  : ""\nconst title = label || "x"\n---\n\n<div {...rest} data-title={title} title={title}><Fragment set:html={label} /></div>\n`,
  },
  {
    body: '<b class="q">Hi</b> "you" & me',
    name: "a trimmed slot in a template, written into an attribute",
    props: {},
    source: `---\n${FRONTMATTER}import { trimEdges } from "../whitespace"\nconst { ...rest } = Astro.props\nconst label = Astro.slots.has("default")\n  ? trimEdges(await Astro.slots.render("default"))\n  : ""\nconst title = \`\${label}!\`\n---\n\n<div {...rest} data-title={title} title={title}><Fragment set:html={label} /></div>\n`,
  },
  {
    body: '<b class="q">Hi</b> "you" & me',
    name: "a trimmed slot behind a test, written into an attribute",
    props: {},
    source: `---\n${FRONTMATTER}import { trimEdges } from "../whitespace"\nconst { ...rest } = Astro.props\nconst label = Astro.slots.has("default")\n  ? trimEdges(await Astro.slots.render("default"))\n  : ""\nconst title = label ? label : undefined\n---\n\n<div {...rest} data-title={title} title={title}><Fragment set:html={label} /></div>\n`,
  },
  {
    name: "a spread written with || on a custom element",
    props: { attrs: { title: "Kept" }, fallback: { title: "Fallback" } },
    source: `---\n${FRONTMATTER}const { attrs, fallback, ...rest } = Astro.props\n---\n\n<opui-sample {...(attrs || fallback)}><span {...rest}>Plants</span></opui-sample>\n`,
  },
]

describe("samples render what Astro renders", () => {
  test.each(SAMPLES)("$name", async ({ name, props, source, ...sample }) => {
    const body = "body" in sample ? sample.body : undefined
    const { meta, template } = await compileNunjucksComponent(
      source,
      SAMPLE_FILE,
    )
    const env = createEnvironment(
      { ...templates, "opui/Sample.njk": template },
      { id: counter() },
    )
    const boundary = { ...meta, props: meta.omit }
    const shippedProps = env.getFilter("opuiProps")
    const shippedRest = env.getFilter("opuiRest")
    env.addFilter("opuiProps", (value: unknown, of: string) =>
      of === "Sample"
        ? normalizeProps(value, boundary, of)
        : shippedProps(value, of),
    )
    env.addFilter("opuiRest", (value: unknown, of: string) =>
      of === "Sample"
        ? restProps(value, boundary, of, new Set(meta.attributes))
        : shippedRest(value, of),
    )
    const rendered = env.renderString(
      `{% from "opui/Sample.njk" import Sample %}${
        body === undefined
          ? "{{ Sample(props) }}"
          : "{% call Sample(props) %}{{ body | safe }}{% endcall %}"
      }`,
      { body, props },
    )
    const expected = await renderer.renderSource(
      `tests/unit/.nunjucks/sample-${name.replace(/\W+/g, "-")}.astro`,
      source.replaceAll(
        'from "../',
        'from "../../../packages/opui/components/',
      ),
      {
        locals: { $id: counter(), framework: "astro" },
        props,
        ...(body !== undefined && { slots: { default: body } }),
      },
    )
    expect(normalize(rendered)).toBe(normalize(expected))
  })
})

describe("the emitter refuses what it can't write", () => {
  test.each([
    [
      "BC703",
      `---\n${FRONTMATTER}import { tabsContext } from "./context.astro"\nconst { ...rest } = Astro.props\nconst html = await tabsContext.provide({ rest }, () => Astro.slots.render("start"))\n---\n\n<div {...rest}><Fragment set:html={html} /></div>\n`,
      "a context provided around the slot start",
      "8:16",
    ],
    [
      "BC704",
      `---\n${FRONTMATTER}import Button from "../Button/Button.astro"\nconst { ...rest } = Astro.props\n---\n\n<div {...rest}><Button><span slot="icon">+</span>Add</Button></div>\n`,
      "a named slot passed to Button",
      "7:16",
    ],
    [
      "BC703",
      `---\n${FRONTMATTER}import { tabsContext } from "./context.astro"\nconst { ...rest } = Astro.props\nconst html = await tabsContext.provide({ rest }, () => Astro.slots.render("default"))\n---\n\n<div {...rest}><Fragment set:html={html} /><slot>No tabs</slot></div>\n`,
      "a context provided around a default slot with fallback content",
      "8:44",
    ],
    [
      "BC704",
      `---\n${FRONTMATTER}import Button from "../Button/Button.astro"\nconst { icon, ...rest } = Astro.props\n---\n\n<div {...rest}><Button>{icon && <span slot="icon">+</span>}Add</Button></div>\n`,
      "a named slot passed to Button",
      "7:16",
    ],
    [
      "BC705",
      `---\n${FRONTMATTER}const { value, ...rest } = Astro.props\nconst loop = value || "x"\n---\n\n<div {...rest}>{loop}</div>\n`,
      "the name loop",
      "4:7",
    ],
    [
      "BC706",
      `---\nimport type { Missing } from "./types.astro"\nconst { value, ...rest } = Astro.props\n---\n\n<div {...rest}>{value}</div>\n`,
      "the props type Missing",
      "",
    ],
  ])("%s", async (code, source, what, place) => {
    await expect(
      compileNunjucks(source, "packages/opui/components/Tabs/Sample.astro"),
    ).rejects.toThrow(
      expect.objectContaining({
        code,
        message: expect.stringContaining(
          `packages/opui/components/Tabs/Sample.astro${place && `:${place}`} uses ${what}, which scripts/component-nunjucks.ts can't compile`,
        ),
      }),
    )
  })
})

test("every component compiles to a macro", () => {
  expect([...refused]).toEqual([])
  expect(COMPILED).toEqual(expect.arrayContaining(TARGETS))
  expect(
    COMPILED.filter((name) => !CASES.some((entry) => entry.component === name)),
  ).toEqual([])
})

describe("the macros", () => {
  test.each([
    "Button",
    "Callout",
    "Dialog",
    "Field",
    "Tabs",
    "TabsItem",
    "Timeline",
  ])("%s matches its snapshot", async (name) => {
    await expect(templates[`opui/${name}.njk`]).toMatchFileSnapshot(
      `./nunjucks-macros/${name}.njk`,
    )
  })

  test.each(FILES)(
    "%s compiles to the same macro formatted at printWidth 40 and 200",
    async (file) => {
      const source = readFileSync(file, "utf8")
      const [narrow, wide] = await Promise.all(
        [40, 200].map(async (printWidth) =>
          compileNunjucks(await formatCode(source, file, { printWidth }), file),
        ),
      )
      expect(narrow).toBe(wide)
    },
  )

  const unregistered = (imports: readonly SourceImport[]) =>
    imports.flatMap(({ names }) =>
      names.map(({ name }) => name).filter((name) => !(name in HELPERS)),
    )

  test("the runtime registers every helper a component imports", async () => {
    expect(
      unregistered([
        {
          module: "../style",
          names: ["nope", "cx"].map((name) => ({ local: name, name })),
        },
      ]),
    ).toEqual(["nope"])
    const missing = []
    for (const file of FILES) {
      const { imports } = await readComponent(readFileSync(file, "utf8"), file)
      missing.push(...unregistered(imports).map((name) => `${file}: ${name}`))
    }
    expect(missing).toEqual([])
  })
})

describe("the package", () => {
  test("ships the macros the compiler writes", () => {
    expect(shipped).toEqual(templates)
  })

  test("serves the macros from the package after the site's own templates", () => {
    const env = configure(new nunjucks.Environment(null, { autoescape: true }))
    expect(
      env.renderString(
        `{% from "opui/Button.njk" import Button %}{{ Button({ variant: "filled" }) }}`,
        {},
      ),
    ).toContain('class="ui-button ui-filled"')
    const forked = createEnvironment({
      "opui/Button.njk": "{% macro Button(props) %}forked{% endmacro %}",
    })
    expect(
      forked.renderString(
        `{% from "opui/Button.njk" import Button %}{{ Button({}) }}`,
        {},
      ),
    ).toBe("forked")
  })

  test("a macro called with keyword arguments throws and shows the dict to pass instead", () => {
    expect(() =>
      renderNunjucks(
        '{% from "opui/Button.njk" import Button %}{{ Button(variant="filled", disabled=true, href=link) }}',
        { link: { url: "/" } },
      ),
    ).toThrow(
      'Button takes its props as one dict: write Button({ variant: "filled", disabled: true, href: ... }), not Button(variant="filled", disabled=true, href=...)',
    )
  })

  test("a macro takes its props as one dict, by position or as props=, in an expression or a call block", () => {
    const html = renderNunjucks(
      '{% from "opui/index.njk" import Button %}{{ Button({ variant: "filled" }) }}|{{ Button(props={ variant: "filled" }) }}|{% call Button({ variant: "filled" }) %}Save{% endcall %}',
    )
    expect(html.split("|")).toEqual([
      '<button class="ui-button ui-filled" type="button"></button>',
      '<button class="ui-button ui-filled" type="button"></button>',
      '<button class="ui-button ui-filled" type="button">Save</button>',
    ])
  })

  test.each([
    { autoescape: false },
    { autoescape: true, throwOnUndefined: true },
  ])("refuses an environment with %o", (settings) => {
    expect(() => configure(new nunjucks.Environment(null, settings))).toThrow(
      "The opui Nunjucks macros need autoescape on and throwOnUndefined off",
    )
  })

  test("the Eleventy plugin configures the njk library", () => {
    const env = new nunjucks.Environment(null, { autoescape: true })
    eleventy({
      amendLibrary: (_, amend) => amend(env),
      ignores: new Set(),
      on: () => {},
    })
    expect(env.getGlobal("opui")).toBeDefined()
    expect(env.getFilter("opuiProps")).toBeTypeOf("function")
    expect(env.getFilter("opuiRest")).toBeTypeOf("function")
  })

  test("the Eleventy plugin numbers ids from 1 again in every build, unless you pass an id", () => {
    const env = new nunjucks.Environment(null, { autoescape: true })
    const builds: (() => void)[] = []
    eleventy({
      amendLibrary: (_, amend) => amend(env),
      ignores: new Set(),
      on: (_, listener) => builds.push(listener),
    })
    const render = () =>
      env.renderString('{{ opui.id("tabs") }} {{ opui.id("tabs") }}', {})
    builds.forEach((build) => build())
    expect(render()).toBe("tabs-1 tabs-2")
    builds.forEach((build) => build())
    expect(render()).toBe("tabs-1 tabs-2")
    const own = new nunjucks.Environment(null, { autoescape: true })
    eleventy(
      {
        amendLibrary: (_, amend) => amend(own),
        ignores: new Set(),
        on: () => {},
      },
      { id: (prefix) => `own-${prefix}` },
    )
    expect(own.renderString('{{ opui.id("tabs") }}', {})).toBe("own-tabs")
  })

  test("the Eleventy plugin ignores the skill folders npx opui-css skill writes", () => {
    const ignores = new Set<string>()
    eleventy({ amendLibrary: () => {}, ignores, on: () => {} })
    expect([...ignores]).toEqual([
      ".agents/skills/opui/**",
      ".claude/skills/opui/**",
    ])
  })
})

describe("the macro library", () => {
  test("leaves a refused macro and its aliases out of the index and the package", () => {
    const outputs = (names: typeof macros) =>
      [...nunjucksOutputs(names).values()].join("\n")
    const without = outputs(macros.filter(({ name }) => name !== "Button"))
    for (const text of [
      'from "opui/Button.njk" import Button %}\n{% set',
      "\n  Button: {",
      '"opui/Button.njk": ',
    ]) {
      expect(outputs(macros)).toContain(text)
      expect(without).not.toContain(text)
    }
    expect(without).toContain('"opui/Callout.njk": ')
  })

  test("every macro is named after its component, and the index exports them all", () => {
    for (const name of COMPILED) {
      expect(templates[`opui/${name}.njk`]).toContain(
        `{% macro ${name}(props = {}) %}`,
      )
    }
    const names = Object.keys(templates)
      .filter((key) => key !== "opui/index.njk")
      .map((key) => key.slice(5, -4))
      .toSorted()
    expect(names).toEqual(COMPILED.toSorted())
    expect(
      names.filter(
        (name) =>
          templates[`opui/${name}.njk`].match(/\{%-?\s*macro\s/g)?.length !== 1,
      ),
      "a template defines one macro, since Nunjucks runs a {% call %} body with the variables of a macro it calls in the same template (tests/unit/tooling-bugs.test.ts)",
    ).toEqual([])
    expect(
      renderNunjucks(
        `{% import "opui/index.njk" as ui %}{% for name in names %}{{ "" if ui[name] else name }}{% endfor %}`,
        { names },
      ),
    ).toBe("")
    expect(
      renderNunjucks(
        `{% import "opui/index.njk" as ui %}{% call ui.Button({ variant: "filled" }) %}Save{% endcall %}`,
      ),
    ).toBe(
      renderNunjucks(
        `{% from "opui/Button.njk" import Button %}{% call Button({ variant: "filled" }) %}Save{% endcall %}`,
      ),
    )
  })

  test(`every line of every template fits in ${LIMIT} columns`, () => {
    const overlong = (template: string) =>
      template.split("\n").filter((line) => line.length > LIMIT)
    expect(overlong(`{{ a }}\n${"b".repeat(LIMIT + 1)}`)).toHaveLength(1)
    expect(
      Object.entries(templates).flatMap(([name, template]) =>
        overlong(template).map((line) => `${name}: ${line}`),
      ),
    ).toEqual([])
  })

  test("an unknown prop or slot warns in development, and no contract case does", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    try {
      for (const entry of [...CASES, ...UNDEFINED_CASES]) nunjucksCase(entry)
      for (const composition of COMPOSITIONS) {
        renderNunjucks(
          `${[
            ...new Set(
              [...composition.astro.matchAll(/<([A-Z]\w*)/g)].map(
                ([, tag]) => tag,
              ),
            ),
          ]
            .filter((tag) => tag !== "Fragment")
            .map((tag) => `{% from "opui/${tag}.njk" import ${tag} %}`)
            .join("")}${composition.nunjucks}`,
        )
      }
      const unknown = (calls: unknown[][]) =>
        calls
          .map(([message]) => String(message))
          .filter((message) => /Unknown (prop|slot)/.test(message))
      expect(unknown(warn.mock.calls)).toEqual([])
      renderNunjucks(
        `{% from "opui/Button.njk" import Button %}{% call Button({ lable: "Save", slots: { icon: "+" } }) %}Save{% endcall %}`,
      )
      expect(unknown(warn.mock.calls)).toEqual([
        expect.stringContaining('[OPUI Button] Unknown prop "lable"'),
        expect.stringContaining('[OPUI Button] Unknown slot "icon"'),
      ])
    } finally {
      warn.mockRestore()
    }
  })

  test("a macro called without a props dict throws in development", () => {
    expect(() =>
      renderNunjucks(
        `{% from "opui/Button.njk" import Button %}{{ Button("Save") }}`,
      ),
    ).toThrow("[OPUI Button] Pass the props as one dict: Button({ ... })")
  })

  test("a helper can't take the name of an opui built-in", () => {
    const module = (entries: Record<string, () => unknown>) => ({
      file: "sample.ts",
      module: entries,
    })
    expect(() => helperEntries([module({ merge: () => ({}) })])).toThrow(
      "can't register the helper merge",
    )
    expect(() =>
      helperEntries([module({ pick: () => 1 }), module({ pick: () => 2 })]),
    ).toThrow("finds two helpers named pick")
    expect(
      helperEntries([module({ pick: () => 1 })]).map(
        ({ name }: { name: string }) => name,
      ),
    ).toEqual(["pick"])
  })

  test.each([
    ["a boolean", false],
    ["true", true],
    ["null", null],
    ["zero", 0],
    ["a number", 2.5],
    ["NaN", Number.NaN],
    ["a list", ["a", 1, false, "<b>"]],
    ["a string with markup", "<b>&"],
  ])("opuiText prints %s as Astro does", async (_, value) => {
    const expected = await renderAstro(
      "opui-text",
      "---\nconst { props } = Astro.props\n---\n\n<p>{props.value}</p>\n",
      { value },
    )
    expect(renderNunjucks("<p>{{ value | opuiText }}</p>", { value })).toBe(
      expected,
    )
  })
})
