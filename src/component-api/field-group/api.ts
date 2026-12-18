import type { ComponentApi } from "../types"

export default {
  component: "FieldGroup",
  css: ["form"],
  notes: {
    default:
      "In a horizontal group, a button lines up with the bottom of the fields, which is a field's end text when it has one.",
    html: "To label the group, wrap it in a `.ui-fieldset` with a `<legend>`. In a horizontal group, a button lines up with the bottom of the fields, which is a field's end text when it has one.",
  },
  options: [
    {
      default: '"auto"',
      description:
        "The orientation of the fields. With `auto`, fields stack and a group with only buttons lines up in a row.",
      group: "Orientation",
      prop: "orientation",
      values: {
        auto: null,
        horizontal: ".ui-horizontal",
        vertical: ".ui-vertical",
      },
    },
  ],
  page: "form",
  parts: [],
  root: {
    description: "Container element.",
    selector: ".ui-field-group",
  },
  slots: [
    {
      description: "The fields, such as checkboxes, radios or switches.",
      name: "default",
    },
  ],
  source: "FieldGroup",
} satisfies ComponentApi
