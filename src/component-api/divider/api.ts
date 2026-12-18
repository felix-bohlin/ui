import type { ComponentApi } from "../types"

export default {
  component: "Divider",
  notes: {
    default:
      "Set `--ui-divider-gap` on a wrapper to change the space around the dividers in it. Accordions, callouts, cards, dialogs and drawers set it to `--ui-space-4`, and a divider straight in an accordion, a card, a dialog or a form has no margin.",
  },
  options: [
    {
      default: '"center"',
      description: "Where the content sits on the line.",
      group: "Alignment",
      prop: "align",
      values: {
        center: null,
        end: ".ui-align-end",
        start: ".ui-align-start",
      },
    },
    {
      description: "Optional colors.",
      group: "Colors",
      prop: "color",
      values: { primary: ".ui-primary" },
    },
    {
      default: '"outlined"',
      description: "The variant to use.",
      group: "Variants",
      prop: "variant",
      values: {
        filled: ".ui-filled",
        outlined: null,
        tonal: ".ui-tonal",
      },
    },
  ],
  parts: [],
  root: {
    description:
      "The divider line. An `<hr>`, or a `<div>` or `<p>` with content in the middle.",
    selector: ".ui-divider",
  },
  slots: [
    {
      description:
        "Optional content in the middle of the line. Renders a `<div>`.",
      name: "default",
    },
  ],
  source: "Divider",
} satisfies ComponentApi
