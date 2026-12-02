import type { TokenSection } from "../spec.ts"

export default {
  key: "tabs",
  tier: "component",
  title: "Tabs",
  tokens: [
    {
      description:
        "Color of the selected `Tabs` label, also on the pill `--ui-tabs-selected-bg-color` fills, and of the indicator with `.ui-line`. When unset, `--ui-text-strong`. Filled tabs keep `--ui-on-selected-strong`.",
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      property: "accent",
    },
    {
      description:
        "Background of each `Tabs` label, which together make the track behind the selected pill. When unset, `--ui-surface-tonal`. Line and outlined tabs have none.",
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Border color above and below each `Tabs` label, which together draw the edge of the track, at `--ui-border-width`. When unset, `transparent`. Outlined tabs use `--ui-control-border-color`, and line tabs have no border.",
      fallback: "transparent",
      kind: "optional",
      property: "border-color",
    },
    {
      description:
        "Thickness of a line under the row of horizontal `Tabs` with `.ui-line`, across the whole width, under the indicator, in `--ui-border-color`. When unset, `0px`: there is no line. The line sits at the end of the selected tab, an anchor, so it needs anchor positioning and a checked tab, and wrapping tabs (`.ui-overflow-wrap`), whose rows it would cross, have none.",
      fallback: "0px",
      kind: "optional",
      part: "divider",
      property: "border-width",
    },
    {
      description:
        "Font weight of the `Tabs` labels. When unset, `--ui-font-weight-emphasis`.",
      fallback: "var(--ui-font-weight-emphasis)",
      kind: "optional",
      property: "font-weight",
    },
    {
      description:
        "Space between horizontal `Tabs` without `.ui-line`, so each tab shows the track's fill on its own. When unset, `0px`.",
      fallback: "0px",
      kind: "optional",
      property: "gap",
    },
    {
      description:
        "Color of the line under the selected tab of `.ui-line` `Tabs`. When unset, `--ui-tabs-accent`, then `--ui-text-strong`.",
      extends: "--ui-tabs-accent",
      kind: "optional",
      part: "indicator",
      property: "bg-color",
      read: "var(--_accent)",
    },
    {
      description:
        "Thickness of the line under the selected tab of `.ui-line` `Tabs`. When unset, `--ui-border-width-large`.",
      fallback: "var(--ui-border-width-large)",
      kind: "optional",
      part: "indicator",
      property: "size",
    },
    {
      description:
        "Least height of `Tabs` with `.ui-line`, which don't take `--ui-tabs-size`. When unset, `auto`.",
      fallback: "auto",
      kind: "optional",
      part: "line",
      property: "size",
    },
    {
      axis: "inline",
      description:
        "Inline padding of a `Tabs` label. When unset, `--ui-space-4`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Corner radius of the `Tabs` track, and the radius the selected tab's corners follow unless `--ui-tabs-selected-radius` is set. When unset, `--ui-control-radius`, then `--ui-radius`.",
      example: "var(--ui-radius)",
      extends: "--ui-control-radius",
      kind: "optional",
      property: "radius",
    },
    {
      description:
        "Background of the selected pill of the default `Tabs`. When unset, `--ui-surface`, and in dark mode `--ui-text-strong` at `--ui-state-selected-alpha-accent`. Filled, line and outlined tabs set their own.",
      fallback:
        "light-dark(var(--ui-surface), oklch(from var(--ui-text-strong) l c h / var(--ui-state-selected-alpha-accent)))",
      kind: "optional",
      property: "bg-color",
      state: "selected",
    },
    {
      description:
        "Border of the selected tab in `Tabs` without a variant. When unset, `--ui-control-border-color`, then `--ui-field-border-color`.",
      fallback: "var(--ui-control-border-color, var(--ui-field-border-color))",
      kind: "optional",
      property: "border-color",
      state: "selected",
    },
    {
      description:
        "Inset of the selected `Tabs` pill from the edge of the track, its border included. When unset, `--ui-space-1`. Line tabs have no track and ignore it.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
      property: "inset",
      state: "selected",
    },
    {
      description:
        "Corner radius of the selected `Tabs` pill. When unset, the track radius less `--ui-tabs-selected-inset`, so the corners nest.",
      fallback: "calc(var(--ui-tabs-radius) - var(--ui-tabs-selected-inset))",
      kind: "optional",
      property: "radius",
      read: "calc(var(--_radius) - var(--_inset) - var(--_track-border-width))",
      state: "selected",
    },
    {
      description:
        "Least height of horizontal `Tabs` with a track, its border included. When unset, `auto`: the labels set the height. Line and vertical tabs ignore it.",
      fallback: "auto",
      kind: "optional",
      property: "size",
    },
    {
      description:
        "Text color of the unselected tabs in `Tabs`. When unset, `--ui-text-subtle`. Hovered tabs take `--ui-text-strong`.",
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
      property: "text-color",
    },
  ],
} satisfies TokenSection
