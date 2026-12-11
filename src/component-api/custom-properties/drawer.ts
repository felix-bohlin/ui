import type { CustomProperties } from "../types"

export default {
  "--_backdrop-bg-color": {
    description:
      "The backdrop color. `card.css` declares it for dialogs and drawers, and `.ui-backdrop-transparent` clears it.",
    kind: "input",
  },
  "--_backdrop-blur": {
    description:
      "The backdrop filter. `card.css` declares it for dialogs and drawers, and `.ui-backdrop-transparent` removes it.",
    kind: "input",
  },
  "--_bg-color": {
    description: "The background.",
    kind: "input",
  },
  "--_bg-image": {
    description: "The image over the background, such as a gradient.",
    kind: "input",
  },
  "--_block-size": {
    description: "Height of `.ui-block-start` and `.ui-block-end` drawers.",
    kind: "input",
  },
  "--_border-color": {
    description:
      "Color of the `.ui-header` and `.ui-footer` dividers, and of the inner edge unless a theme sets `--ui-border-color-raised`.",
    kind: "input",
  },
  "--_border-width": {
    description:
      "Width of the inner edge border, and of the `.ui-header` and `.ui-footer` dividers unless a theme sets `--ui-drawer-divider-border-width`.",
    kind: "input",
  },
  "--_closed-translate": {
    description:
      "Where the drawer slides from and back to: off the inline start by default, the inline end with `.ui-inline-end` (both mirrored by `--_direction`), and the top or bottom with `.ui-block-start` and `.ui-block-end`.",
    kind: "output",
  },
  "--_content-padding": {
    description: "Padding of `.ui-content`.",
    kind: "input",
  },
  "--_direction": {
    description: "Direction of the inline slide, `-1` in right-to-left.",
    kind: "output",
  },
  "--_duration": {
    description: "Duration of the transitions.",
    kind: "output",
  },
  "--_ease": {
    description:
      "Easing of the slide and backdrop fade. `--ui-ease-enter` while opening and `--ui-ease-exit` while closing.",
    kind: "output",
  },
  "--_edge-border-color": {
    description: "Color of the inner edge border.",
    kind: "input",
  },
  "--_footer-padding": {
    description: "Padding of `.ui-footer`.",
    kind: "input",
  },
  "--_handle-block-size": {
    description: "Thickness of the grab handle.",
    kind: "input",
  },
  "--_handle-border-color": {
    description:
      "Color of the grab handle a drawer at the block start or end shows on a touch screen, or with every pointer when a theme sets `--ui-drawer-handle-block-size` or `--ui-drawer-handle-inline-size`.",
    kind: "input",
  },
  "--_handle-inline-size": {
    description: "Length of the grab handle.",
    kind: "input",
  },
  "--_header-padding": {
    description: "Padding of `.ui-header`.",
    kind: "input",
  },
  "--_inline-size": {
    description:
      "Width of drawers that open from the inline start or end, capped to the viewport.",
    kind: "input",
  },
  "--_motion": {
    description: "Motion multiplier for the transitions. `0` turns them off.",
    kind: "input",
  },
  "--_shadow": {
    description: "The shadow.",
    kind: "input",
  },
  "--_swipe-offset": {
    description:
      "How far a swipe has moved the open drawer toward its edge. `opui-css/elements/drawer-swipe.js` sets it on the drawer while a finger drags it.",
    kind: "input",
  },
  "--_swipe-progress": {
    description:
      "The share of its size a swipe has moved the drawer, from `0` to `1`. `opui-css/elements/drawer-swipe.js` sets it while a finger drags the drawer, and the backdrop fades by it.",
    kind: "input",
  },
  "--_text-color": {
    description: "The text color.",
    kind: "input",
  },
} satisfies CustomProperties
