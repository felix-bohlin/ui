import type { TokenSection } from "../spec.ts"

export default {
  key: "rating",
  tier: "component",
  title: "Rating",
  tokens: [
    {
      description: { what: "Color of the filled stars of a `Rating`" },
      fallback: "var(--ui-warning)",
      kind: "optional",
      property: "accent",
    },
  ],
} satisfies TokenSection
