import type { ComponentApi } from "../types"

export default {
  component: "Combobox",
  css: ["combobox", "field", "list", "popover"],
  elements: [
    {
      members: [
        {
          description:
            "The field's `<input>`, or `null` outside a field. Read-only.",
          kind: "property",
          name: "input",
        },
        {
          description:
            'The `.ui-list` with `role="listbox"`, or `null`. Read-only.',
          kind: "property",
          name: "listbox",
        },
      ],
      tag: "opui-combobox",
    },
  ],
  keyboard: [
    {
      description:
        "Closes the list and moves focus on, keeping the text as typed.",
      keys: ["Tab"],
    },
    {
      description:
        "Writes the current suggestion into the input and closes the list. With no current suggestion, closes the list and lets the form submit.",
      keys: ["Enter"],
    },
    {
      description:
        "Moves to the previous suggestion, from the first to the last. Opens the list on the last one when it's closed.",
      keys: ["Up Arrow"],
    },
    {
      description:
        "Moves to the next suggestion, from the last to the first. Opens the list on the first one when it's closed.",
      keys: ["Down Arrow"],
    },
    {
      description: "Closes the list.",
      keys: ["Esc"],
    },
    {
      description:
        "Shows the suggestions that contain the text, in any case, and opens the list.",
      keys: ["Printable characters"],
    },
  ],
  notes: {
    default:
      "Put it after the `<input>` in a `Field`, with `for` set to the input's `id`, and give the input `list=\"<id>-list\"`. It loads `opui-css/elements/combobox.js`. Attributes that aren't props, `class` and `style` go to the `<opui-combobox>`.",
    nunjucks:
      "Put it after the `<input>` in a `Field`, with `for` set to the input's `id`, give the input `list=\"<id>-list\"`, and load `opui-css/elements/combobox.js` on the page. Attributes that aren't props, `class` and `style` go to the `<opui-combobox>`.",
    react:
      "Put it after the `<input>` in a `Field`, with `htmlFor` set to the input's `id`, and give the input `list=\"<id>-list\"`. It loads `opui-css/elements/combobox.js`. Attributes that aren't props, `className` and `style` go to the `<opui-combobox>`.",
    html: 'Put `<opui-combobox>` after the `<input>` in `.ui-field-container`, around a `<datalist>` that the input\'s `list` names and a `ul.ui-list` with `role="listbox"`, `popover="manual"`, an `id` and an `aria-label`. Give each `li` `role="option"`, an `id` and the value in `data-value`, and import `opui-css/elements/combobox.js`. Without it, the input suggests the `<datalist>` options.',
  },
  options: [
    {
      description:
        "The `id` of the input. Names the `<datalist>` `<id>-list` and the listbox `<id>-listbox`.",
      frameworks: ["astro", "nunjucks", "solid", "svelte", "vue"],
      prop: "for",
      type: "string",
    },
    {
      description:
        "The `id` of the input. Names the `<datalist>` `<id>-list` and the listbox `<id>-listbox`.",
      frameworks: ["react"],
      prop: "htmlFor",
      type: "string",
    },
    {
      description:
        "The suggestions, as strings or `{ label, value }` objects. The list shows `label`, and picking one writes its `value` into the input, or `label` without one.",
      prop: "items",
    },
    {
      attribute: "aria-label",
      default: '"Suggestions"',
      description: "The accessible name of the list. Pass it translated.",
      group: "Label",
      prop: "label",
    },
  ],
  page: "combobox",
  parts: [
    {
      code: "<datalist>",
      description:
        "The suggestions the input's `list` names, which the browser offers while `<opui-combobox>` isn't defined.",
      props: ["items"],
      selector: "opui-combobox > datalist",
    },
    {
      description:
        'The `role="listbox"` popover under the field, with an `li` of `role="option"` for each suggestion. Typing hides the ones that don\'t match, and the current one has `aria-selected="true"`. When the suggestions change, the current one stays on its value, or there is none once the value is gone.',
      props: ["items", "label"],
      selector: "opui-combobox > .ui-list",
    },
  ],
  root: {
    code: "<opui-combobox>",
    description:
      'Once defined, gives the field\'s input `role="combobox"`, `aria-autocomplete="list"`, `aria-controls` and `aria-expanded` when it takes focus, and `aria-activedescendant` for the current suggestion. Picking a suggestion writes it into the input and fires `input` and `change` there.',
    selector: "opui-combobox",
  },
  source: "Combobox",
} satisfies ComponentApi
