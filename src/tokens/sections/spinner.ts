import type { TokenSection } from "../spec.ts"

export default {
  key: "spinner",
  tier: "component",
  title: "Spinner",
  tokens: [
    {
      description: {
        unset: "`--ui-border-width-large` or `0.1875em`, whichever is larger",
        what: "Thickness of the spinner that `aria-busy` draws",
      },
      fallback: "max(var(--ui-border-width-large), 0.1875em)",
      kind: "optional",
      property: "border-width",
    },
    {
      description: {
        note: "With more contrast and in forced colors it is `1`.",
        what: "Opacity of the spinner that `aria-busy` draws",
      },
      fallback: "0.5",
      kind: "optional",
      property: "opacity",
    },
  ],
} satisfies TokenSection
