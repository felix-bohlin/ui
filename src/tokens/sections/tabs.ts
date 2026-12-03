import type { TokenSection } from "../spec.ts"

export default {
  key: "tabs",
  tier: "component",
  title: "Tabs",
  tokens: [
    {
      description: {
        note: "Filled tabs keep `--ui-on-selected-strong`.",
        what: "Color of the selected `Tabs` label, also on the pill `--ui-tabs-selected-bg-color` fills, and of the indicator with `.ui-line`",
      },
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      property: "accent",
    },
    {
      description: {
        note: "Line and outlined tabs have none.",
        what: "Background of each `Tabs` label, which together make the track behind the selected pill",
      },
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        note: "Outlined tabs use `--ui-control-border-color`, and line tabs have no border.",
        what: "Border color above and below each `Tabs` label, which together draw the edge of the track, at `--ui-border-width`",
      },
      fallback: "transparent",
      kind: "optional",
      property: "border-color",
    },
    {
      description: {
        note: "The line sits at the end of the selected tab, an anchor, so it needs anchor positioning and a checked tab, and wrapping tabs (`.ui-overflow-wrap`), whose rows it would cross, have none.",
        what: "Thickness of a line under the row of horizontal `Tabs` with `.ui-line`, across the whole width, under the indicator, in `--ui-border-color`",
      },
      fallback: "0px",
      kind: "optional",
      part: "divider",
      property: "border-width",
    },
    {
      description: { what: "Font weight of the `Tabs` labels" },
      fallback: "var(--ui-font-weight-emphasis)",
      kind: "optional",
      property: "font-weight",
    },
    {
      description: {
        what: "Space between horizontal `Tabs` without `.ui-line`, so each tab shows the track's fill on its own",
      },
      fallback: "0px",
      kind: "optional",
      property: "gap",
    },
    {
      description: {
        what: "Color of the line under the selected tab of `.ui-line` `Tabs`",
      },
      extends: "--ui-tabs-accent",
      kind: "optional",
      part: "indicator",
      property: "bg-color",
      read: "var(--_accent)",
    },
    {
      description: {
        what: "Thickness of the line under the selected tab of `.ui-line` `Tabs`",
      },
      fallback: "var(--ui-border-width-large)",
      kind: "optional",
      part: "indicator",
      property: "size",
      unscaled:
        "the thickness of the line that marks the selected tab, a width like `--ui-border-width-large`, which follows neither primitive",
    },
    {
      description: {
        what: "Least height of `Tabs` with `.ui-line`, which don't take `--ui-tabs-size`",
      },
      fallback: "auto",
      kind: "optional",
      part: "line",
      property: "size",
    },
    {
      axis: "inline",
      description: { what: "Inline padding of a `Tabs` label" },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      description: {
        what: "Corner radius of the `Tabs` track, and the radius the selected tab's corners follow unless `--ui-tabs-selected-radius` is set",
      },
      extends: "--ui-control-radius",
      kind: "optional",
      property: "radius",
    },
    {
      description: {
        note: "Filled, line and outlined tabs set their own.",
        unset:
          "`--ui-surface`, and in dark mode `--ui-text-strong` at `--ui-state-selected-alpha-accent`",
        what: "Background of the selected pill of the default `Tabs`",
      },
      fallback:
        "light-dark(var(--ui-surface), oklch(from var(--ui-text-strong) l c h / var(--ui-state-selected-alpha-accent)))",
      kind: "optional",
      property: "bg-color",
      state: "selected",
    },
    {
      description: {
        what: "Border of the selected tab in `Tabs` without a variant",
      },
      fallback: "var(--ui-control-border-color, var(--ui-field-border-color))",
      kind: "optional",
      property: "border-color",
      state: "selected",
    },
    {
      description: {
        note: "Line tabs have no track and ignore it.",
        what: "Inset of the selected `Tabs` pill from the edge of the track, its border included",
      },
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "inset",
      state: "selected",
    },
    {
      description: {
        unset:
          "the track radius less `--ui-tabs-selected-inset`, so the corners nest",
        what: "Corner radius of the selected `Tabs` pill",
      },
      fallback:
        "calc(var(--ui-tabs-radius, var(--ui-control-radius, var(--ui-radius))) - calc(var(--ui-tabs-selected-inset, var(--ui-space-1)) - var(--ui-border-width)) - var(--ui-border-width))",
      kind: "optional",
      property: "radius",
      read: "calc(var(--_radius) - var(--_inset) - var(--_track-border-width))",
      state: "selected",
    },
    {
      description: {
        note: "Line and vertical tabs ignore it.",
        what: "Least height of horizontal `Tabs` with a track, its border included",
      },
      fallback: "auto",
      kind: "optional",
      property: "size",
    },
    {
      description: {
        note: "Hovered tabs take `--ui-text-strong`.",
        what: "Text color of the unselected tabs in `Tabs`",
      },
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
