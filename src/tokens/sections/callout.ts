import type { TokenSection } from "../spec.ts"

export default {
  key: "callout",
  readBy: {
    toaster:
      "a toast is a callout, so its font size, padding and radius fall back to the callout's before the toast tokens",
  },
  tier: "component",
  title: "Callout",
  tokens: [
    {
      description: {
        note: "Severities keep their tint.",
        what: "Background of a tonal `Callout` without a severity, and of a toast without one",
      },
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: { what: "Border width of a `Callout` and a toast" },
      fallback: "var(--ui-border-width)",
      kind: "optional",
      property: "border-width",
    },
    {
      description: {
        what: "Space between the parts of a `Callout`'s content, such as its title and the paragraph under it",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "content",
      property: "gap",
    },
    {
      description: {
        what: "Font size of the content of a `Callout`, and of a toast's text unless `--ui-toast-font-size` is set",
      },
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
    },
    {
      description: {
        note: "Toasts take `--ui-toast-gap`.",
        what: "Gap between the icon and the content of a `Callout`, and between its content and actions",
      },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "gap",
    },
    {
      description: { what: "Size of the icon in a `Callout` and a toast" },
      fallback: "var(--ui-icon-size)",
      kind: "optional",
      part: "icon",
      property: "size",
      unscaled:
        "an icon, sized like the `--ui-icon-size` steps, which follow neither primitive",
    },
    {
      description: {
        note: "`--ui-callout-padding-block` and `--ui-callout-padding-inline` come first for one axis, and a toast reads `--ui-toast-padding-block` and `--ui-toast-padding-inline` before them.",
        what: "Padding of a `Callout` and a toast on every side, one length",
      },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "block",
      description: {
        note: "A toast reads `--ui-toast-padding-block` first.",
        what: "Block padding of a `Callout` and a toast",
      },
      extends: "--ui-callout-padding",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description: {
        note: "A toast reads `--ui-toast-padding-inline` first.",
        what: "Inline padding of a `Callout` and a toast",
      },
      extends: "--ui-callout-padding",
      kind: "optional",
      property: "padding",
    },
    {
      description: {
        what: "Corner radius of a `Callout`, and of a toast unless `--ui-toast-radius` is set",
      },
      fallback: "var(--ui-radius)",
      kind: "optional",
      property: "radius",
    },
    {
      description: { what: "Font size of the heading in a `Callout`" },
      fallback: "var(--ui-font-size-body)",
      kind: "optional",
      part: "title",
      property: "font-size",
    },
    {
      description: { what: "Font weight of the heading in a `Callout`" },
      fallback: "var(--ui-font-weight-label)",
      kind: "optional",
      part: "title",
      property: "font-weight",
    },
  ],
} satisfies TokenSection
