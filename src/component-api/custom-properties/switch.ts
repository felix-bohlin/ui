import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "Fill and border of the checked track. In forced colors `SelectedItem`, `GrayText` when disabled.",
    kind: "input",
  },
  "--_icon-inset": {
    description:
      "Gap between an icon and the end of the track it sits at, which centers the icon between that end and the thumb.",
    kind: "output",
  },
  "--_icon-size": {
    description:
      "Size of the `.ui-icon-checked` and `.ui-icon-unchecked` icons: half the track height, or less where the space beside the thumb is narrower.",
    kind: "output",
  },
  "--_on-accent": {
    description:
      "Color of the checked thumb on `--_accent`. `SelectedItemText` in forced colors.",
    kind: "input",
  },
  "--_size": {
    description:
      "Height the label in `choice.css` centers on, `--_track-block-size`.",
    kind: "output",
  },
  "--_thumb-bg-color": {
    description:
      "Color of the unchecked thumb. Defaults to `--ui-switch-thumb-bg-color`. The checked thumb uses `--ui-switch-thumb-checked-bg-color`, else `--_on-accent`.",
    kind: "input",
  },
  "--_thumb-checked-size": {
    description:
      "Size the checked thumb grows to: `--ui-switch-thumb-checked-size`, which the size classes and a `List` or `Menu` set to `auto`, else `auto`, where it grows to the track height less four border widths.",
    kind: "output",
  },
  "--_thumb-inset": {
    description:
      "Gap between the thumb and the track edge, computed from `--_track-block-size` and `--_thumb-size`.",
    kind: "output",
  },
  "--_thumb-inset-inline": {
    description:
      "Gap between the thumb and the start or end of the track. Defaults to `--ui-switch-thumb-inset`, which the size classes and a `List` or `Menu` set to the even inset of their size, else `--_thumb-inset`.",
    kind: "output",
  },
  "--_thumb-outline-width": {
    description:
      "Current outline width that grows the thumb. Set by the checked and active states. A thumb with `--ui-switch-thumb-border-color` has no outline, so it doesn't grow.",
    kind: "output",
  },
  "--_thumb-size": {
    description:
      "Width and height of the thumb. Defaults to `--ui-switch-thumb-size`, set by the size classes.",
    kind: "input",
  },
  "--_track-bg-color": {
    description:
      "Background of the unchecked track. `--ui-switch-track-bg-color` when the theme sets it, else `--ui-track-bg-color`, otherwise `--ui-surface-tonal`, at `0.58` lightness in dark mode.",
    kind: "input",
  },
  "--_track-block-size": {
    description:
      "Height of the track. Defaults to `--ui-switch-track-block-size`, set by the size classes.",
    kind: "input",
  },
  "--_track-border-color": {
    description:
      "Border of the track. Defaults to `--ui-choice-border-color`, or `--ui-field-border-color` when the theme leaves it unset, like the checkbox and radio borders, and `--ui-choice-checked-border-color`, else `--_accent`, when checked. A focused switch draws `--ui-focus-border-color` instead when the theme sets it.",
    kind: "input",
  },
  "--_track-inline-size": {
    description:
      "Width of the track. Defaults to `--ui-switch-track-inline-size`, set by the size classes.",
    kind: "input",
  },
} satisfies CustomProperties
