import type { TokenSection } from "../spec.ts"

export default {
  key: "range",
  tier: "component",
  title: "Range",
  tokens: [
    {
      description: {
        note: "Write a number, such as `calc(24 / 20)`, not a `24 / 20` ratio: the range multiplies the thumb's height by it.",
        what: "Width of the thumb of a range field as a multiple of its height at every size, above 1 for a capsule thumb like Apple's",
      },
      fallback: "1",
      kind: "optional",
      part: "thumb",
      property: "aspect-ratio",
    },
    {
      description: { what: "Fill of the thumb of a range field" },
      fallback:
        "var(--ui-choice-accent, var(--ui-control-accent, var(--ui-primary)))",
      kind: "optional",
      part: "thumb",
      property: "bg-color",
      read: "var(--_accent)",
    },
    {
      description: {
        unset: "the thumb keeps its fill",
        what: "Fill of the thumb of a range field while it's pressed or dragged, such as a translucent color for a glass thumb",
      },
      example: "oklch(1 0 0 / 30%)",
      fallback: "var(--_thumb-bg-color)",
      kind: "optional",
      part: "thumb",
      property: "bg-color",
      state: "active",
    },
    {
      description: { what: "Border of the thumb of a range field" },
      fallback: "var(--ui-surface)",
      kind: "optional",
      part: "thumb",
      property: "border-color",
    },
    {
      description: { what: "Border width of the thumb of a range field" },
      fallback: "3px",
      kind: "optional",
      part: "thumb",
      property: "border-width",
    },
    {
      description: {
        what: "Shadow of the thumb of a range field, under its hover ring",
      },
      fallback: "0 0 transparent",
      kind: "optional",
      part: "thumb",
      property: "shadow",
    },
    {
      description: {
        note: "Touch screens keep 30px, and small, x-small and large fields their own.",
        what: "Size of the thumb of a default-size range field with a mouse",
      },
      fallback: "3ex",
      kind: "optional",
      part: "thumb",
      property: "size",
    },
    {
      description: { what: "Fill of the empty track of a range field" },
      fallback: "var(--ui-track-bg-color, var(--ui-field-border-color))",
      kind: "optional",
      part: "track",
      property: "bg-color",
    },
    {
      axis: "block",
      description: {
        note: "Small, x-small and large fields keep their own.",
        what: "Height of the track of a default-size range field",
      },
      fallback: "0.75ex",
      kind: "optional",
      part: "track",
      property: "size",
    },
  ],
} satisfies TokenSection
