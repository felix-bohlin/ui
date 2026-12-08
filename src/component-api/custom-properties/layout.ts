import type { CustomProperties } from "../types"

export default {
  "--_auto-repeat": {
    description:
      "How `.ui-layout-grid` repeats its columns: `auto-fill`, which keeps the empty tracks of a short last row, or `auto-fit` with `.ui-stretch`, which collapses them so the items stretch across the row.",
    kind: "output",
  },
  "--_bg-color": {
    description:
      "Tint of `.ui-layout-scroll-edge` at the edge of the scroll area, which fades out toward the content. `--ui-surface` at 80%.",
    kind: "input",
  },
  "--_columns": {
    description:
      "The `grid-template-columns` of `.ui-layout-columns` from its breakpoint on, such as `3fr 2fr` or `15rem 1fr`.",
    kind: "input",
  },
  "--_divider-border-color": {
    description:
      "Color of the lines `.ui-bordered` draws between the children.",
    kind: "input",
  },
  "--_extent": {
    description:
      "How far the tint and blur of `.ui-layout-scroll-edge` reach past the band toward the content.",
    kind: "input",
  },
  "--_gap": {
    description:
      "Space between the children of `.ui-layout-column`, `.ui-layout-row`, `.ui-layout-grid`, `.ui-layout-columns` and `.ui-layout-media`. Set by the size classes.",
    kind: "input",
  },
  "--_justify-content": {
    description:
      "How `.ui-layout-row` distributes its children along the row, such as `space-evenly`. `.ui-align-center`, `.ui-align-end` and `.ui-spread` set it.",
    kind: "input",
  },
  "--_max-columns": {
    description:
      "Most columns `.ui-layout-grid` makes, such as `3`, or with `infinity` as many as fit at `--_min-inline-size`.",
    kind: "input",
  },
  "--_max-inline-size": {
    description: "Maximum width of `.ui-layout-container`.",
    kind: "input",
  },
  "--_min-inline-size": {
    description:
      "Narrowest column of `.ui-layout-grid`. Columns are added while they fit at this width.",
    kind: "input",
  },
  "--_padding": {
    description: "Padding of `.ui-layout-scroll-edge` around its bar.",
    kind: "input",
  },
  "--_padding-inline": {
    description: "Inline padding of `.ui-layout-container`.",
    kind: "input",
  },
  "--_sticky-inset": {
    description:
      "Distance from the top at which a `.ui-sticky` column of `.ui-layout-columns` sticks.",
    kind: "input",
  },
} satisfies CustomProperties
