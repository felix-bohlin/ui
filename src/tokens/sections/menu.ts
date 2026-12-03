import type { TokenSection } from "../spec.ts"

export default {
  key: "menu",
  readBy: {
    select:
      "the select picker is a menu, so its item size, padding, divider gap and inline padding fall back to the menu's",
  },
  tier: "component",
  title: "Menu",
  tokens: [
    {
      description: {
        note: "Dense menus keep `--ui-space-1`.",
        what: "Space on each side of a line between `Menu` items or select options",
      },
      extends: "--ui-list-divider-gap",
      kind: "optional",
      part: "divider",
      property: "gap",
    },
    {
      description: {
        what: "Font size of a group heading (`li.ui-heading`) in a `Menu`",
      },
      fallback: "var(--ui-font-size-caption)",
      kind: "optional",
      part: "heading",
      property: "font-size",
    },
    {
      axis: "block",
      description: {
        note: "Dense menus keep `--ui-space-1`.",
        what: "Vertical padding of `Menu` items and select options",
      },
      extends: "--ui-list-item-padding-block",
      kind: "optional",
      part: "item",
      property: "padding",
    },
    {
      description: {
        note: "Dense menus keep `--ui-control-size-small`.",
        what: "Least height of `Menu` items and select options",
      },
      extends: "--ui-list-item-size",
      kind: "optional",
      part: "item",
      property: "size",
    },
    {
      axis: "inline",
      description: {
        note: "A menu opened from a wider button is as wide as the button.",
        what: "Least width of a `Menu`",
      },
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
      description: {
        unset: "`--ui-space-1` in a menu and `--ui-space-2` in the picker",
        what: "Vertical padding of a `Menu` and the select picker, between its edge and its first and last items",
      },
      example: "var(--ui-space-1)",
      kind: "optional",
      perComponent: true,
      property: "padding",
      tier: "global",
    },
    {
      axis: "inline",
      description: {
        note: "The lines between items still span the whole width.",
        unset: "`0px`, so the item fills reach the edges",
        what: "Horizontal padding of a `Menu` and the select picker, between their edge and the items",
      },
      fallback: "0px",
      kind: "optional",
      property: "padding",
    },
    {
      description: {
        unset:
          "menus follow `--ui-radius` and the picker `--ui-field-radius`, like its field",
        what: "Corner radius for `Menu` and the select picker",
      },
      example: "var(--ui-radius)",
      kind: "optional",
      perComponent: true,
      property: "radius",
      tier: "global",
    },
  ],
} satisfies TokenSection
