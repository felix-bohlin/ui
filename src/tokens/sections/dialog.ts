import type { TokenSection } from "../spec.ts"

export default {
  key: "dialog",
  tier: "component",
  title: "Dialog",
  tokens: [
    {
      description:
        "Background of `Dialog`. When unset, `--ui-surface-overlay`, then `--ui-surface-raised`.",
      extends: "--ui-surface-overlay",
      kind: "optional",
      property: "bg-color",
    },
    {
      description:
        "Font size of a `Dialog` content part, its supporting text. When unset, the content inherits its size.",
      example: "var(--ui-font-size-small)",
      kind: "opt-in",
      part: "content",
      property: "font-size",
    },
    {
      description:
        "Text color of a `Dialog` content part, its supporting text. When unset, the content inherits `--ui-text` from the dialog.",
      example: "var(--ui-text-subtle)",
      kind: "opt-in",
      part: "content",
      property: "text-color",
    },
    {
      description:
        "Width of a line under the `Dialog` header and above its footer, in `--ui-border-color`. When unset, `0px`: a dialog has no lines. Set to another width, the header also pads its bottom by the dialog padding.",
      fallback: "0px",
      kind: "optional",
      part: "divider",
      presence: true,
      property: "border-width",
    },
    {
      description:
        "Gap between the items and buttons in the footer of a `Dialog` or `Drawer`. When unset, `--ui-space-2`.",
      fallback: "var(--ui-space-2)",
      kind: "optional",
      part: "footer",
      property: "gap",
    },
    {
      axis: "block",
      description:
        "Block padding of the `Dialog` footer, one value or start and end. When unset, `--ui-card-actions-padding-block`, then `--ui-space-2`.",
      extends: "--ui-card-actions-padding-block",
      kind: "optional",
      part: "footer",
      property: "padding",
    },
    {
      description:
        "Gap between the header, content and footer of a `Dialog`. When unset, `--ui-card-gap`, then `--ui-space-4`.",
      extends: "--ui-card-gap",
      kind: "optional",
      property: "gap",
    },
    {
      axis: "block-start",
      description:
        "Space above a `Dialog`. When unset, `15dvb`, so dialogs open in the upper part of the screen. `auto` centers them.",
      fallback: "15dvb",
      kind: "optional",
      property: "margin",
    },
    {
      axis: "inline",
      description:
        "Largest width of a `Dialog`, capped to fit the screen. When unset, `60ch`. `--_max-inline-size` changes it for one dialog.",
      fallback: "60ch",
      kind: "optional",
      max: true,
      property: "size",
    },
    {
      description:
        "Inline padding of the `Dialog` header, content and footer, and the block padding of its outer edges. When unset, `--ui-card-padding`, then `--ui-space-4`.",
      extends: "--ui-card-padding",
      kind: "optional",
      property: "padding",
    },
    {
      description: "Corner radius for `Dialog`. When unset, `--ui-radius`.",
      fallback: "var(--ui-radius)",
      kind: "optional",
      property: "radius",
    },
    {
      description:
        "Shadow of an elevated `Dialog`. When unset, `--ui-shadow-overlay`, the shadow of every overlay. Drawers take it too unless `--ui-drawer-shadow` is set. Set it to keep a shadow on dialogs while menus drop theirs.",
      fallback: "var(--ui-shadow-overlay)",
      kind: "optional",
      property: "shadow",
    },
    {
      description:
        "Font size of a heading in a `Dialog` or `Drawer` header. When unset, `--ui-font-size-h4`. A drawer reads `--ui-drawer-title-font-size` first.",
      fallback: "var(--ui-font-size-h4)",
      kind: "optional",
      part: "title",
      property: "font-size",
    },
    {
      description:
        "Font weight of a heading in a `Dialog` or `Drawer` header. When unset, `--ui-font-weight-heading`.",
      fallback: "var(--ui-font-weight-heading)",
      kind: "optional",
      part: "title",
      property: "font-weight",
    },
  ],
} satisfies TokenSection
