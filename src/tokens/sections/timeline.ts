import type { TokenSection } from "../spec.ts"

export default {
  key: "timeline",
  tier: "component",
  title: "Timeline",
  tokens: [
    {
      description: {
        what: "Border of the current item's marker in a `Timeline`, and the line between the items before it in `.ui-tracked`",
      },
      fallback: "var(--ui-selected-strong)",
      kind: "optional",
      property: "border-color",
    },
    {
      description: {
        unset:
          "a ring of `--ui-space-1` in `--ui-selected-strong` at `--ui-state-selected-alpha-accent`",
        what: "The halo around the current item's marker in a `Timeline`",
      },
      fallback:
        "0 0 0 var(--ui-space-1) oklch(from var(--ui-selected-strong) l c h / var(--ui-state-selected-alpha-accent))",
      kind: "optional",
      property: "shadow",
      read: "0 0 0 var(--ui-space-1) oklch(from var(--_marker-accent) l c h / var(--ui-state-selected-alpha-accent))",
      state: "current",
    },
  ],
} satisfies TokenSection
