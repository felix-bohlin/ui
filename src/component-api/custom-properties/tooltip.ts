import type { CustomProperties } from "../types"

export default {
  "--_arrow-size": {
    description: "Size of the arrow in `.ui-arrow`.",
    kind: "input",
  },
  "--_bg-color": {
    description:
      "Background of the tooltip and its arrow. Defaults to `--ui-tooltip-bg-color`, else `--ui-surface-inverse`.",
    kind: "input",
  },
  "--_duration": {
    description:
      "Duration of the fade and, without an arrow, the scale, `--ui-duration` times `--_motion`.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the fade and the scale. `--ui-ease-enter` while opening and `--ui-ease-exit` while closing.",
    kind: "output",
  },
  "--_ease-move": {
    description:
      "Easing of the scale. `--ui-ease-move` while opening when a theme sets it, otherwise `--_ease`.",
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
      "Distance from the trigger. Defaults to `--ui-tooltip-offset`, else `--ui-space-2`. `.ui-arrow` adds half of `--_arrow-size`.",
    kind: "input",
  },
  "--_shift": {
    description:
      "How far a shifted tooltip reaches past the center of the trigger.",
    kind: "input",
  },
  "--_text-color": {
    description:
      "The text color. Defaults to `--ui-tooltip-text-color`, else `--ui-on-inverse`.",
    kind: "input",
  },
} satisfies CustomProperties
