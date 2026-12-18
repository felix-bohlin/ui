import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "Color of the bar, and of a `Meter` fill in its optimum range, like the done part of the `Stepper` and `Timeline` tracks.",
    kind: "input",
  },
  "--_bg-color": {
    description:
      "Color of the track. `.ui-filled` sets it to `--ui-surface-filled`.",
    kind: "input",
  },
  "--_block-size": {
    description:
      "Height of the track of a `Progress` or a `Meter`. `.ui-round` reads `--_ring-size` instead.",
    kind: "input",
  },
  "--_duration": {
    description: "Duration of the value transition.",
    kind: "output",
  },
  "--_ease": {
    description: "Easing of the value transition.",
    kind: "input",
  },
  "--_loop-duration": {
    description:
      "Length of one cycle of the indeterminate animation, and of the pulse that replaces it when `--_motion` is `0`, multiplied by `--_motion`.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the value transition and the indeterminate animation.",
    kind: "input",
  },
  "--_ring-border-width": {
    description: "Thickness of the ring of `.ui-round`.",
    kind: "input",
  },
  "--_ring-fraction": {
    description:
      "The share of the ring of `.ui-round` that is filled, `value` divided by `max` read with typed `attr()`, or `0.25` for the spinning arc of an indeterminate ring.",
    kind: "output",
  },
  "--_ring-size": {
    description: "Width and height of `.ui-round`.",
    kind: "input",
  },
} satisfies CustomProperties
