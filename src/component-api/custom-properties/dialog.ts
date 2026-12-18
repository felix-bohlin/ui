import type { CustomProperties } from "../types"

export default {
  "--_duration": {
    description:
      "Duration of the open and close transitions and scroll shadows.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the open and close transitions. `--ui-ease-enter` while opening and `--ui-ease-exit` while closing.",
    kind: "output",
  },
  "--_elevated-bg-color": {
    description:
      "Background of an elevated dialog. `card.css` declares it, and the dialog sets its own, like `Drawer` and `Menu`.",
    kind: "input",
  },
  "--_elevated-bg-image": {
    description: "Image over the background of an elevated dialog.",
    kind: "input",
  },
  "--_elevated-shadow": {
    description:
      "Shadow of the dialog. `card.css` declares it for `.ui-elevated` surfaces, and the dialog sets its own, like `Drawer` and `Menu`.",
    kind: "input",
  },
  "--_gap": {
    description:
      "Gap between the header, content and footer. `card.css` declares it, and the dialog sets its own.",
    kind: "input",
  },
  "--_max-inline-size": {
    description: "Maximum width, capped to fit the viewport.",
    kind: "input",
  },
  "--_motion": {
    description: "Motion multiplier for the transitions. `0` turns them off.",
    kind: "input",
  },
  "--_padding": {
    description:
      "Padding of the header, content and footer. `card.css` declares it, and the dialog sets its own.",
    kind: "input",
  },
} satisfies CustomProperties
