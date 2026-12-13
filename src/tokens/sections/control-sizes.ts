import type { TokenSection } from "../spec.ts"

export default {
  key: "control-sizes",
  readBy: {
    carousel:
      "the previous and next buttons take the small button size until `--ui-carousel-button-size` sets their own",
    "file-upload":
      "the remove button on each file is a `.ui-button` at the x-small button size",
    reactions: "the reactions are toggle buttons at the x-small button size",
    "toggle-button":
      "a toggle button is drawn as a button, so it takes the button size at each step",
    "toggle-group":
      "the toggle buttons of a group are drawn as buttons, so the group takes the button size at each step",
  },
  tier: "component",
  title: "Control sizes",
  tokens: {
    "--ui-density": {
      description:
        "Multiplier for the sizes of controls and their parts: `--ui-control-size*`, `--ui-chip-size*`, `--ui-choice-size*`, the `Switch` thumb and track sizes, the badge, drawer handle and progress sizes, and every size a theme writes as `calc(<length> * var(--ui-density))`. `0.875` is compact, `1.125` is comfortable. The page or a `.ui-scope` sets it, like `--ui-contrast` and `--ui-motion`, and a theme writes its sizes for a density of 1. See [Density](/guide/theming#density).",
      tier: "primitive",
    },
    "--ui-target-min-size": {
      description:
        "The least width and height of a control that has no text of its own: a `Button` in a field's `.ui-start` or `.ui-end`, a `Checkbox`, `Radio` or `Switch` whose label is hidden, the `Carousel` markers and the stars of an input `Rating`. `24px`, the WCAG 2.5.8 minimum target size. It follows neither `--ui-density` nor `--ui-space-scale`, so a compact density or a small spacing scale doesn't shrink it. A theme that copies a design system with smaller targets sets it lower, as `bootstrap.css`, `shadcn.css` and `brutalist.css` set `0px`. See [Density](/guide/theming#density).",
      tier: "primitive",
    },
    "--ui-control-size-x-small": {
      description: "Shared x-small height for fields and buttons.",
      tier: "global",
    },
    "--ui-control-size-small": {
      description: "Shared small height for fields and buttons.",
      tier: "global",
    },
    "--ui-control-size": {
      description:
        "Shared default height for fields and buttons so they line up.",
      tier: "global",
    },
    "--ui-control-size-large": {
      description: "Shared large height for fields and buttons.",
      tier: "global",
    },
    "--ui-field-size-x-small": {
      description: "Field height with `.ui-x-small`.",
      tier: "global",
    },
    "--ui-field-size-small": {
      description: "Field height with `.ui-small`.",
      tier: "global",
    },
    "--ui-field-size": {
      description: "Default field height.",
      tier: "global",
    },
    "--ui-field-size-large": {
      description: "Field height with `.ui-large`.",
      tier: "global",
    },
    "--ui-button-size-x-small": {
      description: "`Button` and `ControlGroup` height with `.ui-x-small`.",
    },
    "--ui-button-size-small": {
      description: "`Button` height with `.ui-small`.",
    },
    "--ui-button-size": {
      description: "Default `Button` height.",
    },
    "--ui-button-size-large": {
      description: "`Button` height with `.ui-large`.",
    },
    "--ui-chip-size-x-small": {
      description: "`Chip` height with `.ui-x-small`.",
    },
    "--ui-chip-size-small": {
      description: "`Chip` height with `.ui-small`.",
    },
    "--ui-chip-size": {
      description: "Default `Chip` height.",
    },
    "--ui-chip-size-large": {
      description: "`Chip` height with `.ui-large`.",
    },
    "--ui-avatar-size-x-small": {
      description: { what: "Size of an `Avatar` with `.ui-x-small`" },
      fallback: "var(--ui-control-size-x-small)",
      kind: "optional",
    },
    "--ui-avatar-size-small": {
      description: { what: "Size of an `Avatar` with `.ui-small`" },
      fallback: "var(--ui-control-size-small)",
      kind: "optional",
    },
    "--ui-avatar-size": {
      description: { what: "Size of an `Avatar` at the default size" },
      fallback: "var(--ui-control-size)",
      kind: "optional",
    },
    "--ui-avatar-size-large": {
      description: { what: "Size of an `Avatar` with `.ui-large`" },
      fallback: "var(--ui-control-size-large)",
      kind: "optional",
    },
  },
} satisfies TokenSection
