import type { ComponentApi } from "../types"

export default {
  component: "Chip",
  keyboard: [
    {
      description:
        "Moves focus to a button or link chip. A static chip is skipped, and so is a disabled one.",
      keys: ["Tab"],
    },
    {
      description: "Activates a button chip, or follows a link chip.",
      keys: ["Enter"],
    },
    {
      description: "Activates a button chip. A link chip ignores it.",
      keys: ["Space"],
    },
  ],
  options: [
    {
      default: '"div"',
      description:
        'The element to render. Defaults to `"a"` with `href`. Use `"span"` inside a `<label>` or `<button>`, like a count in a tab.',
      frameworks: ["astro", "nunjucks", "svelte"],
      prop: "as",
    },
    {
      default: '"div"',
      description:
        'The element to render, or the link component of your router with `href`, such as Next\'s `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next\'s `Link`, are typed. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead. Use `"span"` inside a `<label>` or `<button>`, like a count in a tab.',
      frameworks: ["react"],
      prop: "as",
    },
    {
      default: '"div"',
      description:
        'The element to render, or the link component of your router with `href`, such as Solid Router\'s `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router\'s `A`, are typed. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead. Use `"span"` inside a `<label>` or `<button>`, like a count in a tab.',
      frameworks: ["solid"],
      prop: "as",
    },
    {
      default: '"div"',
      description:
        'The element to render, or the link component of your router with `href`, such as Nuxt\'s `NuxtLink`, which gets the `href`. Defaults to `"a"` with `href`. With `disabled`, it renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead. Use `"span"` inside a `<label>` or `<button>`, like a count in a tab.',
      frameworks: ["vue"],
      prop: "as",
    },
    {
      default: "false",
      description:
        'Disables a button chip. A link chip drops its `href` and gets `role="link"` and `aria-disabled="true"` instead.',
      prop: "disabled",
    },
    {
      description:
        "Paints the chip in the current palette, with no meaning or dot shape. Put the chip or a parent in a `.ui-scope` with `--ui-palette-hue` to pick the color. A `severity` wins over it.",
      group: "Colors",
      prop: "color",
      values: { accent: ".ui-accent" },
    },
    {
      class: ".ui-dot",
      default: "false",
      description:
        "Adds a leading dot in the chip's color. `critical`, `warning` and `neutral` shape it.",
      group: "Dot",
      prop: "dot",
    },
    {
      description:
        "The link to use. Renders an `<a>`, and a `<div>` when it's `undefined`.",
      prop: "href",
    },
    {
      class: ".ui-multiline",
      default: "false",
      description: "Lets the label wrap to multiple lines.",
      group: "Layout",
      prop: "multiline",
    },
    {
      attribute: '[aria-pressed="true"]',
      description:
        "Fills a pressed button chip with `--ui-selected`, or `--ui-primary`, for a filter or a choice.",
      frameworks: ["html"],
      group: "Pressed",
      prop: "pressed",
    },
    {
      description:
        "The severity of a status chip. It tints a tonal chip, and colors and shapes its dot, the only mark on an outlined one.",
      group: "Severities",
      prop: "severity",
      values: {
        critical: ".ui-critical",
        info: ".ui-info",
        neutral: ".ui-neutral",
        success: ".ui-success",
        warning: ".ui-warning",
      },
    },
    {
      default: '"medium"',
      description: "The size of the element.",
      group: "Sizes",
      prop: "size",
      values: {
        large: ".ui-large",
        medium: null,
        small: ".ui-small",
        "x-small": ".ui-x-small",
      },
    },
    {
      description:
        'Disables a button chip. A link chip, which can\'t take `disabled`, drops its `href` and takes `role="link"` and `aria-disabled="true"` instead. A static chip can\'t be disabled; `.ui-disabled` gives it an inactive look without announcing a state.',
      frameworks: ["html"],
      group: "State",
      prop: "state",
      values: {
        button: "button[disabled]",
        link: 'a[aria-disabled="true"]',
        static: ".ui-disabled",
      },
    },
    {
      default: '"tonal"',
      description: "The variant to use.",
      group: "Variants",
      prop: "variant",
      values: { outlined: ".ui-outlined", tonal: null },
    },
  ],
  parts: [
    {
      code: "<svg>",
      description: "Optional content at the start, such as an icon.",
      selector: ".ui-chip > svg:first-child",
      slots: ["start"],
    },
    {
      description: "The label, text or rich content.",
      props: ["label"],
      selector: ".ui-chip > .ui-text",
      slots: ["label"],
    },
    {
      code: "<svg>",
      description: "Optional content at the end, such as an icon.",
      selector: ".ui-chip > svg:last-child",
      slots: ["end"],
    },
  ],
  root: {
    description:
      "Container element. Can be a `<div>`, `<span>`, `<a>` or `<button>`.",
    selector: ".ui-chip",
  },
  source: "Chip",
} satisfies ComponentApi
