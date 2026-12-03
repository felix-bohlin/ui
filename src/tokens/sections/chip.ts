import type { TokenSection } from "../spec.ts"

export default {
  key: "chip",
  tier: "component",
  title: "Chip",
  tokens: [
    {
      description: {
        what: "Background of a `Chip` without a variant or severity",
      },
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        what: "Border width of a `Chip` without `.ui-outlined`, which keeps `--ui-border-width`",
      },
      fallback: "var(--ui-border-width)",
      kind: "optional",
      property: "border-width",
    },
    {
      description: {
        note: "Large chips keep `--ui-font-size-small`.",
        what: "Font size of a default-size `Chip`",
      },
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
      property: "font-size",
    },
    {
      description: {
        unset: "it inherits its weight",
        what: "Font weight of a `Chip`",
      },
      example: "var(--ui-font-weight-emphasis)",
      kind: "opt-in",
      property: "font-weight",
    },
    {
      description: {
        what: "Space between a `Chip`'s icon, text and close button",
      },
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "gap",
    },
    {
      axis: "inline",
      description: {
        unset: "`--ui-space-1`, and `--ui-space-2` with `.ui-large`",
        what: "Padding of a `Chip` on the side of its icon",
      },
      fallback: "var(--ui-space-1)",
      kind: "optional",
      part: "icon",
      property: "padding",
    },
    {
      description: {
        unset:
          "`--ui-control-icon-size`, then `--ui-icon-size-small`, and `--ui-icon-size` with `.ui-large`",
        what: "Size of the icon in a `Chip`",
      },
      example: "var(--ui-icon-size-small)",
      fallback: "var(--ui-control-icon-size, var(--ui-icon-size-small))",
      kind: "optional",
      part: "icon",
      property: "size",
    },
    {
      description: { what: "Background of an outlined `Chip`" },
      example: "var(--ui-surface)",
      fallback: "var(--ui-control-bg-color, var(--ui-surface))",
      kind: "optional",
      property: "bg-color",
      state: "outlined",
    },
    {
      axis: "inline",
      description: {
        unset: "`--ui-space-2`, and `--ui-space-4` with `.ui-large`",
        what: "Horizontal padding of a `Chip`",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
    {
      description: {
        unset: "chips follow `--ui-control-radius`, then `--ui-radius`",
        what: "Corner radius for `Chip`",
      },
      example: "var(--ui-radius)",
      extends: "--ui-control-radius",
      kind: "optional",
      property: "radius",
    },
    {
      description: { what: "Shadow of an outlined `Chip`" },
      fallback: "var(--ui-shadow-control)",
      kind: "optional",
      property: "shadow",
    },
    {
      description: {
        note: "Pair it with `--ui-chip-bg-color`.",
        what: "Text color of a `Chip` without a variant or color",
      },
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
