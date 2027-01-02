import { globSync, readFileSync } from "node:fs"
import ts from "typescript"
import { describe, expect, test } from "vitest"
import {
  bindingsIn,
  classMayBeEmpty,
  classText,
  detachedExpression,
  expressionOf,
  freeNamesIn,
  isArrayType,
  isNothing,
  itemBinding,
  onlyClass,
  scanOf,
  sourceOf,
  staticClass,
  tagsIn,
  unionMembers,
  valueSourceOf,
  withNames,
  withoutClassEntry,
} from "../../scripts/component-values.ts"

const VALUES = "scripts/component-values.ts"

const parses = (source: string) => {
  const found: string[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isIdentifier(node) &&
      /^(createSourceFile|transpile)/.test(node.text)
    )
      found.push(node.text)
    ts.forEachChild(node, visit)
  }
  visit(sourceOf(source))
  return found
}

test("only the values module parses code in the component compiler, so a value is parsed once", () => {
  expect(
    parses('ts.createSourceFile("a.ts", code)\ntranspileModule(code, {})'),
  ).toEqual(["createSourceFile", "transpileModule"])
  const files = globSync([
    "scripts/build-components.ts",
    "scripts/component-*.ts",
    "scripts/print-*.ts",
  ])
  expect(files).toContain(VALUES)
  expect(
    files.filter((file) => parses(readFileSync(file, "utf8")).length > 0),
    `${VALUES} is the one module that parses, and remembers what it parsed. Ask it for the expression (expressionOf), what a value reads (scanOf) or the tags it can be (tagsIn), or add the question there`,
  ).toEqual([VALUES])
})

describe("a value", () => {
  test("is parsed once, whoever asks, and a detached copy is its own", () => {
    expect(expressionOf("size ?? 'small'")).toBe(
      expressionOf("size ?? 'small'"),
    )
    expect(scanOf("label")).toBe(scanOf("label"))
    const copy = detachedExpression("size ?? 'small'")
    expect(copy).not.toBe(expressionOf("size ?? 'small'"))
    expect(copy.pos).toBe(-1)
    expect(expressionOf("size ?? 'small'").getText()).toBe("size ?? 'small'")
  })

  test("is an object literal, not a block, and a statement where it only parses as one", () => {
    expect([...scanOf("{ a: b }").names.keys()]).toEqual(["b"])
    const [statement] = valueSourceOf("if (open) {\n  warn(rest)\n}").statements
    expect(ts.isIfStatement(statement)).toBe(true)
    expect(() => expressionOf("if (open) warn(rest)")).toThrow(
      "`if (open) warn(rest)` is not an expression",
    )
  })

  test("reads names, slots and calls, but not the keys and members it names", () => {
    const { calls, names, passes, slots } = scanOf(
      'cx({ size: tone }, group.size, size, size, Astro.slots.has("icon"))',
    )
    expect(Object.fromEntries(names)).toEqual({
      Astro: 1,
      cx: 1,
      group: 1,
      size: 2,
      tone: 1,
    })
    expect([...calls]).toEqual(["cx"])
    expect([...passes]).toEqual(["size"])
    expect(slots).toEqual(["icon"])
    expect([...scanOf("if (open) {\n  warn(rest)\n}").calls]).toEqual(["warn"])
  })

  test("reads the names nothing in it binds, each in its own scope", () => {
    expect([
      ...freeNamesIn(
        "[size, ...items.map(({ size, id: key }) => [size, key, () => label as Label])]",
      ),
    ]).toEqual(["size", "items", "label"])
    expect([...freeNamesIn("(a) => { const b = a; return b + c }")]).toEqual([
      "c",
    ])
  })

  test("binds the names of every function in it", () => {
    expect([
      ...bindingsIn("(a, { b, c: [d] }) => list.map((e) => { const f = e })"),
    ]).toEqual(["a", "b", "d", "e", "f"])
  })

  test("takes new names, where the old one is read and not where a function binds it again", () => {
    const names = new Map([
      ["label", "labelProp"],
      ["size", "sizeProp"],
    ])
    expect(
      withNames("{ label, size: size.label, [size]: `${label}` }", names),
    ).toBe(
      "{ label: labelProp, size: sizeProp.label, [sizeProp]: `${labelProp}` }",
    )
    expect(
      withNames(
        "[size, list.map((x) => [size, x.map((size) => size)])]",
        names,
      ),
    ).toBe("[sizeProp, list.map((x) => [sizeProp, x.map((size) => size)])]")
    expect(
      withNames(
        "({ size, ...label }: Size) => [size, label, () => size]",
        names,
        new Map([
          ["label", "labelItem"],
          ["size", "sizeItem"],
        ]),
      ),
    ).toBe(
      "({ size: sizeItem, ...labelItem }: Size) => [sizeItem, labelItem, () => sizeItem]",
    )
  })

  test("is nothing as null or undefined, in parentheses too", () => {
    expect(
      ["null", "undefined", "(undefined)", "false", "size"].map((code) =>
        isNothing(expressionOf(code)),
      ),
    ).toEqual([true, true, true, false, false])
  })
})

