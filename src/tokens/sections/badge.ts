import type { TokenSection } from "../spec.ts"

export default {
  key: "badge",
  tier: "component",
  title: "Badge",
  tokens: [
    {
      description:
        "Fill of a `Badge` without a color. When unset, `--ui-primary`. Pair it with `--ui-badge-text-color`.",
      fallback: "var(--ui-primary)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Width of the ring a `Badge` draws in the page color to stand off what it sits on. When unset, `--ui-border-width-large`.",
      fallback: "var(--ui-border-width-large)",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Size of a `Badge` with `.ui-dot`. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "dot",
      property: "size",
    },
    {
      description:
        "Font size of a `Badge`'s count. When unset, `--ui-font-size-caption`.",
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Height and least width of a `Badge` with a count. When unset, `--ui-space-5`.",
      fallback: "var(--ui-space-5)",
      kind: "optional",
      property: "size",
    },
    {
      description:
        "Text color of a `Badge` without a color. When unset, `--ui-on-primary`.",
      fallback: "var(--ui-on-primary)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
