import type { ComponentApi } from "../types"

export default {
  component: "Toolbar",
  keyboard: [
    {
      description:
        "Moves focus to each control in turn. The toolbar isn't a single tab stop.",
      keys: ["Tab"],
    },
    {
      description: "Activates the focused button, or follows its link.",
      keys: ["Enter"],
    },
    {
      description: "Activates the focused button. A link ignores it.",
      keys: ["Space"],
    },
  ],
  notes: {
    html: 'The root needs `role="group"` and a name.',
  },
  options: [
    {
      default: '"horizontal"',
      description: "The orientation of the element.",
      group: "Orientation",
      prop: "orientation",
      values: { horizontal: null, vertical: ".ui-vertical" },
    },
    {
      default: '"group"',
      description:
        "The `role` of the root. Pass `toolbar` once your script moves focus between the controls with the arrow keys.",
      inherited: true,
      prop: "role",
      type: "string",
    },
  ],
  parts: [
    {
      code: "& > .ui-field",
      component: "Field",
      description:
        "A `Field`, such as a search field, which takes the free space.",
      selector: ".ui-toolbar > .ui-field",
    },
  ],
  root: {
    description:
      "A bar that floats over the content, on the overlay surface, with the overlay shadow and backdrop filter.",
    selector: ".ui-toolbar",
  },
  slots: [
    {
      description: "The buttons, control groups and fields.",
      name: "default",
    },
  ],
  source: "Toolbar",
} satisfies ComponentApi
