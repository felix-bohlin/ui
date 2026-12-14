import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "Background of the listbox. On the field it is the field background.",
    kind: "input",
  },
  "--_bg-image": {
    description: "The image over the listbox background, such as a gradient.",
    kind: "input",
  },
  "--_max-block-size": {
    description: "Maximum height of the listbox, which scrolls beyond it.",
    kind: "input",
  },
  "--_offset": {
    description: "Gap between the listbox and the field.",
    kind: "input",
  },
} satisfies CustomProperties
