import type { TokenSection } from "../spec.ts"

export default {
  key: "card",
  tier: "component",
  title: "Card",
  tokens: [
    {
      axis: "block",
      description:
        "Block padding of `Card` actions and of the `Dialog` footer, one value or the start and the end. When unset, `--ui-space-2` on both sides. `0 var(--ui-card-padding)` spaces them like the other parts: the gap above, the card padding below. `Accordion` actions take the start only.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "actions",
      property: "padding",
    },
    {
      description:
        "Border color of outlined cards, and of a `Card` without a variant once `--ui-card-border-width` gives it a border. When unset, `--ui-border-color`. Other variants keep their own edges, and outlined accordions keep `--ui-border-color`.",
      fallback: "var(--ui-border-color)",
      kind: "optional",
      property: "border-color",
    },
    {
      description:
        "Border width of a `Card` without a variant, in `--ui-card-border-color`. When unset, `0px`: a card without a variant has no border. Outlined cards keep `--ui-border-width`.",
      fallback: "0px",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Font size of the paragraph under the title in a `Card`, `Dialog` or `Drawer` header. When unset, `--ui-font-size-body`.",
      fallback: "var(--ui-font-size-body)",
      kind: "optional",
      part: "description",
      property: "font-size",
    },
    {
      description:
        "Gap between the header, content and actions of a `Card` and the parts of a `Dialog`, which `--ui-dialog-gap` overrides. When unset, `--ui-space-4`. Dense cards keep `--ui-space-2`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "gap",
    },
    {
      description:
        "Space between the title and the paragraph under it in a `Card`, `Dialog` or `Drawer` header. When unset, `0px`.",
      fallback: "0px",
      kind: "optional",
      part: "header",
      property: "gap",
    },
    {
      description:
        "Padding of `Card`, `Dialog`, `Drawer` and `Accordion` content, headers, footers and actions, and of `Checkbox`, `Radio` and `Switch` cards. When unset, `--ui-space-4`. `--ui-drawer-padding` overrides it for drawers. Card and accordion actions set it to their own inline padding, which caps how far a text button at either end pulls itself out.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Font size of the heading in a `Card` header. When unset, each heading keeps its own size. Dialog and drawer titles take `--ui-dialog-title-font-size` and `--ui-drawer-title-font-size` instead.",
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      part: "title",
      property: "font-size",
    },
  ],
} satisfies TokenSection
