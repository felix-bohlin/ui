import { modalKeyboard } from "../keyboard.ts"
import type { ComponentApi } from "../types"

export default {
  component: "Dialog",
  css: ["card", "dialog"],
  keyboard: modalKeyboard("dialog"),
  notes: {
    default:
      'Attributes that aren\'t props go to the `<dialog>`, like `id`, which also starts the generated title id: `x-title` for `id="x"`. Without `aria-label` or `aria-labelledby`, the `DialogTitle` names the dialog. A dialog without a `DialogTitle` needs an `aria-label`. An `id` on `DialogTitle` only applies when the dialog has `aria-label` or `aria-labelledby`.',
    html: "Add `.ui-elevated` to the root for the raised surface.",
  },
  options: [
    {
      attribute: "[closedby]",
      description:
        "How the dialog can be closed. Without it, a modal dialog acts like `closerequest` and a non-modal one like `none`. `any` also closes it on a click outside.",
      group: "Behavior",
      prop: "closedby",
    },
  ],
  parts: [
    {
      component: "DialogHeader",
      description:
        "The header, a row for the title and anything next to it, with an optional close button.",
      selector: ".ui-header",
    },
    {
      code: "<h2>",
      component: "DialogTitle",
      description: "The title. Names the dialog through `aria-labelledby`.",
      selector: ".ui-header > h2",
    },
    {
      anchorName: "--ui-dialog-content",
      component: "DialogContent",
      description: "The scrollable content.",
      selector: ".ui-content",
    },
    {
      component: "DialogFooter",
      description: "The footer, a row at the end.",
      selector: ".ui-footer",
    },
  ],
  root: {
    description: "Container element.",
    selector: "dialog.ui-dialog",
  },
  slots: [
    {
      description: "The dialog parts, and any other content.",
      name: "default",
    },
  ],
  source: "Dialog",
  tokens: {
    intake: ":where(.ui-dialog)",
    list: [
      {
        description: { what: "Background of `Dialog`" },
        fallback: "var(--ui-surface-overlay, var(--ui-surface-raised))",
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
          unset: "`0px`: a dialog has no lines",
          what: "Width of a line under the `Dialog` header and above its footer, in `--ui-border-color`",
        },
        fallback: "0px",
        part: "divider",
        presence: true,
        property: "border-width",
      },
      {
        description: {
          what: "Gap between the items and buttons in the footer of a `Dialog` or `Drawer`",
        },
        fallback: "var(--ui-space-2)",
        part: "footer",
        property: "gap",
        sheet: "card",
      },
      {
        axis: "block",
        description: {
          what: "Block padding of the `Dialog` footer, one value or start and end",
        },
        extends: "card-actions-padding-block",
        part: "footer",
        property: "padding",
      },
      {
        description: {
          unset: "`--ui-card-gap`",
          what: "Gap between the header, content and footer of a `Dialog`",
        },
        extends: "card-gap",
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
        property: "margin",
      },
      {
        axis: "inline",
        description: {
          note: "`--_max-inline-size` changes it for one dialog.",
          what: "Largest width of a `Dialog`, capped to fit the screen",
        },
        fallback: "60ch",
        max: true,
        property: "size",
      },
      {
        description: {
          what: "Inline padding of the `Dialog` header, content and footer, and the block padding of its outer edges",
        },
        extends: "card-padding",
        property: "padding",
      },
      {
        description: {
          unset: "dialogs follow `--ui-radius`",
          what: "Corner radius for `Dialog`",
        },
        fallback: "var(--ui-radius)",
        property: "radius",
      },
      {
        description: {
          note: "Drawers take it too unless `--ui-drawer-shadow` is set. Set it to keep a shadow on dialogs while menus drop theirs.",
          unset: "`--ui-shadow-overlay`, the shadow of every overlay",
          what: "Shadow of an elevated `Dialog`",
        },
        fallback: "var(--ui-shadow-overlay)",
        property: "shadow",
      },
      {
        description: {
          note: "A drawer reads `--ui-drawer-title-font-size` first.",
          what: "Font size of a heading in a `Dialog` or `Drawer` header",
        },
        fallback: "var(--ui-font-size-h4)",
        part: "title",
        property: "font-size",
        sheet: "card",
      },
      {
        description: {
          what: "Font weight of a heading in a `Dialog` or `Drawer` header",
        },
        fallback: "var(--ui-font-weight-heading)",
        part: "title",
        property: "font-weight",
        sheet: "card",
      },
    ],
  },
} satisfies ComponentApi
