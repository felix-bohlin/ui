import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description: "The background.",
    kind: "input",
  },
  "--_bg-image": {
    description: "The image over the background, such as a gradient.",
    kind: "input",
  },
  "--_border-color": {
    description: "The edge color.",
    kind: "input",
  },
  "--_border-width": {
    description: "The border width.",
    kind: "input",
  },
  "--_duration": {
    description: "Duration of the transitions.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the open and close transitions. `--ui-ease-enter` while opening and `--ui-ease-exit` while closing.",
    kind: "output",
  },
  "--_ease-move": {
    description:
      "Easing of the scale. `--ui-ease-move` while opening when a theme sets it, otherwise `--_ease`.",
    kind: "output",
  },
  "--_fit-max-block-size": {
    description:
      "Maximum height in the space on its side: `--_max-block-size`, capped to that space minus `--_offset` at both ends. Needs `calc-size()`, and the `--ui-popover-block-end` and `--ui-popover-block-start` fallbacks read it too.",
    kind: "output",
  },
  "--_margin-block": {
    description: "Block margin, `--_offset` or `0` depending on the side.",
    kind: "output",
  },
  "--_margin-inline": {
    description:
      "Inline margin, `--_offset` for `.ui-inline-start` and `.ui-inline-end`.",
    kind: "output",
  },
  "--_max-block-size": {
    description: "Maximum height.",
    kind: "input",
  },
  "--_max-inline-size": {
    description:
      "Maximum width, capped to the viewport minus `--_offset` at both ends.",
    kind: "input",
  },
  "--_min-block-size": {
    description:
      "Height it keeps when space is tight, unless its content is shorter. Without `calc-size()`, it applies only below or above the trigger, once neither side fits.",
    kind: "input",
  },
  "--_motion": {
    description: "Motion multiplier for the transitions. `0` turns them off.",
    kind: "input",
  },
  "--_offset": {
    description: "Gap between the popover and its trigger.",
    kind: "input",
  },
  "--_padding": {
    description: "Padding around the content.",
    kind: "input",
  },
  "--_position-area": {
    description:
      "The `position-area`, from `--_side` and `--_span`. `--ui-anchor-position-area` overrides it.",
    kind: "output",
  },
  "--_radius": {
    description: "The corner radius.",
    kind: "input",
  },
  "--_shadow": {
    description: "The shadow.",
    kind: "input",
  },
  "--_side": {
    description:
      "Side of the trigger the popover opens on, a `self-` keyword so it follows the popover's own direction. Set by `.ui-block-start`, `.ui-inline-start` and `.ui-inline-end`.",
    kind: "output",
  },
  "--_span": {
    description:
      "Direction the popover extends along the trigger. Set by the side classes, `.ui-align-center` and `.ui-align-end`.",
    kind: "output",
  },
} satisfies CustomProperties
