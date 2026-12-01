import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "The current background. `--ui-toggle-button-bg-color`, else `transparent`, at rest. Set by the hover state, `--ui-toggle-button-hover-bg-color`, else `--ui-text-strong` at `--ui-state-hover-alpha-light` or `--ui-state-hover-alpha-dark`, and the selected state.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "The current border color. Defaults to `--ui-control-border-color`, or `--ui-border-color` when the theme leaves it unset, `--ui-control-border-color-filled` when selected and `--ui-text-disabled` when disabled and not selected, unless `--ui-control-disabled` is `fade`. A focused toggle button draws `--ui-focus-border-color` instead when the theme sets it.",
    kind: "output",
  },
  "--_duration": {
    description:
      "Duration of the hover and selected transitions and the focus ring animation, `--ui-duration` times `--_motion`.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the hover and selected transitions and the focus ring animation. Defaults to `--ui-ease`.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "The font size. Defaults to `--ui-font-size-control`. Set by the size classes on the button or its group.",
    kind: "input",
  },
  "--_icon-size": {
    description:
      "Size of a direct child `svg`. Defaults to `--ui-toggle-button-icon-size`, else `--ui-icon-size`.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the hover and selected transitions and the focus ring animation. `0` turns them off.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "The inline padding. Defaults to `--ui-toggle-button-padding-inline`, else `--ui-space-2`. `--ui-space-2` in a `ToggleGroup`, and `--ui-space-4` with `.ui-large`.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description:
      "Background of the checked button. `--ui-selected` when the theme sets it, otherwise `--ui-primary`.",
    kind: "input",
  },
  "--_size": {
    description:
      "Height and minimum width. Defaults to `--ui-button-size`, set by the size classes on the button or its group.",
    kind: "input",
  },
} satisfies CustomProperties