test.each([
  ['"h2"', ["h2"], false],
  ['href ? "a" : "span"', ["a", "span"], false],
  ['(variant === "inline" ? "span" : "div") as Tag', ["span", "div"], false],
  ['as ?? (href ? "a" : "button")', ["a", "button"], true],
  ['`h${level}` as "h2" | "h3"', ["h2", "h3"], true],
  [
    '[open && "opui-sample", "section"].find(Boolean)',
    ["opui-sample", "section"],
    true,
  ],
  ["as", [], true],
])(
  "the tags %s can be are %j, and it can be another: %s",
  (code, names, open) => {
    expect(tagsIn(code)).toEqual({ names, open })
  },
)

test("a map callback's item is a name, or the fields and rest it takes apart", () => {
  expect(itemBinding("item")).toEqual({ fields: [], name: "item" })
  expect(itemBinding("{ id, label: text, ...rest }")).toEqual({
    fields: [
      { key: "id", local: "id" },
      { key: "label", local: "text" },
    ],
    rest: "rest",
  })
  expect(itemBinding("{ id = 1 }")).toBe(undefined)
  expect(itemBinding("[first]")).toBe(undefined)
})

test("a model type splits into its members at the top level, and arrays are told apart", () => {
  expect(unionMembers("Array<string | number> | string")).toEqual([
    "Array<string | number>",
    "string",
  ])
  expect(
    ["string[]", "Array<string>", "ReadonlyArray<string>"].map(isArrayType),
  ).toEqual([true, true, true])
  expect(isArrayType("string")).toBe(false)
})

describe("a class list", () => {
  test.each([
    ['["ui-sample", className]', false],
    ['[hideLabel ? "ui-sr-only" : "ui-label"]', false],
    ["[`ui-${size}`, className]", false],
    ["[className]", true],
    ['[total && "ui-total", className]', true],
    ['[{ "ui-numeric": numeric }, className]', true],
    ["[color && `ui-${color}`]", true],
    ["$attrs.class", true],
  ])("a class list %s may be empty: %s", (code, empty) => {
    expect(classMayBeEmpty(code)).toBe(empty)
  })

  test("of one entry is that entry, unless cx has to resolve it", () => {
    expect(onlyClass('["ui-sample"]')).toBe('"ui-sample"')
    expect(onlyClass("[className]")).toBe("className")
    expect(onlyClass('["ui-sample", className]')).toBe(undefined)
    expect(onlyClass('[open && "ui-open"]')).toBe(undefined)
    expect(onlyClass("[{ open }]")).toBe(undefined)
    expect(onlyClass("[{ open }]", { object: true })).toBe("{ open }")
  })

  test("is static or text when its one entry always is", () => {
    expect(staticClass('["ui-sample"]')).toBe("ui-sample")
    expect(staticClass("[`ui-${size}`]")).toBe(undefined)
    expect(classText("[`ui-${size}`]")).toBe("`ui-${size}`")
    expect(classText('[open && "ui-open"]')).toBe(undefined)
  })

  test("loses the entry of a name, and tells whether it had one", () => {
    expect(withoutClassEntry('["ui-sample", className]', "className")).toEqual({
      code: '["ui-sample"]',
      dropped: true,
    })
    expect(withoutClassEntry("className", "className")).toEqual({
      code: undefined,
      dropped: true,
    })
    expect(withoutClassEntry('["ui-sample"]', "className")).toEqual({
      code: '["ui-sample"]',
      dropped: false,
    })
  })
})
