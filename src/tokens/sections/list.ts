import type { TokenSection } from "../spec.ts"

export default {
  key: "list",
  readBy: {
    menu: "menu items are list rows, so their size, padding and divider gap fall back to the list's",
    select:
      "the options of the select picker are list rows, so their size, padding, divider gap and group heading size fall back to the list's",
  },
  tier: "component",
  title: "List",
  tokens: [
    {
      description: {
        note: "Transparent and tonal lists keep their own, and menus and the select picker sit on `--ui-surface-overlay`.",
        what: "Background of `List`",
      },
      fallback: "var(--ui-surface-filled)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        what: "Width of the border around a `List`, in `--ui-border-color`",
      },
      fallback: "0px",
      kind: "optional",
      property: "border-width",
    },
    {
      description: {
        note: "Dense lists keep `--ui-space-1`, and menus and the picker read `--ui-menu-divider-gap` first. `0px` puts the line between the items' own padding.",
        what: "Space on each side of a line between `List` items (`.ui-bordered` lists and `.ui-border-top` items), in lists, menus and the select picker, like `--ui-divider-gap`",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "divider",
      property: "gap",
    },
    {
      description: {
        what: "Font size of `List` and `Menu` items and select options",
      },
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      part: "item",
      property: "font-size",
    },
    {
      description: {
        note: "Dense lists keep `--ui-space-2`.",
        what: "Gap between the parts of a `List` or `Menu` item or select option, such as an icon and its text",
      },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      part: "item",
      property: "gap",
    },
    {
      description: {
        note: "Critical menu items keep their own tint.",
        unset: "`--ui-primary` at `--ui-state-hover-alpha-accent`",
        what: "Background of a hovered `List` or `Menu` item and select option",
      },
      fallback:
        "oklch(from var(--ui-primary) l c h / var(--ui-state-hover-alpha-accent))",
      kind: "optional",
      part: "item",
      property: "bg-color",
      state: "hover",
    },
    {
      description: {
        unset: "hovered items have no border",
        what: "Border of a hovered `List` or `Menu` item and select option, drawn inside it at `--ui-border-width` so nothing moves",
      },
      example: "var(--ui-border-color)",
      kind: "opt-in",
      part: "item",
      property: "border-color",
      state: "hover",
    },
    {
      description: {
        note: "Critical `Menu` items keep theirs.",
        unset: "the item keeps its own color",
        what: "Text color of a hovered `List` or `Menu` item and select option, to pair with `--ui-list-item-hover-bg-color`",
      },
      example: "var(--ui-text-strong)",
      kind: "opt-in",
      part: "item",
      property: "text-color",
      state: "hover",
    },
    {
      axis: "block",
      description: {
        note: "Dense lists keep `--ui-space-1`, and menus and the select picker read `--ui-menu-item-padding-block` first.",
        what: "Vertical padding of `List` and `Menu` items and select options",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "item",
      property: "padding",
    },
    {
      axis: "inline",
      description: {
        what: "Horizontal padding of `List` and `Menu` items, headings and select options",
      },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      part: "item",
      property: "padding",
    },
    {
      description: {
        note: "Horizontal menus keep `--ui-radius-small`.",
        what: "Corner radius of `List` and `Menu` items and select options, which rounds their hover and selected fills",
      },
      fallback: "0px",
      kind: "optional",
      part: "item",
      property: "radius",
    },
    {
      description: {
        note: "Dense lists keep `--ui-control-size-small`.",
        what: "Least height of `List` and `Menu` items and select options",
      },
      fallback: "var(--ui-control-size)",
      kind: "optional",
      part: "item",
      property: "size",
    },
    {
      axis: "block",
      description: {
        note: "Menus and the select picker take `--ui-menu-padding-block`.",
        what: "Vertical padding of a `List`, between its edge and its first and last items",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
  ],
} satisfies TokenSection
