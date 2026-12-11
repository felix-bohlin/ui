import type { TokenSection } from "../spec.ts"

export default {
  key: "table",
  tier: "component",
  title: "Table",
  tokens: [
    {
      description: {
        what: "Width of the border around a `Table`. Its bottom side is also the line under the last row, so it stays at least `--ui-border-width`: `0px` keeps only that line",
      },
      fallback: "var(--ui-border-width)",
      kind: "optional",
      property: "border-width",
    },
    {
      description: { what: "Font size of a `Table` caption" },
      extends: "--ui-table-font-size",
      kind: "optional",
      part: "caption",
      property: "font-size",
    },
    {
      description: {
        unset: "the caption inherits its weight",
        what: "Font weight of a `Table` caption",
      },
      example: "var(--ui-font-weight-heading)",
      kind: "opt-in",
      part: "caption",
      property: "font-weight",
    },
    {
      axis: "block",
      description: {
        note: "Dense tables set their own.",
        what: "Block padding of a `Table` caption, the same above and below or the space above it and the space below it",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "caption",
      property: "padding",
    },
    {
      description: { what: "Alignment of a `Table` caption" },
      fallback: "start",
      kind: "optional",
      part: "caption",
      property: "text-align",
    },
    {
      description: { what: "Text color of a `Table` caption" },
      fallback: "var(--ui-text-subtle)",
      kind: "optional",
      part: "caption",
      property: "text-color",
    },
    {
      axis: "block",
      description: {
        note: "The footer keeps at least `--ui-space-2`, and dense and spacious tables set their own.",
        what: "Block padding of `Table` cells",
      },
      fallback: "var(--ui-space-1)",
      kind: "optional",
      part: "cell",
      property: "padding",
    },
    {
      axis: "inline",
      description: {
        note: "Dense and spacious tables set their own.",
        what: "Inline padding of `Table` cells",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "cell",
      property: "padding",
    },
    {
      description: {
        note: "`0px` leaves only the lines between rows.",
        what: "Width of the lines between `Table` columns",
      },
      fallback: "var(--ui-border-width)",
      kind: "optional",
      part: "column",
      property: "border-width",
    },
    {
      description: {
        what: "Font size of `Table` cells, and of the caption unless `--ui-table-caption-font-size` is set",
      },
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      property: "font-size",
    },
    {
      description: { what: "Font weight of the `Table` footer cells" },
      fallback: "var(--ui-font-weight-label)",
      kind: "optional",
      part: "footer",
      property: "font-weight",
    },
    {
      description: {
        note: "Row headers in the body keep `--ui-surface`.",
        what: "Background of the `Table` header cells and footer cells",
      },
      fallback: "var(--ui-surface-filled)",
      kind: "optional",
      part: "header",
      property: "bg-color",
    },
    {
      description: {
        note: "The footer takes `--ui-table-footer-font-weight`.",
        what: "Font weight of `Table` header cells, row headers included",
      },
      fallback: "var(--ui-font-weight-label)",
      kind: "optional",
      part: "header",
      property: "font-weight",
    },
    {
      axis: "block",
      description: {
        note: "Dense and spacious tables set their own.",
        what: "Block padding of the cells in a `Table` head",
      },
      extends: "--ui-table-cell-padding-block",
      kind: "optional",
      part: "header",
      property: "padding",
    },
    {
      description: {
        what: "Text color of `Table` header cells, row headers included, and of the footer cells, which share the header background",
      },
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      part: "header",
      property: "text-color",
    },
    {
      description: { what: "Corner radius of `Table`" },
      fallback: "var(--ui-radius)",
      kind: "optional",
      property: "radius",
    },
    {
      description: {
        note: "A theme that sets the cell background, `--ui-surface`, has no hover fill.",
        unset: "`--ui-surface-filled` at 75%",
        what: "Background of the cells of a hovered `Table` body row",
      },
      fallback: "oklch(from var(--ui-surface-filled) l c h / 75%)",
      kind: "optional",
      part: "row",
      property: "bg-color",
      state: "hover",
    },
  ],
} satisfies TokenSection
