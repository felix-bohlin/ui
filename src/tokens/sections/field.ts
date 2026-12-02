import { SURFACES, type TokenSection } from "../spec.ts"

export default {
  key: "field",
  tier: "global",
  title: "Field / input",
  tokens: {
    "--ui-field-accent": {
      description:
        "Border of a focused field the pointer focused, such as a `Select`, the focused box of a `OneTimeCode` and, once set, the caret of `TextField`, `Textarea` and `NumberField`. When unset, `--ui-primary`, and the caret keeps the page's caret color. Invalid fields take `--ui-invalid`.",
      fallback: "var(--ui-primary)",
      kind: "optional",
      presence: true,
    },
    "--ui-field-affix-bg-color": {
      description:
        "Background of the text at the start or end of a field (`.ui-start` and `.ui-end` without a button), filling the field's height. When unset, they have none.",
      example: "var(--ui-surface-tonal)",
      kind: "opt-in",
    },
    "--ui-field-bg-color": {
      description:
        "Background of a `Field` around a text input, select or textarea. When unset, `--ui-surface`, the page color.",
      fallback: "var(--ui-surface)",
      kind: "optional",
    },
    "--ui-field-disabled-bg-color": {
      description:
        "Background of a disabled `Field` without `.ui-filled`, which still fades with `--ui-state-disabled-opacity`. When unset, it keeps its fill.",
      example: "var(--ui-surface-tonal)",
      kind: "opt-in",
    },
    "--ui-field-end-text-gap": {
      description:
        "Space between a field's control and its end text. When unset, `--ui-field-gap`, then `--ui-space-1`.",
      extends: "--ui-field-gap",
      kind: "optional",
    },
    "--ui-field-focus-border-color": {
      description:
        "Border of a focused field, such as a `TextField`, `Textarea` or `Select`, with the focus ring. When unset, `--ui-focus-border-color`, then the field's border color. Invalid fields keep theirs.",
      fallback: "var(--ui-focus-border-color)",
      kind: "optional",
      read: "var(--ui-focus-border-color, var(--_border-color))",
    },
    "--ui-field-font-size": {
      description:
        "Font size of the text in a default-size field: the input, select or textarea, and the text at its start and end. When unset, `--ui-font-size-control`, the size buttons keep.",
      fallback: "var(--ui-font-size-control)",
      kind: "optional",
    },
    "--ui-field-gap": {
      description:
        "Space between a field's label, start text and control, and between the control and its end text. When unset, `--ui-space-1`. `--ui-field-start-text-gap` and `--ui-field-end-text-gap` set the space around the helper texts apart.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
    },
    "--ui-field-group-gap": {
      description:
        "Space between the fields of a `FieldGroup`. When unset, `--ui-space-5`. Groups of only checkboxes, radios or switches, and of only buttons, keep `--ui-space-2`.",
      fallback: "var(--ui-space-5)",
      kind: "optional",
      tier: "component",
    },
    "--ui-field-invalid-helper-font-weight": {
      description:
        "Font weight of the start and end text of an invalid `Field`, and of the end text of an invalid `Fieldset`. When unset, they keep the weight around them.",
      example: "var(--ui-font-weight-label)",
      kind: "opt-in",
    },
    "--ui-field-line-height": {
      description:
        "Line height of the text in `TextField`, `Textarea`, `Select` and `NumberField` and of their text affixes. When unset, `--ui-line-height-tight`. A textarea's least height follows it.",
      fallback: "var(--ui-line-height-tight)",
      kind: "optional",
    },
    "--ui-field-padding-inline-small": {
      description:
        "Horizontal padding inside a `Field` with `.ui-small`. When unset, `--ui-field-padding-inline`, then `--ui-space-2`.",
      extends: "--ui-field-padding-inline",
      kind: "optional",
    },
    "--ui-field-padding-inline": {
      description:
        "Horizontal padding inside a `Field` around a text input, select or textarea. When unset, `--ui-space-2`. `.ui-large` reads `--ui-field-padding-inline-large`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
    },
    "--ui-field-padding-inline-large": {
      description:
        "Horizontal padding inside a `Field` with `.ui-large`, around a text input, select or textarea. When unset, `--ui-space-4`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
    },
    "--ui-field-placeholder-text-color": {
      description:
        "Color of placeholder text in fields. When unset, `--ui-text-subtle`.",
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
    },
    "--ui-field-radius": {
      description:
        "Corner radius for fields. When unset, they follow `--ui-control-radius`, then `--ui-radius`, also where it's set on a part of the page.",
      example: "var(--ui-radius)",
      extends: "--ui-control-radius",
      kind: "optional",
    },
    "--ui-field-shadow": {
      description:
        "Shadow of a `Field` around a text input, select or textarea. When unset, it follows `--ui-shadow-control`. Set it to `none` to lift buttons but keep fields flat.",
      fallback: "var(--ui-shadow-control)",
      kind: "optional",
    },
    "--ui-field-start-text-gap": {
      description:
        "Space between a field's start text and its control. When unset, `--ui-field-gap`, then `--ui-space-1`.",
      extends: "--ui-field-gap",
      kind: "optional",
    },
    "--ui-fieldset-legend-gap": {
      description:
        "Gap between the legend of a `Fieldset` without a description and what follows it. When unset, `--ui-space-4`.",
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
