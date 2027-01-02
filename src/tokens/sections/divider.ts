import type { TokenSection } from "../spec.ts"

export default {
  key: "divider",
  tier: "component",
  title: "Divider",
  tokens: [
    {
      description:
        "Block margin on each side of a `Divider`, times `--ui-space-scale`. Cards, callouts, dialogs and drawers set it to `--ui-space-4`. A divider that is a direct child of a card has no margin, since the card's gap already spaces it.",
      property: "gap",
    },
  ],
} satisfies TokenSection
