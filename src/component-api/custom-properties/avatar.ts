import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "The background. Defaults to `--ui-avatar-bg-color`, else `--ui-primary`. An avatar with an `img` is always transparent.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "The font size of initials. Defaults to `--ui-avatar-font-size`, else `--ui-font-size-body`, set by the size classes.",
    kind: "input",
  },
  "--_icon-size": {
    description:
      "The maximum width of an `svg`. Set by `.ui-x-small` and `.ui-small`.",
    kind: "input",
  },
  "--_margin": {
    description:
      "How much avatars in a `.ui-avatar-group` overlap. Set on the group.",
    kind: "input",
  },
  "--_outline-color": {
    description:
      "The ring around each avatar in a `.ui-avatar-group`. Defaults to `--ui-avatar-border-color`, else `--ui-surface`. Set on the group.",
    kind: "input",
  },
  "--_outline-width": {
    description:
      "Width of the ring around each avatar in a `.ui-avatar-group`. Set on the group.",
    kind: "input",
  },
  "--_outlined-border-color": {
    description:
      "The border of `.ui-outlined`. Defaults to `--ui-border-color`.",
    kind: "input",
  },
  "--_size": {
    description:
      "The width and height. Defaults to `--ui-control-size`, set by the size classes, which read `--ui-avatar-size-small` and `--ui-avatar-size-large` first.",
    kind: "input",
  },
  "--_text-color": {
    description:
      "The text and icon color. Defaults to `--ui-avatar-text-color`, else `--ui-on-primary`.",
    kind: "input",
  },
  "--_tonal-bg-color": {
    description:
      "The background of `.ui-tonal`. Defaults to `--ui-primary-tonal`, or the palette tint.",
    kind: "input",
  },
  "--_tonal-text-color": {
    description:
      "The text and icon color of `.ui-tonal`. Defaults to `--ui-on-primary-tonal`, or the palette text on the tint.",
    kind: "input",
  },
} satisfies CustomProperties
