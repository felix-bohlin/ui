import { beforeAll, describe, expect, test } from "vitest"
import { loadApis, readTypes, toTypes } from "../../scripts/build-components.ts"
import { compilePorts } from "./compiled"

const sampleFile = (name = "Sample") =>
  `packages/opui/components/Sample/${name}.astro`

const astro = (body: string, frontmatter = "", name = "Sample") =>
  `---\nimport type { ${name === "Sample" ? "Props" : `${name}Props as Props`} } from "./types.astro"\n${frontmatter}\nconst { class: className, ...rest } = Astro.props\n---\n\n${body}\n`

type SampleFacts = {
  elementTag?: string
  model?: Record<string, unknown>
  props?: string[]
  slots?: string[]
}

const typesOf = (
  files: { astro: string; base: string },
  components: Record<string, SampleFacts>,
) =>
  toTypes(
    readTypes("Sample", files),
    Object.entries(components).map(
      ([name, { props = [], slots = [], ...facts }]) => ({
        ...facts,
        file: sampleFile(name),
        name,
        props: props.map((prop) => ({ local: prop, prop })),
        slots,
      }),
    ) as unknown as Parameters<typeof toTypes>[1],
  )

beforeAll(async () => {
  await loadApis()
})

describe("toTypes", () => {
  const base =
    'export type Props = {\n  variant?: "a" | "b"\n}\n\nexport type SamplePartProps = {}\n'

  test("the folder's types give a component its base props, element, events, string-typed slots and whether the folder has a Slots type", async () => {
    const types = readTypes("Sample", {
      astro:
        'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"section">\n\nexport type SamplePartProps = Base.SamplePartProps & HTMLAttributes<"span">\n',
      base: 'export type Props = {\n  size?: "small"\n}\n\nexport type SamplePartProps = {\n  open?: boolean\n}\n\nexport type SamplePartEvents = {\n  close: Event\n}\n\nexport type SamplePartSlots<S> = {\n  end?: string | S\n  start?: S\n}\n',
    })
    const { component } = await compilePorts(
      astro(
        '<span class:list={["ui-sample", className]} {...rest}>\n  <slot name="start" />{" "}\n  <slot name="end" />\n</span>',
        "",
        "SamplePart",
      ),
      sampleFile("SamplePart"),
      { types },
    )
    expect(component).toMatchObject({
      baseProps: ["open"],
      element: "span",
      events: ["close"],
      folderSlots: false,
      stringTypedSlots: ["end"],
    })
  })

  test("writes the framework type files from types.ts and types.astro.ts", () => {
    const types = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"div">\n\nexport type SamplePartProps = HTMLAttributes<"dd">\n',
        base,
      },
      { Sample: { slots: ["default"] }, SamplePart: { slots: ["default"] } },
    )
    expect(types.react).toBe(
      'import type * as Base from "./types"\nimport type { ComponentProps } from "react"\n\nexport type Props = Base.Props & ComponentProps<"div">\n\nexport type SamplePartProps = ComponentProps<"dd">\n',
    )
    expect(types.solid).toBe(
      'import type * as Base from "./types"\nimport type { ComponentProps } from "@solidjs/web"\n\nexport type Props = Base.Props & ComponentProps<"div">\n\nexport type SamplePartProps = ComponentProps<"dd">\n',
    )
    expect(types.svelte).toBe(
      'import type * as Base from "./types"\nimport type { SvelteHTMLElements } from "svelte/elements"\n\nexport type Props = Base.Props & SvelteHTMLElements["div"]\n\nexport type SamplePartProps = SvelteHTMLElements["dd"]\n',
    )
    expect(types.vue).toBe(
      'import type { DefaultSlots } from "../vue"\nimport type {\n  Props as BaseProps,\n} from "./types"\n\nexport type Props = BaseProps\n\nexport type SamplePartProps = {}\n\nexport type Slots = DefaultSlots\n',
    )
  })

  test("a component without a slot gets no Vue slot type", () => {
    const { vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"div">\n',
        base: 'export type Props = {\n  variant?: "a" | "b"\n}\n',
      },
      { Sample: { slots: [] } },
    )
    expect(vue).toBe(
      'import type {\n  Props as BaseProps,\n} from "./types"\n\nexport type Props = BaseProps\n',
    )
  })

  test("a part with only the default slot gets its own Vue slot type when the folder's Slots names others", async () => {
    const { vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"div">\n\nexport type SamplePartProps = HTMLAttributes<"dd">\n',
        base: `${base}\nexport type Slots<S> = {\n  end?: S\n}\n`,
      },
      {
        Sample: { slots: ["default", "end"] },
        SamplePart: { slots: ["default"] },
      },
    )
    expect(vue).toContain(
      "export type SamplePartSlots = DefaultSlots\n\nexport type Slots = { end?: (() => VNode[]) | undefined } & DefaultSlots\n",
    )
    const { outputs } = await compilePorts(
      astro("<dd {...rest}>\n  <slot />\n</dd>", "", "SamplePart"),
      sampleFile("SamplePart"),
      {
        types: readTypes("Sample", {
          base: `${base}\nexport type Slots<S> = {\n  end?: S\n}\n`,
        }),
      },
    )
    expect(
      outputs.get(sampleFile("SamplePart").replace(".astro", ".vue")),
    ).toContain("defineSlots<SamplePartSlots>()")
  })

  test("Vue leaves the attribute keys of the base props out, so they fall through to the element", () => {
    const { react, vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"div">\n',
        base: 'export type Props = {\n  variant?: "a" | "b"\n} & ({ "aria-label": string } | { "aria-labelledby": string })\n',
      },
      { Sample: { slots: ["default"] } },
    )
    expect(react).toContain(
      'export type Props = Base.Props & ComponentProps<"div">',
    )
    expect(vue).toContain(
      'export type Props = Omit<BaseProps, "aria-label" | "aria-labelledby">',
    )
  })

  test("a Link parameter takes the link component in React, Solid and Vue, and so does an as that takes an a", () => {
    const { react, solid, svelte, vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props =\n  | (Base.Props & { as?: "button" } & HTMLAttributes<"button">)\n  | (Base.Props & { as?: "a"; href: string } & HTMLAttributes<"a">)\n',
        base: 'export type Props<Link = never> =\n  | { as?: "a" | Link; href: string }\n  | { as?: "button"; href?: never }\n',
      },
      { Sample: { slots: ["default"] } },
    )
    expect(react).toContain(
      'import type { ComponentProps, ComponentType } from "react"',
    )
    expect(react).toContain('import type { LinkProps } from "../react"')
    expect(react).toContain(
      "export type Props<Link extends ComponentType<any> = ComponentType<any>> =",
    )
    expect(react).toContain(
      '(Base.Props<Link> & { as?: "a" | Link | undefined; href: string } & ComponentProps<"a">)) & LinkProps<Link>',
    )
    expect(react).toContain(
      '(Base.Props<Link> & { as?: "button" } & ComponentProps<"button">)',
    )
    expect(solid).toContain('import type { Component } from "solid-js"')
    expect(solid).toContain('import type { LinkProps } from "../solid"')
    expect(solid).toContain(
      "export type Props<Link extends Component<any> = Component<any>> =",
    )
    expect(solid).toContain(
      '(Base.Props<Link> & { as?: "a" | Link | undefined; href: string } & ComponentProps<"a">)) & LinkProps<Link>',
    )
    expect(svelte).toContain(
      '(Base.Props & { as?: "a"; href: string } & SvelteHTMLElements["a"])',
    )
    expect(vue).toContain('import type { Component } from "vue"')
    expect(vue).toContain("export type Props = BaseProps<Component>\n")
  })

  test("rejects an as that takes a link component in the type literal of a group's model", () => {
    expect(() =>
      typesOf(
        {
          astro:
            'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & { as?: "a"; value?: string } & HTMLAttributes<"a">\n',
          base: 'export type Props<Link = never> = {\n  as?: "a" | Link\n  href: string\n}\n',
        },
        {
          Sample: {
            model: {
              bindables: [{ prop: "value", type: "string" }],
              kind: "group",
              prop: "value",
              type: "string",
            },
            slots: ["default"],
          },
        },
      ),
    ).toThrow("the type Props, whose as takes a link component next to a model")
  })

  test("an Omit keeps the keyof members of its keys next to the literal ones", () => {
    const types = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props &\n  Omit<HTMLAttributes<"input">, keyof Base.Props | "type">\n',
        base,
      },
      { Sample: { slots: [] } },
    )
    expect(types.react).toContain(
      'Omit<ComponentProps<"input">, "children" | "type" | keyof Base.Props>',
    )
    expect(types.svelte).toContain(
      'Omit<SvelteHTMLElements["input"], "children" | "type" | keyof Base.Props>',
    )
  })

  test("React and Solid type a radio group's defaultValue and onValueChange like a group's", () => {
    const { react, solid } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"fieldset">\n',
        base: "export type Props = {\n  value?: number | string\n}\n",
      },
      {
        Sample: {
          model: {
            bindables: [{ prop: "value", type: "number | string" }],
            kind: "radioGroup",
            prop: "value",
            type: "number | string",
          },
        },
      },
    )
    expect(react).toContain('import type { ComponentProps } from "react"')
    expect(react).toContain(
      'Base.Props & { defaultValue?: number | string | undefined; onValueChange?: ((value: number | string) => void) | undefined } & Omit<ComponentProps<"fieldset">, "children" | "defaultValue">',
    )
    expect(solid).toContain(
      'import type { ComponentProps } from "@solidjs/web"',
    )
    expect(solid).toContain(
      'Base.Props & { defaultValue?: number | string | undefined; onValueChange?: ((value: number | string) => void) | undefined } & Omit<ComponentProps<"fieldset">, "children" | "defaultValue">',
    )
  })

  test("an HTML attribute a component reads becomes a Vue prop", () => {
    const { vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"label">\n',
        base: 'export type Props = {\n  size?: "small"\n} & ({ trigger?: never } | { trigger: "hover" })\n',
      },
      {
        Sample: {
          props: ["for", "id", "size", "trigger"],
          slots: ["default"],
        },
      },
    )
    expect(vue).toContain(
      'export type Props = BaseProps & { for?: IntrinsicElementAttributes["label"]["for"] | undefined; id?: IntrinsicElementAttributes["label"]["id"] | undefined }',
    )
    expect(vue).toContain(
      'import type { IntrinsicElementAttributes } from "vue"',
    )
  })

  test("an HTML attribute a component with several elements reads becomes a Vue prop of each element's type", () => {
    const { vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props =\n  | (Base.Props & { as?: "legend" } & HTMLAttributes<"legend">)\n  | (Base.Props & { as: "p" } & HTMLAttributes<"p">)\n',
        base: "export type Props = {}\n",
      },
      { Sample: { props: ["as", "id"], slots: ["default"] } },
    )
    expect(vue).toContain(
      'id?: IntrinsicElementAttributes["legend"]["id"] | IntrinsicElementAttributes["p"]["id"]',
    )
  })

  test("a literal that reads an element attribute keeps its declaration in Vue, and an element read twice is one element", () => {
    const { react, vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & {\n  type?: HTMLAttributes<"input">["type"] | "numeric"\n} & Omit<HTMLAttributes<"input">, "type">\n',
        base: 'export type Props = {\n  size?: "small"\n}\n',
      },
      { Sample: { props: ["id", "size", "type"] } },
    )
    expect(react).toContain(
      'type?: ComponentProps<"input">["type"] | "numeric"',
    )
    expect(vue).toContain(
      'export type Props = BaseProps & {\n  type?: IntrinsicElementAttributes["input"]["type"] | "numeric"\n} & { id?: IntrinsicElementAttributes["input"]["id"] | undefined }',
    )
  })

  test("React leaves an attribute out by its React name", () => {
    const { react } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & Omit<HTMLAttributes<"input">, "maxlength">\n',
        base: "export type Props = {}\n",
      },
      { Sample: { slots: ["default"] } },
    )
    expect(react).toContain('Omit<ComponentProps<"input">, "maxLength">')
  })

  test("the Vue types import what they use, not a name a value of theirs shares", () => {
    const { vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & {\n  kind?: "DefaultSlots" | "IntrinsicElementAttributes[" | "ModelProps"\n} & HTMLAttributes<"div">\n',
        base: "export type Props = {}\n",
      },
      { Sample: {} },
    )
    expect(vue).toContain('"ModelProps"')
    expect(vue.match(/^import .*/gm)).toEqual(["import type {"])
  })

  test("only the types that leave a base prop out get the helper for it", () => {
    const reactOf = (props: string) =>
      typesOf(
        {
          astro: `import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = ${props}HTMLAttributes<"label">\n`,
          base: "export type Props = {\n  for?: string\n}\n",
        },
        { Sample: { slots: ["default"] } },
      ).react
    expect(reactOf("Base.Props & ")).toContain("type Without<")
    expect(reactOf("")).not.toContain("type Without<")
  })

  test("React takes a base prop like for by its React name", () => {
    const { react, svelte } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"li">\n',
        base: "export type Props = {\n  for?: string\n  inset?: boolean\n}\n",
      },
      { Sample: { slots: ["default"] } },
    )
    expect(react).toContain(
      'Without<Base.Props, "for"> & { htmlFor?: Base.Props["for"] | undefined }',
    )
    expect(svelte).toContain("Base.Props & SvelteHTMLElements")
  })

  test("slots on a union, a string-or-slot prop, a custom element root and a plain alias", () => {
    const types = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props =\n  | (Base.Props & { as?: "button"; href?: never } & HTMLAttributes<"button">)\n  | (Base.Props & { as?: "a"; href: string } & HTMLAttributes<"a">)\n\nexport type SampleItem = Base.SampleItem & Omit<HTMLAttributes<"a">, "children">\n\nexport type SampleTagProps = Base.SampleTagProps & Omit<HTMLAttributes<"div">, "id">\n',
        base: 'export type Props = {\n  size?: "small"\n}\n\nexport type Slots<S> =\n  | { "aria-label": string; children?: S }\n  | { "aria-label"?: string; children: S }\n\nexport type SampleItem = { label: string }\n\nexport type SampleTagProps = { id: string; label?: string }\n\nexport type SampleTagSlots<S> = {\n  end?: S\n  label?: string | S\n  top?: string | S\n}\n',
      },
      {
        Sample: { slots: ["default"] },
        SampleTag: {
          elementTag: "opui-sample",
          slots: ["end", "label", "top"],
        },
      },
    )
    expect(types.react).toContain(
      '  | (Base.Props & Base.Slots<ReactNode> & { as?: "button"; href?: never } & ComponentProps<"button">)\n  | (Base.Props & Base.Slots<ReactNode> & { as?: "a"; href: string } & ComponentProps<"a">)',
    )
    expect(types.react).toContain(
      "type Without<T, K extends PropertyKey> = T extends unknown\n  ? Omit<T, K>\n  : never",
    )
    expect(types.react).toContain(
      'export type SampleTagProps = Without<Base.SampleTagProps, "label"> & Base.SampleTagSlots<ReactNode> & Omit<ComponentProps<"opui-sample">, "children" | "id">',
    )
    expect(types.svelte).toContain(
      'export type SampleItem = Base.SampleItem & Omit<SvelteHTMLElements["a"], "children">',
    )
    expect(types.vue).toContain(
      'export type SampleItem = BaseSampleItem & Omit<IntrinsicElementAttributes["a"], "children">',
    )
    expect(types.vue).toContain("export type Slots = DefaultSlots")
    expect(types.vue).toContain(
      "export type SampleTagSlots = { end?: (() => VNode[]) | undefined; label?: (() => VNode[]) | undefined; top?: (() => VNode[]) | undefined }",
    )
  })

  test("the React and Solid types of a group add defaultValue and onValueChange", () => {
    const { react, solid, svelte, vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & { value?: string } & HTMLAttributes<"div">\n',
        base,
      },
      {
        Sample: {
          model: {
            bindables: [{ prop: "value", type: "string" }],
            kind: "group",
            prop: "value",
            type: "string",
          },
          slots: ["default"],
        },
      },
    )
    expect(react).toContain(
      'export type Props = Base.Props & { defaultValue?: string | undefined; onValueChange?: ((value: string) => void) | undefined; value?: string | undefined } & Omit<ComponentProps<"div">, "defaultValue">',
    )
    expect(solid).toContain(
      'export type Props = Base.Props & { defaultValue?: string | undefined; onValueChange?: ((value: string) => void) | undefined; value?: string | undefined } & Omit<ComponentProps<"div">, "defaultValue">',
    )
    expect(svelte).toContain(
      'export type Props = Base.Props & { value?: string } & SvelteHTMLElements["div"]\n',
    )
    expect(vue).toContain("export type Props = BaseProps\n")
  })

  test("the types of a group tie the value's React and Solid props to each declaration of it", () => {
    const { react, solid, vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props &\n  Base.Selection<{ value?: string }, { value?: string[] }> &\n  Omit<HTMLAttributes<"div">, "size">\n',
        base: `${base}\n\nexport type Selection<Single, Multiple> =\n  ({ multiple?: false } & Single) | ({ multiple: true } & Multiple)\n`,
      },
      {
        Sample: {
          model: {
            bindables: [{ prop: "value", type: "string | string[]" }],
            kind: "group",
            prop: "value",
            type: "string | string[]",
          },
          props: ["value"],
          slots: ["default"],
        },
      },
    )
    expect(react).toContain(
      'export type Props = Base.Props &\n  Base.Selection<{ defaultValue?: string | undefined; onValueChange?: ((value: string) => void) | undefined; value?: string | undefined }, { defaultValue?: string[] | undefined; onValueChange?: ((value: string[]) => void) | undefined; value?: string[] | undefined }> &\n  Omit<ComponentProps<"div">, "defaultValue" | "size">',
    )
    expect(solid).toContain(
      'export type Props = Base.Props &\n  Base.Selection<{ defaultValue?: string | undefined; onValueChange?: ((value: string) => void) | undefined; value?: string | undefined }, { defaultValue?: string[] | undefined; onValueChange?: ((value: string[]) => void) | undefined; value?: string[] | undefined }> &\n  Omit<ComponentProps<"div">, "defaultValue" | "size">',
    )
    expect(vue).toContain("export type Props = BaseProps\n")
  })

  test("the Svelte types declare a model's bindables", () => {
    const { react, svelte } = typesOf(
      { astro: simple, base },
      {
        Sample: {
          model: {
            bindables: [
              { prop: "group", type: "(string | number)[]" },
              { prop: "checked", type: "boolean" },
            ],
            kind: "checked",
            prop: "checked",
            type: "boolean | (string | number)[]",
          },
          slots: ["default"],
        },
      },
    )
    expect(svelte).toContain(
      'export type Props = Base.Props & Omit<SvelteHTMLElements["div"], "checked" | "group"> & { checked?: boolean | undefined; group?: (string | number)[] | undefined }',
    )
    expect(react).toContain(
      'export type Props = Base.Props & ComponentProps<"div">\n',
    )
  })

  test("a Props alias keeps its Omit and literal parts in Vue", () => {
    const { vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Omit<Base.Props, "items"> & {\n  items?: string[]\n} & Omit<HTMLAttributes<"menu">, "id">\n',
        base: "export type Props = {\n  id: string\n  items?: number[]\n}\n",
      },
      { Sample: { slots: ["default"] } },
    )
    expect(vue).toContain(
      'export type Props = Omit<BaseProps, "items"> & {\n  items?: string[]\n}',
    )
  })

  test("a polymorphic root lists its tags for Vue", () => {
    const { vue } = typesOf(
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props =\n  | (Base.Props & { as?: "fieldset" } & HTMLAttributes<"fieldset">)\n  | (Base.Props & { as: "div" } & HTMLAttributes<"div">)\n',
        base,
      },
      { Sample: { slots: ["default"] } },
    )
    expect(vue).toContain(
      'export type Props = BaseProps & { as?: "div" | "fieldset" | undefined }',
    )
  })

  const simple =
    'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & HTMLAttributes<"div">\n'

  test("a Slots type joins the props in every framework", () => {
    const types = typesOf(
      { astro: simple, base: `${base}\nexport type Slots<S> = { end?: S }\n` },
      { Sample: { slots: ["default", "end"] } },
    )
    expect(types.react).toContain(
      'import type { ComponentProps, ReactNode } from "react"',
    )
    expect(types.react).toContain(
      'export type Props = Base.Props & Base.Slots<ReactNode> & ComponentProps<"div">',
    )
    expect(types.svelte).toContain('import type { Snippet } from "svelte"')
    expect(types.svelte).toContain(
      'export type Props = Base.Props & Base.Slots<Snippet> & SvelteHTMLElements["div"]',
    )
    expect(types.vue).toContain('import type { VNode } from "vue"')
    expect(types.vue).toContain(
      "export type Slots = { end?: (() => VNode[]) | undefined } & DefaultSlots",
    )
  })

  test("an Events type adds on<Event> in React and Solid, on<event> in Svelte and an Emits type in Vue", () => {
    const types = typesOf(
      {
        astro: simple,
        base: `${base}\nexport type Events = {\n  close: CustomEvent<number>\n}\n`,
      },
      { Sample: { slots: ["default"] } },
    )
    expect(types.react).toContain(
      'export type Props = Base.Props & { onClose?: ((event: Base.Events["close"]) => void) | undefined } & ComponentProps<"div">',
    )
    expect(types.solid).toContain(
      'export type Props = Base.Props & { onClose?: JSX.EventHandlerUnion<HTMLElementTagNameMap["div"], Base.Events["close"]> | undefined } & ComponentProps<"div">',
    )
    expect(types.solid).toContain(
      'import type { ComponentProps, JSX } from "@solidjs/web"',
    )
    expect(types.svelte).toContain(
      'export type Props = Base.Props & { onclose?: ((event: Base.Events["close"]) => void) | undefined } & SvelteHTMLElements["div"]',
    )
    expect(types.vue).toContain(
      'import type {\n  Events as BaseEvents,\n  Props as BaseProps,\n} from "./types"',
    )
    expect(types.vue).toContain(
      'export type Props = BaseProps\n\nexport type Emits = { close: [event: BaseEvents["close"]] }\n\nexport type Slots = DefaultSlots\n',
    )
  })

  test("a custom element root leaves out its own typing of a component event", () => {
    const { solid, svelte } = typesOf(
      {
        astro: simple,
        base: `${base}\nexport type Events = {\n  close: Event\n}\n`,
      },
      { Sample: { elementTag: "opui-sample", slots: ["default"] } },
    )
    expect(svelte).toContain(
      'export type Props = Base.Props & { onclose?: ((event: Base.Events["close"]) => void) | undefined } & Omit<SvelteHTMLElements["opui-sample"], "onclose">',
    )
    expect(solid).toContain(
      'export type Props = Base.Props & { onClose?: JSX.EventHandlerUnion<HTMLElement, Base.Events["close"]> | undefined } & Omit<ComponentProps<"opui-sample">, "onClose">',
    )
  })

  test.each([
    [
      { astro: simple, base },
      { Sample: { slots: ["default", "end-text"] } },
      "the slot end-text of Sample, which types.ts has no Slots type for",
    ],
    [
      {
        astro: simple,
        base: `${base}\nexport type Events = {\n  valueChange: Event\n}\n`,
      },
      { Sample: { slots: ["default"] } },
      "the event valueChange in Events",
    ],
    [
      {
        astro: simple,
        base: `${base}\nexport type OtherEvents = {\n  close: Event\n}\n`,
      },
      { Sample: { slots: ["default"] } },
      "the type OtherEvents, which names no props type in types.astro.ts",
    ],
    [
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = HTMLAttributes<"div">\n',
        base: `${base}\nexport type Events = {\n  close: Event\n}\n`,
      },
      { Sample: { slots: ["default"] } },
      "the type Props, which has Events but no Base.Props to join them to",
    ],
    [
      {
        astro: simple,
        base: `${base}\nexport type Slots<S> = { variant?: S }\n`,
      },
      { Sample: { slots: ["default", "variant"] } },
      "a prop and a slot both named variant",
    ],
    [
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & Extra & HTMLAttributes<"div">\n',
        base,
      },
      { Sample: { slots: ["default"] } },
      "the type Props, whose part Extra has no Vue form",
    ],
    [
      {
        astro: simple,
        base: `${base}\nexport type Slots<S> = { endText?: S }\n`,
      },
      { Sample: { slots: ["default"] } },
      "the slot endText, whose Vue name is kebab-case",
    ],
    [
      {
        astro: simple,
        base: 'export type Props<Link> = {\n  as?: "a" | Link\n}\n',
      },
      { Sample: { slots: ["default"] } },
      "the type parameter Link of Props without the default never",
    ],
    [
      {
        astro:
          'import type * as Base from "./types"\nimport type { HTMLAttributes } from "astro/types"\n\nexport type Props = Base.Props & Omit<HTMLAttributes<"fieldset"> & HTMLAttributes<"meter">, keyof Base.Props>\n',
        base,
      },
      { Sample: { slots: ["default"] } },
      "the type Props, which joins the attributes of fieldset and meter with &",
    ],
  ])("rejects %j", (files, components, reason) => {
    expect(() => typesOf(files, components)).toThrow(reason)
  })
})
