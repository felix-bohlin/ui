import type { TokenSection } from "../spec.ts"

export default {
  key: "tooltip",
  tier: "component",
  title: "Tooltip",
  tokens: [
    {
      description:
        "Background of `Tooltip` and its arrow. When unset, `--ui-surface-inverse`. Pair it with `--ui-tooltip-text-color`.",
      fallback: "var(--ui-surface-inverse)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Width of the `Tooltip` border, in `--ui-border-color`. When unset, `0px`: there is no border. The arrow has none.",
      fallback: "0px",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Font size of a `Tooltip`. When unset, `--ui-font-size-small`.",
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Space between a `Tooltip` and its trigger. When unset, `--ui-space-2`. With `.ui-arrow`, half the arrow is added.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "offset",
    },
    {
      axis: "block",
      description: "Block padding of `Tooltip`. When unset, `--ui-space-1`.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description: "Inline padding of `Tooltip`. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
    {
      description: "Text color of `Tooltip`. When unset, `--ui-on-inverse`.",
      fallback: "var(--ui-on-inverse)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
