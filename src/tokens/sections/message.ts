import type { TokenSection } from "../spec.ts"

export default {
  key: "message",
  tier: "component",
  title: "Message",
  tokens: [
    {
      description:
        "Size of the avatar beside a `Message`. When unset, `--ui-control-size-small`.",
      fallback: "var(--ui-control-size-small)",
      kind: "optional",
      part: "avatar",
      property: "size",
    },
    {
      description:
        "Background of an incoming `Message` bubble. When unset, `--ui-surface-tonal`. Outgoing bubbles keep `--ui-primary`.",
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Width of the border of every `Message` bubble, in `--ui-border-color`. When unset, `0px`: bubbles have no border.",
      fallback: "0px",
      kind: "optional",
      property: "border-width",
    },
    {
      description:
        "Font size of the text in a `Message` bubble. When unset, the bubble inherits its size. The header and footer keep `--ui-font-size-caption`.",
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      property: "font-size",
    },
    {
      axis: "block",
      description:
        "Block padding of a `Message` bubble. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description:
        "Inline padding of a `Message` bubble. When unset, `--ui-space-4`.",
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      description:
        "Corner radius of a `Message` bubble. When unset, `--ui-radius`, or 1.75 times it with squircle corners where `corner-shape` works. Once a theme sets it, the corners are round. Corners between messages in a run keep `--ui-radius-small`.",
      fallback: "var(--ui-radius)",
      kind: "optional",
      presence: true,
      property: "radius",
    },
  ],
} satisfies TokenSection
