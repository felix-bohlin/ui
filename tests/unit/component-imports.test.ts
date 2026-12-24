import { describe, expect, test } from "vitest"
import {
  fragment,
  named,
  reads,
  typed,
  uses,
} from "../../scripts/component-fragment.ts"
import {
  localName,
  portImports,
  propsName,
  withoutImport,
} from "../../scripts/component-imports.ts"
import { HYDRATED_FRAMEWORK_IDS } from "../../src/utils/framework.js"

const PLAIN = { components: [], contexts: [], imports: [], scripts: [] }

const TYPES = { module: "./types.sample", names: [propsName("Props")] }

const NO_TYPES: typeof TYPES = { module: "./types.sample", names: [] }

const own = (module: string, ...names: string[]) => ({
  module,
  names: names.map((name) => ({ local: name, name })),
})

const linesOf = (
  framework: Parameters<typeof portImports>[0],
  component: Partial<Parameters<typeof portImports>[1]>,
  parts: Parameters<typeof portImports>[2],
  types = NO_TYPES,
) => portImports(framework, { ...PLAIN, ...component }, parts, types).lines

describe("the imports of a port", () => {
  test("each framework keeps its own order, and what the table doesn't place comes sorted by first name", () => {
    const context = { folder: "Group", local: "GroupContext", name: "Group" }
    const component = {
      components: [
        { folder: "Icon", local: "Icon", name: "Icon" },
        { local: "Badge", name: "Badge" },
      ],
      contexts: [context],
      imports: [own("./helpers", "label")],
      provide: { context, slot: "default", value: [] },
      scripts: ["../../elements/copy"],
    }
    const parts = [
      "../attrs",
      "../content.svelte",
      "../cx",
      "../dev",
      "../group",
      "../react",
      "../solid",
      "../style",
      "../svelte",
      "../vue",
      "../whitespace.vue",
      "react",
      "solid-js",
      "@solidjs/web",
      "svelte",
      "svelte/elements",
      "vue",
      "../Group/types",
      ...HYDRATED_FRAMEWORK_IDS.map((id) => `../Group/context.${id}`),
    ].map((module, index) =>
      uses("", named(module, `name${String(index).padStart(2, "0")}`)),
    )
    const modules = Object.fromEntries(
      HYDRATED_FRAMEWORK_IDS.map((framework) => [
        framework,
        linesOf(framework, component as never, parts, TYPES).map(
          (line) => /"([^"]+)"$/.exec(line)![1],
        ),
      ]),
    )
    expect(modules).toMatchInlineSnapshot(`
      {
        "react": [
          "react",
          "../../elements/copy",
          "../attrs",
          "../cx",
          "../react",
          "./Badge.react",
          "../Icon/Icon.react",
          "../Group/context.react",
          "../content.svelte",
          "../group",
          "../solid",
          "../svelte",
          "../vue",
          "../whitespace.vue",
          "solid-js",
          "@solidjs/web",
          "svelte",
          "svelte/elements",
          "vue",
          "../Group/context.solid",
          "../Group/context.svelte",
          "../Group/context.vue",
          "./helpers",
          "../dev",
          "../style",
          "./types.sample",
          "../Group/types",
        ],
        "solid": [
          "@solidjs/web",
          "solid-js",
          "../../elements/copy",
          "../attrs",
          "./Badge.solid",
          "../Icon/Icon.solid",
          "../Group/context.solid",
          "../content.svelte",
          "../group",
          "../react",
          "../style",
          "../svelte",
          "../vue",
          "../whitespace.vue",
          "react",
          "svelte",
          "svelte/elements",
          "vue",
          "../Group/context.react",
          "../Group/context.svelte",
          "../Group/context.vue",
          "./helpers",
          "../dev",
          "../cx",
          "../solid",
          "./types.sample",
        ],
        "svelte": [
          "../../elements/copy",
          "svelte",
          "../content.svelte",
          "../group",
          "../react",
          "../solid",
          "../style",
          "../svelte",
          "../vue",
          "../whitespace.vue",
          "react",
          "solid-js",
          "@solidjs/web",
          "vue",
          "../Group/context.react",
          "../Group/context.solid",
          "../Group/context.vue",
          "./Badge.svelte",
          "../Icon/Icon.svelte",
          "../Group/context.svelte",
          "./helpers",
          "../attrs",
          "../dev",
          "../cx",
          "./types.sample",
          "svelte/elements",
        ],
        "vue": [
          "../../elements/copy",
          "vue",
          "../vue",
          "../whitespace.vue",
          "../content.svelte",
          "../group",
          "../react",
          "../solid",
          "../svelte",
          "react",
          "solid-js",
          "@solidjs/web",
          "svelte",
          "svelte/elements",
          "../Group/context.react",
          "../Group/context.solid",
          "../Group/context.svelte",
          "./Badge.vue",
          "../Icon/Icon.vue",
          "../Group/context.vue",
          "./helpers",
          "../attrs",
          "../dev",
          "../cx",
          "../style",
          "./types.sample",
        ],
      }
    `)
  })

  test("a module's line names each import once, sorted, and is a type import only when every name is a type", () => {
    const parts = [
      uses("a", named("react", "useMemo"), typed("react", "ComponentProps")),
      uses("b", named("react", "useId"), named("react", "useMemo")),
      uses("c", typed("../group", "Group")),
    ]
    expect(linesOf("react", {}, parts)).toEqual([
      'import { type ComponentProps, useId, useMemo } from "react"',
      'import type { Group } from "../group"',
    ])
  })

  test("a name one fragment needs as a value and another as a type imports as a value", () => {
    const parts = [
      uses("a", typed("vue", "Ref")),
      uses("b", named("vue", "Ref")),
    ]
    expect(linesOf("vue", {}, parts)).toEqual(['import { Ref } from "vue"'])
  })

  test("a name the port needs joins the file's own import of the module, or gets a line after it", () => {
    const parts = [
      uses("a", named("../dev", "DEV")),
      uses("b", named("../dev", "warnGroupedChecked")),
      uses("c", named("../cx", "cx")),
    ]
    expect(
      linesOf("solid", { imports: [own("../dev", "warnUnnamed")] }, parts),
    ).toEqual([
      'import { DEV, warnGroupedChecked, warnUnnamed } from "../dev"',
      'import { cx } from "../cx"',
    ])
  })

  test("mergeStyle becomes styleObject where every call did", () => {
    const imports = [own("../style", "mergeStyle", "styleVars")]
    const replaced = uses(
      "styleObject(vars, style)",
      named("../style", "styleObject"),
    )
    expect(linesOf("react", { imports }, [replaced])).toEqual([
      'import { styleObject, styleVars } from "../style"',
    ])
    expect(
      linesOf("react", { imports }, [
        replaced,
        reads("mergeStyle(vars, other)", "mergeStyle"),
      ]),
    ).toEqual(['import { mergeStyle, styleObject, styleVars } from "../style"'])
    expect(linesOf("react", { imports }, [fragment("")])).toEqual([
      'import { mergeStyle, styleVars } from "../style"',
    ])
  })

  test("the names a file's imports bind are listed as often as they are bound", () => {
    const { bound, lines } = portImports(
      "react",
      {
        ...PLAIN,
        components: [{ local: "Badge", name: "Badge" }],
        imports: [
          own("../cx", "cx"),
          { module: "./helpers", names: [{ local: "cx", name: "join" }] },
        ],
      },
      [uses("", named("../cx", "cx"))],
      { module: "./types.react", names: [propsName("BadgeProps")] },
    )
    expect(bound).toEqual(["cx", "Badge", "cx", "cx", "Props"])
    expect(lines.at(-1)).toBe(
      'import type { BadgeProps as Props } from "./types.react"',
    )
  })
})

test("a name is found and dropped by the module it comes from, under any local name", () => {
  const imports = [
    {
      module: "../tag",
      names: [
        { local: "isDisabled", name: "disabledLink" },
        { local: "tagOf", name: "tagOf" },
      ],
    },
  ]
  expect(localName(imports, "../tag", "disabledLink")).toBe("isDisabled")
  expect(localName(imports, "../dev", "disabledLink")).toBe(undefined)
  expect(withoutImport(imports, "../tag", ["disabledLink"])).toEqual([
    own("../tag", "tagOf"),
  ])
  expect(withoutImport(imports, "../tag", ["disabledLink", "tagOf"])).toEqual(
    [],
  )
})
