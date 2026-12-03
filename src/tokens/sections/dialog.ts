import type { TokenSection } from "../spec.ts"

export default {
  key: "dialog",
  readBy: {
    drawer:
      "a drawer is a dialog, so its background, padding and shadow fall back to the dialog's",
  },
  tier: "component",
  title: "Dialog",
  tokens: [
    {
      description: { what: "Background of `Dialog`" },
      extends: "--ui-surface-overlay",
      kind: "optional",
      property: "bg-color",
    },
    {
      description: {
        unset: "the content inherits its size",
        what: "Font size of a `Dialog` content part, its supporting text",
      },
      example: "var(--ui-font-size-small)",
      kind: "opt-in",
      part: "content",
      property: "font-size",
    },
    {
      description: {
        unset: "the content inherits `--ui-text` from the dialog",
        what: "Text color of a `Dialog` content part, its supporting text",
      },
      example: "var(--ui-text-subtle)",
      kind: "opt-in",
      part: "content",
      property: "text-color",
    },
    {
      description: {
        note: "Set to another width, the header also pads its bottom by the dialog padding.",
        what: "Width of a line under the `Dialog` header and above its footer, in `--ui-border-color`",
      },
      fallback: "0px",
      kind: "optional",
      part: "divider",
      presence: true,
      property: "border-width",
    },
    {
      description: {
        what: "Gap between the items and buttons in the footer of a `Dialog` or `Drawer`",
      },
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "footer",
      property: "gap",
    },
    {
      axis: "block",
      description: {
        what: "Block padding of the `Dialog` footer, one value or start and end",
      },
      extends: "--ui-card-actions-padding-block",
      kind: "optional",
      part: "footer",
      property: "padding",
    },
    {
      description: {
        what: "Gap between the header, content and footer of a `Dialog`",
      },
      extends: "--ui-card-gap",
      kind: "optional",
      property: "gap",
    },
    {
      axis: "block-start",
      description: {
        note: "`auto` centers them.",
        unset: "`15dvb`, so dialogs open in the upper part of the screen",
        what: "Space above a `Dialog`",
      },
      fallback: "15dvb",
      kind: "optional",
      property: "margin",
    },
    {
      axis: "inline",
      description: {
        note: "`--_max-inline-size` changes it for one dialog.",
        what: "Largest width of a `Dialog`, capped to fit the screen",
      },
      fallback: "60ch",
      kind: "optional",
      max: true,
      property: "size",
    },
    {
      description: {
        what: "Inline padding of the `Dialog` header, content and footer, and the block padding of its outer edges",
      },
      extends: "--ui-card-padding",
      kind: "optional",
      property: "padding",
    },
    {
      description: { what: "Corner radius for `Dialog`" },
      fallback: "var(--ui-radius)",
      kind: "optional",
      property: "radius",
    },
    {
      description: {
        note: "Drawers take it too unless `--ui-drawer-shadow` is set. Set it to keep a shadow on dialogs while menus drop theirs.",
        what: "Shadow of an elevated `Dialog`",
      },
      fallback: "var(--ui-shadow-overlay)",
      kind: "optional",
      property: "shadow",
    },
    {
      description: {
        note: "A drawer reads `--ui-drawer-title-font-size` first.",
        what: "Font size of a heading in a `Dialog` or `Drawer` header",
      },
      fallback: "var(--ui-font-size-h4)",
      kind: "optional",
      part: "title",
      property: "font-size",
    },
    {
      description: {
        what: "Font weight of a heading in a `Dialog` or `Drawer` header",
      },
      fallback: "var(--ui-font-weight-heading)",
      kind: "optional",
      part: "title",
      property: "font-weight",
    },
  ],
} satisfies TokenSection
