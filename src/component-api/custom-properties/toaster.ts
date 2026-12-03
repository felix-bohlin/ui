import type { CustomProperties } from "../types"

export default {
  "--_accent": {
    description:
      "The accent of a toast's buttons, `--ui-toast-text-color` when a theme sets it. `button.css` declares it.",
    kind: "output",
  },
  "--_accent-text": {
    description:
      "The text color of a toast's buttons, `--ui-toast-text-color` when a theme sets it. `button.css` declares it.",
    kind: "output",
  },
  "--_bg-color": {
    description:
      "The fill of a toast, `--ui-toast-bg-color` when a theme sets it, otherwise the callout's. `callout.css` declares it.",
    kind: "output",
  },
  "--_border-color": {
    description:
      "The edge of a toast, `--ui-border-color-raised`, then `--ui-toast-bg-color`, when a theme sets `--ui-toast-bg-color`, otherwise the callout's. `callout.css` declares it.",
    kind: "output",
  },
  "--_duration": {
    description: "Duration of a toast fading and sliding in.",
    kind: "output",
  },
  "--_ease": {
    description: "Easing of a toast fading and sliding in.",
    kind: "input",
  },
  "--_font-size": {
    description:
      "Font size of a toast's text, `--ui-toast-font-size`, then `--ui-callout-font-size`, then `--ui-font-size-small`. `callout.css` declares it.",
    kind: "output",
  },
  "--_gap": {
    description: "Space between stacked toasts.",
    kind: "input",
  },
  "--_icon-text-color": {
    description:
      "Color of a toast's icon, the toast's text color when a theme sets `--ui-toast-text-color`, otherwise the callout's. `callout.css` declares it.",
    kind: "output",
  },
  "--_inset": {
    description: "Distance of the stack from the edges of the viewport.",
    kind: "input",
  },
  "--_inset-block": {
    description:
      "Distance of the stack from the top or bottom edge, `--_inset` by default. Raise it to clear a bottom navigation bar.",
    kind: "input",
  },
  "--_inset-inline": {
    description:
      "Distance of the stack from the side edges, `--_inset` by default. The stack's width leaves it on both sides.",
    kind: "input",
  },
  "--_max-inline-size": {
    description:
      "Maximum width of a toast. `--ui-toast-max-inline-size`, or `24rem` when a theme leaves it unset.",
    kind: "input",
  },
  "--_motion": {
    description: "Motion multiplier, `0` with reduced motion.",
    kind: "input",
  },
  "--_padding": {
    description:
      "Padding of a toast, block then inline: `--ui-toast-padding-block` and `--ui-toast-padding-inline`, then the callout's padding tokens, then `--ui-space-4`. `callout.css` declares it.",
    kind: "output",
  },
  "--_radius": {
    description:
      "Corner radius of a toast, `--ui-toast-radius`, then `--ui-callout-radius`, then `--ui-radius`. `callout.css` declares it.",
    kind: "output",
  },
  "--_shadow": {
    description:
      "Shadow of a toast, `--ui-toast-shadow`, or `--ui-shadow-overlay` when a theme leaves it unset.",
    kind: "output",
  },
  "--_text-color": {
    description:
      "Text color of a toast, `--ui-toast-text-color` when a theme sets it, otherwise the callout's. `callout.css` declares it.",
    kind: "output",
  },
} satisfies CustomProperties
