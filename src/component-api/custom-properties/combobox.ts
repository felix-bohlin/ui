import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "Background of the listbox. On the field it is the field background.",
    kind: "input",
  },
  "--_max-block-size": {
    description: "Maximum height of the listbox, which scrolls beyond it.",
    kind: "input",
  },
  "--_radius": {
    description: "The corner radius of the listbox.",
    kind: "input",
  },
} satisfies CustomProperties
