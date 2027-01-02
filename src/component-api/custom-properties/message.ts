import type { CustomProperties } from "../types"

export default {
  "--_actions-opacity": {
    description:
      "Opacity of the actions on a device that can hover, while the message isn't hovered, doesn't hold focus and has no popover open. `1` always shows them.",
    kind: "input",
  },
  "--_avatar-size": {
    description: "Size of the avatar next to the bubble.",
    kind: "input",
  },
  "--_bg-color": {
    description:
      "Background of the bubble. `--ui-message-outgoing-bg-color`, else `--ui-primary`, with `.ui-outgoing`.",
    kind: "input",
  },
  "--_block-end-radius": {
    description:
      "Radius of the bubble's corner on the avatar side at the bottom. Tightened on every message of a run but the last.",
    kind: "output",
  },
  "--_block-start-radius": {
    description:
      "Radius of the bubble's corner on the avatar side at the top. Tightened on every message of a run but the first.",
    kind: "output",
  },
  "--_dot-image": {
    description: "One dot of the typing indicator.",
    kind: "output",
  },
  "--_duration": {
    description: "Duration of the fade of the actions.",
    kind: "output",
  },
  "--_ease": {
    description: "Easing of the fade of the actions.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "Font size of the avatar's initials, set on the `.ui-avatar` in the `start` slot.",
    kind: "output",
  },
  "--_max-inline-size": {
    description: "Widest bubble, at most 85% of the list.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Multiplies the typing animation and the fade of the actions. `0` under reduced motion.",
    kind: "input",
  },
  "--_radius": {
    description:
      "Radius of the bubble corners, larger with `corner-shape: squircle` when the theme leaves `--ui-message-radius` unset.",
    kind: "input",
  },
  "--_size": {
    description: "Size of the `.ui-avatar` in the `start` slot.",
    kind: "output",
  },
  "--_text-color": {
    description:
      "Text color in the bubble. `--ui-message-outgoing-text-color`, else `--ui-on-primary`, with `.ui-outgoing`.",
    kind: "input",
  },
  "--_tight-radius": {
    description:
      "Radius of the corners inside a run, and of an image or a video in `.ui-stretch`.",
    kind: "input",
  },
} satisfies CustomProperties
