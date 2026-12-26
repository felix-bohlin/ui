import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "The current background. Set by the hover state, `--ui-toggle-button-hover-bg-color`, else `--ui-text-strong` at `--ui-state-hover-alpha-light` or `--ui-state-hover-alpha-dark`, and the selected state.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "The current border color. `--ui-toggle-button-selected-border-color`, or `--ui-control-border-color-filled`, when selected and `--ui-text-disabled` when disabled and not selected, unless `--ui-control-disabled` is `fade`. A focused toggle button draws `--ui-focus-border-color` instead when the theme sets it.",
    kind: "output",
  },
  "--_color-duration": {
    description:
      "Duration of the fill, border and text transitions: `--_duration`, or `0s` with `--ui-toggle-button-checked: instant`, so the colors switch at once while the press scale keeps `--_duration` and the corners `--_shape-duration`.",
    kind: "output",
  },
  "--_duration": {
    description:
      "Duration of the press scale transition, of the colors through `--_color-duration`, and of the focus ring animation.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the hover and selected transitions and the focus ring animation.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "The font size. Set by the size classes on the button or its group.",
    kind: "input",
  },
  "--_icon-size": {
    description: "Size of a direct child `svg`.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the hover and selected transitions and the focus ring animation. `0` turns them off.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "The inline padding. `--ui-space-2` in a `ToggleGroup`, and `--ui-space-4` with `.ui-large`.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description:
      "Background of the checked button, from `--ui-toggle-button-selected-bg-color`, or `--ui-selected`.",
    kind: "input",
  },
  "--_selected-text-color": {
    description:
      "Text color and focus ring of the checked button, from `--ui-toggle-button-selected-text-color`, or `--ui-on-selected`.",
    kind: "input",
  },
  "--_shape-duration": {
    description:
      "Duration of the corner transition: `--ui-duration-shape`, else `--ui-duration`, multiplied by `--_motion`.",
    kind: "output",
  },
  "--_size": {
    description:
      "Height and minimum width. Set by the size classes on the button or its group.",
    kind: "input",
  },
} satisfies CustomProperties
