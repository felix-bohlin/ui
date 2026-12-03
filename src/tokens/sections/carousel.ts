import type { TokenSection } from "../spec.ts"

export default {
  key: "carousel",
  tier: "component",
  title: "Carousel",
  tokens: [
    {
      description: {
        what: "Size of the arrow in the `Carousel` scroll buttons, a length or a share of the button",
      },
      fallback: "60%",
      kind: "optional",
      part: "button-icon",
      property: "size",
    },
    {
      description: { what: "Corner radius of the `Carousel` scroll buttons" },
      fallback: "var(--ui-radius-round)",
      kind: "optional",
      part: "button",
      property: "radius",
    },
    {
      description: {
        what: "Width and height of the `Carousel` scroll buttons",
      },
      fallback: "var(--ui-button-size-small)",
      kind: "optional",
      part: "button",
      property: "size",
    },
    {
      description: {
        what: "Corner radius of the images, videos and iframes in a `Carousel`'s items",
      },
      fallback: "var(--ui-radius)",
      kind: "optional",
      part: "media",
      property: "radius",
    },
  ],
} satisfies TokenSection
