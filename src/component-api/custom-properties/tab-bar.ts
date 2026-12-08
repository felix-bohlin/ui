import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description: "The background.",
    kind: "input",
  },
  "--_bg-image": {
    description:
      "The image over the background, such as a gradient. None with more contrast.",
    kind: "input",
  },
  "--_border-color": {
    description: "The edge color.",
    kind: "input",
  },
  "--_icon-size": {
    description:
      "Size of the icon of each button, set on the button: `--ui-icon-size-large`, over the label.",
    kind: "output",
  },
  "--_padding": {
    description: "The space between the edge and the buttons.",
    kind: "input",
  },
  "--_radius": {
    description:
      "The corner radius: the button radius plus the padding and the border width, so the corners are concentric with the buttons'.",
    kind: "output",
  },
  "--_shadow": {
    description: "The shadow.",
    kind: "input",
  },
} satisfies CustomProperties
