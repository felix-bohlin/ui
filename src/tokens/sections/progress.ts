import type { TokenSection } from "../spec.ts"

export default {
  key: "progress",
  readBy: {
    meter:
      "a meter draws its value as a progress bar does, so the edge at the end of the value follows the progress bar's",
  },
  tier: "component",
  title: "Progress",
  tokens: [
    {
      axis: "block",
      description: {
        note: "A round progress keeps its own size.",
        what: "Height of the track of a `Progress` bar or a `Meter`",
      },
      fallback: "calc(0.25rem * var(--ui-density))",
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
