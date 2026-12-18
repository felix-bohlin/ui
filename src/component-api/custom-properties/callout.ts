import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "The current tint, drawn over `--_surface-bg-color`. Set by the severity classes and `.ui-outlined`.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "The current border color. Set by the severity classes and `.ui-outlined`.",
    kind: "output",
  },
  "--_border-width": {
    description: "The border width.",
    kind: "input",
  },
  "--_content-gap": {
    description: "Space between the children of `.ui-content`.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "Font size of `.ui-content`. A toast reads `--ui-toast-font-size` first.",
    kind: "input",
  },
  "--_gap": {
    description: "Gap between a direct child `svg` and `.ui-content`.",
    kind: "input",
  },
  "--_icon-image": {
    description:
      "The severity icon painted into an empty direct child `svg`, like the one `CalloutIcon` renders. Set by the severity classes to `--ui-icon-critical`, `--ui-icon-info`, `--ui-icon-success` or `--ui-icon-warning`.",
    kind: "output",
  },
  "--_icon-size": {
    description: "Width of the icon column when there's a direct child `svg`.",
    kind: "input",
  },
  "--_icon-text-color": {
    description:
      "The current color of a direct child `svg`. Set by the severity classes and `.ui-outlined`.",
    kind: "output",
  },
  "--_link-duration": {
    description: "Duration of the link color transition.",
    kind: "output",
  },
  "--_link-ease": {
    description: "Easing of the link color transition.",
    kind: "input",
  },
  "--_link-hover-text-color": {
    description: "Link color on hover and focus, not used in `.ui-outlined`.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the link color transition. `0` turns it off.",
    kind: "input",
  },
  "--_outlined-bg-color": {
    description: "Background of `.ui-outlined`.",
    kind: "input",
  },
  "--_outlined-border-color": {
    description: "Border color of `.ui-outlined`. Set by the severity classes.",
    kind: "input",
  },
  "--_outlined-icon-text-color": {
    description: "Icon color of `.ui-outlined`. Set by the severity classes.",
    kind: "input",
  },
  "--_outlined-text-color": {
    description: "Text color of `.ui-outlined`. Set by the severity classes.",
    kind: "input",
  },
  "--_padding": {
    description:
      "The padding, block then inline. A toast reads `--ui-toast-padding-block` and `--ui-toast-padding-inline` first.",
    kind: "input",
  },
  "--_radius": {
    description: "The corner radius. A toast reads `--ui-toast-radius` first.",
    kind: "input",
  },
  "--_shadow": {
    description: "The shadow.",
    kind: "input",
  },
  "--_surface-bg-color": {
    description: "The opaque background under the tint.",
    kind: "input",
  },
  "--_text-color": {
    description:
      "The current text color. Set by the severity classes and `.ui-outlined`.",
    kind: "output",
  },
  "--_title-font-size": {
    description: "Font size of headings in `.ui-content`.",
    kind: "input",
  },
} satisfies CustomProperties
