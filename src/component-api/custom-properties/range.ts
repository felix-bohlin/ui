import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "Color of the thumb, its ripple and the track fill. `--ui-invalid` when invalid.",
    kind: "input",
  },
  "--_focus-ring-duration": {
    description: "Duration of the focus ring animation.",
    kind: "output",
  },
  "--_forced-fill-bg-color": {
    description:
      "Thumb and fill color in forced colors mode: `SelectedItem`, `GrayText` when disabled.",
    kind: "output",
  },
  "--_forced-track-bg-color": {
    description:
      "Track color in forced colors mode: `CanvasText`, `GrayText` when disabled.",
    kind: "output",
  },
  "--_padding": {
    description:
      "Padding around the `input` that keeps the thumb and its ripple unclipped, from `--_thumb-size`.",
    kind: "output",
  },
  "--_thumb-bg-color": {
    description:
      "Thumb color. `--ui-text-disabled` when disabled unless `--ui-control-disabled` is `fade`.",
    kind: "output",
  },
  "--_thumb-border-color": {
    description: "Color of the ring around the thumb. Set on the `<input>`.",
    kind: "input",
  },
  "--_thumb-border-width": {
    description: "Width of the ring around the thumb. Set on the `<input>`.",
    kind: "input",
  },
  "--_thumb-duration": {
    description: "Duration of the thumb ripple transition.",
    kind: "output",
  },
  "--_thumb-inline-size": {
    description:
      "Width of the thumb: `--_thumb-size` times `--ui-range-thumb-aspect-ratio`, else `--_thumb-size` for a round thumb.",
    kind: "output",
  },
  "--_thumb-offset": {
    description: "Vertical offset that centers the thumb on the track.",
    kind: "output",
  },
  "--_thumb-ripple-bg-color": {
    description: "Color of the thumb ripple.",
    kind: "output",
  },
  "--_thumb-ripple-size": {
    description:
      "Width of the thumb ripple. Set by the hover and active states.",
    kind: "output",
  },
  "--_thumb-size": {
    description:
      "Height of the thumb, and its width unless the theme sets `--ui-range-thumb-aspect-ratio`. Set by the size classes, `30px` on touch screens except in `.ui-large`.",
    kind: "input",
  },
  "--_track-base-bg-color": {
    description:
      "Color of the empty track at rest. `--ui-surface` with more contrast, `--ui-surface-filled` in `.ui-filled`.",
    kind: "input",
  },
  "--_track-bg-color": {
    description: "Track color, shaded while pressed.",
    kind: "output",
  },
  "--_track-block-size": {
    description: "Height of the track. Set by the size classes.",
    kind: "input",
  },
  "--_track-fill-bg-color": {
    description: "Color of the track fill.",
    kind: "output",
  },
  "--_track-fill-fraction": {
    description: "Percentage of the track filled, from the thumb position.",
    kind: "output",
  },
  "--_track-radius": {
    description: "Corner radius of the track.",
    kind: "input",
  },
} satisfies CustomProperties
