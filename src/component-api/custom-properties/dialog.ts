import type { CustomProperties } from "../types"

export default {
  "--_duration": {
    description:
      "Duration of the open and close transitions and scroll shadows, `--ui-duration-slow` times `--_motion`.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the open and close transitions. `--ui-ease-enter` while opening and `--ui-ease-exit` while closing.",
    kind: "output",
  },
  "--_elevated-bg-color": {
    description:
      "Background of an elevated dialog. `card.css` declares it as `--ui-surface-raised`, and the dialog sets it to `--ui-dialog-bg-color`, which falls back to `--ui-surface-overlay`, then to it, like `Drawer` and `Menu`.",
    kind: "input",
  },
  "--_elevated-bg-image": {
    description:
      "Image over the background of an elevated dialog: `--ui-surface-overlay-image`, which falls back to `--ui-surface-raised-image`.",
    kind: "input",
  },
  "--_elevated-shadow": {
    description:
      "Shadow of the dialog. `card.css` declares it for `.ui-elevated` surfaces, and the dialog sets it to `--ui-dialog-shadow`, which falls back to `--ui-shadow-overlay`, like `Drawer` and `Menu`.",
    kind: "input",
  },
  "--_gap": {
    description:
      "Gap between the header, content and footer. `card.css` declares it, and the dialog sets it to `--ui-dialog-gap`, which falls back to `--ui-card-gap`, then `--ui-space-4`.",
    kind: "input",
  },
  "--_max-inline-size": {
    description:
      "Maximum width, capped to fit the viewport. `--ui-dialog-max-inline-size`, or `60ch` when a theme leaves it unset.",
    kind: "input",
  },
  "--_motion": {
    description: "Motion multiplier for the transitions. `0` turns them off.",
    kind: "input",
  },
  "--_padding": {
    description:
      "Padding of the header, content and footer. `card.css` declares it, and the dialog sets it to `--ui-dialog-padding`, which falls back to `--ui-card-padding`, then `--ui-space-4`.",
    kind: "input",
  },
} satisfies CustomProperties
