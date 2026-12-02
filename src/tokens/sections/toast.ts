import type { TokenSection } from "../spec.ts"

export default {
  key: "toast",
  tier: "component",
  title: "Toast",
  tokens: [
    {
      description:
        "Background of every toast, whatever its severity, with an edge in the same color unless `--ui-border-color-raised` is set. When unset, toasts take the callout fills: `--ui-callout-bg-color` without a severity and the severity's tint with one.",
      example: "var(--ui-surface-inverse)",
      kind: "opt-in",
      property: "bg-color",
    },
    {
      description:
        "Font size of a toast's text. When unset, `--ui-callout-font-size`, then `--ui-font-size-small`.",
      extends: "--ui-callout-font-size",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Gap between the icon, text and buttons of a toast. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "gap",
    },
    {
      axis: "inline",
      description: "Most width of a toast. When unset, `24rem`.",
      fallback: "24rem",
      kind: "optional",
      max: true,
      property: "size",
    },
    {
      axis: "block",
      description:
        "Block padding of a toast. When unset, `--ui-callout-padding-block`, then `--ui-callout-padding`, then `--ui-space-4`.",
      extends: "--ui-callout-padding-block",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description:
        "Inline padding of a toast. When unset, `--ui-callout-padding-inline`, then `--ui-callout-padding`, then `--ui-space-4`.",
      extends: "--ui-callout-padding-inline",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Corner radius of a toast. When unset, `--ui-callout-radius`, then `--ui-radius`.",
      extends: "--ui-callout-radius",
      kind: "optional",
      property: "radius",
    },
    {
      description: "Shadow of a toast. When unset, `--ui-shadow-overlay`.",
      fallback: "var(--ui-shadow-overlay)",
      kind: "optional",
      property: "shadow",
    },
    {
      description:
        "Text color of every toast, whatever its severity, also for its icon and buttons, to pair with `--ui-toast-bg-color`. When unset, toasts take the callout colors.",
      example: "var(--ui-on-inverse)",
      kind: "opt-in",
      property: "text-color",
    },
  ],
} satisfies TokenSection
