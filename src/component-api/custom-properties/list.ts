import type { CustomProperties } from "../types"

export default {
  "--_actions-margin-inline": {
    description:
      "Room between the edge of a clickable item and the buttons beside it in `.ui-actions`. `0` in `.ui-flush`.",
    kind: "input",
  },
  "--_bg-color": {
    description:
      "Background of the list and its items. `.ui-transparent` and `.ui-tonal` set it.",
    kind: "input",
  },
  "--_check-image": {
    description:
      'The check on the selected item of a `.ui-menu`, a `[role="listbox"]` list or a select picker, as an image used as a mask in the text color.',
    kind: "input",
  },
  "--_description-text-color": {
    description:
      "Text color of the description paragraph in an item, and `--ui-on-selected` on a selected or current row when a theme sets it.",
    kind: "input",
  },
  "--_divider-border-color": {
    description:
      "Color of the lines between items in `.ui-bordered` and on `.ui-border-top` and `.ui-border-bottom`, mixed with 20% `--ui-text-strong` in `.ui-tonal`.",
    kind: "input",
  },
  "--_divider-gap": {
    description:
      "Room the lines between items in `.ui-bordered` and on `.ui-border-top` and `.ui-border-bottom` take, with the line in its middle. A menu reads `--ui-menu-divider-gap` first. Smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "Font size of a `.ui-avatar` in `.ui-start` or `.ui-end` of a `.ui-dense` list, like `.ui-x-small`. A size class on the avatar wins.",
    kind: "output",
  },
  "--_hover-bg-color": {
    description: "Background of hovered items.",
    kind: "input",
  },
  "--_hover-text-color": {
    description:
      "Text color of hovered items. When a theme leaves `--ui-list-item-hover-text-color` unset, items keep their own color. Critical `Menu` items set it to their own color.",
    kind: "input",
  },
  "--_icon-size": {
    description:
      "Icon size of a `.ui-avatar` in `.ui-start` or `.ui-end` of a `.ui-dense` list, like `.ui-x-small`. A size class on the avatar wins.",
    kind: "output",
  },
  "--_item-duration": {
    description:
      "Duration of the row transitions. A hovered row changes at once and fades back over this duration.",
    kind: "output",
  },
  "--_item-ease": {
    description: "Easing of the row transitions.",
    kind: "input",
  },
  "--_item-gap": {
    description: "Gap between the content of an item. Smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_item-min-block-size": {
    description:
      "Least height of items and options. A menu reads `--ui-menu-item-size` first. Dense lists set their own.",
    kind: "input",
  },
  "--_item-padding-block": {
    description:
      "Vertical padding of items and options. A menu reads `--ui-menu-item-padding-block` first. Dense lists set their own.",
    kind: "input",
  },
  "--_item-padding-inline": {
    description: "Horizontal padding of items, headings and options.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the row transitions of a `.ui-list`. `0` turns them off. A `Menu` and a select picker read their own.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "Horizontal padding between the edge of the list and its items. A `Menu` and the select picker set it from `--ui-menu-padding-inline`. The lines between items reach past it to the edges.",
    kind: "input",
  },
  "--_radius": {
    description:
      "The corner radius of a `.ui-list`, `0` when the list is a direct child of a `Card`, `Accordion` or `Dialog`, which round and clip it themselves.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description:
      "Background of selected and current items and options, stronger than `--_hover-bg-color`. With more contrast it is `--_hover-bg-color`, so the text keeps 7:1, and the bar marks the row.",
    kind: "input",
  },
  "--_selected-indicator-bg-color": {
    description:
      "Color of the bar on the start edge of selected and current items and options, which marks them without relying on the fill.",
    kind: "input",
  },
  "--_selected-indicator-offset": {
    description:
      "Horizontal offset of `--_selected-shadow`, negated in right-to-left text, so the bar stays on the start edge.",
    kind: "output",
  },
  "--_selected-indicator-size": {
    description: "Width of the bar on selected and current items.",
    kind: "input",
  },
  "--_selected-shadow": {
    description:
      'Inset shadow that draws the bar from `--_selected-indicator-bg-color` and `--_selected-indicator-offset`, on the start edge in both writing directions. `none` in a `.ui-menu`, a `[role="listbox"]` list and a select picker, which mark the selected item with a check.',
    kind: "output",
  },
  "--_selected-text-color": {
    description:
      "Text color of a chosen select option and its description. A select sets it from `--ui-select-selected-text-color` first. When neither is set, the option keeps its own color.",
    kind: "input",
  },
  "--_size": {
    description:
      "Size of a `.ui-avatar` in `.ui-start` or `.ui-end` of a `.ui-dense` list, like `.ui-x-small`. A size class on the avatar wins.",
    kind: "output",
  },
  "--_start-image-size": {
    description: "Width of a square image in `.ui-start`.",
    kind: "input",
  },
  "--_start-size": {
    description:
      "Maximum size of leading and trailing icons, and the indent of `.ui-inset` items. Smaller in `.ui-dense`.",
    kind: "input",
  },
  "--_start-video-size": {
    description: "Height of a video in `.ui-start`, which keeps a 16:9 ratio.",
    kind: "input",
  },
  "--_text-color": {
    description:
      "Text color of a `Button` without a color or a fill beside a clickable item: `--ui-on-selected` while the item is current and `--ui-list-item-hover-text-color` while it is hovered, when a theme sets them.",
    kind: "output",
  },
} satisfies CustomProperties
