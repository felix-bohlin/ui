import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "The current background. Set by the variant, color classes and hover states.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "The current border color. `.ui-outlined` sets `--ui-control-border-color`, falling back to `--ui-border-color`, and the severity classes set it.",
    kind: "output",
  },
  "--_dot-bg-color": {
    description:
      "The color of the `.ui-dot` marker. `--ui-palette-accent` with a severity class.",
    kind: "output",
  },
  "--_duration": {
    description: "Duration of the hover and pressed transitions.",
    kind: "output",
  },
  "--_ease": {
    description: "Easing of the hover and pressed transitions.",
    kind: "input",
  },
  "--_font-size": {
    description: "The font size. `.ui-large` sets it.",
    kind: "input",
  },
  "--_icon-padding-inline": {
    description:
      "Inline padding on the side of a leading or trailing `svg`. `.ui-large` sets it.",
    kind: "input",
  },
  "--_icon-size": {
    description: "Width of an `svg`. `.ui-large` sets it.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the hover and pressed transitions. `0` turns them off.",
    kind: "input",
  },
  "--_padding-inline": {
    description: "The inline padding. `.ui-large` sets it.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description: 'Background of a button chip with `aria-pressed="true"`.',
    kind: "input",
  },
  "--_size": {
    description: "The height. Set by the size classes.",
    kind: "input",
  },
  "--_text-color": {
    description:
      "The current text color. Set by the variant, color classes and disabled states.",
    kind: "output",
  },
} satisfies CustomProperties
