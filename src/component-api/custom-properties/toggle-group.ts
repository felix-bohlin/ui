import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "Background of the group, made transparent by `--_joined-fraction` once a theme sets `--ui-toggle-group-gap`.",
    kind: "input",
  },
  "--_border-color": {
    description:
      "Color of the outline around the group and the lines between buttons. Each button inherits it, and takes its own back (`revert-layer`) once a theme sets `--ui-toggle-group-gap`, so a selected or disabled button colors its border as it does on its own.",
    kind: "input",
  },
  "--_divider-border-width": {
    description:
      "Width of the `CanvasText` borders that take the place of the shadow dividers in forced colors: `--ui-border-width` in browsers without gap decorations (`css/compat/toggle-group.css`), where the dividers are shadows, which forced colors drops.",
    kind: "output",
  },
  "--_divider-gap": {
    description:
      "The gap between toggle buttons and between rows, and the width of the column and row rules the browser draws in it, only between buttons. `0px` in browsers without gap decorations, where `--_divider-shadow` draws the lines. `--_joined-fraction` scales it, so it is `0px` once a theme sets `--ui-toggle-group-gap`: the group then adds `--_gap` to it and draws no rule.",
    kind: "output",
  },
  "--_divider-shadow": {
    description:
      "Shadow each toggle button draws on its start and top edges as the line between it and the buttons before and above it, which the group clips at its outer edge. In browsers without gap decorations (`css/compat/toggle-group.css`), one line of `--ui-border-width` in `--_border-color` on each edge, on the right in right-to-left.",
    kind: "output",
  },
  "--_end-radius": {
    description:
      "Corner radius of a button's end corners once a theme sets `--ui-toggle-group-gap`: `--_radius` on the last button, `--_inner-radius` on the others.",
    kind: "output",
  },
  "--_gap": {
    description:
      "`--ui-toggle-group-gap`, read without a fallback, so it is unset until a theme sets the token, and unset in `.ui-vertical`, which stays joined. The group adds it to `--_divider-gap` between buttons and rows, and its buttons query it to set themselves apart. `Reactions` unsets it on its pills.",
    kind: "output",
  },
  "--_inner-active-radius": {
    description:
      "Corner radius where a pressed button meets the next once a theme sets `--ui-toggle-group-gap`, from `--ui-toggle-group-inner-active-radius`, or `--ui-toggle-group-inner-radius` when unset, and at most `--_radius`.",
    kind: "output",
  },
  "--_inner-radius": {
    description:
      "Corner radius where two buttons meet once a theme sets `--ui-toggle-group-gap`, from `--ui-toggle-group-inner-radius` and at most `--_radius`. A selected button sets it to `--_inner-selected-radius`, and a pressed one to `--_inner-active-radius`, which wins.",
    kind: "output",
  },
  "--_inner-selected-radius": {
    description:
      "Corner radius where a selected button meets the next once a theme sets `--ui-toggle-group-gap`, from `--ui-toggle-group-inner-selected-radius` and at most `--_radius`, so a large value rounds the button fully.",
    kind: "output",
  },
  "--_joined-fraction": {
    description:
      "`1` while `--_gap` is unset and the buttons join, `0` once a theme sets `--ui-toggle-group-gap`, from the sign of `--_gap`. It scales `--_divider-gap` and the group's background, corners and outline, so separate buttons sit on no shared shape and the group draws no line between them.",
    kind: "output",
  },
  "--_radius": {
    description:
      "Corner radius of the group, capped at half of `--_size` so a round radius doesn't clip the end items. Once a theme sets `--ui-toggle-group-gap`, the outer corners of the first and last buttons instead.",
    kind: "input",
  },
  "--_size": {
    description:
      "Height of a button in the group, which caps `--_radius`. Set by the size classes.",
    kind: "input",
  },
  "--_start-radius": {
    description:
      "Corner radius of a button's start corners once a theme sets `--ui-toggle-group-gap`: `--_radius` on the first button, `--_inner-radius` on the others.",
    kind: "output",
  },
} satisfies CustomProperties
