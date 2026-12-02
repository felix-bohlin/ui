import type { TokenSection } from "../spec.ts"

export default {
  key: "carousel",
  tier: "component",
  title: "Carousel",
  tokens: [
    {
      description:
        "Size of the arrow in the `Carousel` scroll buttons, a length or a share of the button. When unset, `60%`.",
      fallback: "60%",
      kind: "optional",
      part: "button-icon",
      property: "size",
    },
    {
      description:
        "Corner radius of the `Carousel` scroll buttons. When unset, `--ui-radius-round`.",
      fallback: "var(--ui-radius-round)",
      kind: "optional",
      part: "button",
      property: "radius",
    },
    {
      description:
        "Width and height of the `Carousel` scroll buttons. When unset, `--ui-button-size-small`.",
      fallback: "var(--ui-button-size-small)",
      kind: "optional",
      part: "button",
      property: "size",
    },
    {
      description:
        "Corner radius of the images, videos and iframes in a `Carousel`'s items. When unset, `--ui-radius`.",
      fallback: "var(--ui-radius)",
      kind: "optional",
      part: "media",
      property: "radius",
    },
  ],
} satisfies TokenSection
