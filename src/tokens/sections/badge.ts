import type { TokenSection } from "../spec.ts"

export default {
  key: "badge",
  tier: "component",
  title: "Badge",
  tokens: [
    {
      description: {
        note: "Pair it with `--ui-badge-text-color`.",
        what: "Fill of a `Badge` without a color",
      },
      fallback: "var(--ui-primary)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        what: "Width of the ring a `Badge` draws in the page color to stand off what it sits on",
      },
      fallback: "var(--ui-border-width-large)",
      kind: "optional",
      property: "border-width",
    },
    {
      description: { what: "Size of a `Badge` with `.ui-dot`" },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "dot",
      property: "size",
    },
    {
      description: { what: "Font size of a `Badge`'s count" },
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
      property: "font-size",
    },
    {
      description: { what: "Height and least width of a `Badge` with a count" },
      fallback: "var(--ui-space-5)",
      kind: "optional",
      property: "size",
    },
    {
      description: { what: "Text color of a `Badge` without a color" },
      fallback: "var(--ui-on-primary)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
