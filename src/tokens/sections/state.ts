import type { TokenSection } from "../spec.ts"

export default {
  key: "state",
  tier: "primitive",
  title: "State",
  tokens: {
    "--ui-state-disabled-opacity": {
      description: "Opacity applied to disabled controls.",
      tier: "global",
    },
    "--ui-selected": {
      description: {
        note: "Pair it with `--ui-on-selected`.",
        unset:
          "`--ui-primary` on toggles, `--ui-primary` at `--ui-state-selected-alpha-accent` on list items and options, and the same mixed into `--ui-surface` on reactions",
        what: "Background of a selected control: a checked `ToggleButton`, the selected `ToggleGroup` item, a pressed `Chip`, a selected or current `List` item and select option, and a checked `Message` reaction",
      },
      example: "var(--ui-primary)",
      kind: "optional",
      perComponent: true,
      tier: "global",
    },
    "--ui-on-selected": {
      description: {
        unset:
          "`--ui-on-primary` on toggles, the item's own text color on list items and the selected options of a select, and `--ui-text-strong` on a checked `Message` reaction",
        what: "Text color on `--ui-selected`",
      },
      example: "var(--ui-on-primary)",
      kind: "optional",
      perComponent: true,
      tier: "global",
    },
    "--ui-state-active-alpha-accent": {
      description:
        "Alpha of the pressed state layer on primary and critical buttons (on every filled and tonal button with `--ui-button-hover: layer`) and the ring of the current `Timeline` marker.",
    },
    "--ui-state-active-alpha-dark": {
      description:
        "Alpha of the pressed state layer on neutral buttons in dark mode. `30%`, and `20%` with more contrast so the text keeps 7:1.",
    },
    "--ui-state-active-alpha-light": {
      description:
        "Alpha of the pressed state layer on neutral buttons in light mode.",
    },
    "--ui-state-hover-alpha-accent": {
      description:
        "Alpha of the hover state layer on primary and critical buttons (on every filled and tonal button with `--ui-button-hover: layer`), hovered `List` rows and critical `Menu` items.",
    },
    "--ui-state-hover-alpha-dark": {
      description:
        "Alpha of the hover state layer on neutral buttons and `ToggleButton` in dark mode.",
    },
    "--ui-state-hover-alpha-light": {
      description:
        "Alpha of the hover state layer on neutral buttons and `ToggleButton` in light mode.",
    },
    "--ui-state-selected-alpha-accent": {
      description:
        'Alpha of the tint behind selected `List` and `Menu` rows, select options and checked `Message` reactions when `--ui-selected` is unset, behind checked `Checkbox`, `Radio` and `Switch` cards, which tint their accent, behind the current page (`aria-current="page"`) in text, outlined and tonal buttons, and of the selected `Tabs` pill in dark mode. `15%` with more contrast, so light text keeps 7:1 in dark mode.',
    },
  },
} satisfies TokenSection
