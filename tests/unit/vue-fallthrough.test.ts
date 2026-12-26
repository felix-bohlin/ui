import { globSync, readFileSync } from "node:fs"
import { beforeAll, describe, expect, test } from "vitest"
import { loadApis } from "../../scripts/build-components.ts"
import { meaningOf, need } from "../../scripts/component-meaning.ts"
import { bindingFor, type ModelApi } from "../../scripts/component-models.ts"
import { fallthroughOf } from "../../scripts/component-vue-fallthrough.ts"
import { compilePorts } from "./compiled"

const FILE = "packages/opui/components/Sample/Sample.astro"
const VUE = FILE.replace(".astro", ".vue")

beforeAll(async () => {
  await loadApis()
})

const CHECKED = {
  component: "Sample",
  model: { description: "", prop: "checked", type: "boolean" },
  options: [],
  parts: [{ description: "", model: true, selector: "input" }],
}

const sample = (
  template: string,
  { imports = "", props = "", script = "" } = {},
) =>
  `---\nimport type { Props } from "./types.astro"\n${imports}\nconst { ${props}class: className, ...rest } = Astro.props\n${script}---\n\n${template}\n`

const fallthroughIn = async (source: string, file = FILE, api?: ModelApi) => {
  const meaning = await meaningOf(source, file, api ? { api } : {})
  const component = { ...meaning, ...need(meaning.typeFacts) }
  return fallthroughOf(component, bindingFor(component, "vue"))
}

const vueOf = async (source: string, api?: ModelApi) => {
  const { outputs, refused } = await compilePorts(
    source,
    FILE,
    api ? { api } : {},
  )
  return { refused, vue: outputs.get(VUE) ?? "" }
}

const BADGE = 'import Badge from "../Badge/Badge.astro"\n'

describe("the attributes a caller passes a Vue component", () => {
  test.each([
    {
      absent: ["inheritAttrs", "attrs)"],
      source: sample('<div class:list={["ui-sample", className]} {...rest} />'),
      way: "inherited",
      written: ['<div class="ui-sample" />'],
    },
    {
      source: sample(
        '<div role="group" class:list={["ui-sample", className]} {...rest} />',
      ),
      way: "defined",
      written: ["const attrs = useRestAttrs()", 'v-bind="defined(attrs)"'],
    },
    {
      source: sample(
        '<fieldset class:list={["ui-sample", className]} {...rest}>\n  <input aria-describedby={ariaDescribedBy} />\n</fieldset>',
        { props: '"aria-describedby": ariaDescribedBy, ' },
      ),
      way: "filtered",
      written: [
        'const { "aria-describedby": _ariaDescribedBy, ...rest } = attrs.value',
        'v-bind="restAttrs"',
        "attrs['aria-describedby']",
      ],
    },
    {
      source: sample(
        '<Badge class:list={["ui-sample", className]} {...rest}><slot /></Badge>',
        { imports: BADGE },
      ),
      way: "component",
      written: [
        "const attrs = useRestAttrs()",
        '<Badge :class="[\'ui-sample\', $attrs.class]" v-bind="attrs">',
      ],
    },
    {
      source: sample(
        '<label class:list={["ui-sample", className]}>\n  <input {...rest} />\n</label>',
      ),
      way: "inner",
      written: [
        "const attrs = useInputAttrs()",
        "<label :class=\"['ui-sample', $attrs.class]\">",
        '<input v-bind="attrs" />',
      ],
    },
    {
      api: CHECKED,
      source: sample(
        '<input class:list={["ui-sample", className]} {...rest} type="checkbox" />',
      ),
      way: "paired",
      written: [
        'const attrs = useRestAttrs<IntrinsicElementAttributes["input"]>()',
        "v-else",
      ],
    },
  ])("are $way", async ({ absent = [], api, source, way, written }) => {
    expect((await fallthroughIn(source, FILE, api)).way).toBe(way)
    const { vue } = await vueOf(source, api)
    expect(vue.includes("inheritAttrs: false")).toBe(way !== "inherited")
    for (const text of written) expect(vue).toContain(text)
    for (const text of absent) expect(vue).not.toContain(text)
  })

  test("take one way in every component, and each way is one a component takes", async () => {
    const ways = await Promise.all(
      globSync("packages/opui/components/*/*.astro").flatMap((file) => {
        const source = readFileSync(file, "utf8")
        return source.includes("= Astro.props")
          ? [fallthroughIn(source, file).then(({ way }) => way)]
          : []
      }),
    )
    expect([...new Set(ways)].toSorted()).toEqual([
      "component",
      "defined",
      "filtered",
      "inherited",
      "inner",
      "paired",
    ])
  })

  test.each([
    {
      reason: "on a root that is a component, and through Vue's fallthrough",
      source: sample("{href ? <Badge {...rest} /> : <div {...rest} />}", {
        imports: BADGE,
        props: "href, ",
      }),
      what: "a component root next to an element root",
    },
    {
      api: CHECKED,
      reason:
        "without a dashed prop the component reads, and on a root written once bound and once not",
      source: sample(
        '<input aria-label={label ?? "Sample"} {...rest} type="checkbox" />',
        { props: '"aria-label": label, ' },
      ),
      what: "a dashed prop next to a model on the root",
    },
    {
      reason:
        "through Vue's fallthrough, and on an element that isn't the root",
      source: sample("{href ? <a {...rest}><b {...rest} /></a> : <div />}", {
        props: "href, ",
      }),
      what: "a root and an element inside it",
    },
  ])("are refused on $what", async ({ api, reason, source }) => {
    const { refused } = await vueOf(source, api)
    expect([...refused.keys()]).toEqual([VUE])
    expect(refused.get(VUE)).toMatchObject({
      code: "BC505",
      message: expect.stringContaining(`\`rest\` in 2 ways at once: ${reason}`),
    })
  })
})

describe("the caller's class", () => {
  test.each([
    [
      sample(
        '<div class:list={[className ? "ui-sample" : "ui-other"]} {...rest}><slot /></div>',
      ),
      "a class list on the root that reads `className` without ending in it",
    ],
    [
      sample(
        '<label class:list={["ui-sample", className]}><input {...rest} /></label>',
        {
          imports: 'import { warnUnnamed } from "../dev"\n',
          script: 'warnUnnamed("Sample", className)\n',
        },
      ),
      "`className` in the frontmatter of a component that passes its attributes to an inner element",
    ],
  ])("is refused where Vue can't place it: %s", async (source, reason) => {
    const { refused } = await vueOf(source)
    expect([...refused.keys()]).toEqual([VUE])
    expect(refused.get(VUE)).toMatchObject({
      code: "BC504",
      message: expect.stringContaining(reason),
    })
  })
})

describe("a root attribute that reads the rest", () => {
  test("before the spread turns the fallthrough off, so the caller's attributes come last once", async () => {
    const { refused, vue } = await vueOf(
      sample(
        '<div role="group" id={rest.id ?? "sample"} {...rest}><slot /></div>',
      ),
    )
    expect([...refused.keys()]).toEqual([])
    expect(vue).toContain("inheritAttrs: false")
    expect(vue).toContain("...defined(attrs)")
  })

  test("after the spread is refused, since the attributes fall through after it", async () => {
    const { refused } = await vueOf(
      sample('<div {...rest} id={rest.id ?? "sample"}><slot /></div>'),
    )
    expect([...refused.keys()]).toEqual([VUE])
    expect(refused.get(VUE)).toMatchObject({
      code: "BC503",
      message: expect.stringContaining(
        "the attribute `id` on the root element, which reads `rest`",
      ),
    })
  })
})
