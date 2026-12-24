import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description: "The background.",
    kind: "input",
  },
  "--_divider-border-color": {
    description: "Color of the item separators.",
    kind: "input",
  },
  "--_divider-gap": {
    description:
      "Room the lines between items take, with the line in its middle. Smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_hover-bg-color": {
    description:
      "Hover background of `.ui-critical` items, from `--ui-palette-accent` of the critical palette.",
    kind: "output",
  },
  "--_hover-text-color": {
    description:
      "Hover text color of `.ui-critical` items, `--ui-palette-text` of the critical palette, so they keep their color when a theme sets `--ui-list-item-hover-text-color`.",
    kind: "output",
  },
  "--_item-min-block-size": {
    description: "Least height of the items.",
    kind: "input",
  },
  "--_item-padding-block": {
    description: "Vertical padding of the items.",
    kind: "input",
  },
  "--_margin-inline": {
    description:
      "Inline margin of a submenu with a side: `--ui-space-1`, plus the inline padding and border of its menu.",
    kind: "output",
  },
  "--_min-block-size": {
    description:
      "Height a popover menu keeps when space is tight, unless its content is shorter. Without `calc-size()`, it applies only below or above the trigger, once neither side fits.",
    kind: "input",
  },
  "--_min-inline-size": {
    description:
      "Minimum width. A popover menu is also at least as wide as its invoker.",
    kind: "input",
  },
  "--_offset": {
    description:
      "Gap between a submenu and its trigger item when it opens below or above it: `--ui-space-1`, plus the block padding and border of its menu.",
    kind: "output",
  },
  "--_padding-block": {
    description:
      "Vertical padding of the menu, which also places its scroll shadows.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "Horizontal padding between the edge of the menu and its items.",
    kind: "input",
  },
  "--_radius": {
    description: "The corner radius.",
    kind: "input",
  },
  "--_scroll-shadow": {
    description:
      "The shadow at an edge of a scrolling menu with more beyond it.",
    kind: "input",
  },
  "--_selected-shadow": {
    description:
      "`none`: the current item is marked with a check (`--_check-image`) instead of the bar a `List` draws.",
    kind: "output",
  },
} satisfies CustomProperties
