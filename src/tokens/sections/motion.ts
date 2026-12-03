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
