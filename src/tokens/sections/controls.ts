import type { TokenSection } from "../spec.ts"

export default {
  key: "controls",
  tier: "global",
  title: "Controls",
  tokens: {
    "--ui-control-accent": {
      description: {
        note: "Set it to `--ui-primary` to give every control the brand color in one line, like Material and shadcn, and `--ui-button-accent` or `--ui-choice-accent` to override one of them.",
        unset:
          "buttons keep `--ui-palette-strong` and choice controls `--ui-primary`",
        what: "The accent every control shares: `Button` and `ControlGroup` without `.ui-primary` or `.ui-critical`, a checked `Checkbox`, `Radio` and `Switch`, and the thumb and fill of a range",
      },
      example: "var(--ui-primary)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-on-accent": {
      description: {
        note: "Set it with `--ui-control-accent`. `--ui-button-on-accent` and `--ui-choice-on-accent` override it per component.",
        unset:
          "buttons keep `--ui-palette-on-strong` and choice controls `--ui-on-primary`, or `--ui-on-fill` in dark mode",
        what: "Text and mark color on a `--ui-control-accent` fill",
      },
      example: "var(--ui-on-primary)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-bg-color": {
      description: {
        note: "Their own tokens come first.",
        unset:
          "each keeps its own: `transparent` for buttons and toggle buttons, `--ui-surface` for chips and choices",
        what: "Background of a control without a fill of its own: an outlined `Button` and `Chip`, an unselected `ToggleButton`, alone and in a `ToggleGroup`, and an unchecked `Checkbox` and `Radio`",
      },
      example: "var(--ui-surface)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-border-color": {
      description: {
        note: "Themes that outline controls like fields set it to `--ui-field-border-color`.",
        unset:
          "outlined buttons use their color, the selected `Tabs` pill `--ui-field-border-color` and the rest `--ui-border-color`",
        what: "Border color of controls without a fill: `Button` with `.ui-outlined`, also in an outlined `ControlGroup`, `ToggleButton`, `ToggleGroup`, `Chip` with `.ui-outlined`, the track of `Tabs` with `.ui-outlined`, and the selected `Tabs` pill",
      },
      example: "var(--ui-field-border-color)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-border-color-filled": {
      description: {
        note: "Set it with `--ui-control-border-color` to outline every control.",
        unset:
          "buttons and filled tabs have no visible border, the carousel buttons use a shade of their fill, chosen reactions `--ui-selected-strong` and the rest use `--ui-border-color`",
        what: "Border color of controls with a fill: `Button` with `.ui-filled` or `.ui-tonal`, also in a filled or tonal `ControlGroup`, the dividers between buttons in a `ControlGroup` that isn't outlined (unset, filled groups use `currentColor` dividers, or a shade of the accent in primary and critical ones), a checked `ToggleButton`, the selected tab of filled `Tabs`, `Chip` without `.ui-outlined`, a chosen reaction in `Reactions` and the `Carousel` buttons",
      },
      example: "oklch(0 0 0)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-disabled": {
      description: {
        effect:
          "filled and tonal buttons, checked toggle buttons and chips without `.ui-outlined` fade, while text and outlined buttons, unchecked toggle buttons and outlined chips gray their text and border with `--ui-text-disabled` and a range grays its thumb",
        note: "`Checkbox`, `Radio`, `Switch` and fields always fade.",
        what: "How a disabled `Button`, `ToggleButton`, `Chip` and range show it. `fade` fades every one with `--ui-state-disabled-opacity` and keeps its colors, like Bootstrap and shadcn",
      },
      fallback: "gray",
      kind: "switch",
      options: ["fade", "gray"],
    },
    "--ui-control-icon-size": {
      description: {
        note: "Their own tokens come first.",
        unset:
          "each keeps its own: `0.7lh` in buttons, `--ui-icon-size` in toggle buttons, `--ui-icon-size-small` in chips and the marker's own size",
        what: "Size of the icons in a `Button`, `ToggleButton` and `Chip` and of the `Accordion` marker",
      },
      example: "var(--ui-icon-size)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-radius-x-small": {
      description: {
        note: "Round buttons stay round.",
        unset:
          "each takes `--ui-control-radius-small`, then keeps its own: `--ui-button-radius` and `--ui-field-radius`, then `--ui-radius`",
        what: "Corner radius of a `Button` and a `Field` with `.ui-x-small`",
      },
      example: "var(--ui-radius)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-radius-small": {
      description: {
        note: "Round buttons stay round.",
        unset:
          "each keeps its own: `--ui-button-radius` and `--ui-field-radius`, then `--ui-radius`",
        what: "Corner radius of a `Button` and a `Field` with `.ui-small`",
      },
      example: "var(--ui-radius)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-control-radius": {
      description: {
        note: "Their own tokens come first, and `.ui-x-small`, `.ui-small` and `.ui-large` take `--ui-control-radius-x-small`, `--ui-control-radius-small` and `--ui-control-radius-large`.",
        what: "Corner radius of the default-size controls: `Button`, fields, `Chip` and the `Tabs` track",
      },
      fallback: "var(--ui-radius)",
      kind: "optional",
    },
    "--ui-control-radius-large": {
      description: {
        note: "Round buttons stay round.",
        unset:
          "each keeps its own: `--ui-button-radius` and `--ui-field-radius`, then `--ui-radius`",
        what: "Corner radius of a `Button` and a `Field` with `.ui-large`",
      },
      example: "var(--ui-radius)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-track-bg-color": {
      description: {
        note: "`--ui-switch-track-bg-color` comes first on the switch.",
        unset:
          "`Progress` uses `--ui-surface-tonal`, the range its field border and the switch `--ui-surface-tonal` (at `0.58` lightness in dark mode)",
        what: "The empty part of a track: the unchecked `Switch`, `Progress` and the track of a range",
      },
      example: "var(--ui-surface-tonal)",
      kind: "optional",
      perComponent: true,
    },
  },
} satisfies TokenSection
