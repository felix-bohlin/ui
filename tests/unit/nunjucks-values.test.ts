import type ts from "typescript"
import { describe, expect, test } from "vitest"
import { meaningOf } from "../../scripts/component-meaning.ts"
import { nunjucksExpression } from "../../scripts/component-nunjucks-expression.ts"
import {
  conditionsOf,
  isBoolean,
  isComparable,
  isMarkup,
  isPresent,
  isPure,
  keyOfCode,
  type Known,
  knownInLoop,
  knownOf,
  knownWhen,
  literalOrNothing,
  mentions,
  printsAsIs,
  simplified,
  testOf,
  under,
} from "../../scripts/component-nunjucks-values.ts"
import { compileNunjucks } from "../../scripts/component-nunjucks.ts"
import { elementsIn } from "../../scripts/component-shared.ts"
import { expressionOf, itemBinding } from "../../scripts/component-values.ts"
import { shapesOfSource } from "../../scripts/example-react-props.ts"

const key = (code: string) => keyOfCode(code)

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

const CARD = `---
import type { Props } from "./types.astro"
import { ratingOf } from "./rating"
import { trimEdges } from "../whitespace"
const { checked, items, label, max = 5, size = "medium", title = "Card", ...rest } = Astro.props
const heading = Astro.slots.has("heading") ? trimEdges(await Astro.slots.render("heading")) : ""
const id = label ? \`\${label}-id\` : undefined
const on = checked || undefined
const shown = heading || undefined
const rating = ratingOf(max, 1)
---

<div {...rest} id={id} title={title}>{heading}{on}{size}{rating.max}
  <ul>{items.map((item, index) => <li data-index={index}>{item.label}</li>)}</ul>
  <ul>{items.map(({ label, ...item }) => <li {...item}>{label}</li>)}</ul>
</div>
`

const TYPES = `export type Props = {
  checked?: boolean
  items: { count?: number; label: string; on: boolean }[]
  label?: string
  max?: number
  size?: "medium" | "small"
  title?: string | null
}`

const card = await meaningOf(CARD, FILE)

const known = knownOf(card, {
  consts: card.derived,
  helpers: shapesOfSource(
    "export type Props = { ratingOf: { current: number } }",
  ),
  keepsNone: new Set(["title"]),
  types: shapesOfSource(TYPES),
})

const loops = elementsIn(card.tree)
  .flatMap((element) => element.children)
  .filter((node) => node.type === "each")

const inLoop = (index: number, outer: Known = known) =>
  knownInLoop(outer, loops[index], itemBinding(loops[index].item)!)

const answers = (
  codes: readonly string[],
  ask: (code: string, at: Known) => boolean,
  at: Known = known,
) => codes.filter((code) => ask(code, at))

const compared = (code: string, at: Known) => {
  const { left, right } = expressionOf(code) as ts.BinaryExpression
  return isComparable(left, right, at)
}

describe("what is known about a value", () => {
  test("it is present by its default, its block or what it is written with", () => {
    const codes = [
      "checked",
      "id",
      "label",
      'label && "x"',
      'label || "x"',
      "label ? size : max",
      "max",
      "size",
      "title",
      "`${label}`",
    ]
    const always = [
      'label || "x"',
      "label ? size : max",
      "max",
      "size",
      "`${label}`",
    ]
    expect(answers(codes, isPresent)).toEqual(always)
    expect(
      answers(codes, isPresent, knownWhen(known, "label && checked")),
    ).toEqual(["checked", "id", "label", ...always])
  })

  test("it is a boolean or nothing by its type and its operators", () => {
    expect(
      answers(
        [
          "!label",
          "checked",
          "checked || undefined",
          "label",
          "label && checked",
          "label ? true : checked",
          "missing",
        ],
        isBoolean,
      ),
    ).toEqual([
      "!label",
      "checked",
      "checked || undefined",
      "label ? true : checked",
    ])
  })

  test("it prints as Astro prints it unless it can be a boolean or a list", () => {
    expect(
      answers(
        [
          "!label",
          "String(checked)",
          "checked",
          "heading",
          "id",
          "items",
          "label ?? title",
          "max * 2",
          "missing",
          "on",
          "rating.max",
          'size === "small"',
          "undefined",
        ],
        printsAsIs,
      ),
    ).toEqual([
      "String(checked)",
      "heading",
      "id",
      "label ?? title",
      "max * 2",
      "undefined",
    ])
  })

  test("it compares with == where both sides have one kind and one of them is present", () => {
    expect(
      answers(
        [
          'label === "x"',
          "label === title",
          "label === size",
          'max === "5"',
          "max === -1",
          "checked === true",
        ],
        compared,
      ),
    ).toEqual(['label === "x"', "label === size", "max === -1"])
  })

  test("it is markup when it can be the content of a trimmed slot", () => {
    expect(
      answers(
        [
          "`${heading}!`",
          "heading",
          'heading ? "a" : "b"',
          "label",
          "label || heading",
          "shown",
        ],
        isMarkup,
      ),
    ).toEqual(["heading", "label || heading", "shown"])
  })

  test("a loop names its item and index, and hides what was known about the names it binds", () => {
    const named = inLoop(0)
    const codes = ["index", "item", "item.count", "item.label", "item.on"]
    expect(answers(codes, isPresent, named)).toEqual(["index", "item"])
    expect(answers(codes, isBoolean, named)).toEqual(["item.on"])
    expect(answers(codes, printsAsIs, named)).toEqual([
      "index",
      "item.count",
      "item.label",
    ])
    const inBlock = knownWhen(known, "label")
    expect(answers(["id", "label"], isPresent, inBlock)).toEqual([
      "id",
      "label",
    ])
    const destructured = inLoop(1, inBlock)
    expect(answers(["id", "label"], isPresent, destructured)).toEqual([])
    expect(
      answers(["item.label", "item.on", "label"], printsAsIs, destructured),
    ).toEqual(["label"])
    expect(answers(["item.label", "item.on"], isBoolean, destructured)).toEqual(
      ["item.on"],
    )
  })
})

