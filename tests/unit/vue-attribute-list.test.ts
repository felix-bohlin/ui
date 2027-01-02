import { describe, expect, test } from "vitest"
import { asFragment, type Part } from "../../scripts/component-fragment.ts"
import { vueAttributeList } from "../../scripts/component-vue-attributes.ts"

const codes = (entries: Parameters<typeof vueAttributeList>[0]) =>
  vueAttributeList(entries, "Sample.astro").map(
    (part: Part) => asFragment(part).code,
  )

describe("the Vue attribute list", () => {
  test("prints each entry in order and drops empty text", () => {
    expect(
      codes([
        { kind: "text", part: 'type="button"' },
        { kind: "text", part: "" },
        { kind: "bind", name: ":id", value: "id" },
        { kind: "object", value: "attrs" },
      ]),
    ).toEqual(['type="button"', ':id="id"', 'v-bind="attrs"'])
  })

  test("folds spread members into one object", () => {
    expect(
      codes([
        {
          kind: "object",
          members: [{ spread: "attrs" }, { code: "label", key: "aria-label" }],
        },
      ]),
    ).toEqual(['v-bind="{ ...attrs, &quot;aria-label&quot;: label }"'])
  })

  test("puts a leading object at the head of the first other one, or keeps it last", () => {
    const lead = {
      kind: "object",
      leads: true,
      value: "defined({ checked })",
    } as const
    expect(codes([{ kind: "object", value: "attrs" }, lead])).toEqual([
      'v-bind="{ ...defined({ checked }), ...attrs }"',
    ])
    expect(codes([{ kind: "text", part: "disabled" }, lead])).toEqual([
      "disabled",
      'v-bind="defined({ checked })"',
    ])
  })

  test("merges a class list that can be empty into the object", () => {
    expect(
      codes([
        { empty: true, kind: "bind", name: ":class", value: "classes" },
        { kind: "object", value: "attrs" },
      ]),
    ).toEqual(['v-bind="{ ...attrs, ...classAttrs(classes) }"'])
    expect(
      codes([{ empty: false, kind: "bind", name: ":class", value: "'ui-x'" }]),
    ).toEqual([`:class="'ui-x'"`])
  })

  test("merges a style with mergeProps in position order", () => {
    expect(
      codes([
        { kind: "bind", name: ":style", value: "style" },
        { kind: "object", value: "attrs" },
      ]),
    ).toEqual(['v-bind="mergeProps(styleAttrs(style), attrs)"'])
  })

  test("a sample it must refuse: an empty class list next to two objects", () => {
    expect(() =>
      codes([
        { empty: true, kind: "bind", name: ":class", value: "classes" },
        { kind: "object", value: "attrs" },
        { kind: "object", value: "rest" },
      ]),
    ).toThrow(
      "a class list or style that can be empty next to 2 v-bind objects",
    )
  })
})
