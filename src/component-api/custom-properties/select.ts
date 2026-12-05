import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "Background of the picker. Set on `::picker(select)`; on the root it is the field background. Defaults to `--ui-surface-raised`.",
    kind: "input",
  },
  "--_divider-gap": {
    description:
      "Room the lines of `.ui-border-top` options take, with the line in its middle. Set on `::picker(select)` to twice `--ui-menu-divider-gap`, which falls back to `--ui-list-divider-gap`, then `--ui-space-2`; smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_ease-move": {
    description:
      "Easing of the picker scale: `--ui-ease-move` while opening, if set, else `--_ease`.",
    kind: "output",
  },
  "--_item-gap": {
    description:
      "Gap between the parts of an option. Set on `::picker(select)`, smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_item-min-block-size": {
    description:
      "Least height of the options. Set on `::picker(select)` to `--ui-menu-item-size`, which falls back to `--ui-list-item-size`, then `--ui-control-size`.",
    kind: "input",
  },
  "--_item-padding-block": {
    description:
      "Vertical padding of the options. Set on `::picker(select)` to `--ui-menu-item-padding-block`, which falls back to `--ui-list-item-padding-block`, then `--ui-space-2`.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "Horizontal padding of the picker. Set on `::picker(select)` from `--ui-menu-padding-inline`, or `0px` when a theme leaves it unset.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description:
      "Background of the chosen option. Set on `::picker(select)` from `--ui-select-selected-bg-color`, else `--ui-selected`, else `--ui-primary` at `--ui-state-selected-alpha-accent`.",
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
      "Text color of the chosen option and its description. `--ui-select-selected-text-color`; when a theme leaves it unset, the option takes `--ui-on-selected`, else its own color.",
    kind: "input",
  },
  "--_start-size": {
    description:
      "Size of the icons in an option and of the check. Set on `::picker(select)`, smaller in `.ui-dense`.",
    kind: "input",
  },
} satisfies CustomProperties
