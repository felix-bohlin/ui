import type { CustomProperties } from "../types"

export default {
  "--_arrow-size": {
    description: "Size of the arrow in `.ui-arrow`.",
    kind: "input",
  },
  "--_bg-color": {
    description: "Background of the tooltip and its arrow.",
    kind: "input",
  },
  "--_duration": {
    description: "Duration of the fade and, without an arrow, the scale.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the fade and the scale. `--ui-ease-enter` while opening and `--ui-ease-exit` while closing.",
    kind: "output",
  },
  "--_ease-move": {
    description:
      "Easing of the scale. `--ui-ease-move` while opening when a theme sets it.",
    kind: "output",
  },
  "--_max-inline-size": {
    description: "The maximum width. Longer content wraps.",
    kind: "input",
  },
  "--_min-inline-size": {
    description: "The minimum width, unless the content is narrower.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the fade and the scale. `0` turns them off.",
    kind: "input",
  },
  "--_offset": {
    description:
      "Distance from the trigger. `.ui-arrow` adds half of `--_arrow-size`.",
    kind: "input",
  },
  "--_shift": {
    description:
      "How far a shifted tooltip reaches past the center of the trigger.",
    kind: "input",
  },
  "--_text-color": {
    description: "The text color.",
    kind: "input",
  },
} satisfies CustomProperties
