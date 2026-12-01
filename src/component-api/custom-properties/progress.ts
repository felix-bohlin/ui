import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "Color of the bar, and of a `Meter` fill in its optimum range. Defaults to `--ui-selected-strong`, the global token Stepper and Timeline read for the done part of their track, which is `--ui-primary` unless a theme sets it.",
    kind: "input",
  },
  "--_bg-color": {
    description:
      "Color of the track. `--ui-track-bg-color` when the theme sets it, otherwise `--ui-surface-tonal`; `.ui-filled` sets it to `--ui-surface-filled`.",
    kind: "input",
  },
  "--_block-size": {
    description:
      "Height of the track of a `Progress` or a `Meter`. Defaults to `--ui-progress-block-size`, else `--ui-space-1`. `.ui-round` reads `--_ring-size` instead.",
    kind: "input",
  },
  "--_duration": {
    description:
      "Duration of the value transition, `--ui-duration` times `--_motion`.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the value transition. Defaults to `--ui-ease-enter`.",
    kind: "input",
  },
  "--_loop-duration": {
    description:
      "Length of one cycle of the indeterminate animation, and of the pulse that replaces it when `--_motion` is `0`. `2s` by default, multiplied by `--_motion`.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the value transition and the indeterminate animation.",
    kind: "input",
  },
  "--_ring-border-width": {
    description:
      "Thickness of the ring of `.ui-round`. Defaults to `--ui-border-width-large`.",
    kind: "input",
  },
  "--_ring-fraction": {
    description:
      "The share of the ring of `.ui-round` that is filled, `value` divided by `max` read with typed `attr()`, or `0.25` for the spinning arc of an indeterminate ring.",
    kind: "output",
  },
  "--_ring-size": {
    description:
      "Width and height of `.ui-round`. Defaults to `--ui-icon-size-large`.",
    kind: "input",
  },
} satisfies CustomProperties
