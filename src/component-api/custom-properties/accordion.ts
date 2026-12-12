import type { CustomProperties } from "../types"

export default {
  "--_actions-gap": {
    description: "Space between the buttons in `.ui-actions`.",
    kind: "input",
  },
  "--_actions-margin-block-start": {
    description: "Space above `.ui-actions`.",
    kind: "input",
  },
  "--_actions-padding-block-end": {
    description: "Bottom padding of `.ui-actions`.",
    kind: "input",
  },
  "--_actions-padding-inline": {
    description:
      "Inline padding of `.ui-actions`, at least the focus ring's space.",
    kind: "input",
  },
  "--_bg-color": {
    description:
      "The background. `--ui-accordion-bg-color`, else `--ui-surface`, by default, set by the other variants, and `transparent` in `.ui-transparent` and in groups.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "The border color. In `.ui-elevated` and `.ui-tonal`, `--ui-border-color-raised` when a theme sets it, otherwise `--ui-surface`. `--ui-border-color` in `.ui-outlined`, and `--ui-accordion-border-color` without a variant when a theme sets it.",
    kind: "output",
  },
  "--_border-width": {
    description: "The border width. Set by the variants.",
    kind: "output",
  },
  "--_content-padding-block": {
    description: "Block padding of `.ui-content`.",
    kind: "input",
  },
  "--_content-padding-inline": {
    description: "Inline padding of `.ui-content`.",
    kind: "input",
  },
  "--_divider-border-color": {
    description: "Color of the border between items in a group.",
    kind: "input",
  },
  "--_focus-ring-offset": {
    description:
      "Offset of the `summary` focus ring. Inside the summary, except in `.ui-transparent`.",
    kind: "input",
  },
  "--_group-radius": {
    description: "Corner radius of the first and last item in a group.",
    kind: "input",
  },
  "--_item-padding-inline": {
    description:
      "Inline padding of the items in a group. `0` when the card is `.ui-transparent`.",
    kind: "input",
  },
  "--_item-summary-bg-color": {
    description:
      "Background of the item `summary` in a group. `transparent` when the card is `.ui-transparent`.",
    kind: "input",
  },
  "--_item-summary-padding-inline": {
    description: "Inline padding of the item `summary` in a group.",
    kind: "input",
  },
  "--_item-summary-text-color": {
    description:
      "Text color of the item `summary` in a group. `currentColor` when the card is `.ui-transparent`.",
    kind: "input",
  },
  "--_margin-inline": {
    description:
      "The inline margin. `0`, except in `.ui-transparent` outside a group.",
    kind: "input",
  },
  "--_overflow": {
    description:
      "The overflow. `hidden`, except in `.ui-transparent` and in groups.",
    kind: "output",
  },
  "--_padding": {
    description: "Padding of `summary`, `.ui-content` and `.ui-actions`.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "Inline padding of `summary`, `.ui-content` and `.ui-actions`. `0` in `.ui-transparent`.",
    kind: "input",
  },
  "--_radius": {
    description: "The corner radius, also of the `summary` focus ring.",
    kind: "input",
  },
  "--_shadow": {
    description:
      "The shadow. `.ui-elevated` sets `--ui-shadow-elevated`, `.ui-tonal` and `.ui-outlined` set `--ui-shadow-surface`.",
    kind: "output",
  },
  "--_summary-bg-color": {
    description:
      "Background of `summary`. `--ui-accordion-summary-bg-color`, else `transparent`, except in `.ui-transparent`.",
    kind: "input",
  },
  "--_summary-padding-block": {
    description: "Block padding of `summary`.",
    kind: "input",
  },
  "--_summary-padding-inline": {
    description: "Inline padding of `summary`.",
    kind: "input",
  },
  "--_summary-text-color": {
    description:
      "Text color of `summary`. `--ui-accordion-summary-text-color`, else `currentColor`, except in `.ui-transparent`.",
    kind: "input",
  },
} satisfies CustomProperties
