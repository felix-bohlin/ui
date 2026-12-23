import { describe, expect, test } from "vitest"
import { asFragment, type Part } from "../../scripts/component-fragment.ts"
import {
  type Attribute,
  attributeNode,
  type EachNode,
  type ElementNode,
  type MarkupNode,
  selfCloses,
  type TextNode,
} from "../../scripts/markup-nodes.ts"
import {
  JSX_DIALECTS,
  jsxAttributeCode,
  jsxName,
  jsxPrinter,
  renderedText as jsxRenderedText,
  SPACE as JSX_SPACE,
  sourceText as jsxSourceText,
} from "../../scripts/print-jsx.ts"
import type { PropTable } from "../../scripts/example-react-props.ts"
import {
  svelteRender,
  templatePrinter,
  vueAttribute,
  vueBinding,
} from "../../scripts/print-template.ts"

const element = (
  tag: string,
  attributes: ElementNode["attributes"] = [],
  children: MarkupNode[] = [],
  facts: Partial<ElementNode> = {},
): ElementNode => ({ attributes, children, tag, type: "element", ...facts })

const text = (value: string, facts: Partial<TextNode> = {}): TextNode => ({
  type: "text",
  value,
  ...facts,
})

const each = (
  row: MarkupNode,
  list = "items",
  item = "item",
  key = "item.id",
): EachNode => ({
  children: [text("\n"), row, text("\n")],
  item,
  key,
  list,
  row,
  type: "each",
})

const statics = (value: string): Attribute => ({
  kind: "static",
  name: "title",
  value,
})

const written = (part: Part) => asFragment(part).code

const QUOTED = ['say "hi"', String.raw`a\b`, "{x}", "a\nb"] as const

describe("the node vocabulary", () => {
  const refuse = (what: string) => new Error(what)

  test("an Astro attribute becomes static, boolean or expression, and a template literal keeps its backticks", () => {
    expect(
      attributeNode({ kind: "quoted", name: "id", value: "a" }, refuse),
    ).toEqual({ kind: "static", name: "id", value: "a" })
    expect(
      attributeNode({ kind: "empty", name: "hidden", value: "" }, refuse),
    ).toEqual({
      kind: "boolean",
      name: "hidden",
    })
    expect(
      attributeNode(
        { kind: "expression", name: "id", value: " base " },
        refuse,
      ),
    ).toEqual({ code: "base", kind: "expression", name: "id" })
    expect(
      attributeNode(
        { kind: "template-literal", name: "id", value: "${base}-label" },
        refuse,
      ),
    ).toEqual({ code: "`${base}-label`", kind: "expression", name: "id" })
  })

  test("a directive is refused whatever its value, and so is a spread", () => {
    expect(() =>
      attributeNode({ kind: "quoted", name: "is:raw", value: "" }, refuse),
    ).toThrow("the directive is:raw")
    expect(() =>
      attributeNode(
        { kind: "expression", name: "class:list", value: "[]" },
        refuse,
      ),
    ).toThrow("the directive class:list")
    expect(() =>
      attributeNode({ kind: "spread", name: "rest", value: "" }, refuse),
    ).toThrow("the attribute rest")
  })

  test("a void element always closes itself, and an empty element closes itself when the policy names its kind", () => {
    const closes = (node: ElementNode, content: string) =>
      (["components", "foreign", "every"] as const).map((policy) =>
        selfCloses(node, content, policy),
      )
    expect(closes(element("input"), "")).toEqual([true, true, true])
    expect(
      closes(element("Card", [], [], { component: true }), "\n  "),
    ).toEqual([true, true, true])
    expect(closes(element("Tag", [], [], { variable: true }), "")).toEqual([
      true,
      true,
      true,
    ])
    expect(closes(element("path", [], [], { foreign: true }), "")).toEqual([
      false,
      true,
      true,
    ])
    expect(closes(element("span"), "")).toEqual([false, false, true])
    expect(closes(element("Card", [], [], { component: true }), "Hi")).toEqual([
      false,
      false,
      false,
    ])
  })
})

