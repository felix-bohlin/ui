import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "Background of a remove button in the compact row, which lies over the preview: the `Button` property.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "Border color of a failed file's message when the compact row opens it as a popover: the `Popover` property.",
    kind: "output",
  },
  "--_description-max-inline-size": {
    description:
      "The widest a failed file's message gets when the compact row opens it as a popover.",
    kind: "input",
  },
  "--_duration": {
    description: "Duration of the drop zone's highlight.",
    kind: "output",
  },
  "--_ease": {
    description: "Easing of the drop zone's highlight.",
    kind: "input",
  },
  "--_field-bg-color": {
    description:
      "Background of the drop zone. `--ui-selected` or a tint of `--ui-primary` while files are dragged over it.",
    kind: "output",
  },
  "--_field-border-color": {
    description:
      "Border color of the drop zone. `--ui-focus-ring-color` while files are dragged over it.",
    kind: "output",
  },
  "--_item-size": {
    description:
      "Width and height of the add tile and of each preview in the compact row.",
    kind: "input",
  },
  "--_margin-inline": {
    description:
      "Space between a failed file's message and the sides of the window when the compact row opens it as a popover: the `Popover` property.",
    kind: "output",
  },
  "--_motion": {
    description: "Motion multiplier for the drop zone's highlight.",
    kind: "input",
  },
  "--_preview-bg-color": {
    description:
      "Color of the placeholder a file shows until it has a preview.",
    kind: "input",
  },
  "--_preview-size": {
    description: "Width and height of a file's preview in a List row.",
    kind: "input",
  },
  "--_size": {
    description:
      "Size of a remove button in the compact row: the `Button` property.",
    kind: "output",
  },
  "--_span": {
    description:
      "`span-all`, which centers a failed file's message on its preview when the compact row opens it as a popover: the `Popover` property.",
    kind: "output",
  },
} satisfies CustomProperties
