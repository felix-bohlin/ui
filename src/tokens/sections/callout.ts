import type { TokenSection } from "../spec.ts"

export default {
  key: "callout",
  tier: "component",
  title: "Callout",
  tokens: [
    {
      description:
        "Background of a tonal `Callout` without a severity, and of a toast without one. When unset, `--ui-surface-tonal`. Severities keep their tint.",
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Border width of a `Callout` and a toast. When unset, `--ui-border-width`.",
      fallback: "var(--ui-border-width)",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Space between the parts of a `Callout`'s content, such as its title and the paragraph under it. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "content",
      property: "gap",
    },
    {
      description:
        "Font size of the content of a `Callout`, and of a toast's text unless `--ui-toast-font-size` is set. When unset, `--ui-font-size-small`.",
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Gap between the icon and the content of a `Callout`, and between its content and actions. When unset, `--ui-space-4`. Toasts take `--ui-toast-gap`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "gap",
    },
    {
      description:
        "Size of the icon in a `Callout` and a toast. When unset, `--ui-icon-size`.",
      fallback: "var(--ui-icon-size)",
      kind: "optional",
      part: "icon",
      property: "size",
    },
    {
      description:
        "Padding of a `Callout` and a toast on every side, one length. When unset, `--ui-space-4`. `--ui-callout-padding-block` and `--ui-callout-padding-inline` come first for one axis, and a toast reads `--ui-toast-padding-block` and `--ui-toast-padding-inline` before them.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "block",
      description:
        "Block padding of a `Callout` and a toast. When unset, `--ui-callout-padding`, then `--ui-space-4`. A toast reads `--ui-toast-padding-block` first.",
      extends: "--ui-callout-padding",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description:
        "Inline padding of a `Callout` and a toast. When unset, `--ui-callout-padding`, then `--ui-space-4`. A toast reads `--ui-toast-padding-inline` first.",
      extends: "--ui-callout-padding",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Corner radius of a `Callout`, and of a toast unless `--ui-toast-radius` is set. When unset, `--ui-radius`.",
      fallback: "var(--ui-radius)",
      kind: "optional",
      property: "radius",
    },
    {
      description:
        "Font size of the heading in a `Callout`. When unset, `--ui-font-size-body`.",
      fallback: "var(--ui-font-size-body)",
      kind: "optional",
      part: "title",
      property: "font-size",
    },
    {
      description:
        "Font weight of the heading in a `Callout`. When unset, `--ui-font-weight-label`.",
      fallback: "var(--ui-font-weight-label)",
      kind: "optional",
      part: "title",
      property: "font-weight",
    },
  ],
} satisfies TokenSection
