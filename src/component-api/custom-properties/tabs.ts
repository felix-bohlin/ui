import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "Color of the selected label, and of the indicator of `.ui-line`. `--ui-tabs-accent`, or `--ui-text-strong` when a theme leaves it unset.",
    kind: "input",
  },
  "--_duration": {
    description:
      "Duration of the color transitions, `--ui-duration-fast` times `--_motion`.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the transitions and focus ring. Defaults to `--ui-ease`.",
    kind: "input",
  },
  "--_focus-ring-duration": {
    description:
      "Duration of the focus ring animation, `--ui-duration` times `--_motion`, slower than the `--_duration` of the transitions.",
    kind: "output",
  },
  "--_indicator-bg-color": {
    description:
      "Color of the line under the selected tab. `transparent` unless `.ui-line`, which reads `--ui-tabs-indicator-bg-color` and falls back to `--_accent`.",
    kind: "input",
  },
  "--_indicator-duration": {
    description:
      "Duration of the slide of the selected pill or line to another tab, `--ui-duration` times `--_motion`. Where anchor positioning works, one indicator on the root follows the selected tab.",
    kind: "output",
  },
  "--_indicator-size": {
    description:
      "Thickness of the line under the selected tab. `--ui-tabs-indicator-size`, or `--ui-border-width-large` when a theme leaves it unset.",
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
    description:
      "Inline padding of a tab. `--ui-tabs-padding-inline`, or `--ui-space-4` when a theme leaves it unset.",
    kind: "input",
  },
  "--_panel-gap": {
    description:
      "Space between the tab list and the panel. Defaults to `--ui-space-2`.",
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
    description:
      "Background of the selected tab. Defaults to `--ui-surface`, and in dark mode to `--ui-text-strong` at `--ui-state-selected-alpha-accent`; the variant classes set it.",
    kind: "input",
  },
  "--_selected-border-color": {
    description:
      "Border color of the selected tab. `--ui-control-border-color`, or `--ui-field-border-color` when the theme doesn't set it, so the pill reaches 3:1 against the track. `.ui-filled` sets it to `--ui-control-border-color-filled`, `transparent` when the theme doesn't set it, and `.ui-line` and `.ui-outlined` to `transparent`.",
    kind: "input",
  },
  "--_selected-radius": {
    description:
      "Corner radius of the selected tab. `--ui-tabs-selected-radius`, or `--_radius` less `--_inset` and `--_track-border-width`, so the corners nest.",
    kind: "input",
  },
  "--_selected-shadow": {
    description:
      "Shadow of the selected tab. Defaults to `--ui-shadow-selected`. `.ui-line` and `.ui-outlined` remove it.",
    kind: "input",
  },
  "--_selected-text-color": {
    description:
      "Text color of the selected tab. `--ui-tabs-selected-text-color`, or `--_accent` when a theme leaves it unset. `.ui-line` and `.ui-outlined` set it to `--_accent`, and `.ui-filled` to `--ui-on-selected-strong`.",
    kind: "input",
  },
  "--_size": {
    description:
      "Least height of a tab. `--ui-tabs-size`, or `auto` when a theme leaves it unset. `auto` in `.ui-line` and `.ui-vertical`.",
    kind: "input",
  },
  "--_text-color": {
    description:
      "Text color of the unselected tabs. Defaults to `--ui-text-subtle`.",
    kind: "input",
  },
  "--_track-bg-color": {
    description:
      "Background of each tab label, which together make the track behind the selected pill. `--ui-tabs-bg-color`, or `--ui-surface-tonal` when a theme leaves it unset.",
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
