import type { TokenSection } from "../spec.ts"

export default {
  key: "message",
  tier: "component",
  title: "Message",
  tokens: [
    {
      description: { what: "Size of the avatar beside a `Message`" },
      fallback: "var(--ui-control-size-small)",
      kind: "optional",
      part: "avatar",
      property: "size",
    },
    {
      description: {
        note: "Outgoing bubbles take `--ui-message-outgoing-bg-color`.",
        what: "Background of an incoming `Message` bubble",
      },
      fallback: "var(--ui-surface-tonal)",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        what: "Width of the border of every `Message` bubble, in `--ui-border-color`",
      },
      fallback: "0px",
      kind: "optional",
      property: "border-width",
    },
    {
      description: {
        note: "The header and footer keep `--ui-font-size-caption`.",
        unset: "the bubble inherits its size",
        what: "Font size of the text in a `Message` bubble",
      },
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      property: "font-size",
    },
    {
      description: {
        note: "Set it with `--ui-message-outgoing-text-color`.",
        what: "Background of an outgoing `Message` bubble",
      },
      fallback: "var(--ui-primary)",
      kind: "optional",
      part: "outgoing",
      property: "bg-color",
    },
    {
      description: {
        what: "Text color of an outgoing `Message` bubble, on `--ui-message-outgoing-bg-color`",
      },
      fallback: "var(--ui-on-primary)",
      kind: "optional",
      part: "outgoing",
      property: "text-color",
    },
    {
      axis: "block",
      description: { what: "Block padding of a `Message` bubble" },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description: { what: "Inline padding of a `Message` bubble" },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      description: {
        note: "Once a theme sets it, the corners are round. Corners between messages in a run keep `--ui-radius-small`.",
        unset:
          "`--ui-radius`, or 1.75 times it with squircle corners where `corner-shape` works",
        what: "Corner radius of a `Message` bubble",
      },
      fallback: "var(--ui-radius)",
      kind: "optional",
      presence: true,
      property: "radius",
    },
  ],
} satisfies TokenSection
