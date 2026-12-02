import type { TokenSection } from "../spec.ts"

export default {
  key: "avatar",
  tier: "component",
  title: "Avatar",
  tokens: [
    {
      description:
        "Background of an `Avatar` without a variant. When unset, `--ui-primary`. Pair it with `--ui-avatar-text-color`.",
      fallback: "var(--ui-primary)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Ring outside an `Avatar`, drawn at `--ui-border-width` as a shadow so it takes no space, and the ring around each avatar in a group. When unset, a lone avatar has no ring and a group separates its avatars with `--ui-surface`. An outlined avatar keeps its own border.",
      example: "var(--ui-border-color)",
      fallback: "var(--ui-surface)",
      kind: "optional",
      override: {
        bareRead: true,
        reason:
          "a lone avatar reads it bare, so an unset theme draws no ring, while a group falls back to --ui-surface",
      },
      property: "border-color",
    },
    {
      description:
        "Font size of the letters in an `Avatar` with `.ui-small`. When unset, `--ui-font-size-small`.",
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
      step: "small",
    },
    {
      description:
        "Font size of the letters in a default `Avatar`. When unset, `--ui-font-size-body`.",
      fallback: "var(--ui-font-size-body)",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Font size of the letters in an `Avatar` with `.ui-large`. When unset, `--ui-font-size-large`.",
      fallback: "var(--ui-font-size-large)",
      kind: "optional",
      property: "font-size",
      step: "large",
    },
    {
      description:
        "Text and icon color of an `Avatar` without a variant. When unset, `--ui-on-primary`.",
      fallback: "var(--ui-on-primary)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
