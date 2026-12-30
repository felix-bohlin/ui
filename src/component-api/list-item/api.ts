import { components } from "../frameworks.ts"
import type { ComponentApi } from "../types"

export default {
  component: "ListItem",
  css: ["list", "menu"],
  notes: {
    ...components(
      "With `as` or `href`, attributes that aren't props go to the `<a>` or `<button>`, like `aria-current`, `target` or `style`, and `type` to the `<button>`. Without them, and with `choice`, they go to the `<li>`. `class` always goes to the `<li>`.",
    ),
    html: "To make the item interactive, wrap the content in an `<a>`, `<button>` or `<label>`.",
    react:
      "With `as` or `href`, attributes that aren't props go to the `<a>` or `<button>`, like `aria-current`, `target` or `style`, and `type` to the `<button>`. Without them, and with `choice`, they go to the `<li>`. `className` always goes to the `<li>`.",
  },
  options: [
    {
      description:
        'The element to render inside the `<li>`: `"a"` or `"button"`. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`.',
      frameworks: ["astro", "nunjucks", "svelte"],
      prop: "as",
    },
    {
      description:
        'The element to render inside the `<li>`: `"a"`, `"button"` or the link component of your router with `href`, such as Next\'s `Link`, which gets the `href`. Its own props, like `prefetch` and `scroll` of Next\'s `Link`, are typed. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`, and a disabled link component renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.',
      frameworks: ["react"],
      prop: "as",
    },
    {
      description:
        'The element to render inside the `<li>`: `"a"`, `"button"` or the link component of your router with `href`, such as Solid Router\'s `A`, which gets the `href`. Its own props, like `activeClass` and `end` of Solid Router\'s `A`, are typed. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`, and a disabled link component renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.',
      frameworks: ["solid"],
      prop: "as",
    },
    {
      description:
        'The element to render inside the `<li>`: `"a"`, `"button"` or the link component of your router with `href`, such as Nuxt\'s `NuxtLink`, which gets the `href`. Defaults to `"a"` when `href` is set, and to nothing otherwise, so a static item is a bare `<li>`. A `<button>` gets `type="button"`, and a disabled link component renders a plain `<a>` with `role="link"` and `aria-disabled="true"` instead.',
      frameworks: ["vue"],
      prop: "as",
    },
    {
      class: ".ui-border-bottom",
      default: "false",
      description:
        "Adds a border below the item, such as the last one. In a `bordered` list, only the last item gets it, since the list draws the lines between items.",
      group: "Border bottom",
      htmlDescription:
        "Adds a border below the item, such as the last one. In a `.ui-bordered` list, only the last item gets it, since the list draws the lines between items.",
      prop: "borderBottom",
    },
    {
      class: ".ui-border-top",
      default: "false",
      description: "Adds a border above the item.",
      group: "Border top",
      prop: "borderTop",
    },
    {
      description:
        "Wraps the content in a `<label>` for a checkbox, radio or switch. Can't be combined with `as` or `href`.",
      group: "Choice",
      prop: "choice",
      values: {
        checkbox: "label.ui-checkbox",
        radio: "label.ui-radio",
        switch: "label.ui-switch",
      },
    },
    {
      description:
        "Optional colors. `critical` marks a destructive item in a [Menu](/components/menu).",
      group: "Colors",
      prop: "color",
      values: { critical: ".ui-critical" },
    },
    {
      default: "false",
      description:
        'Disables a button item. A link item drops its `href` and gets `role="link"` and `aria-disabled="true"` instead.',
      prop: "disabled",
    },
    {
      description: "The `for` attribute of the `<label>` when `choice` is set.",
      frameworks: ["astro", "nunjucks", "solid", "svelte", "vue"],
      prop: "for",
    },
    {
      description:
        'The link to use. Renders an `<a>` inside the `<li>`. `undefined` renders a static item, or a `<button>` with `as="button"`.',
      prop: "href",
    },
    {
      description:
        "The `for` attribute of the `<label>` when `choice` is set, as `htmlFor` like on the element.",
      frameworks: ["react"],
      prop: "htmlFor",
    },
    {
      class: ".ui-inset",
      default: "false",
      description: "Aligns the text with items that have start content.",
      group: "Inset",
      prop: "inset",
    },
    {
      description:
        'Highlights the current item, or dims a disabled one. `[disabled]` and `[aria-disabled="true"]` go on the `<a>` or `<button>` (a `<label>` row dims when its input is disabled); `[aria-current]` (any value but `false`, like `page` on a link or `true` on a button) on the `<a>`, `<button>` or `<label>`; `[aria-selected="true"]` on an `<li role="option">`, which gets a check at the end in a `role="listbox"` list.',
      frameworks: ["html"],
      group: "State",
      prop: "state",
      values: {
        current: "[aria-current]",
        disabled: "[disabled]",
        disabledLink: '[aria-disabled="true"]',
        selected: '[role="option"][aria-selected="true"]',
      },
    },
  ],
  page: "list",
  parts: [
    {
      code: "<a>, <button>, <label>",
      description: "The clickable row, rendered by `as`, `href` or `choice`.",
      props: ["as", "choice", "href"],
      selector: ".ui-list > li > :is(a, button, label)",
    },
    {
      description:
        "Buttons or a checkbox beside the clickable row, before or after it, since a link or a button can't contain them. The hover and selected colors fill the whole item.",
      selector: ".ui-actions",
      slots: ["actions", "start-actions"],
    },
    {
      description: "Optional content at the start, such as an icon or avatar.",
      selector: ".ui-start",
      slots: ["start"],
    },
    {
      description: "The text content.",
      selector: ".ui-text",
    },
    {
      code: "<p> or <span>",
      description:
        "The label, the first line: a `<span>` in a `<button>` or `<label>` row, a `<p>` elsewhere.",
      props: ["label"],
      selector: ".ui-text > :is(p, span):first-child",
      slots: ["label"],
    },
    {
      code: "<p> or <span>",
      description: "Supporting text, the second line.",
      props: ["description"],
      selector: ".ui-text > :is(p + p, span + span)",
      slots: ["description"],
    },
    {
      description:
        "Optional content at the end, such as a value, or a button when the item isn't clickable.",
      selector: ".ui-end",
      slots: ["end"],
    },
    {
      description:
        "Your own check, shown at the end while the row is selected or current. In a `Menu` or a listbox it replaces the default check.",
      selector: ".ui-icon-checked",
      slots: ["icon-checked"],
    },
  ],
  root: {
    code: "<li>",
    description: "The list item.",
    selector: ".ui-list > li",
  },
  slots: [
    {
      description:
        "Buttons after the element set by `as`, `href` or `choice`, such as a favorite or delete button.",
      name: "actions",
    },
    {
      description:
        "More content inside `.ui-text`, after the label and description, or all the content when there's neither.",
      name: "default",
    },
    {
      description:
        "A button or a checkbox before the element set by `as`, `href` or `choice`, such as a play button.",
      name: "start-actions",
    },
    {
      description:
        "A submenu `Menu`, rendered inside the `<li>` after the element set by `as`.",
      name: "submenu",
    },
  ],
  source: "ListItem",
} satisfies ComponentApi
