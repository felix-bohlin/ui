import type { TokenSection } from "../spec.ts"

export default {
  key: "progress",
  tier: "component",
  title: "Progress",
  tokens: [
    {
      axis: "block",
      description:
        "Height of the track of a `Progress` bar or a `Meter`. When unset, `--ui-space-1`. A round progress keeps its own size.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "size",
    },
    {
      description:
        "A line at the end of the filled part of a `Progress` bar or a `Meter`, at `--ui-border-width`. When unset, there is no line.",
      example: "var(--ui-border-color)",
      kind: "opt-in",
      part: "value",
      property: "border-color",
    },
  ],
} satisfies TokenSection
