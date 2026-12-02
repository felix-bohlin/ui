import type { TokenSection } from "../spec.ts"

export default {
  key: "toggle-button",
  tier: "component",
  title: "Toggle button",
  tokens: [
    {
      description:
        "Font weight of `ToggleButton` labels. When unset, the label inherits its weight.",
      example: "var(--ui-font-weight-heading)",
      kind: "opt-in",
      property: "font-weight",
    },
    {
      description:
        "Space between the icon and the label of a `ToggleButton`. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "gap",
    },
    {
      description:
        "Background of a hovered unselected `ToggleButton`. When unset, `--ui-text-strong` at `--ui-state-hover-alpha-light` in light mode and `--ui-state-hover-alpha-dark` in dark mode. With `--ui-button-hover: none`, toggle buttons keep their fill on hover.",
      fallback:
        "light-dark(oklch(from var(--ui-text-strong) l c h / var(--ui-state-hover-alpha-light)), oklch(from var(--ui-text-strong) l c h / var(--ui-state-hover-alpha-dark)))",
      kind: "optional",
      property: "bg-color",
      state: "hover",
    },
    {
      axis: "inline",
      description:
        "Horizontal padding of a default size `ToggleButton` on its own. When unset, `--ui-space-2`. Items in a `ToggleGroup` keep `--ui-space-2`, and `.ui-large` pads `--ui-space-4`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
  ],
} satisfies TokenSection
