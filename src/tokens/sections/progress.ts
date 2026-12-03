import type { TokenSection } from "../spec.ts"

export default {
  key: "progress",
  tier: "component",
  title: "Progress",
  tokens: [
    {
      axis: "block",
      description: {
        note: "A round progress keeps its own size.",
        what: "Height of the track of a `Progress` bar or a `Meter`",
      },
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "size",
    },
    {
      description: {
        unset: "there is no line",
        what: "A line at the end of the filled part of a `Progress` bar or a `Meter`, at `--ui-border-width`",
      },
      example: "var(--ui-border-color)",
      kind: "opt-in",
      part: "value",
      property: "border-color",
    },
  ],
} satisfies TokenSection
