import type { TokenSection } from "../spec.ts"

export default {
  key: "stepper",
  tier: "component",
  title: "Stepper",
  tokens: [
    {
      description: {
        note: "Steps with an error keep `--ui-invalid`.",
        what: "Border of the current and done step markers in a `Stepper`, and the line between done steps",
      },
      fallback: "var(--ui-selected-strong)",
      kind: "optional",
      property: "border-color",
      read: "var(--_accent)",
    },
    {
      description: {
        what: "Background of the current step marker in a `Stepper`",
      },
      fallback: "transparent",
      kind: "optional",
      property: "bg-color",
      state: "current",
    },
  ],
} satisfies TokenSection