describe("the JSX printer", () => {
  const react = JSX_DIALECTS.react
  const solid = JSX_DIALECTS.solid
  const refuse = (what: string) => new Error(what)
  const printer = (
    dialect: typeof react,
    options: Record<string, unknown> = {},
  ) =>
    jsxPrinter(dialect, {
      emptyElements: "components",
      other: () => "",
      props: (node: ElementNode) => ({
        attributes: node.attributes
          .filter((item) => item.name !== undefined)
          .map((item) =>
            jsxAttributeCode(
              dialect,
              { item, name: item.name, where: `<${node.tag}>` },
              { policy: "keep", refuse },
            ),
          ),
      }),
      refuse,
      text: jsxSourceText,
      ...options,
    })
  const branch = (
    dialect: typeof react,
    nodes: MarkupNode[],
    options?: Record<string, unknown>,
    extra?: string,
  ) => written(printer(dialect, options).branch(nodes, undefined, extra))

  test("an empty element closes itself by the policy it is given", () => {
    const nodes = [
      element("span"),
      element("input"),
      element("Card", [], [text("\n")], { component: true }),
    ]
    expect(branch(react, nodes)).toBe("<><span></span><input /><Card /></>")
    expect(branch(react, nodes, { emptyElements: "every" })).toBe(
      "<><span /><input /><Card /></>",
    )
  })

  test("one element prints as it is, anything else in a fragment, and so does an element with something after it", () => {
    expect(branch(react, [text("\n"), element("p"), text("\n")])).toBe(
      "<p></p>",
    )
    expect(branch(react, [element("p"), element("p")])).toBe(
      "<><p></p><p></p></>",
    )
    expect(branch(react, [{ code: "title", type: "expression" }])).toBe(
      "<>{title}</>",
    )
    expect(
      branch(react, [{ code: "title", type: "expression" }], {
        bare: (node: { code: string }) => node.code,
      }),
    ).toBe("title")
    expect(branch(react, [element("p")], {}, "<style />")).toBe(
      "<><p></p><style /></>",
    )
  })

  test("a slotted child is a prop, not content", () => {
    expect(
      branch(react, [
        element("p"),
        element("b", [], [], { slot: "icon" } as Partial<ElementNode>),
      ]),
    ).toBe("<p></p>")
  })

  test("a React loop keys its row, a static Solid list maps without a key or an unread parameter, and a reactive one uses For", () => {
    const row = element("li", [], [{ code: "item.label", type: "expression" }])
    expect(written(printer(react).render([each(row)], undefined))).toBe(
      "{items.map((item) => (\n<li key={item.id}>{item.label}</li>\n))}",
    )
    expect(written(printer(solid).render([each(row)], undefined))).toBe(
      "{items.map((item) => (\n<li>{item.label}</li>\n))}",
    )
    expect(
      written(
        printer(solid).render(
          [each(element("li", [], [text("Row")]))],
          undefined,
        ),
      ),
    ).toBe("{items.map(() => (\n<li>Row</li>\n))}")
    const reactive = printer(solid, { lists: "reactive" }).render(
      [each(row)],
      undefined,
    )
    expect(written(reactive)).toBe(
      "<For each={items} keyed={false}>{(item) => (\n<li>{item.label}</li>\n)}</For>",
    )
    expect(asFragment(reactive).imports).toEqual([
      { module: "solid-js", name: "For" },
    ])
  })

  test("a space that must render is the explicit token, a line break between inline siblings too, and text is encoded for JSX", () => {
    expect(JSX_SPACE).toBe('{" "}')
    expect(jsxSourceText([text(" ")])).toBe('{" "}')
    expect(jsxSourceText([text("\n", { inline: true })])).toBe('{" "}')
    expect(jsxSourceText([text("\n")])).toBe("\n")
    expect(jsxSourceText([text("a {b} &amp; c")])).toBe('a {"{"}b{"}"} &amp; c')
    const parts = (node: TextNode) =>
      node.value === "a"
        ? [{ text: "a" }, { role: "space", run: " " }]
        : [{ role: "drop", run: "\n  " }, { text: "&lt;b&gt; {c}" }]
    expect(jsxRenderedText(parts)([text("a"), text("b")])).toBe(
      'a &lt;b&gt; {"{"}c{"}"}',
    )
  })

  test("a name the types don't have is refused or kept as written, by policy", () => {
    const label = react.propsOf("label", false)
    expect(jsxName(react, label, "for", "refuse")).toBe("htmlFor")
    expect(jsxName(react, label, "tabindex", "refuse")).toBe("tabIndex")
    expect(jsxName(react, label, "data-state", "refuse")).toBe("data-state")
    expect(jsxName(react, label, "nope", "refuse")).toBe(undefined)
    expect(jsxName(react, label, "nope", "keep")).toBe("nope")
    expect(jsxName(react, undefined, "class", "keep")).toBe("className")
    const solidLabel = solid.propsOf("label", false)
    expect(jsxName(solid, solidLabel, "for", "refuse")).toBe("for")
    expect(jsxName(solid, solidLabel, "nope", "refuse")).toBe(undefined)
    expect(jsxName(solid, undefined, "nope", "keep")).toBe("nope")
  })

  test("a static value takes the quote it doesn't contain, or a string expression, and the types decide the rest under the refuse policy", () => {
    const value = (dialect: typeof react, item: Attribute, table?: PropTable) =>
      written(
        jsxAttributeCode(
          dialect,
          { item, name: item.name, table, where: "<input>" },
          { policy: table ? "refuse" : "keep", refuse },
        ),
      )
    for (const dialect of [react, solid]) {
      expect(QUOTED.map((title) => value(dialect, statics(title)))).toEqual([
        "title='say \"hi\"'",
        String.raw`title="a\b"`,
        'title="{x}"',
        String.raw`title={"a\nb"}`,
      ])
    }
    const input = react.propsOf("input", false)
    const textarea = react.propsOf("textarea", false)
    expect(value(react, { kind: "boolean", name: "disabled" }, input)).toBe(
      "disabled",
    )
    expect(value(react, { kind: "boolean", name: "title" }, input)).toBe(
      'title=""',
    )
    expect(
      value(react, { kind: "static", name: "rows", value: "3" }, textarea),
    ).toBe("rows={3}")
    expect(() =>
      value(react, { kind: "static", name: "rows", value: "x" }, textarea),
    ).toThrow(
      'the string "x" for the prop rows of <input>, which React types as number',
    )
    expect(value(react, { kind: "boolean", name: "nope" })).toBe("nope")
    expect(
      value(react, { kind: "static", name: "style", value: "--_a: 1" }),
    ).toBe('style={{ "--_a": "1" }}')
    expect(
      value(solid, { kind: "static", name: "style", value: "--_a: 1" }),
    ).toBe('style="--_a: 1"')
  })
})

