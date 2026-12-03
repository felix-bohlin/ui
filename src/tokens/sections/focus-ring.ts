import type { TokenSection } from "../spec.ts"

export default {
  key: "focus-ring",
  tier: "global",
  title: "Focus ring",
  tokens: {
    "--ui-focus-border-width": {
      description: {
        unset: "`0px`, so the border keeps its width",
        what: "Border width of a focused `Checkbox` and `Radio` and of a `Field` whose input, select or textarea has focus, so the focus edge thickens, like GOV.UK's 4px and Material 3's 2dp outlined fields. Never thinner than `--ui-choice-border-width` or `--ui-field-border-width`, and the extra width grows inward, so the check, the dot and the text keep their place. Forced colors keep the wider border. When wider than the ring, it is also the bar under a highlighted link, with `--ui-link-focus` set to `highlight`",
      },
      fallback: "0px",
      kind: "optional",
    },
    "--ui-focus-ring-offset": {
      description: "Distance between a control and its focus ring.",
    },
    "--ui-focus-ring-style": {
      description: "Outline style of the focus ring.",
    },
    "--ui-focus-ring-width": {
      description: "Width of the focus ring. `3px` with more contrast.",
    },
    "--ui-focus-border-color": {
      description: {
        note: "Forced colors ignore it.",
        unset: "each keeps its own border",
        what: "Border color of a focused `Button`, `Checkbox`, `Chip`, `Radio`, `Switch` and `ToggleButton`, of a `Field` whose input, select or textarea has focus, and of a checkbox or radio card and a `Card` with a focused card link. It gives the focus ring a second color to sit on, like a dark edge under a bright ring, so pair it with `--ui-focus-ring-offset: 0px`. When set, the focus ring promises its contrast against this border instead of the page. Links and buttons that highlight, with `--ui-link-focus` or `--ui-button-focus` set to `highlight`, show neither the ring nor this border: `--ui-on-focus-highlight` carries their contrast",
      },
      example: "var(--ui-text-strong)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-focus-ring-color": {
      description:
        "Color of the keyboard focus ring. Black on surfaces lighter than OKLCH 0.6 and white on darker ones, so it reaches 3:1 on any `--ui-surface`.",
      promise: {
        against: ["var(--ui-focus-border-color, var(--ui-surface))"],
        ratio: 3,
      },
    },
    "--ui-focus-ring-inset": {
      description:
        "Negative offset for focus rings drawn inside a control, such as `List` items and select options: `--ui-focus-ring-width`, or twice `--ui-border-width` when that is wider, so a ring inside a bordered box clears a border as wide as the ring instead of covering it.",
      unscaled:
        "computed from `--ui-focus-ring-width` and `--ui-border-width`, widths that follow neither primitive",
    },
    "--ui-focus-highlight": {
      description:
        "Fill of a focused link or button that highlights instead of showing the ring, when `--ui-link-focus` or `--ui-button-focus` is `highlight`: `--ui-focus-ring-color` made opaque. A translucent ring, like Bootstrap's, fills at full strength, since text contrast on a see-through fill depends on what is behind it.",
    },
    "--ui-on-focus-highlight": {
      description:
        "Text color on `--ui-focus-highlight`, and the bar under a highlighted link: black or white, whichever reads on it. It switches at OKLCH lightness 0.57, where black and white both reach 4.5:1 on a gray, since it colors text; the focus ring switches at 0.6, which only needs 3:1. Set it to match a brand's focus text, and hand it back under more contrast with the ring color.",
      promise: {
        against: ["--ui-focus-highlight"],
        ratio: 4.5,
      },
    },
  },
} satisfies TokenSection
