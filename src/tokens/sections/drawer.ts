import type { TokenSection } from "../spec.ts"

export default {
  key: "drawer",
  tier: "component",
  title: "Drawer",
  tokens: [
    {
      description: { what: "Background of `Drawer`" },
      extends: "--ui-dialog-bg-color",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        note: "Drawers at the inline start or end take `--ui-drawer-inline-side-radius`.",
        what: "Corner radius of the inner corners of a `Drawer` at the block start or end",
      },
      fallback: "0px",
      kind: "optional",
      part: "block-side",
      property: "radius",
    },
    {
      axis: "block",
      description: {
        note: "`calc-size(auto, min(size, 100dvb - 6rem))` fits it to its content.",
        what: "Height of a `Drawer` at the block start or end",
      },
      fallback: "min(80dvb, 650px)",
      kind: "optional",
      property: "size",
      unscaled:
        "the size of the drawer panel, a layout length the screen caps, like `--ui-dialog-max-inline-size`, which follows neither primitive",
    },
    {
      description: {
        note: "The edge keeps its border.",
        what: "Width of the lines under the header and above the footer of a `Drawer`",
      },
      fallback: "var(--ui-border-width)",
      kind: "optional",
      part: "divider",
      property: "border-width",
      read: "var(--_border-width)",
    },
    {
      description: {
        what: "Color of the grab handle of a `Drawer` at the block start or end",
      },
      fallback: "var(--ui-border-color)",
      kind: "optional",
      part: "handle",
      property: "bg-color",
    },
    {
      axis: "block",
      description: {
        note: "Setting it or `--ui-drawer-handle-inline-size` shows the handle with every pointer, not only on touch screens.",
        what: "Thickness of the grab handle of a `Drawer` at the block start or end",
      },
      fallback: "calc(0.25rem * var(--ui-density))",
      kind: "optional",
      part: "handle",
      presence: true,
      property: "size",
    },
    {
      axis: "inline",
      description: {
        note: "Setting it or `--ui-drawer-handle-block-size` shows the handle with every pointer, not only on touch screens.",
        what: "Length of the grab handle of a `Drawer` at the block start or end",
      },
      fallback: "calc(2rem * var(--ui-density))",
      kind: "optional",
      part: "handle",
      presence: true,
      property: "size",
    },
    {
      description: {
        note: "Drawers at the block start or end take `--ui-drawer-block-side-radius`.",
        what: "Radius of the inner corners of a `Drawer` at the inline start or end",
      },
      fallback: "0px",
      kind: "optional",
      part: "inline-side",
      property: "radius",
    },
    {
      axis: "inline",
      description: {
        what: "Width of a `Drawer` at the inline start or end, capped to the screen",
      },
      fallback: "375px",
      kind: "optional",
      property: "size",
      unscaled:
        "the size of the drawer panel, a layout length the screen caps, like `--ui-dialog-max-inline-size`, which follows neither primitive",
    },
    {
      description: {
        what: "Padding of the header, content and footer of a `Drawer`",
      },
      extends: "--ui-dialog-padding",
      kind: "optional",
      property: "padding",
    },
    {
      description: { what: "Shadow of `Drawer`" },
      extends: "--ui-dialog-shadow",
      kind: "optional",
      property: "shadow",
    },
    {
      description: { what: "Font size of a heading in a `Drawer` header" },
      extends: "--ui-dialog-title-font-size",
      kind: "optional",
      part: "title",
      property: "font-size",
    },
  ],
} satisfies TokenSection
