import type { TokenSection } from "../spec.ts"

export default {
  key: "tooltip",
  tier: "component",
  title: "Tooltip",
  tokens: [
    {
      description: {
        note: "Pair it with `--ui-tooltip-text-color`.",
        what: "Background of `Tooltip` and its arrow",
      },
      fallback: "var(--ui-surface-inverse)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        note: "A `.ui-arrow` arrow carries it on its two outer sides, except in forced colors.",
        what: "Width of the `Tooltip` border, in `--ui-border-color`",
      },
      fallback: "0px",
      kind: "optional",
      presence: true,
      property: "border-width",
    },
    {
      description: { what: "Font size of a `Tooltip`" },
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
    },
    {
      description: {
        note: "With `.ui-arrow`, half the arrow is added.",
        what: "Space between a `Tooltip` and its trigger",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "offset",
    },
    {
      axis: "block",
      description: { what: "Block padding of `Tooltip`" },
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description: { what: "Inline padding of `Tooltip`" },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
    {
      description: { what: "Text color of `Tooltip`" },
      fallback: "var(--ui-on-inverse)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
