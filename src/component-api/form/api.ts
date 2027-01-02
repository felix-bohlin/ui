import type { ComponentApi } from "../types"

export default {
  component: "Form",
  notes: {
    default:
      "Put the fields in a `FieldGroup`, which stacks them `--ui-field-group-gap` apart, or a `Fieldset`. The form spaces those groups `--ui-space-12` apart, and fields straight in it just as far.",
    html: "Put the fields in a `.ui-field-group`, which stacks them `--ui-field-group-gap` apart, or a `.ui-fieldset`. The form spaces those groups `--ui-space-12` apart, and fields straight in it just as far.",
  },
  options: [
    {
      default: '"form"',
      description: "The element to render.",
      prop: "as",
    },
  ],
  parts: [],
  root: {
    description: "Container element. Spaces its fieldsets and field groups.",
    selector: ".ui-form",
  },
  slots: [
    {
      description: "The fieldsets and field groups.",
      name: "default",
    },
  ],
  source: "Form",
} satisfies ComponentApi
