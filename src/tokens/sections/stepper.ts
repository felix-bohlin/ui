import type { TokenSection } from "../spec.ts"

export default {
  key: "stepper",
  tier: "component",
  title: "Stepper",
  tokens: [
    {
      description:
        "Border of the current and done step markers in a `Stepper`, and the line between done steps. When unset, `--ui-selected-strong`. Steps with an error keep `--ui-invalid`.",
      fallback: "var(--ui-selected-strong)",
      kind: "optional",
      property: "border-color",
      read: "var(--_accent)",
    },
    {
      description:
        "Background of the current step marker in a `Stepper`. When unset, `transparent`.",
      fallback: "transparent",
      kind: "optional",
      property: "bg-color",
      state: "current",
    },
  ],
} satisfies TokenSection
