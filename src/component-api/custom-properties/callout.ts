import type { CustomProperties } from "../types"

export default {
  "--_bg-color": {
    description:
      "The current tint, drawn over `--_surface-bg-color`. Set by the severity classes and `.ui-outlined`.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "The current border color. `--ui-border-color-raised` when a theme sets it, otherwise `--ui-surface-tonal`. Set by the severity classes and `.ui-outlined`.",
    kind: "output",
  },
  "--_border-width": {
    description:
      "The border width. `--ui-callout-border-width`, or `--ui-border-width` when a theme leaves it unset.",
    kind: "input",
  },
  "--_content-gap": {
    description: "Space between the children of `.ui-content`.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "Font size of `.ui-content`. `--ui-callout-font-size`, or `--ui-font-size-small` when a theme leaves it unset. A toast reads `--ui-toast-font-size` first.",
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
    description:
      "Duration of the link color transition, `--ui-duration` times `--_motion`.",
    kind: "output",
  },
  "--_link-ease": {
    description:
      "Easing of the link color transition. Defaults to `--ui-ease`.",
    kind: "input",
  },
  "--_link-hover-text-color": {
    description:
      "Link color on hover and focus. Defaults to `--ui-primary-text`, not used in `.ui-outlined`.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the link color transition. `0` turns it off.",
    kind: "input",
  },
  "--_outlined-bg-color": {
    description: "Background of `.ui-outlined`. Defaults to `--ui-surface`.",
    kind: "input",
  },
  "--_outlined-border-color": {
    description:
      "Border color of `.ui-outlined`. Defaults to `--ui-border-color`, set by the severity classes.",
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
      "The padding, block then inline. `--ui-callout-padding-block` and `--ui-callout-padding-inline`, then `--ui-callout-padding`, or `--ui-space-4` when a theme leaves them unset. A toast reads `--ui-toast-padding-block` and `--ui-toast-padding-inline` first.",
    kind: "input",
  },
  "--_radius": {
    description:
      "The corner radius. `--ui-callout-radius`, or `--ui-radius` when a theme leaves it unset. A toast reads `--ui-toast-radius` first.",
    kind: "input",
  },
  "--_shadow": {
    description: "The shadow. Defaults to `--ui-shadow-surface`.",
    kind: "input",
  },
  "--_surface-bg-color": {
    description:
      "The opaque background under the tint. Defaults to `--ui-surface`.",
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
