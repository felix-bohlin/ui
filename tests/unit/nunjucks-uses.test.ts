import { describe, expect, test } from "vitest"
import { analyze, keptNone } from "../../scripts/component-nunjucks-uses.ts"
import { meaningOf } from "../../scripts/component-meaning.ts"
import { astroPropsOf } from "../../scripts/example-react-props.ts"

const SAMPLE = `---
import type { Props } from "./types.astro"
import Inner from "./Inner.astro"
const { label, ...rest } = Astro.props
const hasLabel = Boolean(label)
const labelId = Astro.slots.has("label") ? \`\${label}-id\` : undefined
const twice = label || "x"
const passed = label ?? undefined
---

<div {...rest}>{Astro.slots.has("label") && <span id={labelId}><slot name="label" /></span>}{hasLabel && <p title={twice}>{twice}</p>}<Inner value={passed} /></div>
`

const FILE = "packages/opui/components/Tabs/Sample.astro"

describe("the uses of a value", () => {
  test("analyze counts the reads and tells tests and null-agnostic reads apart", async () => {
    const facts = analyze(await meaningOf(SAMPLE, FILE))
    expect(facts.count("labelId")).toBe(1)
    expect(facts.count("twice")).toBe(2)
    expect(facts.testOnly("hasLabel")).toBe(true)
    expect(facts.testOnly("twice")).toBe(false)
    expect(facts.nullAgnostic("labelId")).toBe(true)
    expect(facts.nullAgnostic("passed")).toBe(false)
  })

  test("analyze counts the reads of a variable tag and of the group item's warning", async () => {
    const sample = await meaningOf(
      `---\nimport type { Props } from "./types.astro"\nconst { href, ...rest } = Astro.props\nconst Tag = href ? "a" : "span"\n---\n\n<Tag {...rest} href={href} />\n`,
      FILE,
    )
    expect(analyze(sample).count("Tag")).toBe(1)
    const item = {
      derived: [],
      item: { checked: "checked", group: "Tabs", grouped: "grouped" },
      name: "TabsItem",
      tree: [],
      warnings: [],
    }
    expect(analyze(item).count("grouped")).toBe(1)
  })

  test("a prop keeps none only where its type takes null and a read tells null from not given", async () => {
    const sample = await meaningOf(
      `---\nimport type { Props } from "./types.astro"\nconst { class: className, id = "tabs", role, ...rest } = Astro.props\n---\n\n<div {...rest} class:list={["ui-tabs", className]} id={id} role={role ?? "tablist"} />\n`,
      FILE,
    )
    expect(
      keptNone(sample, astroPropsOf("Tabs", sample.propsType)!).map(
        ({ prop }) => prop,
      ),
    ).toEqual(["class", "id"])
  })

  test("a comparison with a value reads null and not given alike, and a comparison with null or an order does not", async () => {
    const facts = analyze(
      await meaningOf(
        `---\nimport type { Props } from "./types.astro"\nconst { a, b, c, ...rest } = Astro.props\n---\n\n<div {...rest} data-a={a === "tablist" ? "x" : undefined} data-b={b === null ? "x" : undefined} data-c={c < 1 ? "x" : undefined} />\n`,
        FILE,
      ),
    )
    expect(facts.nullAgnostic("a")).toBe(true)
    expect(facts.nullAgnostic("b")).toBe(false)
    expect(facts.nullAgnostic("c")).toBe(false)
  })

  test("a list a loop reads reads null and not given alike, and a list passed on does not", async () => {
    const facts = analyze(
      await meaningOf(
        `---\nimport type { Props } from "./types.astro"\nimport Inner from "./Inner.astro"\nconst { a, b, ...rest } = Astro.props\nconst looped = a ? b : undefined\nconst passed = a ? b : undefined\n---\n\n<div {...rest}>{looped?.map((item) => <i>{item}</i>)}<Inner items={passed} /></div>\n`,
        FILE,
      ),
    )
    expect(facts.nullAgnostic("looped")).toBe(true)
    expect(facts.nullAgnostic("passed")).toBe(false)
  })
})
