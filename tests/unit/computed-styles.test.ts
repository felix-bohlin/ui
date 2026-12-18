import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, test } from "vitest"
import {
  MODES,
  OVERLAY_POPOVERS,
  PROPERTIES,
  confirmed,
  diffStyles,
  jsonLines,
  modeName,
  pageHtml,
  pagesOf,
  stressCss,
  summarize,
  themesOf,
  toasterModule,
} from "../../scripts/computed-styles.mjs"

const root = path.resolve(import.meta.dirname, "../..")

describe("diffStyles", () => {
  test("reports nothing for the same styles", () => {
    const styles = { html: { color: "oklch(0 0 0)" } }
    expect(diffStyles(styles, structuredClone(styles))).toEqual([])
  })

  test("reports each changed property and each element only one side has, sorted", () => {
    expect(
      diffStyles(
        {
          "a:1": { color: "red", "font-size": "16px" },
          "b:1": { color: "red" },
        },
        {
          "a:1": { color: "blue", "font-size": "16px" },
          "c:1": { color: "red" },
        },
      ),
    ).toEqual([
      { after: "blue", before: "red", element: "a:1", property: "color" },
      {
        after: "missing",
        before: "present",
        element: "b:1",
        property: "element",
      },
      {
        after: "present",
        before: "missing",
        element: "c:1",
        property: "element",
      },
    ])
  })
})

describe("confirmed", () => {
  test("keeps only the differences a second measurement repeats", () => {
    const stable = {
      after: "2px",
      before: "1px",
      element: "a:1",
      property: "outline-offset",
    }
    const flaky = {
      after: "256px",
      before: "0px",
      element: "div:1",
      property: "margin-inline-start",
    }
    expect(confirmed([flaky, stable], [stable])).toEqual([stable])
    expect(confirmed([stable], [])).toEqual([])
  })
})

describe("summarize", () => {
  const difference = {
    after: "2px",
    before: "1px",
    element: "tabs/Basics > div:1",
    property: "outline-offset",
  }
  const results = [
    {
      differences: [difference],
      mode: "light",
      page: "examples/tabs",
      theme: "brutalist",
    },
    {
      differences: [difference],
      mode: "dark",
      page: "examples/tabs",
      theme: "material",
    },
    { differences: [], mode: "light", page: "examples/tabs", theme: "default" },
  ]

  test("flags a theme with differences that isn't expected", () => {
    const { text, unexpected } = summarize(results, { expect: ["brutalist"] })
    expect(unexpected).toEqual(["material"])
    expect(text).toContain("brutalist: 1 differences (expected)")
    expect(text).toContain("default: 0 differences")
    expect(text).toContain(
      "dark examples/tabs tabs/Basics > div:1 outline-offset: 1px -> 2px",
    )
  })

  test("flags nothing when every changed theme is expected", () => {
    expect(
      summarize(results, { expect: ["brutalist", "material"] }).unexpected,
    ).toEqual([])
  })
})

describe("jsonLines", () => {
  test("writes one difference per line with its theme, mode and page", () => {
    const difference = {
      after: "2px",
      before: "1px",
      element: "tabs/Basics > div:1",
      property: "outline-offset",
    }
    const lines = [
      ...jsonLines([
        {
          differences: [difference, { ...difference, property: "color" }],
          mode: "dark",
          page: "examples/tabs",
          theme: "material",
        },
        {
          differences: [],
          mode: "light",
          page: "stress/forms",
          theme: "material",
        },
      ]),
    ]
    expect(lines).toHaveLength(2)
    expect(lines.every((line) => line.endsWith("\n"))).toBe(true)
    expect(JSON.parse(lines[0])).toEqual({
      ...difference,
      mode: "dark",
      page: "examples/tabs",
      theme: "material",
    })
  })
})

describe("the pages and themes it renders", () => {
  test("every stress page, component and block, named in ascending order", () => {
    const names = pagesOf(root).map((page) => page.name)
    expect(names).toContain("stress/forms")
    expect(names).toContain("examples/tabs")
    expect(names).toContain("blocks/account-settings")
    for (const prefix of ["stress/", "examples/", "blocks/"]) {
      const group = names.filter((name) => name.startsWith(prefix))
      expect(group).toEqual(group.toSorted((a, b) => a.localeCompare(b)))
    }
  })

  test("each example sits in a section named after it", () => {
    const tabs = pagesOf(root).find((page) => page.name === "examples/tabs")
    expect(tabs?.body).toContain('<section data-example="tabs/Basics">')
  })

  test("the default theme first, then every example theme in ascending order", () => {
    const themes = themesOf(root)
    expect(themes[0]).toBe("default")
    expect(themes).toContain("brutalist")
    expect(themes.slice(1)).toEqual(themes.slice(1).toSorted())
  })

  test("a page links the theme only when it isn't the default, and stops motion", () => {
    const html = (theme: string) =>
      pageHtml({ body: "<p>Text</p>", pageCss: "", root, theme })
    expect(html("default")).not.toContain("/themes/")
    expect(html("material")).toContain("/packages/opui/themes/material.css")
    expect(html("material")).toContain("transition-duration: 0s !important")
  })

  test("the stress pages keep their own layout styles", () => {
    expect(stressCss(root)).toContain(".stress-row")
  })

  test("light and dark at normal and more contrast", () => {
    expect(MODES.map(modeName)).toEqual([
      "light",
      "dark",
      "light more contrast",
      "dark more contrast",
    ])
  })

  test("the properties are listed in ascending order", () => {
    expect(PROPERTIES).toEqual(PROPERTIES.toSorted())
  })
})

describe("the overlays it opens", () => {
  test("every popover but a tooltip, which only opens on interest", () => {
    const selected = (popover: string) =>
      OVERLAY_POPOVERS.startsWith("[popover]") &&
      !OVERLAY_POPOVERS.includes(`[popover="${popover}"]`)
    expect(["auto", "manual"].map(selected)).toEqual([true, true])
    expect(selected("hint")).toBe(false)
  })

  test("the toasts come from the toaster element of this checkout", () => {
    expect(readFileSync(fileURLToPath(toasterModule(root)), "utf8")).toContain(
      'customElements.define("opui-toaster", ToasterElement)',
    )
  })
})
