import type { TokenSection } from "../spec.ts"

export default {
  key: "choice-controls",
  readBy: {
    list: "a checkbox, radio or switch at the start or end of a list row takes its small size: `list.css` sets the control's size tokens to their small steps",
  },
  tier: "component",
  title: "Choice controls",
  tokens: {
    "--ui-choice-accent": {
      description: {
        note: "Set it, or `--ui-control-accent`, to `--ui-primary` for the plain primary, like Material and shadcn.",
        unset:
          "`--ui-control-accent`, else `--ui-primary`, with its lightness capped in dark mode for the choice controls",
        what: "Fill of a checked `Checkbox`, `Radio` and `Switch`, and the thumb and fill of a range",
      },
      example: "var(--ui-primary)",
      kind: "optional",
      perComponent: true,
      tier: "global",
    },
    "--ui-choice-on-accent": {
      description: {
        unset:
          "`--ui-control-on-accent`, else `--ui-on-primary` in light mode and near-white in dark mode",
        what: "Color of the mark on a checked `Checkbox`, `Radio` and `Switch`. Set it with `--ui-choice-accent`",
      },
      fallback:
        "var(--ui-control-on-accent, light-dark(var(--ui-on-primary), var(--ui-on-fill)))",
      kind: "optional",
    },
    "--ui-choice-bg-color": {
      description: {
        what: "Background of the unchecked `Checkbox` and `Radio` input",
      },
      fallback: "var(--ui-control-bg-color, var(--ui-surface))",
      kind: "optional",
    },
    "--ui-choice-border-color": {
      description: {
        note: "Set it for themes whose field border is fainter than 3:1, like shadcn, which outlines its choices with `--ui-primary` like shadcn/ui does.",
        what: "Border of the unchecked `Checkbox`, `Radio` and `Switch` track",
      },
      fallback: "var(--ui-field-border-color)",
      kind: "optional",
      promise: {
        against: ["--ui-surface"],
        fallback: "--ui-field-border-color",
        ratio: 3,
      },
    },
    "--ui-choice-border-width": {
      description: {
        note: "Set it when a design draws its choices with a different border than its fields, like Material 3's 2dp checkbox, radio and switch outlines next to its 1dp outlined fields. The check and the dot fit inside it.",
        what: "Border width of `Checkbox`, `Radio` and the `Switch` track",
      },
      fallback: "var(--ui-field-border-width)",
      kind: "optional",
    },
    "--ui-choice-card-padding": {
      description: {
        note: "Small and x-small cards pad `--ui-space-2`.",
        what: "Padding of a `Checkbox` or `Radio` card (`.ui-card`)",
      },
      extends: "--ui-card-padding",
      kind: "optional",
    },
    "--ui-choice-card-radius": {
      description: {
        what: "Corner radius of a `Checkbox`, `Radio` or `Switch` card (`.ui-card`)",
      },
      fallback: "var(--ui-radius)",
      kind: "optional",
    },
    "--ui-choice-card-selected-bg-color": {
      description: {
        note: "Pair it with `--ui-choice-card-selected-text-color`.",
        unset: "the choice accent at `--ui-state-selected-alpha-accent`",
        what: "Background of a checked `Checkbox` or `Radio` card (`.ui-card`)",
      },
      fallback:
        "oklch(from var(--ui-choice-accent, var(--ui-control-accent, var(--ui-choice-checked-accent))) l c h / var(--ui-state-selected-alpha-accent))",
      kind: "optional",
      read: "var(--_selected-bg-color)",
    },
    "--ui-choice-card-selected-text-color": {
      description: {
        unset: "each keeps its own color",
        what: "Text color of a checked `Checkbox`, `Radio` or `Switch` card: its label and, unless invalid, its end text. Set with a solid `--ui-choice-card-selected-bg-color`, the control in the card takes this color as its fill and the card's fill as its mark, so it stands out from the card",
      },
      example: "var(--ui-text-strong)",
      kind: "opt-in",
    },
    "--ui-choice-card-shadow": {
      description: {
        what: "Shadow of a `Checkbox` or `Radio` card without a variant",
      },
      fallback: "var(--ui-shadow-surface)",
      kind: "optional",
    },
    "--ui-choice-checked": {
      description: {
        effect:
          "the input fills with the accent under a mark in its on-accent color",
        note: "Forced colors always fill. `Switch` and checkbox and radio cards don't read it.",
        what: "How a checked `Checkbox` and `Radio` look. `mark` keeps the surface and the border of the unchecked input and draws the check, dash or dot in the choice accent, lifted to text lightness in dark mode, like GOV.UK. `icon` fills a checked checkbox like `fill` and draws `--ui-icon-check` as its check, so the check follows the icon set; the indeterminate dash and the radio stay as with `fill`",
      },
      fallback: "fill",
      kind: "switch",
      options: ["fill", "icon", "mark"],
    },
    "--ui-choice-checked-border-color": {
      description: {
        effect: "the border and the fill are one color",
        note: "An invalid choice keeps its invalid border.",
        what: "Border of a checked `Checkbox`, `Radio` and `Switch` track and of a checked choice card",
      },
      fallback:
        "var(--ui-choice-accent, var(--ui-control-accent, var(--ui-choice-checked-accent)))",
      kind: "optional",
      read: "var(--_accent)",
    },
    "--ui-choice-gap": {
      description: {
        what: "Space between a `Checkbox`, `Radio` or `Switch` and its label",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
    },
    "--ui-choice-label-font-weight": {
      description: {
        note: "Labels in the spread layout take `--ui-field-label-font-weight`.",
        unset: "the label inherits its weight",
        what: "Font weight of `Checkbox`, `Radio` and `Switch` labels",
      },
      example: "var(--ui-font-weight-body)",
      kind: "opt-in",
    },
    "--ui-radio-checked-bg-color": {
      description: {
        note: "Set it with `--ui-radio-dot-bg-color` for a ring with a dot.",
        what: "Background of a checked `Radio` around its dot",
      },
      fallback:
        "var(--ui-choice-accent, var(--ui-control-accent, var(--ui-choice-checked-accent)))",
      kind: "optional",
      read: "var(--_accent)",
    },
    "--ui-radio-dot-bg-color": {
      description: {
        note: "`currentColor` takes the label's text color.",
        unset: "`--ui-choice-on-accent`",
        what: "Color of the dot of a checked `Radio`",
      },
      extends: "--ui-choice-on-accent",
      kind: "optional",
      read: "var(--_on-accent)",
    },
    "--ui-radio-dot-size": {
      description: {
        effect:
          "about half the inside of the radio, rounded down to whole pixels",
        note: "Small, x-small and large radios, and radios in a dense `List`, keep `auto`.",
        what: "Size of the dot of a checked `Radio` at the default size",
      },
      fallback: "auto",
      kind: "optional",
    },
    "--ui-radio-size": {
      description: {
        note: "Small, x-small and large radios, and radios in a dense `List`, keep their `--ui-choice-size-*`.",
        what: "Size of a `Radio` at the default size, apart from `Checkbox`",
      },
      fallback: "var(--ui-choice-size)",
      kind: "optional",
    },
    "--ui-switch-accent": {
      description: {
        note: "Set it for switches in another color than checkboxes and radios, like Apple's green switches.",
        what: "Fill and border of a checked `Switch` track, and the tint of a checked switch card",
      },
      fallback:
        "var(--ui-choice-accent, var(--ui-control-accent, var(--ui-choice-checked-accent)))",
      kind: "optional",
    },
    "--ui-switch-on-accent": {
      description: {
        note: "Set it with `--ui-switch-accent`.",
        what: "Color of the checked `Switch` thumb and the icon on a checked track",
      },
      extends: "--ui-choice-on-accent",
      kind: "optional",
    },
    "--ui-switch-thumb-active-bg-color": {
      description: {
        unset: "the thumb keeps its fill",
        what: "Color of the `Switch` thumb while it's pressed, such as a translucent color for a glass thumb",
      },
      example: "oklch(1 0 0 / 30%)",
      fallback: "var(--_thumb-bg-color)",
      kind: "optional",
    },
    "--ui-switch-thumb-aspect-ratio": {
      description: {
        note: "Write a number, such as `calc(38 / 24)`, not a `38 / 24` ratio: the switch multiplies the thumb's height by it.",
        unset: "`1`, a round thumb",
        what: "Width of the `Switch` thumb as a multiple of its height at every size, above 1 for a capsule thumb like Apple's",
      },
      fallback: "1",
      kind: "optional",
    },
    "--ui-switch-thumb-border-color": {
      description: {
        unset: "the thumb has no border",
        what: "Border of the `Switch` thumb, `--ui-border-width` wide",
      },
      example: "var(--ui-border-color)",
      fallback: "var(--_thumb-bg-color)",
      kind: "optional",
      presence: true,
    },
    "--ui-switch-thumb-checked-bg-color": {
      description: {
        unset: "`--ui-switch-on-accent`",
        what: "Color of the checked `Switch` thumb",
      },
      extends: "--ui-switch-on-accent",
      kind: "optional",
      override: {
        local:
          "--_on-accent: var(--ui-switch-on-accent, var(--ui-choice-on-accent, var(--ui-control-on-accent, light-dark(var(--ui-on-primary), var(--ui-on-fill)))))",
        reason:
          "choice.css gives a switch its own --_on-accent in a rule for .ui-switch nested in its root rule, so the invalid state and forced colors still override it",
      },
      read: "var(--_on-accent)",
    },
    "--ui-switch-thumb-checked-size": {
      description: {
        effect: "the track height less four border widths",
        note: "Small, x-small and large switches, and switches in a `List` or `Menu`, keep `auto`.",
        what: "Size of the thumb of a checked `Switch` at the default size, drawn with an outline in the thumb's color, so the thumb grows when checked",
      },
      fallback: "auto",
      kind: "optional",
    },
    "--ui-switch-thumb-inset": {
      description: {
        note: "Small, x-small and large switches, and switches in a `List` or `Menu`, take the space above and below their thumb, so it sits evenly in the track.",
        what: "Inset of the `Switch` thumb from the start or end of the track at the default size",
      },
      fallback: "var(--ui-space-1)",
      kind: "optional",
    },
    "--ui-switch-track-border-color": {
      description: {
        note: "Checked tracks take `--ui-choice-checked-border-color`.",
        what: "Border of the track of an unchecked `Switch`",
      },
      extends: "--ui-choice-border-color",
      kind: "optional",
    },
    "--ui-choice-label-offset": {
      description:
        "Moves `Checkbox`, `Radio` and `Switch` labels down (positive) or up (negative) against their control. Use `em` or `cap` to scale with the label font.",
    },
    "--ui-choice-ripple-bg-color": {
      description:
        "Halo color for the `Checkbox` and `Radio` hover effect. `--ui-text` at 20%.",
    },
    "--ui-choice-checked-accent": {
      description:
        "The fill of a checked `Checkbox`, `Radio` and `Switch` when no optional accent token is set: `--ui-primary`, with its lightness capped in dark mode so the mark keeps 3:1 against its surface.",
      tier: "global",
    },
    "--ui-choice-invalid-accent": {
      description:
        "The fill of a checked invalid `Checkbox`, `Radio` and `Switch`: `--ui-invalid`, with its lightness capped in dark mode like `--ui-choice-checked-accent`.",
      tier: "global",
    },
    "--ui-choice-size-x-small": {
      description: "`Checkbox` and `Radio` input size with `.ui-x-small`.",
    },
    "--ui-choice-size-small": {
      description:
        "`Checkbox` and `Radio` input size with `.ui-small`, and in dense `List` rows unless the control has a size class.",
    },
    "--ui-choice-size": {
      description: "Default `Checkbox` and `Radio` input size.",
    },
    "--ui-choice-size-large": {
      description: "`Checkbox` and `Radio` input size with `.ui-large`.",
    },
    "--ui-switch-thumb-size-x-small": {
      description: "Diameter of the `Switch` thumb with `.ui-x-small`.",
    },
    "--ui-switch-thumb-size-small": {
      description:
        "Diameter of the `Switch` thumb with `.ui-small`, and in `List` rows unless the switch has a size class.",
    },
    "--ui-switch-thumb-size": {
      description: "Diameter of the `Switch` thumb.",
    },
    "--ui-switch-thumb-size-large": {
      description: "Diameter of the `Switch` thumb with `.ui-large`.",
    },
    "--ui-switch-track-block-size-x-small": {
      description: "Height of the `Switch` track with `.ui-x-small`.",
    },
    "--ui-switch-track-block-size-small": {
      description:
        "Height of the `Switch` track with `.ui-small`, and in `List` rows unless the switch has a size class.",
    },
    "--ui-switch-track-block-size": {
      description: "Height of the `Switch` track.",
    },
    "--ui-switch-track-block-size-large": {
      description: "Height of the `Switch` track with `.ui-large`.",
    },
    "--ui-switch-track-inline-size-x-small": {
      description:
        "Width of the `Switch` track with `.ui-x-small`. Twice `--ui-switch-track-block-size-x-small` until a theme sets it.",
    },
    "--ui-switch-track-inline-size-small": {
      description:
        "Width of the `Switch` track with `.ui-small`, and in `List` rows unless the switch has a size class. Twice `--ui-switch-track-block-size-small` until a theme sets it.",
    },
    "--ui-switch-track-inline-size": {
      description:
        "Width of the `Switch` track. Twice `--ui-switch-track-block-size` until a theme sets it.",
    },
    "--ui-switch-track-inline-size-large": {
      description:
        "Width of the `Switch` track with `.ui-large`. Twice `--ui-switch-track-block-size-large` until a theme sets it.",
    },
    "--ui-switch-thumb-bg-color": {
      description:
        "Color of the unchecked `Switch` thumb. The checked thumb uses `--ui-switch-thumb-checked-bg-color`, else `--ui-switch-on-accent`.",
    },
    "--ui-switch-track-bg-color": {
      description: {
        unset:
          "`--ui-track-bg-color`, then `--ui-surface-tonal`, at `0.58` lightness in dark mode",
        what: "Background of the unchecked `Switch` track, ahead of `--ui-track-bg-color`",
      },
      fallback:
        "var(--ui-track-bg-color, light-dark(var(--ui-surface-tonal), oklch(from var(--ui-surface-tonal) 0.58 c h)))",
      kind: "optional",
    },
  },
} satisfies TokenSection
