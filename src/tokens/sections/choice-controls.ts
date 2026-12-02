import type { TokenSection } from "../spec.ts"

export default {
  key: "choice-controls",
  tier: "component",
  title: "Choice controls",
  tokens: {
    "--ui-choice-accent": {
      description:
        "Fill of a checked `Checkbox`, `Radio` and `Switch`, and the thumb and fill of a range. When unset, `--ui-control-accent`, else `--ui-primary`, with its lightness capped in dark mode for the choice controls. Set it, or `--ui-control-accent`, to `--ui-primary` for the plain primary, like Material and shadcn.",
      example: "var(--ui-primary)",
      kind: "optional",
      perComponent: true,
      tier: "global",
    },
    "--ui-choice-on-accent": {
      description:
        "Color of the mark on a checked `Checkbox`, `Radio` and `Switch`. Set it with `--ui-choice-accent`. When unset, `--ui-control-on-accent`, else `--ui-on-primary` in light mode and near-white in dark mode.",
      example: "var(--ui-on-primary)",
      fallback:
        "var(--ui-control-on-accent, light-dark(var(--ui-on-primary), var(--ui-on-fill)))",
      kind: "optional",
    },
    "--ui-choice-bg-color": {
      description:
        "Background of the unchecked `Checkbox` and `Radio` input. When unset, `--ui-control-bg-color`, then `--ui-surface`.",
      example: "var(--ui-surface)",
      fallback: "var(--ui-control-bg-color, var(--ui-surface))",
      kind: "optional",
    },
    "--ui-choice-border-color": {
      description:
        "Border of the unchecked `Checkbox`, `Radio` and `Switch` track. When unset, `--ui-field-border-color`. Set it for themes whose field border is fainter than 3:1, like shadcn, which outlines its choices with `--ui-primary` like shadcn/ui does.",
      fallback: "var(--ui-field-border-color)",
      kind: "optional",
      promise: {
        against: ["--ui-surface"],
        fallback: "--ui-field-border-color",
        ratio: 3,
      },
    },
    "--ui-choice-border-width": {
      description:
        "Border width of `Checkbox`, `Radio` and the `Switch` track. When unset, `--ui-field-border-width`. Set it when a design draws its choices with a different border than its fields, like Material 3's 2dp checkbox, radio and switch outlines next to its 1dp outlined fields. The check and the dot fit inside it.",
      fallback: "var(--ui-field-border-width)",
      kind: "optional",
    },
    "--ui-choice-card-padding": {
      description:
        "Padding of a `Checkbox` or `Radio` card (`.ui-card`). When unset, `--ui-card-padding`, else `--ui-space-4`. Small and x-small cards pad `--ui-space-2`.",
      extends: "--ui-card-padding",
      kind: "optional",
    },
    "--ui-choice-card-radius": {
      description:
        "Corner radius of a `Checkbox`, `Radio` or `Switch` card (`.ui-card`). When unset, `--ui-radius`, like other cards.",
      fallback: "var(--ui-radius)",
      kind: "optional",
    },
    "--ui-choice-card-selected-bg-color": {
      description:
        "Background of a checked `Checkbox` or `Radio` card (`.ui-card`). When unset, the choice accent at `--ui-state-selected-alpha-accent`. Pair it with `--ui-choice-card-selected-text-color`.",
      fallback:
        "oklch(from var(--ui-choice-accent) l c h / var(--ui-state-selected-alpha-accent))",
      kind: "optional",
      read: "var(--_selected-bg-color)",
    },
    "--ui-choice-card-selected-text-color": {
      description:
        "Text color of a checked `Checkbox`, `Radio` or `Switch` card: its label and, unless invalid, its end text. Set with a solid `--ui-choice-card-selected-bg-color`, the control in the card takes this color as its fill and the card's fill as its mark, so it stands out from the card. When unset, each keeps its own color.",
      example: "var(--ui-text-strong)",
      kind: "opt-in",
    },
    "--ui-choice-card-shadow": {
      description:
        "Shadow of a `Checkbox` or `Radio` card without a variant. When unset, `--ui-shadow-surface`.",
      fallback: "var(--ui-shadow-surface)",
      kind: "optional",
    },
    "--ui-choice-checked": {
      description:
        "How a checked `Checkbox` and `Radio` look. `mark` keeps the surface and the border of the unchecked input and draws the check, dash or dot in the choice accent, lifted to text lightness in dark mode, like GOV.UK. `icon` fills a checked checkbox like `fill` and draws `--ui-icon-check` as its check, so the check follows the icon set; the indeterminate dash and the radio stay as with `fill`. When unset (`fill`), the input fills with the accent under a mark in its on-accent color. Forced colors always fill. `Switch` and checkbox and radio cards don't read it.",
      fallback: "fill",
      kind: "switch",
      options: ["fill", "icon", "mark"],
    },
    "--ui-choice-checked-border-color": {
      description:
        "Border of a checked `Checkbox`, `Radio` and `Switch` track and of a checked choice card. When unset, the choice accent, so the border and the fill are one color. An invalid choice keeps its invalid border.",
      fallback: "var(--ui-choice-accent)",
      kind: "optional",
      read: "var(--_accent)",
    },
    "--ui-choice-gap": {
      description:
        "Space between a `Checkbox`, `Radio` or `Switch` and its label. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
    },
    "--ui-choice-label-font-weight": {
      description:
        "Font weight of `Checkbox`, `Radio` and `Switch` labels. When unset, the label inherits its weight. Labels in the spread layout take `--ui-field-label-font-weight`.",
      example: "var(--ui-font-weight-body)",
      kind: "opt-in",
    },
    "--ui-radio-checked-bg-color": {
      description:
        "Background of a checked `Radio` around its dot. When unset, the choice accent. Set it with `--ui-radio-dot-bg-color` for a ring with a dot.",
      fallback: "var(--ui-choice-accent)",
      kind: "optional",
      read: "var(--_accent)",
    },
    "--ui-radio-dot-bg-color": {
      description:
        "Color of the dot of a checked `Radio`. When unset, `--ui-choice-on-accent`. `currentColor` takes the label's text color.",
      extends: "--ui-choice-on-accent",
      kind: "optional",
      read: "var(--_on-accent)",
    },
    "--ui-radio-dot-size": {
      description:
        "Size of the dot of a checked `Radio` at the default size. When unset (`auto`), about half the inside of the radio, rounded down to whole pixels. Small, x-small and large radios, and radios in a dense `List`, keep `auto`.",
      fallback: "auto",
      kind: "optional",
    },
    "--ui-radio-size": {
      description:
        "Size of a `Radio` at the default size, apart from `Checkbox`. When unset, `--ui-choice-size`. Small, x-small and large radios, and radios in a dense `List`, keep their `--ui-choice-size-*`.",
      fallback: "var(--ui-choice-size)",
      kind: "optional",
    },
    "--ui-switch-thumb-border-color": {
      description:
        "Border of the `Switch` thumb, `--ui-border-width` wide. When unset, the thumb has no border.",
      example: "var(--ui-border-color)",
      fallback: "var(--_thumb-bg-color)",
      kind: "optional",
      presence: true,
    },
    "--ui-switch-thumb-checked-bg-color": {
      description:
        "Color of the checked `Switch` thumb. When unset, `--ui-choice-on-accent`.",
      extends: "--ui-choice-on-accent",
      kind: "optional",
      read: "var(--_on-accent)",
    },
    "--ui-switch-thumb-checked-size": {
      description:
        "Size of the thumb of a checked `Switch` at the default size, drawn with an outline in the thumb's color, so the thumb grows when checked. When unset (`auto`), the track height less four border widths. Small, x-small and large switches, and switches in a `List` or `Menu`, keep `auto`.",
      fallback: "auto",
      kind: "optional",
    },
    "--ui-switch-thumb-inset": {
      description:
        "Inset of the `Switch` thumb from the start or end of the track at the default size. When unset, the space above and below the thumb, so it sits evenly in the track. Small, x-small and large switches, and switches in a `List` or `Menu`, keep that.",
      fallback:
        "round(down, (var(--ui-switch-track-block-size) - var(--ui-switch-thumb-size)) / 2, 1px)",
      kind: "optional",
      read: "var(--_thumb-inset)",
    },
    "--ui-switch-track-border-color": {
      description:
        "Border of the track of an unchecked `Switch`. When unset, `--ui-choice-border-color`, then `--ui-field-border-color`. Checked tracks take `--ui-choice-checked-border-color`.",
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
        "Color of the unchecked `Switch` thumb. The checked thumb uses `--ui-switch-thumb-checked-bg-color`, else `--ui-choice-on-accent`.",
    },
    "--ui-switch-track-bg-color": {
      description:
        "Background of the unchecked `Switch` track, ahead of `--ui-track-bg-color`. When both are unset, `--ui-surface-tonal`, at `0.58` lightness in dark mode.",
      example: "light-dark(var(--ui-gray-3), var(--ui-gray-8))",
      fallback:
        "var(--ui-track-bg-color, light-dark(var(--ui-surface-tonal), oklch(from var(--ui-surface-tonal) 0.58 c h)))",
      kind: "optional",
    },
  },
} satisfies TokenSection
