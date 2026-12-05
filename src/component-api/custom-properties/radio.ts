import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "Fill and border of the checked circle. `SelectedItem` in forced colors, and `GrayText` there when disabled.",
    kind: "input",
  },
  "--_border-color": {
    description:
      "Border of the radio input. `choice.css` sets the default, `--ui-choice-checked-border-color`, else `--_accent`, when checked and `--ui-invalid` when invalid, and `GrayText` in forced colors when disabled. Set on `input`.",
    kind: "output",
  },
  "--_dot-bg-color": {
    description:
      "Color of the checked dot. `--ui-radio-dot-bg-color`, else `--_on-accent`, and `--_on-accent` in forced colors. Set on `input`.",
    kind: "output",
  },
  "--_dot-radius": {
    description:
      "Radius of the checked dot, computed from `--_size` and `--_rest-border-width`, so the dot keeps its size when a focused radio's border grows. Half of `--_dot-size` when that isn't `auto`.",
    kind: "output",
  },
  "--_dot-size": {
    description:
      "Diameter of the checked dot: `--ui-radio-dot-size`, which the size classes and a dense `List` set to `auto`, else `auto`, where the dot fits the radio.",
    kind: "output",
  },
  "--_on-accent": {
    description:
      "Color of the dot on `--_accent`. `SelectedItemText` in forced colors.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description:
      "Background of the checked radio around its dot. `--ui-radio-checked-bg-color`, else `--_accent`, and `--_accent` in forced colors. Set on `input`.",
    kind: "output",
  },
  "--_size": {
    description:
      "Width and height of the radio input. `choice.css` declares it, and the radio sets it to `--ui-radio-size`, which the size classes and a dense `List` set to their `--ui-choice-size`, else `--ui-choice-size`.",
    kind: "input",
  },
} satisfies CustomProperties
