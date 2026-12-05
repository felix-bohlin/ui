import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description: "The background. Defaults to `--ui-surface-raised`.",
    kind: "input",
  },
  "--_bg-image": {
    description:
      "The image over the background, such as a gradient. Defaults to `--ui-surface-raised-image`, `none` unless a theme sets it.",
    kind: "input",
  },
  "--_border-color": {
    description:
      "The edge color. `--ui-border-color-raised` when a theme sets it, otherwise `--ui-border-color`.",
    kind: "input",
  },
  "--_border-width": {
    description: "The border width. Defaults to `--ui-border-width`.",
    kind: "input",
  },
  "--_divider-border-color": {
    description:
      "Color of the item separators. Defaults to `--ui-border-color`.",
    kind: "input",
  },
  "--_divider-gap": {
    description:
      "Room the lines between items take, with the line in its middle: twice `--ui-menu-divider-gap`, which falls back to `--ui-list-divider-gap`, then `--ui-space-2`. Smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_duration": {
    description:
      "Duration of the transitions, `--ui-duration-slow` times `--_motion`.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the open and close transitions. `--ui-ease-enter` while opening and `--ui-ease-exit` while closing.",
    kind: "output",
  },
  "--_ease-move": {
    description:
      "Easing of the scale. `--ui-ease-move` while opening when a theme sets it, otherwise `--_ease`.",
    kind: "output",
  },
  "--_fit-max-block-size": {
    description:
      "Maximum height of a popover menu in the space on its side: `--_max-block-size`, capped to that space minus `--_offset` at both ends. Needs `calc-size()`, and the `--ui-menu-block-end` and `--ui-menu-block-start` fallbacks read it too.",
    kind: "output",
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
    description:
      "Least height of the items. `--ui-menu-item-size`, which falls back to `--ui-list-item-size`, then `--ui-control-size`.",
    kind: "input",
  },
  "--_item-padding-block": {
    description:
      "Vertical padding of the items. `--ui-menu-item-padding-block`, which falls back to `--ui-list-item-padding-block`, then `--ui-space-2`.",
    kind: "input",
  },
  "--_margin-block": {
    description:
      "Block margin of a popover menu, `--_offset` or `0` depending on the side.",
    kind: "output",
  },
  "--_margin-inline": {
    description:
      "Inline margin of a popover menu, `--_offset` for `.ui-inline-start` and `.ui-inline-end`.",
    kind: "output",
  },
  "--_max-block-size": {
    description: "Maximum height.",
    kind: "input",
  },
  "--_min-block-size": {
    description:
      "Height a popover menu keeps when space is tight, unless its content is shorter. Needs `calc-size()`.",
    kind: "input",
  },
  "--_min-inline-size": {
    description:
      "Minimum width. `--ui-menu-min-inline-size`, or `12rem` when a theme leaves it unset. A popover menu is also at least as wide as its invoker.",
    kind: "input",
  },
  "--_motion": {
    description: "Motion multiplier for the transitions. `0` turns them off.",
    kind: "input",
  },
  "--_offset": {
    description: "Gap between a popover menu and its invoker.",
    kind: "input",
  },
  "--_padding-block": {
    description:
      "Vertical padding of the menu, which also places its scroll shadows. `--ui-menu-padding-block`, or `--ui-space-1` when a theme leaves it unset.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "Horizontal padding between the edge of the menu and its items. `--ui-menu-padding-inline`, or `0px` when a theme leaves it unset.",
    kind: "input",
  },
  "--_position-area": {
    description:
      "The `position-area` of a popover menu, from `--_side` and `--_span`. `--ui-anchor-position-area` overrides it.",
    kind: "output",
  },
  "--_radius": {
    description:
      "The corner radius. Defaults to `--ui-menu-radius`, or `--ui-radius` when the theme doesn't set it.",
    kind: "input",
  },
  "--_scroll-shadow": {
    description:
      "The shadow at an edge of a scrolling menu with more beyond it. Defaults to `--ui-shadow-scroll`.",
    kind: "input",
  },
  "--_selected-shadow": {
    description:
      "`none`: the current item is marked with a check (`--_check-image`) instead of the bar a `List` draws.",
    kind: "output",
  },
  "--_shadow": {
    description: "The shadow. Defaults to `--ui-shadow-overlay`.",
    kind: "input",
  },
  "--_side": {
    description:
      "Side of the invoker the menu opens on, a `self-` keyword so it follows the menu's own direction. Set by `.ui-block-start`, `.ui-inline-start` and `.ui-inline-end`.",
    kind: "output",
  },
  "--_span": {
    description:
      "Direction the menu extends along the invoker. Set by the side classes and `.ui-align-end`.",
    kind: "output",
  },
} satisfies CustomProperties
