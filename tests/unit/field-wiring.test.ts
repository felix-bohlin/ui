import { globSync, readFileSync } from "node:fs"
import { describe, expect, expectTypeOf, test } from "vitest"

import { checkHtml as implemented } from "../../packages/opui/bin/check-html.mjs"
import { checkHtml } from "../../packages/opui/bin/check.mjs"

const ROOTS = ["ui-field", "ui-one-time-code"]

const wiringProblems = (html: string) =>
  checkHtml(html).problems.map(({ message }) => message)

const FILES = globSync("src/{blocks,component-examples}/*/*.html").toSorted()

describe("every field in the HTML examples and blocks points at the control you write", () => {
  test("covers the files with a text field", () => {
    expect(
      FILES.filter((file) =>
        ROOTS.some((root) => readFileSync(file, "utf8").includes(root)),
      ).length,
    ).toBeGreaterThan(20)
  })

  test.each(FILES)("%s", (file) => {
    expect(wiringProblems(readFileSync(file, "utf8"))).toEqual([])
  })

  test("a sample the check must flag: a part the input doesn't point at, a wrong part id and a label pointing elsewhere", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="y">Name</label><span class="ui-field-container"><input id="x" aria-describedby="x-end-text"><span class="ui-end" id="z">kg</span></span><span class="ui-start-text" id="x-start-text">Hint</span><span class="ui-end-text" id="x-end-text">Error</span></div>',
      ),
    ).toEqual([
      '#x: the label\'s for is "y", not "x"',
      '#x: .ui-end has the id "z", not "x-end"',
      '#x: aria-describedby should list "x-start-text x-end x-end-text", not "x-end-text"',
    ])
  })

  test("a sample the check must flag: no input in the field", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><span class="ui-field-container"><span><input id="x"></span></span></div>',
      ),
    ).toEqual([
      ".ui-field: no <input>, <select> or <textarea> with an id directly in .ui-field-container",
    ])
  })

  test("start and end parts that only hold step buttons stay out of the description", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Quantity</label><span class="ui-field-container"><span class="ui-start" id="x-start"><opui-step-button><button command="--step-down" commandfor="x"></button></opui-step-button></span><input id="x" type="number"><span class="ui-end" id="x-end"><opui-step-button><button command="--step-up" commandfor="x"></button></opui-step-button></span></span></div>',
      ),
    ).toEqual([])
  })

  test("an end text that only holds the value output stays out of the description", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Hue</label><span class="ui-field-container"><input id="x" type="range"></span><span class="ui-end-text" id="x-end-text"><output for="x">250</output></span></div>',
      ),
    ).toEqual([])
  })

  test("an end part that only holds a button stays out of the description", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Reply</label><span class="ui-field-container"><textarea id="x"></textarea><span class="ui-end" id="x-end"><button class="ui-button" type="submit">Send</button></span></span></div>',
      ),
    ).toEqual([])
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Password</label><span class="ui-field-container"><input aria-describedby="x-end" id="x" type="password"><span class="ui-end" id="x-end"><button class="ui-button" type="button">Show password</button></span></span></div>',
      ),
    ).toEqual([
      '#x: aria-describedby should list nothing, not "x-end", since .ui-end has nothing to read, like a lone button or a hidden icon',
    ])
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Price</label><span class="ui-field-container"><input id="x"><span class="ui-end" id="x-end">EUR</span></span></div>',
      ),
    ).toEqual(['#x: aria-describedby should list "x-end", not nothing'])
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Price</label><span class="ui-field-container"><input id="x"><span class="ui-end" id="x-end">EUR<button class="ui-button" type="button">Convert</button></span></span></div>',
      ),
    ).toEqual(['#x: aria-describedby should list "x-end", not nothing'])
  })

  test("a part that only holds a hidden icon stays out of the description", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Search</label><span class="ui-field-container"><span class="ui-start" id="x-start"><svg aria-hidden="true"><path d="M0 0"></path></svg></span><input aria-describedby="x-start" id="x"></span></div>',
      ),
    ).toEqual([
      '#x: aria-describedby should list nothing, not "x-start", since .ui-start has nothing to read, like a lone button or a hidden icon',
    ])
  })

  test("a sample the check must flag: a step button that acts on another control", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Quantity</label><span class="ui-field-container"><span class="ui-start" id="x-start"><opui-step-button><button command="--step-down" commandfor="y"></button></opui-step-button></span><input id="x" type="number"></span></div>',
      ),
    ).toEqual([
      '#x: the <opui-step-button> button\'s commandfor is "y", not "x"',
    ])
  })

  test("counts the fields and gives each problem the line its field starts on", () => {
    expect(
      checkHtml(
        '<!doctype html>\n<p>Order</p>\n<div class="ui-field"><label class="ui-label" for="y">Name</label><span class="ui-field-container"><input id="x"></span></div>',
      ),
    ).toEqual({
      fields: 1,
      problems: [{ line: 3, message: '#x: the label\'s for is "y", not "x"' }],
    })
  })

  test("an end part that only holds a password toggle stays out of the description", () => {
    expect(
      wiringProblems(
        '<div class="ui-field"><label class="ui-label" for="x">Password</label><span class="ui-field-container"><input id="x" type="password"><span class="ui-end" id="x-end"><opui-password-toggle><button command="--toggle-password" commandfor="x"></button></opui-password-toggle></span></span></div>',
      ),
    ).toEqual([])
  })
})

describe("a button with an icon keeps its text in an element", () => {
  test("a sample the check must flag: bare text beside a lone icon, which takes the icon-only shape", () => {
    expect(
      checkHtml(
        '<p>Items</p>\n<a class="ui-button ui-tonal" href="/new"><svg aria-hidden="true"></svg>\n  New item\n</a>',
      ).problems,
    ).toEqual([
      {
        line: 2,
        message:
          '.ui-button: "New item" is bare text beside its only element, an <svg>, so the button takes the icon-only shape without padding. Put the text in a <span class="ui-text">.',
      },
    ])
  })

  test("a sample the check must flag: bare text beside a lone aria-hidden element in a button with a label", () => {
    expect(
      checkHtml(
        '<button class="ui-button" aria-label="Close dialog"><span aria-hidden="true">✕</span> Close</button>\n<button class="ui-button"><span aria-hidden="true">✕</span> Close</button>\n<button class="ui-button" aria-label="Close"><span aria-hidden="true">✕</span></button>',
      ).problems,
    ).toEqual([
      {
        line: 1,
        message:
          '.ui-button: "Close" is bare text beside its only element, a <span aria-hidden="true">, so the button takes the icon-only shape without padding. Put the text in a <span class="ui-text">.',
      },
    ])
  })

  test("an icon with its text in an element, an icon alone and text alone pass", () => {
    expect(
      wiringProblems(
        '<button class="ui-button"><svg aria-hidden="true"></svg><span class="ui-text">New item</span></button><button class="ui-button" aria-label="New item"><svg aria-hidden="true"></svg>\n</button><button class="ui-button">New item</button><button class="ui-button"><svg aria-hidden="true"></svg>New<kbd>N</kbd></button>',
      ),
    ).toEqual([])
  })
})

test("check.d.mts declares checkHtml as check-html.mjs types it", () => {
  expectTypeOf(implemented).toEqualTypeOf<typeof checkHtml>()
})
