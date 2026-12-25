import stylelint from "stylelint"
import { expect, test } from "vitest"
import {
  needsOf,
  outsideForgiving,
} from "../../scripts/stylelint-selector-list-support.mjs"

const lint = async (code: string, file = "components/button.css") => {
  const {
    results: [result],
  } = await stylelint.lint({
    code,
    codeFilename: `packages/opui/css/${file}`,
    configFile: "stylelint.config.mjs",
  })
  return result.warnings.map((warning) => warning.rule).toSorted()
}

const block = (body: string) => `:where(.ui-button) {\n${body}\n}\n`

test.each([
  ["declaration-no-important", block("color: CanvasText !important;")],
  ["opui/disabled-pseudo", block("&[disabled] { opacity: 0.5; }")],
  [
    "opui/disabled-pseudo",
    block('&:has([disabled], [aria-disabled="true"]) { opacity: 0.5; }'),
  ],
  ["opui/focus-visible", block("&:focus { outline: 0; }")],
  ["opui/hover-media", block("&:hover { color: CanvasText; }")],
  ["opui/motion-duration", block("transition: opacity 0.2s;")],
  ["opui/motion-duration", block("transition: opacity var(--ui-duration);")],
  [
    "opui/motion-duration",
    block("transition: opacity var(--_duration), color var(--ui-duration);"),
  ],
  ["opui/motion-duration", block("--_duration: var(--ui-duration);")],
  [
    "opui/nth-child-has",
    block(
      "& > :nth-child(n + 2 of :is(a, b:not(:has(> i)))) { color: CanvasText; }",
    ),
  ],
  [
    "opui/nth-child-has",
    block("& > :nth-last-child(1 of :has(> i)) { color: CanvasText; }"),
  ],
  [
    "opui/selector-list-support",
    ":where(.ui-list),\n:where(select)::picker(select) { color: CanvasText; }\n",
  ],
  [
    "opui/selector-list-support",
    block(
      "&::-moz-range-track, &::-webkit-slider-runnable-track { color: CanvasText; }",
    ),
  ],
  ["opui/state-classes", block("&.ui-button.ui-open { color: CanvasText; }")],
  ["opui/unused-classes", block("& .ui-no-such-part { color: CanvasText; }")],
  [
    "opui/unused-classes",
    "@scope (.ui-no-such-part) {\n  :scope { color: CanvasText; }\n}\n",
  ],
  ["opui/vendor-prefix", block("-webkit-user-select: none;")],
  ["property-disallowed-list", block("overflow-x: auto;")],
  ["selector-no-vendor-prefix", block("&::-moz-selection { color: Canvas; }")],
])("%s rejects %j", async (rule, code) => {
  expect(await lint(code)).toContain(rule)
})

test.each([
  block("&:focus-visible, &:focus-within { outline: 0; }"),
  block("@media (hover: hover) { &:hover { color: CanvasText; } }"),
  block("transition: opacity var(--_duration) var(--_ease) 0s;"),
  block("animation: ui-spin max(0.7s * var(--_motion), 1s) linear infinite;"),
  block("animation-duration: auto, var(--_focus-ring-duration);"),
  block("--_duration: calc(var(--ui-duration) * var(--_motion));"),
  block("transition: none;"),
  block("&:has(.ui-icon-checked) { color: CanvasText; }"),
  block('&:is(:disabled, [aria-disabled="true"]) { opacity: 0.5; }'),
  block("-webkit-user-select: none;\nuser-select: none;"),
  block("&::-webkit-slider-thumb { color: CanvasText; }"),
  block(
    "&::-webkit-meter-optimum-value, &::-webkit-meter-suboptimum-value { color: CanvasText; }",
  ),
  block("& > :nth-child(1 of :not([hidden])):has(> i) { color: CanvasText; }"),
  block("&:where(:target-current, :open), &[open] { color: CanvasText; }"),
])("accepts %j", async (code) => {
  expect(await lint(code)).toEqual([])
})

test("a selector list needs what its selectors use outside :is() and :where()", () => {
  expect(outsideForgiving("&:where(:open, :is(.a, .b)), .c:is(.d)")).toBe(
    "&:where(), .c:is()",
  )
  expect(needsOf(":where(select)::picker(select)")).not.toBe("")
  expect(needsOf("&::-webkit-meter-bar")).toBe("-webkit-")
  expect(needsOf(":where(.ui-list, .ui-menu)")).toBe("")
})

test("a compat file can fall back to overflow-x and overflow-y, and nothing else physical", async () => {
  expect(
    await lint(
      block("overflow-x: auto;\noverflow-y: auto;"),
      "compat/button.css",
    ),
  ).toEqual([])
  expect(await lint(block("margin-left: 0;"), "compat/button.css")).toEqual([
    "property-disallowed-list",
  ])
})

test("an exception that no longer matches fails", async () => {
  expect(
    await lint(block("color: CanvasText;"), "components/field.css"),
  ).toEqual(["opui/focus-visible"])
})
