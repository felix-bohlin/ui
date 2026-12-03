import { SURFACES, type TokenSection } from "../spec.ts"

export default {
  key: "primary",
  tier: "global",
  title: "Primary",
  tokens: {
    "--ui-primary-source": {
      description:
        "The brand color `--ui-primary` is derived from, within the lightness range more contrast narrows. Set it to a theme's brand color so more contrast can darken or lighten it while keeping its hue. Setting `--ui-primary` directly pins the color in every contrast mode.",
      tier: "primitive",
    },
    "--ui-primary": {
      description:
        "Brand color for primary actions and accents. Derived from `--ui-primary-source` within the lightness range more contrast narrows. Set `--ui-primary-source` to keep more contrast working, or this token to pin the color.",
    },
    "--ui-on-primary": {
      description:
        "Text color on `--ui-primary`. Derived with relative color from the primary's relative luminance (the `y` of `xyz-d65`): white on a primary below 0.182, near-black above it, so either side keeps 4.5:1 and a custom `--ui-primary` gets readable text.",
      promise: {
        against: ["--ui-primary"],
        ratio: 4.5,
      },
    },
    "--ui-primary-text": {
      description:
        "Primary as a text color: links, rich text links, `Callout` link hover, `Button` and `ControlGroup` with `.ui-primary` and no variant or `.ui-outlined`. Defaults to `--ui-primary` with its lightness limited so it reads as text on every surface, and is derived again from the more-contrast primary. Set it when the primary needs another shade for text.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-primary-tonal": {
      description: {
        note: "Material's `primary-container` and shadcn's `secondary` go here.",
        unset: "they use `--ui-palette-tonal`",
        what: "Background of `Button` and `ControlGroup` with `.ui-primary` and `.ui-tonal`, and of a tonal `Avatar`",
      },
      example: "light-dark(var(--ui-color-6), var(--ui-color-11))",
      fallback: "var(--ui-palette-tonal)",
      kind: "optional",
    },
    "--ui-on-primary-tonal": {
      description: {
        note: "Set it with `--ui-primary-tonal`.",
        what: "Text color on `--ui-primary-tonal`",
      },
      example: "light-dark(var(--ui-gray-15), var(--ui-gray-1))",
      fallback: "var(--ui-palette-on-tonal)",
      kind: "optional",
    },
    "--ui-selected-strong": {
      description:
        "Mark of a selected item that has to stand out from the page on its own: the current `Carousel` marker, the bar on the start edge of a selected `List` row, the selected tab of filled `Tabs`, the current `Stepper` and `Timeline` markers, the border of a checked `Message` reaction, and the done part of a `Progress` bar, a `Stepper` and a tracked `Timeline`. Defaults to `--ui-primary`. `--ui-selected` is the fill behind a selected item and may be faint.",
      promise: {
        against: ["--ui-surface"],
        ratio: 3,
      },
    },
    "--ui-on-selected-strong": {
      description:
        "Text color on `--ui-selected-strong`: the selected tab of filled `Tabs` and the number or icon of the current `Stepper` and `Timeline` markers. Defaults to `--ui-on-primary`.",
      promise: {
        against: ["--ui-selected-strong"],
        ratio: 4.5,
      },
    },
  },
} satisfies TokenSection