describe("the Svelte printer", () => {
  const print = (nodes: MarkupNode[], hooks = {}) =>
    templatePrinter("svelte", hooks)(nodes, undefined).code

  test("a static value takes braces for a brace, a line break or a double quote, and a component's numeric attribute is a number", () => {
    expect(
      QUOTED.map((title) => print([element("a", [statics(title)])])),
    ).toEqual([
      String.raw`<a title={"say \"hi\""}></a>`,
      String.raw`<a title="a\b"></a>`,
      '<a title={"{x}"}></a>',
      String.raw`<a title={"a\nb"}></a>`,
    ])
    const tabindex = { kind: "static", name: "tabindex", value: "0" } as const
    expect(print([element("Table", [tabindex], [], { component: true })])).toBe(
      "<Table tabindex={0} />",
    )
    expect(print([element("div", [tabindex])])).toBe('<div tabindex="0"></div>')
    expect(
      print([
        element("a", [{ code: "href", kind: "expression", name: "href" }]),
      ]),
    ).toBe("<a href={href}></a>")
  })

  test("an empty element closes itself when it is void, a component or foreign, a variable tag is svelte:element and a bound progress value is keyed", () => {
    expect(print([element("input")])).toBe("<input />")
    expect(print([element("Table", [], [], { component: true })])).toBe(
      "<Table />",
    )
    expect(print([element("div")])).toBe("<div></div>")
    expect(print([element("path", [], [], { foreign: true })])).toBe("<path />")
    expect(print([element("Tag", [], [text("Hi")], { variable: true })])).toBe(
      "<svelte:element this={Tag}>Hi</svelte:element>",
    )
    expect(
      print([
        element("progress", [
          { code: "value", kind: "expression", name: "value" },
        ]),
      ]),
    ).toBe("{#key value == null}\n<progress value={value}></progress>\n{/key}")
  })

  test("a loop is keyed by its key and a snippet renders with ?. unless it is guarded", () => {
    const row = element("li")
    expect(print([each(row, "rows", "{ id }", "id")])).toBe(
      "{#each rows as { id } (id)}\n<li></li>\n{/each}",
    )
    expect(
      print([{ ...each(row, "rows", "item", "index"), index: "index" }]),
    ).toBe("{#each rows as item, index (index)}\n<li></li>\n{/each}")
    expect(svelteRender("icon", { optional: true })).toBe("{@render icon?.()}")
    expect(svelteRender("content", { argument: "label" })).toBe(
      "{@render content(label)}",
    )
  })

  test("a space at the edge of the content is the explicit token, since Svelte trims it", () => {
    expect(print([text(" ")])).toBe('{" "}')
    expect(print([text("\n", { inline: true })])).toBe("\n")
    const parts = [
      { role: "space", run: " " },
      { text: "a" },
      { role: "space", run: "\n" },
      { text: "b" },
      { role: "drop", run: "\n\n" },
    ]
    expect(print([text(" a\nb")], { rendered: () => parts })).toBe(
      '{" "}a b\n\n',
    )
  })
})

