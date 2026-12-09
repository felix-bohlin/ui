import type { TokenSection } from "../spec.ts"

export default {
  key: "toggle-group",
  tier: "component",
  title: "Toggle group",
  tokens: [
    {
      description: {
        what: "Background of a `ToggleGroup`, the track behind its buttons",
      },
      fallback: "var(--ui-surface)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        what: "Color of the outline of a `ToggleGroup` and of the lines between its buttons",
      },
      fallback: "var(--ui-control-border-color, var(--ui-border-color))",
      kind: "optional",
      property: "border-color",
    },
    {
      description: {
        note: "A `ToggleButton` on its own and a selected `Chip` keep `--ui-selected`.",
        what: "Background of the selected buttons of a `ToggleGroup`",
      },
      fallback: "var(--ui-selected, var(--ui-primary))",
      kind: "optional",
      property: "bg-color",
      state: "selected",
    },
    {
      description: {
        what: "Inset of the buttons of a `ToggleGroup` from the edge of its track. Once set, the buttons get rounded ends and the selected one `--ui-shadow-selected`, so it floats on the track like a segmented control",
      },
      fallback: "0px",
      kind: "optional",
      presence: true,
      property: "inset",
      state: "selected",
    },
    {
      description: {
        what: "Text, icon and focus ring color of the selected buttons of a `ToggleGroup`",
      },
      fallback: "var(--ui-on-selected, var(--ui-on-primary))",
      kind: "optional",
      property: "text-color",
      state: "selected",
    },
  ],
} satisfies TokenSection
