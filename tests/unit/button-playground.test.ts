import { expect, test } from "vitest"
import { Button } from "../../packages/opui/astro/index"
import api from "../../src/component-api/button/api"
import type { ComponentApi } from "../../src/component-api/types"
import {
  buttonClass,
  type ButtonState,
  cleanLabel,
  NARROW,
  OPTIONS,
  snippet,
  snippetText,
  START,
  WIDE,
} from "../../src/components/Playground/button-playground"
import { FRAMEWORK_IDS, type FrameworkId } from "../../src/utils/framework"
import { normalize } from "./normalize"
import { render, renderNunjucks } from "./renderers"

const SVG = '<svg aria-hidden="true"><!-- --></svg>'

const STATES = OPTIONS.variant.flatMap((variant) =>
  OPTIONS.color.flatMap((color) =>
    OPTIONS.size.flatMap((size) =>
      OPTIONS.icon.flatMap((icon) =>
        [false, true].flatMap((round) =>
          [false, true].map((disabled): ButtonState => ({
            color,
            disabled,
            icon,
            label: "Save",
            round,
            size,
            variant,
          })),
        ),
      ),
    ),
  ),
)

const textOf = (
  state: ButtonState,
  framework: FrameworkId,
  width: number = NARROW,
) => snippetText(snippet(state, framework, width))

const valuesOf = (prop: string) => {
  const { options }: ComponentApi = api
  return Object.keys(options.find((entry) => entry.prop === prop)?.values ?? {})
}

test("offers every color, size and variant of the Button API", () => {
  expect(OPTIONS.color.filter((color) => color !== "none").toSorted()).toEqual(
    valuesOf("color").toSorted(),
  )
  expect(OPTIONS.size.toSorted()).toEqual(valuesOf("size").toSorted())
  expect(OPTIONS.variant.toSorted()).toEqual(valuesOf("variant").toSorted())
})

const contentOf = ({ icon, label }: ButtonState) => {
  const text = `<span class="ui-text">${label}</span>`
  return {
    end: `${text}${SVG}`,
    none: label,
    only: SVG,
    start: `${SVG}${text}`,
  }[icon]
}

const squash = (html: string) =>
  normalize(html.replace(/>\s+/g, ">").replace(/\s+</g, "<"))

test.each(OPTIONS.variant)(
  "the HTML and Nunjucks code of a %s Button render what the Astro component renders",
  async (variant) => {
    for (const state of STATES.filter((entry) => entry.variant === variant)) {
      const rendered = squash(
        await render.astro(
          Button,
          {
            "aria-label": state.icon === "only" ? state.label : undefined,
            color: state.color === "none" ? undefined : state.color,
            disabled: state.disabled,
            round: state.round,
            size: state.size,
            variant: state.variant,
          },
          { default: contentOf(state) },
        ),
      )
      for (const width of [NARROW, WIDE]) {
        expect(squash(textOf(state, "html", width))).toBe(rendered)
        expect(
          squash(renderNunjucks(textOf(state, "nunjucks", width)).trim()),
        ).toBe(rendered)
      }
    }
  },
)

const elementOf = (code: string) =>
  code
    .slice(code.indexOf("<Button"))
    .replace(/<\/template>$/, "")
    .replace("className", "class")
    .replace("{/* */}", "<!-- -->")
    .replace(/\s+/g, " ")
    .trim()

test("the component frameworks share one element", () => {
  for (const state of STATES) {
    const astro = elementOf(textOf(state, "astro"))
    for (const framework of ["react", "solid", "svelte", "vue"] as const) {
      expect(elementOf(textOf(state, framework))).toBe(astro)
    }
  }
})

test("writes only the props that differ from their defaults", () => {
  expect(textOf(START, "react")).toMatchInlineSnapshot(`
    "import { Button } from "opui-css/react"

    <Button
      color="primary"
      variant="filled"
    >
      Save
    </Button>"
  `)
  expect(textOf(START, "react", WIDE)).toMatchInlineSnapshot(`
    "import { Button } from "opui-css/react"

    <Button color="primary" variant="filled">Save</Button>"
  `)
  const plain = { ...START, color: "none", variant: "transparent" } as const
  expect(textOf(plain, "html")).toBe(
    '<button class="ui-button" type="button">\n  Save\n</button>',
  )
  expect(buttonClass(plain)).toBe("ui-button")
})

test("has code for every framework", () => {
  for (const framework of FRAMEWORK_IDS) {
    expect(textOf(START, framework)).toContain("Save")
  }
})

test("keeps markup and template syntax out of the label", () => {
  expect(cleanLabel('<b>{x}"%&')).toBe("bx")
  expect(cleanLabel("  Save draft ")).toBe("Save draft")
  expect(cleanLabel(" ")).toBe(START.label)
})
