import type { ComponentApi } from "../types"

export default {
  component: "Card",
  notes: {
    default:
      "To make the whole card clickable, add `.ui-card-link` to one link in it. Other links and buttons stay clickable.",
  },
  options: [
    {
      default: '"div"',
      description:
        "The element to render. Use `article` for a self-contained piece, like a blog post, a product or a comment, and `section` for a titled part of the page, like the settings of one feature.",
      htmlDescription:
        "The card classes work on any element: use an `article` for a self-contained piece, like a blog post, a product or a comment, and a `section` for a titled part of the page, like the settings of one feature.",
      prop: "as",
    },
    {
      description:
        "Paints a thick `--ui-primary` outline around the card, for the one card in a row that stands out, like a recommended plan.",
      group: "Colors",
      prop: "color",
      values: {
        primary: ".ui-primary",
      },
    },
    {
      default: '"normal"',
      description:
        "How much room the parts get. `spacious` pads them with `--ui-space-6` for a card that stands alone, such as a sign-in form, `dense` with `--ui-space-2` for a small stat.",
      group: "Density",
      prop: "density",
      values: {
        dense: ".ui-dense",
        normal: null,
        spacious: ".ui-spacious",
      },
    },
    {
      default: '"auto"',
      description:
        "The orientation of the element. With `auto`, a card whose first child is an image, picture or video puts it at the start, over the full height, with the other parts next to it, once the card is `40rem` wide, and on top below that. `horizontal` always puts it at the start and `vertical` always on top. The image takes `--_media-inline-size`, `40%` of the card.",
      group: "Orientation",
      prop: "orientation",
      values: {
        auto: null,
        horizontal: ".ui-horizontal",
        vertical: ".ui-vertical",
      },
    },
    {
      default: '"plain"',
      description:
        "The variant to use. The default `plain` card has the page surface color and no border.",
      group: "Variants",
      prop: "variant",
      values: {
        elevated: ".ui-elevated",
        outlined: ".ui-outlined",
        plain: null,
        tonal: ".ui-tonal",
        transparent: ".ui-transparent",
      },
    },
  ],
  parts: [
    {
      code: "<img>",
      description:
        "An image or video that runs to the edges of the card. `img`, `picture` and `video` children fill the width and crop to the height you give them.",
      selector: ".ui-card > img",
    },
    {
      code: "hgroup.ui-header",
      component: "CardHeader",
      description: "The card header.",
      selector: ".ui-header",
    },
    {
      component: "CardContent",
      description: "The card content.",
      selector: ".ui-content",
    },
    {
      component: "CardActions",
      description: "A group of actions, such as buttons.",
      selector: ".ui-actions",
    },
  ],
  root: {
    description: "Container element.",
    selector: ".ui-card",
  },
  slots: [
    {
      description: "The card parts, and any other content.",
      name: "default",
    },
  ],
  source: "Card",
  tokens: {
    intake: ":where(.ui-accordion, .ui-card, .ui-dialog, .ui-drawer)",
    list: [
      {
        axis: "block",
        description: {
          note: "`0 var(--ui-card-padding)` spaces them like the other parts: the gap above, the card padding below. `Accordion` actions take the start only.",
          unset: "`--ui-space-2` on both sides",
          what: "Block padding of `Card` actions and of the `Dialog` footer, one value or the start and the end",
        },
        fallback: "var(--ui-space-2)",
        part: "actions",
        property: "padding",
      },
      {
        description: {
          note: "Other variants keep their own edges, and outlined accordions keep `--ui-border-color`.",
          what: "Border color of outlined cards, and of a `Card` without a variant once `--ui-card-border-width` gives it a border",
        },
        fallback: "var(--ui-border-color)",
        property: "border-color",
      },
      {
        description: {
          note: "Outlined cards keep `--ui-border-width`.",
          unset: "`0px`: a card without a variant has no border",
          what: "Border width of a `Card` without a variant, in `--ui-card-border-color`",
        },
        fallback: "0px",
        property: "border-width",
      },
      {
        description: {
          what: "Font size of the paragraph under the title in a `Card`, `Dialog` or `Drawer` header",
        },
        fallback: "var(--ui-font-size-body)",
        part: "description",
        property: "font-size",
      },
      {
        description: {
          note: "Dense cards keep `--ui-space-2`.",
          what: "Gap between the header, content and actions of a `Card` and the parts of a `Dialog`, which `--ui-dialog-gap` overrides",
        },
        fallback: "var(--ui-space-4)",
        property: "gap",
      },
      {
        description: {
          what: "Space between the title and the paragraph under it in a `Card`, `Dialog` or `Drawer` header",
        },
        fallback: "0px",
        part: "header",
        property: "gap",
      },
      {
        description: {
          note: "`--ui-drawer-padding` overrides it for drawers. Card and accordion actions set it to their own inline padding, which caps how far a text button at either end pulls itself out.",
          what: "Padding of `Card`, `Dialog`, `Drawer` and `Accordion` content, headers, footers and actions, and of `Checkbox`, `Radio` and `Switch` cards",
        },
        fallback: "var(--ui-space-4)",
        property: "padding",
      },
      {
        description: {
          note: "Dialog and drawer titles take `--ui-dialog-title-font-size` and `--ui-drawer-title-font-size` instead.",
          unset: "each heading keeps its own size",
          what: "Font size of the heading in a `Card` header",
        },
        example: "var(--ui-font-size-body)",
        kind: "opt-in",
        part: "title",
        property: "font-size",
      },
    ],
  },
} satisfies ComponentApi
