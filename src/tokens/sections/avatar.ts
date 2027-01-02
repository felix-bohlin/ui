import type { TokenSection } from "../spec.ts"

export default {
  key: "avatar",
  tier: "component",
  title: "Avatar",
  tokens: [
    {
      description: {
        note: "Pair it with `--ui-avatar-text-color`.",
        what: "Background of an `Avatar` without a variant",
      },
      fallback: "var(--ui-primary)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        note: "An outlined avatar keeps its own border. `--ui-border-color` gives every avatar a ring.",
        unset:
          "a lone avatar has no ring and a group separates its avatars with `--ui-surface`",
        what: "Ring outside an `Avatar`, drawn at `--ui-border-width` as a shadow so it takes no space, and the ring around each avatar in a group",
      },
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
      description: {
        what: "Font size of the letters in an `Avatar` with `.ui-x-small`",
      },
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
      property: "font-size",
      step: "x-small",
    },
    {
      description: {
        what: "Font size of the letters in an `Avatar` with `.ui-small`",
      },
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
      step: "small",
    },
    {
      description: { what: "Font size of the letters in a default `Avatar`" },
      fallback: "var(--ui-font-size-body)",
      kind: "optional",
      property: "font-size",
    },
    {
      description: {
        what: "Font size of the letters in an `Avatar` with `.ui-large`",
      },
      fallback: "var(--ui-font-size-large)",
      kind: "optional",
      property: "font-size",
      step: "large",
    },
    {
      description: {
        what: "Text and icon color of an `Avatar` without a variant",
      },
      fallback: "var(--ui-on-primary)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
