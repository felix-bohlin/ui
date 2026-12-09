import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description: "Background of the group.",
    kind: "input",
  },
  "--_border-color": {
    description:
      "Color of the outline around the group and the lines between buttons.",
    kind: "input",
  },
  "--_divider-border-width": {
    description:
      "Width of the `CanvasText` borders that take the place of the shadow dividers in forced colors: `--ui-border-width` in browsers without gap decorations (`css/compat/toggle-group.css`), where the dividers are shadows, which forced colors drops.",
    kind: "output",
  },
  "--_divider-gap": {
    description:
      "The gap between toggle buttons and between rows, and the width of the column and row rules the browser draws in it, only between buttons. `0px` in browsers without gap decorations, where `--_divider-shadow` draws the lines.",
    kind: "output",
  },
  "--_divider-shadow": {
    description:
      "Shadow each toggle button draws on its start and top edges as the line between it and the buttons before and above it, which the group clips at its outer edge. In browsers without gap decorations (`css/compat/toggle-group.css`), one line of `--ui-border-width` in `--_border-color` on each edge, on the right in right-to-left.",
    kind: "output",
  },
  "--_inset": {
    description:
      "Padding of the group, and the space between its outline and the buttons: `--ui-toggle-group-selected-inset`, else `0px`. When the theme sets it, the buttons get rounded ends and the selected one `--ui-shadow-selected`.",
    kind: "input",
  },
  "--_radius": {
    description:
      "Corner radius of the group, capped at half of `--_size` so a round radius doesn't clip the end items.",
    kind: "input",
  },
  "--_selected-bg-color": {
    description:
      "Background of the selected button, set on each button in the group: `--ui-toggle-group-selected-bg-color`, else the `--ui-selected` of a standalone `ToggleButton`.",
    kind: "input",
  },
  "--_size": {
    description:
      "Height of a button in the group, which caps `--_radius`. Set by the size classes.",
    kind: "input",
  },
} satisfies CustomProperties
