import { SURFACES, type TokenSection } from "../spec.ts"

export default {
  key: "field",
  tier: "global",
  title: "Field / input",
  tokens: {
    "--ui-field-accent": {
      description: {
        note: "Invalid fields take `--ui-invalid`.",
        unset: "`--ui-primary`, and the caret keeps the page's caret color",
        what: "Border of a focused field the pointer focused, such as a `Select`, the focused box of a `OneTimeCode` and, once set, the caret of `TextField`, `Textarea` and `NumberField`",
      },
      fallback: "var(--ui-primary)",
      kind: "optional",
      presence: true,
    },
    "--ui-field-affix-bg-color": {
      description: {
        unset: "they have none",
        what: "Background of the text at the start or end of a field (`.ui-start` and `.ui-end` without a button), filling the field's height",
      },
      example: "var(--ui-surface-tonal)",
      kind: "opt-in",
    },
    "--ui-field-bg-color": {
      description: {
        what: "Background of a `Field` around a text input, select or textarea",
      },
      fallback: "var(--ui-surface)",
      kind: "optional",
    },
    "--ui-field-disabled-bg-color": {
      description: {
        unset: "it keeps its fill",
        what: "Background of a disabled `Field` without `.ui-filled`, which still fades with `--ui-state-disabled-opacity`",
      },
      example: "var(--ui-surface-tonal)",
      kind: "opt-in",
    },
    "--ui-field-end-text-gap": {
      description: { what: "Space between a field's control and its end text" },
      extends: "--ui-field-gap",
      kind: "optional",
    },
    "--ui-field-focus-border-color": {
      description: {
        note: "Invalid fields keep theirs.",
        unset: "`--ui-focus-border-color`, then the field's border color",
        what: "Border of a focused field, such as a `TextField`, `Textarea` or `Select`, with the focus ring",
      },
      fallback: "var(--ui-focus-border-color, var(--ui-field-border-color))",
      kind: "optional",
      read: "var(--ui-focus-border-color, var(--_border-color))",
    },
    "--ui-field-font-size": {
      description: {
        what: "Font size of the text in a default-size field: the input, select or textarea, and the text at its start and end",
      },
      fallback: "var(--ui-font-size-control)",
      kind: "optional",
    },
    "--ui-field-gap": {
      description: {
        note: "`--ui-field-start-text-gap` and `--ui-field-end-text-gap` set the space around the helper texts apart.",
        what: "Space between a field's label, start text and control, and between the control and its end text",
      },
      fallback: "var(--ui-space-1)",
      kind: "optional",
    },
    "--ui-field-group-gap": {
      description: {
        note: "Groups of only checkboxes, radios or switches, and of only buttons, keep `--ui-space-2`.",
        what: "Space between the fields of a `FieldGroup`",
      },
      fallback: "var(--ui-space-5)",
      kind: "optional",
      tier: "component",
    },
    "--ui-field-helper-invalid-font-weight": {
      description: {
        unset: "they keep the weight around them",
        what: "Font weight of the start and end text of an invalid `Field`, and of the end text of an invalid `Fieldset`",
      },
      example: "var(--ui-font-weight-label)",
      kind: "opt-in",
    },
    "--ui-field-line-height": {
      description: {
        note: "A textarea's least height follows it.",
        what: "Line height of the text in `TextField`, `Textarea`, `Select` and `NumberField` and of their text affixes",
      },
      fallback: "var(--ui-line-height-tight)",
      kind: "optional",
    },
    "--ui-field-padding-inline-x-small": {
      description: {
        what: "Horizontal padding inside a `Field` with `.ui-x-small`",
      },
      extends: "--ui-field-padding-inline-small",
      kind: "optional",
    },
    "--ui-field-padding-inline-small": {
      description: {
        what: "Horizontal padding inside a `Field` with `.ui-small`",
      },
      extends: "--ui-field-padding-inline",
      kind: "optional",
    },
    "--ui-field-padding-inline": {
      description: {
        note: "`.ui-large` reads `--ui-field-padding-inline-large`.",
        what: "Horizontal padding inside a `Field` around a text input, select or textarea",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
    },
    "--ui-field-padding-inline-large": {
      description: {
        what: "Horizontal padding inside a `Field` with `.ui-large`, around a text input, select or textarea",
      },
      fallback: "var(--ui-space-4)",
      kind: "optional",
    },
    "--ui-field-placeholder-text-color": {
      description: { what: "Color of placeholder text in fields" },
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
    },
    "--ui-field-radius": {
      description: {
        unset:
          "they follow `--ui-control-radius`, then `--ui-radius`, also where it's set on a part of the page",
        what: "Corner radius for fields",
      },
      extends: "--ui-control-radius",
      kind: "optional",
    },
    "--ui-field-shadow": {
      description: {
        note: "Set it to `none` to lift buttons but keep fields flat.",
        what: "Shadow of a `Field` around a text input, select or textarea",
      },
      fallback: "var(--ui-shadow-control)",
      kind: "optional",
    },
    "--ui-field-start-text-gap": {
      description: {
        what: "Space between a field's start text and its control",
      },
      extends: "--ui-field-gap",
      kind: "optional",
    },
    "--ui-fieldset-legend-gap": {
      description: {
        what: "Gap between the legend of a `Fieldset` without a description and what follows it",
      },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      tier: "component",
    },
    "--ui-field-border-width": {
      description: "Border width for fields, `Checkbox`, `Radio` and `Switch`.",
    },
    "--ui-field-helper-text-color": {
      description: "Text color for helper and end text under a field.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-field-helper-font-size": {
      description: "Font size for helper and end text under a field.",
    },
    "--ui-field-helper-line-height": {
      description: "Line height for helper and end text under a field.",
    },
    "--ui-field-label-text-color": {
      description: "Text color for field labels.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-field-label-font-size": {
      description: "Font size for field labels.",
    },
    "--ui-field-label-line-height": {
      description:
        "Line height for field labels and the legends of `Fieldset` and `Rating`.",
    },
    "--ui-field-label-font-weight": {
      description: "Font weight for emphasized field labels and legends.",
    },
    "--ui-field-required-text-color": {
      description: "Color of the required asterisk.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-field-border-color": {
      description:
        "Border color of every empty control: a `Field` around a text input, select or textarea, the unchecked `Checkbox`, `Radio` and `Switch` unless `--ui-choice-border-color` is set, the track of a range and the `Progress` outline. `--ui-text-strong` at `--ui-field-border-strength` over transparent, so it reaches 3:1 on every surface. Lighter than `--ui-border-color`, which is decorative, is a choice a theme can make.",
      promise: {
        against: ["--ui-surface"],
        ratio: 3,
      },
    },
  },
} satisfies TokenSection
