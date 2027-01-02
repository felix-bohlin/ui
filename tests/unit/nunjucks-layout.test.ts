import nunjucks from "nunjucks"
import { describe, expect, test } from "vitest"
import {
  glue,
  layout,
  LIMIT,
  unmarked,
} from "../../scripts/component-nunjucks-layout.ts"
import { configure } from "../../packages/opui/nunjucks/index"

describe("the layout", () => {
  const env = configure(new nunjucks.Environment(null, { autoescape: true }))
  const render = (template: string) =>
    env.renderString(template, { a: "A", b: "", c: "C" })

  test("a long line breaks only where a template tag makes the whitespace free", () => {
    const parts = Array.from(
      { length: 8 },
      (_, index) =>
        `{% if a %}<span class="item-${index}">{{ a }}</span>{% endif %}`,
    )
    const template = `  <p>${parts.reduce((written, part) => glue(written, part, 2))}</p>`
    const laid = String(layout(template))
    expect(laid.split("\n").length).toBeGreaterThan(1)
    expect(laid.split("\n").every((line) => line.length <= LIMIT)).toBe(true)
    expect(render(laid)).toBe(render(unmarked(template)))
  })

  test("a long line with no template tag breaks inside an end tag that hugs the next tag", () => {
    const first = `<b>${"x".repeat(50)}</b>`
    const second = `<i>${"y".repeat(50)}</i>`
    expect(layout(`  ${glue(first, second, 1)}`)).toBe(
      `  <b>${"x".repeat(50)}</b\n  >${second}`,
    )
    expect(layout(`  ${glue("<b>x</b>", "<i>y</i>", 1)}`)).toBe(
      "  <b>x</b><i>y</i>",
    )
  })

  test("text that ends in }} never takes a break after it", () => {
    const template = `  <p>${glue("x}}".repeat(40), "y".repeat(40), 2)}</p>`
    expect(String(layout(template))).toBe(template)
  })

  test("a long line breaks between tags first, then inside a tag at its operators or outermost brackets, and renders the same", () => {
    const template = [
      `  <p class="x{% if a and a != 'b' %} ui-${"y".repeat(60)}-{{ a }}{% endif %}">{% set list = [${Array.from({ length: 8 }, (_, index) => `"item-${index}"`).join(", ")}] %}{{ list | join(" ") }}</p>`,
      `  {{- { title: (a ~ "${"z".repeat(50)}") if c else (b or "${"w".repeat(50)}"), lang: c } | opuiAttributes }}`,
    ].join("\n")
    const laid = String(layout(template))
    expect(template.split("\n").some((line) => line.length > LIMIT)).toBe(true)
    expect(laid.split("\n").filter((line) => line.length > LIMIT)).toEqual([])
    expect(laid).toMatch(/\{%- set list = \[\n +"item-0",\n/)
    expect(laid).toMatch(/\n +if c\n +else \(b or/)
    expect(render(laid)).toBe(render(template))
  })

  test("a long line keeps an attribute value whole when another break fits", () => {
    const template = `  <input title="{{ a }}"${' data-x="1"'.repeat(6)}{% if c %} hidden{% endif %}${' data-y="2"'.repeat(3)}>`
    const laid = String(layout(template))
    expect(template.length).toBeGreaterThan(LIMIT)
    expect(laid).toContain('title="{{ a }}"')
    expect(laid.split("\n")[1].trimStart()).toMatch(/^\{%- if c %\}/)
    expect(render(laid)).toBe(render(template))
  })

  test("a test in an attribute wraps at its operators before an end tag goes on a line of its own", () => {
    const template = `<div class="x\n  {%- if a and b and c != 'something long enough to wrap the line of this attribute' %} y-{{ a }}{% endif %}">`
    const laid = String(layout(template))
    expect(template.split("\n")[1].length).toBeGreaterThan(LIMIT)
    expect(laid).toContain(" y-{{ a }}{% endif %}")
    expect(laid).not.toMatch(/\n\s*\{%- endif %\}/)
    expect(render(laid)).toBe(render(template))
  })

  test("a long tag expression wraps at its top-level operators", () => {
    const expression = Array.from({ length: 12 }, (_, index) =>
      index % 2 ? "a and c" : "b or a",
    ).join(" or ")
    const tag = `  {%- set label = ${expression} -%}`
    const laid = String(layout(tag))
    expect(tag.length).toBeGreaterThan(LIMIT)
    expect(laid.split("\n").length).toBeGreaterThan(1)
    expect(render(`${laid}{{ label }}`)).toBe(render(`${tag}{{ label }}`))
  })
})
