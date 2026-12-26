import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "Color of the selected label, and of the indicator of `.ui-line`.",
    kind: "input",
  },
  "--_duration": {
    description: "Duration of the color transitions.",
    kind: "output",
  },
  "--_ease": {
    description: "Easing of the transitions and focus ring.",
    kind: "input",
  },
  "--_focus-ring-duration": {
    description:
      "Duration of the focus ring animation, slower than the `--_duration` of the transitions.",
    kind: "output",
  },
  "--_indicator-bg-color": {
    description:
      "Color of the line under the selected tab. `.ui-line` reads `--ui-tabs-indicator-bg-color` and falls back to `--_accent`.",
    kind: "input",
  },
  "--_indicator-duration": {
    description:
      "Duration of the slide of the selected pill or line to another tab. Where anchor positioning works, one indicator on the root follows the selected tab.",
    kind: "output",
  },
  "--_indicator-size": {
    description: "Thickness of the line under the selected tab.",
    kind: "input",
  },
  "--_inset": {
    description:
      "Gap between the track edge and the selected tab's background. `0px` in `.ui-line`.",
    kind: "input",
  },
  "--_motion": {
    description: "Motion multiplier for the transitions. `0` turns them off.",
    kind: "input",
  },
  "--_padding-inline": {
    description: "Inline padding of a tab.",
    kind: "input",
  },
  "--_panel-gap": {
    description: "Space between the tab list and the panel.",
    kind: "input",
  },
  "--_panel-padding": {
    description:
      "Inline and block-end padding of the panel unless `.ui-overflow-wrap`, `--ui-focus-ring-offset` plus `--ui-focus-ring-width`, so a focus ring on a control at the panel's edge isn't clipped by the scroll container.",
    kind: "output",
  },
  "--_radius": {
    description:
      "Corner radius of the track. The selected tab's radius is reduced by `--_inset` and `--_track-border-width`.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description: "Background of the selected tab. The variant classes set it.",
    kind: "input",
  },
  "--_selected-border-color": {
    description:
      "Border color of the selected tab, so the pill reaches 3:1 against the track. `.ui-filled` sets it to `--ui-control-border-color-filled`, `transparent` when the theme doesn't set it, and `.ui-line` and `.ui-outlined` to `transparent`.",
    kind: "input",
  },
  "--_selected-radius": {
    description: "Corner radius of the selected tab, so the corners nest.",
    kind: "input",
  },
  "--_selected-shadow": {
    description:
      "Shadow of the selected tab. `.ui-line` and `.ui-outlined` remove it.",
    kind: "input",
  },
  "--_selected-text-color": {
    description:
      "Text color of the selected tab. `.ui-filled` sets it to `--ui-on-selected-strong`.",
    kind: "input",
  },
  "--_size": {
    description:
      "Least height of a tab. `auto` in `.ui-line` and `.ui-vertical`.",
    kind: "input",
  },
  "--_text-color": {
    description: "Text color of the unselected tabs.",
    kind: "input",
  },
  "--_track-bg-color": {
    description:
      "Background of each tab label, which together make the track behind the selected pill.",
    kind: "input",
  },
  "--_track-border-color": {
    description:
      "Border color of the track. `.ui-outlined` sets it to `--ui-control-border-color`, or `--ui-border-color` when the theme doesn't set it.",
    kind: "input",
  },
  "--_track-border-width": {
    description: "Border width of the track. `0px` in `.ui-line`.",
    kind: "input",
  },
} satisfies CustomProperties
