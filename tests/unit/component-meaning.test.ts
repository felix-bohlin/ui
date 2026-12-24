import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { compileComponent } from "../../scripts/build-components.ts"
import { meaningOf } from "../../scripts/component-meaning.ts"

const FILE = "packages/opui/components/Sample/Sample.astro"

const ITEM = {
  frontmatter: `import { isSelected } from "../ToggleGroup/selection"
import { warnGroupedChecked } from "../dev"
import { tabsContext } from "../Tabs/context.astro"

const { checked, class: className, value, ...rest } = Astro.props

const parent = tabsContext.get()
const grouped = isSelected(parent?.value, value)

warnGroupedChecked("Sample", grouped, checked, "Tabs")
`,
  markup:
    '<input checked={grouped ?? checked} class:list={["ui-sample", className]} type="radio" value={value} {...rest} />',
}

const sample = ({ frontmatter, markup }: typeof ITEM) =>
  `---
import type { Props } from "./types.astro"
${frontmatter}---

${markup}
`

const read = (frontmatter = ITEM.frontmatter, markup = ITEM.markup) =>
  meaningOf(sample({ frontmatter, markup }), FILE)

test("the meaning of a component on disk is read once for its ports and its Nunjucks macro", async () => {
  const file = "packages/opui/components/Button/Button.astro"
  const source = readFileSync(file, "utf8")
  const meaning = meaningOf(source, file)
  expect(meaningOf(source, file)).toBe(meaning)
  expect(meaningOf(source, file, { api: undefined })).not.toBe(meaning)
  const { component } = await compileComponent(source, file)
  expect(component.tree).toBe((await meaning).tree)
})

describe("a group item", () => {
  test("is an input checked by a const that compares its value with the group's", async () => {
    const { item, warnings } = await read()
    expect(item).toMatchObject({
      checked: "checked",
      checkedCode: "grouped ?? checked",
      defaultGrouped: "isSelected(parent?.defaultValue, value)",
      group: "Tabs",
      grouped: "grouped",
      parent: "parent",
      value: "value",
    })
    expect(warnings).toEqual([])
  })

  test("is known by what it imports, whatever the file calls it", async () => {
    const renamed = await read(
      ITEM.frontmatter
        .replace("{ isSelected }", "{ isSelected as holds }")
        .replace("isSelected(", "holds(")
        .replace("{ warnGroupedChecked }", "{ warnGroupedChecked as warn }")
        .replace("warnGroupedChecked(", "warn("),
    )
    expect(renamed.item).toMatchObject({
      defaultGrouped: "holds(parent?.defaultValue, value)",
      grouped: "grouped",
    })
    expect(renamed.warnings).toEqual([])
  })

  test("keeps the warnings that aren't about its group, also behind an if", async () => {
    const { warnings } = await read(
      `${ITEM.frontmatter.replace(
        /warnGroupedChecked\(.*\n/,
        'if (checked) {\n  warnGroupedChecked("Sample", grouped, checked, "Tabs")\n}\nif (value) {\n  warnUnnamed("Sample", rest)\n}\n',
      )}`.replace(
        "{ warnGroupedChecked }",
        "{ warnGroupedChecked, warnUnnamed }",
      ),
    )
    expect(warnings.map(({ shape }) => [...shape.calls])).toEqual([
      ["warnUnnamed"],
    ])
  })

  test("isn't a component that only reads something else of the group", async () => {
    const label = await read(
      `import { tabsContext } from "../Tabs/context.astro"

const { class: className, ...rest } = Astro.props

const parent = tabsContext.get()
`,
      '<label class:list={["ui-sample", className]} data-id={parent?.tabId} {...rest} />',
    )
    expect(label.item).toBe(undefined)
  })

  test.each([
    ["parent!.value", "parent!.value"],
    ['parent?.["value"]', 'parent?.["value"]'],
    ["parent", "parent"],
  ])(
    "is refused when it reads the group as %s, whose defaultValue the compiler couldn't find",
    async (value, shown) => {
      await expect(
        read(ITEM.frontmatter.replace("parent?.value", value)),
      ).rejects.toMatchObject({
        code: "BC112",
        line: 10,
        message: expect.stringContaining(
          `the group read as \`${shown}\` in \`grouped\``,
        ),
      })
    },
  )

  test.each([
    [
      "compared without isSelected",
      ITEM.frontmatter.replace(
        "isSelected(parent?.value, value)",
        "parent?.value === value",
      ),
      ITEM.markup,
    ],
    [
      "compared with a function of the same name from another module",
      ITEM.frontmatter.replace("../ToggleGroup/selection", "./selection"),
      ITEM.markup,
    ],
    [
      "compared in the markup",
      ITEM.frontmatter
        .replace(/const grouped.*\n/, "")
        .replace(/warn.*Tabs"\)\n/, ""),
      ITEM.markup.replace("grouped", "isSelected(parent?.value, value)"),
    ],
    [
      "on an input the rest isn't spread on",
      ITEM.frontmatter,
      `<label {...rest}>${ITEM.markup.replace(" {...rest}", "")}</label>`,
    ],
  ])(
    "is refused with its group's value %s, instead of compiled as a plain input",
    async (_, frontmatter, markup) => {
      await expect(read(frontmatter, markup)).rejects.toMatchObject({
        code: "BC112",
        message: expect.stringContaining(
          "an input whose checked state the compiler can't tie to `parent`, the group it reads",
        ),
      })
    },
  )
})
