import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "Background of the picker. Set on `::picker(select)`; on the root it is the field background.",
    kind: "input",
  },
  "--_divider-gap": {
    description:
      "Room the lines of `.ui-border-top` options take, with the line in its middle. Set on `::picker(select)`, smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_ease-move": {
    description: "Easing of the picker scale while it opens.",
    kind: "output",
  },
  "--_item-gap": {
    description:
      "Gap between the parts of an option. Set on `::picker(select)`, smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_item-min-block-size": {
    description: "Least height of the options. Set on `::picker(select)`.",
    kind: "input",
  },
  "--_item-padding-block": {
    description: "Vertical padding of the options. Set on `::picker(select)`.",
    kind: "input",
  },
  "--_padding-inline": {
    description: "Horizontal padding of the picker. Set on `::picker(select)`.",
    kind: "input",
  },
  "--_picker-bg-image": {
    description:
      "The image over the picker's background, such as a gradient. Set on the `select`, whose picker reads it.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description: "Background of the chosen option. Set on `::picker(select)`.",
    kind: "input",
  },
  "--_selected-indicator-offset": {
    description:
      "Horizontal offset of the selected bar, negated in right-to-left text. Only used when `--_selected-shadow` is set.",
    kind: "output",
  },
  "--_selected-shadow": {
    description:
      "`none`: the picker marks the selected option with `::checkmark` (`--_check-image`), not a bar.",
    kind: "output",
  },
  "--_selected-text-color": {
    description:
      "Text color of the chosen option and its description. When a theme leaves both tokens unset, the option keeps its own color.",
    kind: "input",
  },
  "--_start-size": {
    description:
      "Size of the icons in an option and of the check. Set on `::picker(select)`, smaller in `.ui-dense`.",
    kind: "input",
  },
} satisfies CustomProperties
