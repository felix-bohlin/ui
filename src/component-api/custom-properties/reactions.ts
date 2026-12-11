import type { CustomProperties } from "../types"

export default {
  "--_border-color": {
    description:
      "Border of a reaction pill. The group's `--_border-color`, `--ui-text-subtle` on hover and `--ui-control-border-color-filled`, else `--ui-selected-strong`, when checked. A focused pill draws `--ui-focus-border-color` instead when the theme sets it.",
    kind: "output",
  },
  "--_divider-gap": {
    description:
      "Set to `0px` on the `.ui-toggle-group`, so the group draws no lines between the pills, which keep their own gap.",
    kind: "output",
  },
  "--_font-size": {
    description: "Font size of the pills.",
    kind: "output",
  },
  "--_gap": {
    description:
      "Unset on the `.ui-toggle-group`, so the pills keep their own gap and shape when a theme sets `--ui-toggle-group-gap`.",
    kind: "output",
  },
  "--_selected-bg-color": {
    description:
      "Fill of a checked pill. Its border is `--ui-selected-strong` and its text `--ui-on-selected`, or `--ui-text-strong`.",
    kind: "output",
  },
  "--_size": {
    description: "Size of the pills.",
    kind: "output",
  },
} satisfies CustomProperties
