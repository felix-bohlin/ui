import type { TokenSection } from "../spec.ts"

export default {
  key: "table",
  tier: "component",
  title: "Table",
  tokens: [
    {
      description:
        "Width of the border around a `Table`. Its bottom side is also the line under the last row, so it stays at least `--ui-border-width`: `0px` keeps only that line. When unset, `--ui-border-width`.",
      fallback: "var(--ui-border-width)",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Font size of a `Table` caption. When unset, `--ui-table-font-size`, then `--ui-font-size-small`.",
      extends: "--ui-table-font-size",
      kind: "optional",
      part: "caption",
      property: "font-size",
    },
    {
      description:
        "Font weight of a `Table` caption. When unset, the caption inherits its weight.",
      example: "var(--ui-font-weight-heading)",
      kind: "opt-in",
      part: "caption",
      property: "font-weight",
    },
    {
      axis: "block",
      description:
        "Block padding of a `Table` caption, the same above and below or the space above it and the space below it. When unset, `--ui-space-2`. Dense tables set their own.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "caption",
      property: "padding",
    },
    {
      description: "Alignment of a `Table` caption. When unset, `start`.",
      fallback: "start",
      kind: "optional",
      part: "caption",
      property: "text-align",
    },
    {
      description:
        "Text color of a `Table` caption. When unset, `--ui-text-subtle`.",
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
      part: "caption",
      property: "text-color",
    },
    {
      axis: "block",
      description:
        "Block padding of `Table` cells. When unset, `--ui-space-1`. The footer keeps at least `--ui-space-2`, and dense and spacious tables set their own.",
      fallback: "var(--ui-space-1)",
      kind: "optional",
      part: "cell",
      property: "padding",
    },
    {
      axis: "inline",
      description:
        "Inline padding of `Table` cells. When unset, `--ui-space-2`. Dense and spacious tables set their own.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "cell",
      property: "padding",
    },
    {
      description:
        "Width of the lines between `Table` columns. When unset, `--ui-border-width`. `0px` leaves only the lines between rows.",
      fallback: "var(--ui-border-width)",
      kind: "optional",
      part: "column",
      property: "border-width",
    },
    {
      description:
        "Font size of `Table` cells, and of the caption unless `--ui-table-caption-font-size` is set. When unset, `--ui-font-size-small`.",
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
    },
    {
      description:
        "Font weight of the `Table` footer cells. When unset, `--ui-font-weight-label`.",
      fallback: "var(--ui-font-weight-label)",
      kind: "optional",
      part: "footer",
      property: "font-weight",
    },
    {
      description:
        "Background of the `Table` header cells and footer cells. When unset, `--ui-surface-filled`. Row headers in the body keep `--ui-surface`.",
      fallback: "var(--ui-surface-filled)",
      kind: "optional",
      part: "header",
      property: "bg-color",
    },
    {
      description:
        "Font weight of `Table` header cells, row headers included. When unset, `--ui-font-weight-label`. The footer takes `--ui-table-footer-font-weight`.",
      fallback: "var(--ui-font-weight-label)",
      kind: "optional",
      part: "header",
      property: "font-weight",
    },
    {
      axis: "block",
      description:
        "Block padding of the cells in a `Table` head. When unset, `--ui-table-cell-padding-block`, then `--ui-space-1`. Dense and spacious tables set their own.",
      extends: "--ui-table-cell-padding-block",
      kind: "optional",
      part: "header",
      property: "padding",
    },
    {
      description:
        "Text color of `Table` header cells, row headers included, and of the footer cells, which share the header background. When unset, `--ui-text-strong`.",
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      part: "header",
      property: "text-color",
    },
    {
      description: "Corner radius of `Table`. When unset, `--ui-radius`.",
      fallback: "var(--ui-radius)",
      kind: "optional",
      property: "radius",
    },
    {
      description:
        "Background of the cells of a hovered `Table` body row. When unset, `--ui-surface-filled` at 75%. A theme that sets the cell background, `--ui-surface`, has no hover fill.",
      fallback: "oklch(from var(--ui-surface-filled) l c h / 75%)",
      kind: "optional",
      part: "row",
      property: "bg-color",
      state: "hover",
    },
  ],
} satisfies TokenSection
