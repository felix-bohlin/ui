import type { TokenSection } from "../spec.ts"

export default {
  key: "chip",
  tier: "component",
  title: "Chip",
  tokens: [
    {
      description:
        "Background of a `Chip` without a variant or severity. When unset, `--ui-surface-tonal`.",
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Border width of a `Chip` without `.ui-outlined`, which keeps `--ui-border-width`. When unset, `--ui-border-width`.",
      fallback: "var(--ui-border-width)",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Font size of a default-size `Chip`. When unset, `--ui-font-size-caption`. Large chips keep `--ui-font-size-small`.",
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Font weight of a `Chip`. When unset, it inherits its weight.",
      example: "var(--ui-font-weight-emphasis)",
      kind: "opt-in",
      property: "font-weight",
    },
    {
      description:
        "Space between a `Chip`'s icon, text and close button. When unset, `--ui-space-1`.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "gap",
    },
    {
      axis: "inline",
      description:
        "Padding of a `Chip` on the side of its icon. When unset, `--ui-space-1`, and `--ui-space-2` with `.ui-large`.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
      part: "icon",
      property: "padding",
    },
    {
      description:
        "Size of the icon in a `Chip`. When unset, `--ui-control-icon-size`, then `--ui-icon-size-small`, and `--ui-icon-size` with `.ui-large`.",
      example: "var(--ui-icon-size-small)",
      fallback: "var(--ui-control-icon-size, var(--ui-icon-size-small))",
      kind: "optional",
      part: "icon",
      property: "size",
    },
    {
      description:
        "Background of an outlined `Chip`. When unset, `--ui-control-bg-color`, then `--ui-surface`.",
      example: "var(--ui-surface)",
      fallback: "var(--ui-control-bg-color, var(--ui-surface))",
      kind: "optional",
      property: "bg-color",
      state: "outlined",
    },
    {
      axis: "inline",
      description:
        "Horizontal padding of a `Chip`. When unset, `--ui-space-2`, and `--ui-space-4` with `.ui-large`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Corner radius for `Chip`. When unset, chips follow `--ui-control-radius`, then `--ui-radius`.",
      example: "var(--ui-radius)",
      extends: "--ui-control-radius",
      kind: "optional",
      property: "radius",
    },
    {
      description:
        "Shadow of an outlined `Chip`. When unset, `--ui-shadow-control`.",
      fallback: "var(--ui-shadow-control)",
      kind: "optional",
      property: "shadow",
    },
    {
      description:
        "Text color of a `Chip` without a variant or color. When unset, `--ui-text-strong`. Pair it with `--ui-chip-bg-color`.",
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
