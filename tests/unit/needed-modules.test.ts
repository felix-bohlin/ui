import { globSync, readdirSync, readFileSync } from "node:fs"
import { selectAll } from "hast-util-select"
import rehypeParse from "rehype-parse"
import { unified } from "unified"
import { describe, expect, test } from "vitest"
import { neededModules } from "../../packages/opui/bin/needed-modules.mjs"

const ELEMENTS = "packages/opui/elements"

const files = readdirSync(ELEMENTS)
  .filter((file) => file.endsWith(".js"))
  .toSorted()

const sourceOf = (file: string) => readFileSync(`${ELEMENTS}/${file}`, "utf8")

const tagsIn = (source: string) =>
  [...source.matchAll(/customElements\.define\("([^"]+)"/g)].map(
    ([, tag]) => tag,
  )

const HOOKS = [
  { constant: "MARKED", file: "checkbox.js" },
  { constant: "DRAWER", file: "close-on-navigate.js" },
  {
    also: ':not([closedby="none" i])',
    constant: "DRAWER",
    file: "drawer-swipe.js",
  },
  { constant: "ITEM", file: "menu.js" },
  { constant: "SUBMENU", file: "menu.js" },
]

const constantIn = (source: string, name: string) => {
  const selector = source.match(
    new RegExp(`^const ${name} =\\s+(["'])(.+)\\1$`, "m"),
  )?.[2]
  if (!selector) throw new Error(`no const ${name} with a selector`)
  return selector.replace("[open]", "")
}

const selectors = new Map(
  files.map((file) => [
    file,
    [
      ...tagsIn(sourceOf(file)),
      ...HOOKS.filter((hook) => hook.file === file).map(
        ({ also = "", constant }) =>
          `${constantIn(sourceOf(file), constant)}${also}`,
      ),
    ].join(", "),
  ]),
)

const parser = unified().use(rehypeParse, { fragment: true })

type Tree = ReturnType<typeof parser.parse>

const treesIn = (tree: Tree): Tree[] => [
  tree,
  ...selectAll("template", tree).flatMap(({ content }) =>
    content ? treesIn(content) : [],
  ),
]

const modulesOf = (html: string) =>
  neededModules(html).map(({ module }) => module)

const disagreements = (
  pages: { html: string; name: string }[],
  runtime: Map<string, string>,
) =>
  pages.flatMap(({ html, name }) => {
    const trees = treesIn(parser.parse(html))
    const acted = [...runtime]
      .filter(([, selector]) =>
        trees.some((tree) => selectAll(selector, tree).length),
      )
      .map(([file]) => `opui-css/elements/${file}`)
    const needed = modulesOf(html)
    return [
      ...acted
        .filter((module) => !needed.includes(module))
        .map((module) => `${name}: neededModules leaves out ${module}`),
      ...needed
        .filter((module) => !acted.includes(module))
        .map(
          (module) =>
            `${name}: neededModules names ${module}, which does nothing there`,
        ),
    ]
  })

const NEEDED: Record<string, string[]> = {
  "callout.js": ["<opui-callout></opui-callout>"],
  "character-count.js": ["<opui-character-count></opui-character-count>"],
  "checkbox.js": ['<input data-indeterminate type="checkbox">'],
  "close-on-navigate.js": [
    '<dialog class="ui-drawer" data-close-on-navigate></dialog>',
  ],
  "combobox.js": ["<opui-combobox></opui-combobox>"],
  "copy.js": [
    "<opui-copy></opui-copy>",
    "<!doctype html><title>Page</title><body><opui-copy></opui-copy></body>",
    "<template><opui-copy></opui-copy></template>",
  ],
  "drawer-swipe.js": [
    '<dialog class="ui-drawer ui-block-end"></dialog>',
    '<dialog class="ui-block-start ui-drawer" closedby="any"></dialog>',
  ],
  "file-upload.js": ["<opui-file-upload></opui-file-upload>"],
  "menu.js": [
    '<menu class="ui-menu" popover><li><a href="/help/">Help</a></li></menu>',
    '<menu class="ui-menu" popover><li><button form="a" type="submit">Delete</button></li></menu>',
    '<menu class="ui-menu" popover><li><button type="reset">Clear</button></li></menu>',
    '<menu class="ui-menu" popover><li><button type="button">Export</button><menu class="ui-menu" popover></menu></li></menu>',
  ],
  "password-toggle.js": ["<opui-password-toggle></opui-password-toggle>"],
  "reactions.js": ["<opui-reactions></opui-reactions>"],
  "select-all.js": ["<opui-select-all></opui-select-all>"],
  "sortable-table.js": ["<opui-sortable-table></opui-sortable-table>"],
  "step-button.js": ["<opui-step-button></opui-step-button>"],
  "toaster.js": ["<opui-toaster></opui-toaster>"],
}

