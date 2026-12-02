import type { TokenSection } from "../spec.ts"

export default {
  key: "range",
  tier: "component",
  title: "Range",
  tokens: [
    {
      description:
        "Fill of the thumb of a range field. When unset, the choice accent.",
      fallback: "var(--ui-choice-accent)",
      kind: "optional",
      part: "thumb",
      property: "bg-color",
      read: "var(--_accent)",
    },
    {
      description:
        "Border of the thumb of a range field. When unset, `--ui-surface`.",
      fallback: "var(--ui-surface)",
      kind: "optional",
      part: "thumb",
      property: "border-color",
    },
    {
      description:
        "Border width of the thumb of a range field. When unset, `3px`.",
      fallback: "3px",
      kind: "optional",
      part: "thumb",
      property: "border-width",
    },
    {
      description:
        "Shadow of the thumb of a range field, under its hover ring. When unset, `0 0 transparent`: no shadow.",
      fallback: "0 0 transparent",
      kind: "optional",
      part: "thumb",
      property: "shadow",
    },
    {
      description:
        "Size of the thumb of a default-size range field with a mouse. When unset, `3ex`. Touch screens keep 30px, and small, x-small and large fields their own.",
      fallback: "3ex",
      kind: "optional",
      part: "thumb",
      property: "size",
    },
    {
      description:
        "Fill of the empty track of a range field. When unset, `--ui-track-bg-color`, then `--ui-field-border-color`.",
      fallback: "var(--ui-track-bg-color, var(--ui-field-border-color))",
      kind: "optional",
      part: "track",
      property: "bg-color",
    },
    {
      axis: "block",
      description:
        "Height of the track of a default-size range field. When unset, `0.75ex`. Small, x-small and large fields keep their own.",
      fallback: "0.75ex",
      kind: "optional",
      part: "track",
      property: "size",
    },
  ],
} satisfies TokenSection
