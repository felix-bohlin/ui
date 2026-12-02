import type { TokenSection } from "../spec.ts"

export default {
  key: "menu",
  tier: "component",
  title: "Menu",
  tokens: [
    {
      description:
        "Space on each side of a line between `Menu` items or select options. When unset, `--ui-list-divider-gap`, then `--ui-space-2`. Dense menus keep `--ui-space-1`.",
      extends: "--ui-list-divider-gap",
      kind: "optional",
      part: "divider",
      property: "gap",
    },
    {
      description:
        "Font size of a group heading (`li.ui-heading`) in a `Menu`. When unset, `--ui-font-size-caption`.",
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
      part: "heading",
      property: "font-size",
    },
    {
      axis: "block",
      description:
        "Vertical padding of `Menu` items and select options. When unset, `--ui-list-item-padding-block`, then `--ui-space-2`. Dense menus keep `--ui-space-1`.",
      extends: "--ui-list-item-padding-block",
      kind: "optional",
      part: "item",
      property: "padding",
    },
    {
      description:
        "Least height of `Menu` items and select options. When unset, `--ui-list-item-size`, then `--ui-control-size`. Dense menus keep `--ui-control-size-small`.",
      extends: "--ui-list-item-size",
      kind: "optional",
      part: "item",
      property: "size",
    },
    {
      axis: "inline",
      description:
        "Least width of a `Menu`. When unset, `12rem`. A menu opened from a wider button is as wide as the button.",
      fallback: "12rem",
      kind: "optional",
      override: {
        name: "--ui-menu-min-inline-size",
        reason:
          "tokenName bounds a size by max only, and this is the one min size",
      },
      property: "size",
    },
    {
      axis: "block",
      description:
        "Vertical padding of a `Menu` and the select picker, between its edge and its first and last items. When unset, `--ui-space-1` in a menu and `--ui-space-2` in the picker.",
      example: "var(--ui-space-1)",
      kind: "optional",
      perComponent: true,
      property: "padding",
      tier: "global",
    },
    {
      axis: "inline",
      description:
        "Horizontal padding of a `Menu` and the select picker, between their edge and the items. When unset, `0px`, so the item fills reach the edges. The lines between items still span the whole width.",
      fallback: "0px",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Corner radius for `Menu` and the select picker. When unset, menus follow `--ui-radius` and the picker `--ui-field-radius`, like its field.",
      example: "var(--ui-radius)",
      kind: "optional",
      perComponent: true,
      property: "radius",
      tier: "global",
    },
  ],
} satisfies TokenSection