describe("the code of a value", () => {
  test("simplified inlines values and simplifies conditions a block makes true, and nothing else", () => {
    const inline = new Map([["id", "c ? `${x}-id` : undefined"]])
    expect(key(simplified("id", { facts: conditionsOf("c") }, inline))).toBe(
      key("`${x}-id`"),
    )
    expect(key(simplified("id", known, inline))).toBe(
      key("c ? `${x}-id` : undefined"),
    )
    expect(key(simplified("item.id", known, inline))).toBe(key("item.id"))
    expect(key(simplified("{ id }", known, inline))).toBe(
      key("{ id: c ? `${x}-id` : undefined }"),
    )
  })

  test("isPure refuses the calls that take an id", () => {
    const impure = new Set(["idOf", "createIds"])
    expect(isPure("cx([a, b])", impure)).toBe(true)
    expect(isPure('a || idOf("tab")', impure)).toBe(false)
    expect(isPure('ids()("title")', impure)).toBe(false)
  })

  test("literalOrNothing reads a literal that is there or not", () => {
    expect(literalOrNothing('a ? "x" : undefined')).toEqual({
      literal: "x",
      negated: false,
      test: "a",
    })
    expect(literalOrNothing("a ? null : 0x10")).toEqual({
      literal: "16",
      negated: true,
      test: "a",
    })
    expect(literalOrNothing('a ? "x" : "y"')).toBeUndefined()
    expect(literalOrNothing("a ? b : undefined")).toBeUndefined()
  })

  test("testOf drops a fallback to nothing or false, which tests alike", () => {
    expect(testOf("a || undefined")).toBe("a")
    expect(testOf("(a ?? false) || null")).toBe("a")
    expect(testOf('a || "x"')).toBe('a || "x"')
  })
})

describe("what a test makes true", () => {
  test("keyOf ignores formatting and keeps literal values apart", () => {
    expect(key('Astro.slots.has(\n  "label",\n)')).toBe(
      key('Astro.slots.has("label")'),
    )
    expect(key('a && "x  y"')).not.toBe(key('a && "x y"'))
    expect(key("!a")).not.toBe(key("-a"))
  })

  test("conditionsOf splits a test into what it makes true", () => {
    expect(conditionsOf("a && (b && c)")).toEqual(
      new Set([
        key("a && (b && c)"),
        key("a"),
        key("b && c"),
        key("b"),
        key("c"),
      ]),
    )
    expect(under(new Set([key("a")]), "b")).toEqual(
      new Set([key("a"), key("b")]),
    )
  })

  test("mentions finds a name in a key, and not a longer name or a string", () => {
    expect(mentions(key("a && b.c"), new Set(["b"]))).toBe(true)
    expect(mentions(key("labelId && x"), new Set(["label"]))).toBe(false)
    expect(mentions(key('x === "I:label"'), new Set(["label"]))).toBe(false)
  })
})

