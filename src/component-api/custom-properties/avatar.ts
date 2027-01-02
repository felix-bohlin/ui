import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "The background. An avatar with an `img` is always transparent.",
    kind: "input",
  },
  "--_font-size": {
    description: "The font size of initials. Set by the size classes.",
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
      "The ring around each avatar in a `.ui-avatar-group`. Set on the group.",
    kind: "input",
  },
  "--_outline-width": {
    description:
      "Width of the ring around each avatar in a `.ui-avatar-group`. Set on the group.",
    kind: "input",
  },
  "--_outlined-border-color": {
    description: "The border of `.ui-outlined`.",
    kind: "input",
  },
  "--_size": {
    description:
      "The width and height. Set by the size classes, which read `--ui-avatar-size-small` and `--ui-avatar-size-large` first.",
    kind: "input",
  },
  "--_text-color": {
    description: "The text and icon color.",
    kind: "input",
  },
  "--_tonal-bg-color": {
    description: "The background of `.ui-tonal`.",
    kind: "input",
  },
  "--_tonal-text-color": {
    description: "The text and icon color of `.ui-tonal`.",
    kind: "input",
  },
} satisfies CustomProperties
