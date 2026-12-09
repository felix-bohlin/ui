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
    description: "Height the label in `choice.css` centers on.",
    kind: "output",
  },
  "--_thumb-bg-color": {
    description:
      "Color of the unchecked thumb. The checked thumb uses `--ui-switch-thumb-checked-bg-color`, else `--_on-accent`.",
    kind: "input",
  },
  "--_thumb-checked-size": {
    description:
      "Size the checked thumb grows to. The size classes and a `List` or `Menu` set `--ui-switch-thumb-checked-size` to `auto`, where it grows to the track height less four border widths.",
    kind: "output",
  },
  "--_thumb-inline-size": {
    description:
      "Width of the thumb: `--_thumb-size` times `--ui-switch-thumb-aspect-ratio`, else `--_thumb-size` for a round thumb.",
    kind: "output",
  },
  "--_thumb-inset": {
    description: "Gap between the thumb and the track edge.",
    kind: "output",
  },
  "--_thumb-inset-inline": {
    description:
      "Gap between the thumb and the start or end of the track. The size classes and a `List` or `Menu` set `--ui-switch-thumb-inset` to the even inset of their size.",
    kind: "output",
  },
  "--_thumb-outline-width": {
    description:
      "Current outline width that grows the thumb. Set by the checked and active states. A thumb with `--ui-switch-thumb-border-color` has no outline, so it doesn't grow.",
    kind: "output",
  },
  "--_thumb-size": {
    description:
      "Height of the thumb, and its width unless the theme sets `--ui-switch-thumb-aspect-ratio`. Set by the size classes.",
    kind: "input",
  },
  "--_track-bg-color": {
    description: "Background of the unchecked track.",
    kind: "input",
  },
  "--_track-block-size": {
    description: "Height of the track. Set by the size classes.",
    kind: "input",
  },
  "--_track-border-color": {
    description:
      "Border of the track, like the checkbox and radio borders, and `--ui-choice-checked-border-color`, else `--_accent`, when checked. A focused switch draws `--ui-focus-border-color` instead when the theme sets it.",
    kind: "input",
  },
  "--_track-inline-size": {
    description: "Width of the track. Set by the size classes.",
    kind: "input",
  },
} satisfies CustomProperties