describe("a value in a macro", () => {
  test("a value its default or its block makes non-null renders without a none guard", async () => {
    const macro = await compileNunjucks(
      `---\nimport type { Props } from "./types.astro"\nconst { id = "tabs", orientation = "horizontal", role, ...rest } = Astro.props\n---\n\n<div {...rest} aria-orientation={orientation} id={id}>{role && <span role={role} />}</div>\n`,
      FILE,
    )
    expect(macro).toContain('aria-orientation="{{ orientation }}"')
    expect(macro).toContain('{%- if id != none %} id="{{ id }}"{% endif %}')
    expect(macro).toContain('<span role="{{ props.role }}">')
  })

  test("a list field of a helper's result gives its items their kind, and items that can't be none need no guard", async () => {
    const macro = await compileNunjucks(
      `---\nimport type { Props } from "./types.astro"\nimport { ratingOf } from "./rating"\nconst { max, value, ...rest } = Astro.props\nconst rating = ratingOf(max, value)\n---\n\n<ul {...rest}>{rating.stars.map((star) => <li data-checked={rating.current === star} data-star={star} />)}</ul>\n`,
      "packages/opui/components/Rating/Sample.astro",
    )
    expect(macro).toContain("rating.current == star")
    expect(macro).toContain('data-star="{{ star }}"')
  })

  test("a prop with a name Nunjucks reads in brackets gets one local where several attributes print it as is", async () => {
    const source = (second: string) =>
      `---\nimport type { Props } from "./types.astro"\nconst { "aria-describedby": describedBy, ...rest } = Astro.props\n---\n\n<div {...rest}><input aria-describedby={describedBy} /><input aria-describedby={${second}} /></div>\n`
    const shared = await compileNunjucks(source("describedBy"), FILE)
    expect(shared).toContain(
      '{%- set describedBy = props["aria-describedby"] -%}',
    )
    expect(shared).not.toContain('{{ props["aria-describedby"] }}')
    const mixed = await compileNunjucks(source('describedBy ?? "x"'), FILE)
    expect(mixed).not.toContain("{%- set describedBy")
  })

  test("a list a helper returns gives its items' fields their kinds", async () => {
    const macro = await compileNunjucks(
      `---\nimport type { Props } from "./types.astro"\nimport { pillsOf } from "./pills"\nconst { items, ...rest } = Astro.props\nconst pills = pillsOf(items)\n---\n\n<ul {...rest}>{pills.map((item) => <li>{item.label}{item.checked}</li>)}</ul>\n`,
      "packages/opui/components/Reactions/Sample.astro",
    )
    expect(macro).toContain("{{ item.label }}")
    expect(macro).toContain("{{ item.checked | opuiText }}")
  })

  test("a loop reads loop.index0 for its index unless a loop inside it reads the index", async () => {
    const macro = await compileNunjucks(
      `---\nimport type { Props } from "./types.astro"\nconst { items, rows, ...rest } = Astro.props\n---\n\n<div {...rest}><ul>{items.map((item, index) => <li data-index={index}>{item}</li>)}</ul>{rows.map((row, index) => <ol>{row.map((cell) => <li data-row={index}>{cell}</li>)}</ol>)}</div>\n`,
      FILE,
    )
    expect(macro).toContain('data-index="{{ loop.index0 }}"')
    expect(macro).toContain("{%- set index = loop.index0 -%}")
    expect(macro).toContain('data-row="{{ index }}"')
  })

  test("an attribute that is there or not tests its value where it is written", async () => {
    const macro = await compileNunjucks(
      `---\nimport type { Props } from "./types.astro"\nconst { disabled, label, multiple, ...rest } = Astro.props\nconst Link = disabled ? "span" : "a"\n---\n\n<div {...rest}><input multiple={multiple || undefined} data-off={disabled ? "" : undefined} data-on={disabled ? undefined : "yes"} /><Link aria-label={label} href="/">x</Link></div>\n`,
      "packages/opui/components/FileUpload/Sample.astro",
    )
    expect(macro).toContain("{%- if props.multiple %} multiple{% endif %}")
    expect(macro).toContain("{%- if props.disabled %} data-off{% endif %}")
    expect(macro).toContain(
      '{%- if not props.disabled %} data-on="yes"{% endif %}',
    )
    expect(macro).toContain(
      '{%- set link = "span" if props.disabled else "a" -%}',
    )
    expect(macro).toContain(
      '<{{ link }}\n      {%- if props.label != none %} aria-label="{{ props.label }}"{% endif %}',
    )
    expect(macro).not.toContain("{%- set multiple")
  })

  test("a tag is checked once where it is set, and a tag a custom element can take keeps its attributes in a dict", async () => {
    const macro = await compileNunjucks(
      `---\nimport type { Props } from "./types.astro"\nconst { as: Tag = "div", ...rest } = Astro.props\nconst Custom = rest.id ? "x-card" : "div"\n---\n\n<Tag {...rest}><Custom title="t" /></Tag>\n`,
      "packages/opui/components/Card/Sample.astro",
    )
    expect(macro).toContain(
      '{%- set tag = props.as | default("div") | opuiTag -%}',
    )
    expect(macro).toContain("<{{ tag }}{{ rest | opuiAttributes(tag) }}>")
    expect(macro).toContain(
      '<{{ custom }}{{ { title: "t" } | opuiAttributes(custom) }}></{{ custom }}>',
    )
    expect(macro).not.toContain("custom | opuiTag")
  })

  test("the emitter inlines a value read once and drops the guard its block makes redundant", async () => {
    const macro = await compileNunjucks(SAMPLE, FILE)
    expect(macro).toContain(`id="{{ props.label ~ '-id' }}"`)
    expect(macro).not.toContain("labelId")
    expect(macro).toContain("{%- set twice = props.label or ")
    expect(macro).toContain("{{ Inner({ value: passed }) -}}")
  })

  test("undefined becomes none only where null and undefined give the same result", () => {
    const scope = {
      file: "Sample.astro",
      helpers: new Set(["pick"]),
      locals: new Set(["a", "b"]),
      undefinedAs: "none" as const,
    }
    expect(nunjucksExpression("a ? b : undefined", scope)).toBe(
      "b if a else none",
    )
    expect(nunjucksExpression("pick(undefined)", scope)).toBe(
      "opui.pick(undefined)",
    )
    expect(nunjucksExpression("a === undefined", scope)).toBe("a is undefined")
  })
})
