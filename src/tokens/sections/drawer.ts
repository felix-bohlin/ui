import type { TokenSection } from "../spec.ts"

export default {
  key: "drawer",
  tier: "component",
  title: "Drawer",
  tokens: [
    {
      description:
        "Background of `Drawer`. When unset, `--ui-dialog-bg-color`, then `--ui-surface-overlay`, then `--ui-surface-raised`.",
      extends: "--ui-dialog-bg-color",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Corner radius of the inner corners of a `Drawer` at the block start or end. When unset, `0px`. Drawers at the inline start or end take `--ui-drawer-inline-radius`.",
      fallback: "0px",
      kind: "optional",
      part: "block",
      property: "radius",
    },
    {
      axis: "block",
      description:
        "Height of a `Drawer` at the block start or end. When unset, 80% of the screen, at most `650px`. `calc-size(auto, min(size, 100dvb - 6rem))` fits it to its content.",
      fallback: "min(80dvb, 650px)",
      kind: "optional",
      property: "size",
    },
    {
      description:
        "Width of the lines under the header and above the footer of a `Drawer`. When unset, `--ui-border-width`. The edge keeps its border.",
      fallback: "var(--ui-border-width)",
      kind: "optional",
      part: "divider",
      property: "border-width",
      read: "var(--_border-width)",
    },
    {
      description:
        "Color of the grab handle of a `Drawer` at the block start or end. When unset, `--ui-border-color`.",
      fallback: "var(--ui-border-color)",
      kind: "optional",
      part: "handle",
      property: "bg-color",
    },
    {
      axis: "block",
      description:
        "Thickness of the grab handle of a `Drawer` at the block start or end. When unset, `--ui-space-1`. Setting it or `--ui-drawer-handle-inline-size` shows the handle with every pointer, not only on touch screens.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
      part: "handle",
      presence: true,
      property: "size",
    },
    {
      axis: "inline",
      description:
        "Length of the grab handle of a `Drawer` at the block start or end. When unset, `--ui-space-8`. Setting it or `--ui-drawer-handle-block-size` shows the handle with every pointer, not only on touch screens.",
      fallback: "var(--ui-space-8)",
      kind: "optional",
      part: "handle",
      presence: true,
      property: "size",
    },
    {
      description:
        "Radius of the inner corners of a `Drawer` at the inline start or end. When unset, `0px`. Drawers at the block start or end take `--ui-drawer-block-radius`.",
      fallback: "0px",
      kind: "optional",
      part: "inline",
      property: "radius",
    },
    {
      axis: "inline",
      description:
        "Width of a `Drawer` at the inline start or end, capped to the screen. When unset, `375px`.",
      fallback: "375px",
      kind: "optional",
      property: "size",
    },
    {
      description:
        "Padding of the header, content and footer of a `Drawer`. When unset, `--ui-dialog-padding`, then `--ui-card-padding`, then `--ui-space-4`.",
      extends: "--ui-dialog-padding",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Shadow of `Drawer`. When unset, `--ui-dialog-shadow`, then `--ui-shadow-overlay`.",
      extends: "--ui-dialog-shadow",
      kind: "optional",
      property: "shadow",
    },
    {
      description:
        "Font size of a heading in a `Drawer` header. When unset, `--ui-dialog-title-font-size`, then `--ui-font-size-h4`.",
      extends: "--ui-dialog-title-font-size",
      kind: "optional",
      part: "title",
      property: "font-size",
    },
  ],
} satisfies TokenSection
