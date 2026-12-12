import type { TokenSection } from "../spec.ts"

export default {
  key: "toggle-button",
  tier: "component",
  title: "Toggle button",
  tokens: [
    {
      description: {
        effect:
          "the fill, border and text fade over `--ui-duration` as the toggle is checked, unchecked or hovered",
        note: "The corners keep their motion either way.",
        what: "How a `ToggleButton` changes color. `instant` switches its fill, border and text at once, like Material's toggle buttons, whose shape carries the motion",
      },
      fallback: "fade",
      kind: "switch",
      options: ["fade", "instant"],
      property: "checked",
    },
    {
      description: {
        unset: "the label inherits its weight",
        what: "Font weight of `ToggleButton` labels",
      },
      example: "var(--ui-font-weight-heading)",
      kind: "opt-in",
      property: "font-weight",
    },
    {
      description: {
        what: "Space between the icon and the label of a `ToggleButton`",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "gap",
    },
    {
      description: {
        note: "With `--ui-button-hover: none`, toggle buttons keep their fill on hover.",
        unset:
          "`--ui-text-strong` at `--ui-state-hover-alpha-light` in light mode and `--ui-state-hover-alpha-dark` in dark mode",
        what: "Background of a hovered unselected `ToggleButton`",
      },
      fallback:
        "light-dark(oklch(from var(--ui-text-strong) l c h / var(--ui-state-hover-alpha-light)), oklch(from var(--ui-text-strong) l c h / var(--ui-state-hover-alpha-dark)))",
      kind: "optional",
      property: "bg-color",
      state: "hover",
    },
    {
      axis: "inline",
      description: {
        note: "Items in a `ToggleGroup` keep `--ui-space-2`, and `.ui-large` pads `--ui-space-4`.",
        what: "Horizontal padding of a default size `ToggleButton` on its own",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
    {
      description: {
        note: "Chips, `List` rows and `Select` options keep `--ui-selected`.",
        what: "Background of a checked `ToggleButton`, alone and in a `ToggleGroup`",
      },
      fallback: "var(--ui-selected, var(--ui-primary))",
      kind: "optional",
      property: "bg-color",
      state: "selected",
    },
    {
      description: {
        note: "`transparent` lets the fill reach the edge, as in Material.",
        what: "Border color of a checked `ToggleButton`, alone and in a `ToggleGroup` with a gap",
      },
      fallback:
        "var(--ui-control-border-color-filled, var(--ui-control-border-color, var(--ui-border-color)))",
      kind: "optional",
      property: "border-color",
      state: "selected",
    },
    {
      description: {
        what: "Text color and focus ring of a checked `ToggleButton`, on `--ui-toggle-button-selected-bg-color`",
      },
      fallback: "var(--ui-on-selected, var(--ui-on-primary))",
      kind: "optional",
      property: "text-color",
      state: "selected",
    },
  ],
} satisfies TokenSection