const NOT_NEEDED = [
  "<code>opui-copy data-indeterminate</code>",
  '<dialog class="ui-block-end"></dialog>',
  '<dialog class="ui-dialog" data-close-on-navigate></dialog>',
  '<dialog class="ui-drawer"></dialog>',
  '<dialog class="ui-drawer ui-block-end" closedby="none"></dialog>',
  '<div class="ui-drawer ui-block-end" data-close-on-navigate></div>',
  '<div data-indeterminate type="checkbox"></div>',
  '<input data-indeterminate type="radio">',
  '<menu class="ui-menu"><li><a>Help</a></li></menu>',
  '<menu class="ui-menu"><li><a data-keep-open href="/help/">Help</a></li></menu>',
  '<menu class="ui-menu"><li><button>Rename</button></li></menu>',
  '<menu class="ui-menu"><li><button type="button">Edit</button></li></menu>',
  '<menu class="ui-menu"><li><menu class="ui-menu"></menu></li></menu>',
  '<menu class="ui-menu"><li><span><a href="/help/">Help</a></span></li></menu>',
  "<my-element></my-element>",
  '<ul class="ui-list"><li><a href="/help/">Help</a></li></ul>',
]

const samples = [...Object.values(NEEDED).flat(), ...NOT_NEEDED].map(
  (html) => ({ html, name: html }),
)

describe("neededModules", () => {
  test("names every script in elements/ for the markup it acts on", () => {
    expect(
      Object.keys(NEEDED),
      "a script in packages/opui/elements has a sample here, and one that defines no custom element a rule in HOOKS in packages/opui/bin/needed-modules.mjs",
    ).toEqual(files)
    for (const [file, pages] of Object.entries(NEEDED)) {
      for (const html of pages) {
        expect(modulesOf(html), html).toEqual([`opui-css/elements/${file}`])
      }
    }
  })

  test.each(NOT_NEEDED)("names nothing for %s", (html) => {
    expect(neededModules(html)).toEqual([])
  })

  test("names each script once, sorted, with the markup that needs it", () => {
    expect(
      neededModules(
        '<opui-select-all><input data-indeterminate type="checkbox"></opui-select-all><opui-copy></opui-copy><opui-copy></opui-copy>',
      ),
    ).toEqual([
      {
        because: "a checkbox with data-indeterminate",
        module: "opui-css/elements/checkbox.js",
      },
      { because: "<opui-copy>", module: "opui-css/elements/copy.js" },
      {
        because: "<opui-select-all>",
        module: "opui-css/elements/select-all.js",
      },
    ])
  })
})

describe("the scripts' own selectors", () => {
  test("every script has one", () => {
    expect(files.filter((file) => !selectors.get(file))).toEqual([])
  })

  test("match the markup neededModules names each script for", () => {
    const pages = globSync("src/{blocks,component-examples}/*/*.html")
      .toSorted()
      .map((name) => ({ html: readFileSync(name, "utf8"), name }))
    expect(pages.length).toBeGreaterThan(0)
    expect(disagreements([...pages, ...samples], selectors)).toEqual([])
  })

  test("a sample the comparison must flag: a script that acts on more markup, and one that acts on less", () => {
    expect(
      disagreements(
        samples,
        new Map([
          ...selectors,
          ["checkbox.js", "input[data-indeterminate]"],
          ["drawer-swipe.js", "dialog.ui-drawer.ui-block-end"],
        ]),
      ),
    ).toEqual([
      '<dialog class="ui-block-start ui-drawer" closedby="any"></dialog>: neededModules names opui-css/elements/drawer-swipe.js, which does nothing there',
      '<dialog class="ui-drawer ui-block-end" closedby="none"></dialog>: neededModules leaves out opui-css/elements/drawer-swipe.js',
      '<input data-indeterminate type="radio">: neededModules leaves out opui-css/elements/checkbox.js',
    ])
  })
})
