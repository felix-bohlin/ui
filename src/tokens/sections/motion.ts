import type { TokenSection } from "../spec.ts"

export default {
  key: "motion",
  tier: "global",
  title: "Motion",
  tokens: {
    "--ui-duration-fast": {
      description: "Transition duration for hover and press feedback.",
    },
    "--ui-duration": {
      description: "Default transition duration. Multiplied by `--ui-motion`.",
    },
    "--ui-duration-slow": {
      description:
        "Transition duration for entering and leaving overlays: `Dialog`, `Drawer` and `Menu`.",
    },
    "--ui-duration-shape": {
      description: {
        what: "Duration of corners that change shape with `--ui-ease-shape`, multiplied by `--ui-motion`: the inner corners of the buttons in a `ToggleGroup` or `ControlGroup` with a gap, as they are pressed or selected",
      },
      fallback: "var(--ui-duration)",
      kind: "optional",
    },
    "--ui-ease": {
      description: "Default easing for transitions.",
    },
    "--ui-ease-enter": {
      description:
        "Easing for elements entering the screen: opening `Dialog`, `Drawer` and `Menu`, and the `Badge`, `Progress` and `Tooltip` transitions.",
    },
    "--ui-ease-exit": {
      description:
        "Easing for elements leaving the screen: closing `Dialog`, `Drawer` and `Menu`, and a dismissed toast.",
    },
    "--ui-ease-move": {
      description: {
        unset:
          "each reads its own easing; a `linear()` spring with a little overshoot gives the controls some bounce",
        what: "Easing for movement a theme may make springy: the `Tabs` indicator, the press scale, and `Menu`, the select picker, `Tooltip` and toasts as they open. Never for anything closing",
      },
      example:
        "linear(0, 0.066, 0.218, 0.4, 0.578, 0.731, 0.852, 0.94, 0.998, 1.031, 1.047, 1.05, 1.046, 1.038, 1.029, 1.02, 1.012, 1.007, 1.002, 1, 1)",
      fallback: "var(--_ease)",
      kind: "optional",
    },
    "--ui-ease-shape": {
      description: {
        unset:
          "corners take `--ui-ease`, like the other transitions of `Button` and `ToggleButton`",
        what: "Easing for corners that change shape over `--ui-duration-shape`: the inner corners of the buttons in a `ToggleGroup` or `ControlGroup` with a gap, as they are pressed or selected",
      },
      example:
        "linear(0, 0.099, 0.317, 0.561, 0.775, 0.934, 1.034, 1.083, 1.095, 1.084, 1.063, 1.04, 1.02, 1.005, 0.996, 0.992, 0.991, 0.992, 0.994, 0.996, 1)",
      fallback: "var(--_ease)",
      kind: "optional",
    },
    "--ui-motion": {
      description:
        "Motion multiplier. `0` disables transitions, `1` is normal speed. Set to `0` automatically under `prefers-reduced-motion`. See [Motion](/guide/theming#motion).",
      tier: "primitive",
    },
    "--ui-state-active-scale": {
      description: {
        note: "`0.97` gives a light press. Buttons in a `ControlGroup` and toggles in a `ToggleGroup` never scale.",
        what: "Scale of `Button`, `ToggleButton` and button and link `Chip`s while pressed, over `--ui-duration` with `--ui-ease-move`",
      },
      fallback: "none",
      kind: "optional",
    },
  },
} satisfies TokenSection
