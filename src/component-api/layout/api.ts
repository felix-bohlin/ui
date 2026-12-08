import type { ComponentApi } from "../types"

export default {
  component: "Layout",
  css: ["layout"],
  notes: {
    astro: "Add the classes to elements in your templates.",
    nunjucks: "Add the classes to elements in your templates.",
    react: "Add the classes to elements in your markup.",
    solid: "Add the classes to elements in your markup.",
    svelte: "Add the classes to elements in your markup.",
    vue: "Add the classes to elements in your templates.",
  },
  options: [
    {
      default: '"start"',
      description:
        "Where `.ui-layout-row` puts its children along the row, and where `.ui-layout-column` lines up its children and their text.",
      group: "Alignment",
      prop: "align",
      values: {
        center: ".ui-align-center",
        end: ".ui-align-end",
        start: null,
      },
    },
    {
      class: ".ui-bordered",
      default: "false",
      description:
        "Draws a line in the middle of each gap of `.ui-layout-column`, `.ui-layout-row`, `.ui-layout-grid` and `.ui-layout-columns`, only between two children, so a wrapped row or the short last row of a grid starts and ends without one. Browsers without gap decorations leave the gap without the line.",
      group: "Borders",
      prop: "bordered",
    },
    {
      default: '"medium"',
      description:
        "The container width at which `.ui-layout-columns` goes from one column to `--_columns`: `40rem`, `56rem` or `72rem`.",
      group: "Breakpoint",
      prop: "breakpoint",
      values: {
        large: ".ui-breakpoint-large",
        medium: null,
        small: ".ui-breakpoint-small",
      },
    },
    {
      class: ".ui-layout-column",
      description:
        "A column with even space between its children. On a `ul` or `ol` it also drops the list bullets and margins.",
      group: "Column",
      prop: "column",
    },
    {
      class: ".ui-layout-columns",
      description:
        "One column that becomes the `--_columns` tracks at the breakpoint, measured on the nearest container, such as `.ui-layout-container`.",
      group: "Columns",
      prop: "columns",
    },
    {
      class: ".ui-layout-container",
      description:
        "Centers its content, caps its width and is the container `.ui-layout-columns` measures.",
      group: "Container",
      prop: "container",
    },
    {
      class: ".ui-layout-grid",
      description:
        "Columns that fill the width and wrap. On a `ul` or `ol` it also drops the list bullets and margins, and a `.ui-card` in each `li` fills its cell.",
      group: "Grid",
      prop: "grid",
    },
    {
      class: ".ui-layout-media",
      description:
        "A media object: a fixed-size start, such as an avatar, next to text that fills the rest and wraps instead of widening the row.",
      group: "Media",
      prop: "media",
    },
    {
      class: ".ui-layout-row",
      description:
        "A wrapping row with its children centered vertically. On a `ul` or `ol` it also drops the list bullets and margins.",
      group: "Row",
      prop: "row",
    },
    {
      class: ".ui-layout-scroll-edge",
      description:
        "A band that sticks to the top of the scroll area, or to the bottom with `placement`, and centers a floating `Toolbar` or `TabBar`. Content that scrolls under it fades into a tint of `--ui-surface` toward the edge, and blurs with `--ui-backdrop-filter-scroll-edge` when a theme sets it, like the scroll edge effect of Apple's Liquid Glass.",
      group: "Scroll edge",
      prop: "scrollEdge",
    },
    {
      default: '"block-start"',
      description:
        "Where `.ui-layout-scroll-edge` sticks: to the top of the scroll area, or to the bottom, where its tint fades upward.",
      group: "Placement",
      prop: "placement",
      values: {
        "block-end": ".ui-block-end",
        "block-start": null,
      },
    },
    {
      default: '"medium"',
      description:
        "The space between children of `.ui-layout-column`, `.ui-layout-row`, `.ui-layout-grid`, `.ui-layout-columns` and `.ui-layout-media`.",
      group: "Gap",
      prop: "gap",
      values: {
        large: ".ui-gap-large",
        medium: null,
        small: ".ui-gap-small",
        "x-small": ".ui-gap-x-small",
      },
    },
    {
      class: ".ui-spread",
      default: "false",
      description:
        "Pushes the children of `.ui-layout-row` to its two ends, for a page header with a heading group and its actions.",
      group: "Spread",
      prop: "spread",
    },
    {
      class: ".ui-sticky",
      default: "false",
      description:
        "On a child of `.ui-layout-columns`, keeps it in view at `--_sticky-inset` from the top while the other column scrolls, once the columns sit side by side.",
      group: "Sticky",
      prop: "sticky",
    },
    {
      class: ".ui-stretch",
      default: "false",
      description:
        "Stretches the columns of `.ui-layout-grid` over the row when there are fewer children than fit, instead of leaving the rest empty.",
      group: "Stretch",
      prop: "stretch",
    },
  ],
  parts: [],
  root: {
    description: "Any element. The classes only set its layout.",
    selector:
      ".ui-layout-column, .ui-layout-row, .ui-layout-grid, .ui-layout-columns, .ui-layout-media, .ui-layout-container, .ui-layout-scroll-edge",
  },
} satisfies ComponentApi