describe("the Vue printer", () => {
  const print = (nodes: MarkupNode[], hooks = {}) =>
    templatePrinter("vue", hooks)(nodes, undefined).code

  test("a bound value escapes its double quotes, and a static one takes the quote it doesn't contain", () => {
    expect(written(vueBinding(":items", '[{ label: "A" }]'))).toBe(
      ':items="[{ label: &quot;A&quot; }]"',
    )
    expect(
      QUOTED.map((title) => written(vueAttribute(statics(title)))),
    ).toEqual([
      "title='say \"hi\"'",
      String.raw`title="a\b"`,
      'title="{x}"',
      'title="a&#10;b"',
    ])
    expect(
      written(
        vueAttribute({ code: "label", kind: "expression", name: "title" }),
      ),
    ).toBe(':title="label"')
  })

  test("a static value of an input straight in a component's slot is written as an attribute", () => {
    const value = { kind: "static", name: "value", value: "it's" } as const
    expect(
      print([
        element(
          "Field",
          [],
          [
            element("input", [value]),
            element("input", [value, { kind: "boolean", name: "readonly" }]),
            element("div", [], [element("input", [value])]),
          ],
          { component: true },
        ),
      ]),
    ).toBe(
      `<Field>\n<input :value.attr="'it\\'s'" /><input value="it's" readonly /><div><input value="it's" /></div>\n</Field>`,
    )
  })

  test("a loop is a v-for with its key, with the index in parentheses, and an empty element closes itself", () => {
    const row = element("li")
    expect(print([each(row, "rows", "{ id }", "id")])).toBe(
      '<li v-for="{ id } in rows" :key="id" />',
    )
    expect(
      print([{ ...each(row, "rows", "item", "index"), index: "index" }]),
    ).toBe('<li v-for="(item, index) in rows" :key="index" />')
  })

  test("a variable tag, a custom element and a tag Vue can't resolve render through component", () => {
    const hi = [text("Hi")]
    expect(print([element("Tag", [], hi, { variable: true })])).toBe(
      '<component :is="Tag">Hi</component>',
    )
    expect(print([element("opui-copy", [], hi, { custom: true })])).toBe(
      '<component is="opui-copy">Hi</component>',
    )
    expect(print([element("search", [], hi)])).toBe(
      '<component is="search">Hi</component>',
    )
    expect(print([element("path", [], [], { foreign: true })])).toBe("<path />")
  })

  test("a space between two elements or at the edge of blank text is the explicit token, since Vue drops it", () => {
    expect(print([text(" ")])).toBe('{{ " " }}')
    expect(print([text("\n", { inline: true })])).toBe('{{ " " }}')
    const rendered = (node: TextNode) =>
      node.value.trim()
        ? [{ text: node.value }]
        : [{ role: "space", run: node.value }]
    const space = text("\n  ")
    expect(print([element("b"), space, element("i")], { rendered })).toBe(
      '<b />{{ " " }}<i />',
    )
    expect(print([text("a"), space, element("i")], { rendered })).toBe(
      "a <i />",
    )
  })
})

describe("the template printer", () => {
  const text = (value: string): MarkupNode => ({ type: "text", value })
  const paragraph = (children: MarkupNode[]): MarkupNode => ({
    attributes: [],
    children,
    tag: "p",
    type: "element",
  })
  const branch = (consequent: MarkupNode[], test = "open"): MarkupNode => ({
    consequent,
    test,
    type: "if",
  })

  test("Vue puts a clause on the one node of a branch, and wraps text, a branch or a loop in a template", () => {
    const print = templatePrinter("vue")
    expect(print([branch([paragraph([text("Hi")])])], undefined).code).toBe(
      '<p v-if="open">Hi</p>',
    )
    expect(print([branch([text("Hi")])], undefined).code).toBe(
      '<template v-if="open">Hi</template>',
    )
    const loop: MarkupNode = {
      children: [branch([paragraph([text("Hi")])])],
      item: "item",
      key: "item.id",
      list: "items",
      row: paragraph([]),
      type: "each",
    }
    expect(print([loop], undefined).code).toBe(
      '<template v-for="item in items" :key="item.id"><p v-if="open">Hi</p></template>',
    )
  })

  test("Svelte renders a snippet without ?. inside the branch that tests it", () => {
    const outlet: MarkupNode = { fallback: [], name: "header", type: "slot" }
    const print = templatePrinter("svelte")
    expect(print([branch([outlet], "header"), outlet], undefined).code).toBe(
      "{#if header}\n{@render header()}\n{/if}{@render header?.()}",
    )
  })

  test("a hook claims a node before the printer does, and a rewrite reaches every value", () => {
    const print = templatePrinter("svelte", {
      claim: (node) => (node.type === "comment" ? "" : undefined),
      rewrite: (source) => `$${source}`,
    })
    expect(
      print(
        [
          { type: "comment", value: " note " },
          {
            attributes: [{ code: "label", kind: "expression", name: "title" }],
            children: [{ code: "count", type: "expression" }],
            tag: "p",
            type: "element",
          },
        ],
        undefined,
      ).code,
    ).toBe("<p title={$label}>{$count}</p>")
  })
})
