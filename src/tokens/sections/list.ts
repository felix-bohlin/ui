import type { TokenSection } from "../spec.ts"

export default {
  key: "list",
  tier: "component",
  title: "List",
  tokens: [
    {
      description:
        "Background of `List`. When unset, `--ui-surface-filled`. Transparent and tonal lists keep their own, and menus and the select picker sit on `--ui-surface-overlay`.",
      fallback: "var(--ui-surface-filled)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Width of the border around a `List`, in `--ui-border-color`. When unset, `0px`: a list has no border.",
      fallback: "0px",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Space on each side of a line between `List` items (`.ui-bordered` lists and `.ui-border-top` items), in lists, menus and the select picker, like `--ui-divider-gap`. When unset, `--ui-space-2`. Dense lists keep `--ui-space-1`, and menus and the picker read `--ui-menu-divider-gap` first. `0px` puts the line between the items' own padding.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "divider",
      property: "gap",
    },
    {
      description:
        "Font size of `List` and `Menu` items and select options. When unset, `--ui-font-size-small`.",
      fallback: "var(--ui-font-size-small)",
      kind: "optional",
      part: "item",
      property: "font-size",
    },
    {
      description:
        "Gap between the parts of a `List` or `Menu` item or select option, such as an icon and its text. When unset, `--ui-space-4`. Dense lists keep `--ui-space-2`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      part: "item",
      property: "gap",
    },
    {
      description:
        "Background of a hovered `List` or `Menu` item and select option. When unset, `--ui-primary` at `--ui-state-hover-alpha-accent`. Critical menu items keep their own tint.",
      fallback:
        "oklch(from var(--ui-primary) l c h / var(--ui-state-hover-alpha-accent))",
      kind: "optional",
      part: "item",
      property: "bg-color",
      state: "hover",
    },
    {
      description:
        "Border of a hovered `List` or `Menu` item and select option, drawn inside it at `--ui-border-width` so nothing moves. When unset, hovered items have no border.",
      example: "var(--ui-border-color)",
      kind: "opt-in",
      part: "item",
      property: "border-color",
      state: "hover",
    },
    {
      description:
        "Text color of a hovered `List` or `Menu` item and select option, to pair with `--ui-list-item-hover-bg-color`. When unset, the item keeps its own color. Critical `Menu` items keep theirs.",
      example: "var(--ui-text-strong)",
      kind: "opt-in",
      part: "item",
      property: "text-color",
      state: "hover",
    },
    {
      axis: "block",
      description:
        "Vertical padding of `List` and `Menu` items and select options. When unset, `--ui-space-2`. Dense lists keep `--ui-space-1`, and menus and the select picker read `--ui-menu-item-padding-block` first.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "item",
      property: "padding",
    },
    {
      axis: "inline",
      description:
        "Horizontal padding of `List` and `Menu` items, headings and select options. When unset, `--ui-space-4`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      part: "item",
      property: "padding",
    },
    {
      description:
        "Corner radius of `List` and `Menu` items and select options, which rounds their hover and selected fills. When unset, `0px`. Horizontal menus keep `--ui-radius-small`.",
      fallback: "0px",
      kind: "optional",
      part: "item",
      property: "radius",
    },
    {
      description:
        "Least height of `List` and `Menu` items and select options. When unset, `--ui-control-size`. Dense lists keep `--ui-control-size-small`.",
      fallback: "var(--ui-control-size)",
      kind: "optional",
      part: "item",
      property: "size",
    },
    {
      axis: "block",
      description:
        "Vertical padding of a `List`, between its edge and its first and last items. When unset, `--ui-space-2`. Menus and the select picker take `--ui-menu-padding-block`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
  ],
} satisfies TokenSection
