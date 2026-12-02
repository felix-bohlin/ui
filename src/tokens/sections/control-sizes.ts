import type { TokenSection } from "../spec.ts"

export default {
  key: "control-sizes",
  tier: "component",
  title: "Control sizes",
  tokens: {
    "--ui-density": {
      description:
        "Multiplier for the control sizes: `--ui-control-size*`, `--ui-chip-size*`, `--ui-choice-size*` and the `Switch` thumb and track sizes. `0.875` is compact, `1.125` is comfortable. See [Density](/guide/theming#density).",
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
    "--ui-avatar-size-small": {
      description:
        "Size of an `Avatar` with `.ui-small`. When unset, `--ui-control-size-small`.",
      fallback: "var(--ui-control-size-small)",
      kind: "optional",
    },
    "--ui-avatar-size": {
      description:
        "Size of an `Avatar` at the default size. When unset, `--ui-control-size`.",
      fallback: "var(--ui-control-size)",
      kind: "optional",
    },
    "--ui-avatar-size-large": {
      description:
        "Size of an `Avatar` with `.ui-large`. When unset, `--ui-control-size-large`.",
      fallback: "var(--ui-control-size-large)",
      kind: "optional",
    },
  },
} satisfies TokenSection
