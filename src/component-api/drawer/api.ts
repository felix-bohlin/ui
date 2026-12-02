import { modalKeyboard } from "../keyboard.ts"
import type { ComponentApi } from "../types"

export default {
  component: "Drawer",
  css: ["card", "drawer"],
  keyboard: modalKeyboard("drawer"),
  notes: {
    default:
      'Attributes that aren\'t props go to the `<dialog>`. Without `aria-label` or `aria-labelledby`, the `DrawerTitle` names the drawer, with the id `x-title` for `id="x"`. A drawer without a `DrawerTitle` needs an `aria-label`. An `id` on `DrawerTitle` only applies when the drawer has `aria-label` or `aria-labelledby`. `data-drawer-swipe` on an element in a drawer at the block start or end lets a swipe on it close the drawer.',
    html: "Add `autofocus` to the element that gets focus on open. It can be the root or an element inside. For `[data-close-on-navigate]`, import `opui-css/elements/close-on-navigate.js`. For swiping a `.ui-block-start` or `.ui-block-end` drawer closed, import `opui-css/elements/drawer-swipe.js`.",
  },
  options: [
    {
      default: '"blurred"',
      description:
        "The backdrop style. `transparent` keeps the page behind it fully visible.",
      group: "Backdrop",
      prop: "backdrop",
      values: { blurred: null, transparent: ".ui-backdrop-transparent" },
    },
    {
      attribute: "[closedby]",
      default: '"any"',
      description:
        "How the drawer can be closed. `any` also closes it on a click outside. Swiping a drawer at the block start or end toward its edge is a close request too, so `none` turns it off.",
      group: "Behavior",
      prop: "closedby",
    },
    {
      attribute: "[data-close-on-navigate]",
      default: "false",
      description:
        "Closes the drawer when the page navigates: a link inside it, Back and Forward, or a client router. A link inside it closes it on click, unless it has `data-keep-open` or opens elsewhere (a download, a `target` such as `_blank`, a click with a modifier key), and a change of the query alone from outside it leaves it open. Reads the Navigation API.",
      group: "Close on navigate",
      prop: "closeOnNavigate",
    },
    {
      description:
        "The id of the `<dialog>`, which the trigger's `commandfor` points at. Required.",
      prop: "id",
    },
    {
      class: ".ui-scroll-lock",
      default: "false",
      description:
        "Locks page scroll while the drawer is open, also when `show()` opens it. A modal drawer locks it without this. With a transparent backdrop the page stays scrollable, except on screens narrower than `31.25rem`.",
      group: "Scroll lock",
      prop: "scrollLock",
    },
    {
      default: '"inline-start"',
      description: "The side it opens from.",
      group: "Position",
      prop: "side",
      values: {
        "block-end": ".ui-block-end",
        "block-start": ".ui-block-start",
        "inline-end": ".ui-inline-end",
        "inline-start": null,
      },
    },
  ],
  parts: [
    {
      component: "DrawerHeader",
      description:
        "The header, a row for the title and anything next to it, with an optional close button.",
      selector: ".ui-header",
    },
    {
      code: "<h2>",
      component: "DrawerTitle",
      description: "The title. Names the drawer through `aria-labelledby`.",
      selector: ".ui-header > h2",
    },
    {
      anchorName: "--ui-drawer-content",
      component: "DrawerContent",
      description: "The scrollable content.",
      selector: ".ui-content",
    },
    {
      component: "DrawerFooter",
      description: "The footer, a row at the end.",
      selector: ".ui-footer",
    },
  ],
  root: {
    description: "Container element.",
    selector: "dialog.ui-drawer",
  },
  slots: [
    {
      description: "The drawer parts, and any other content.",
      name: "default",
    },
  ],
  source: "Drawer",
  tokens: {
    intake: ":where(dialog.ui-drawer)",
    list: [
      {
        description: { what: "Background of `Drawer`" },
        extends: "dialog-bg-color",
        property: "bg-color",
      },
      {
        axis: "block",
        description: {
          note: "`calc-size(auto, min(size, 100dvb - 6rem))` fits it to its content.",
          unset: "80% of the screen, at most `650px`",
          what: "Height of a `Drawer` at the block start or end",
        },
        fallback: "min(80dvb, 650px)",
        property: "size",
      },
      {
        description: {
          note: "The edge keeps its border.",
          what: "Width of the lines under the header and above the footer of a `Drawer`",
        },
        fallback: "var(--ui-border-width)",
        part: "divider",
        property: "border-width",
        read: "var(--_border-width)",
      },
      {
        axis: "block",
        description: {
          note: "Setting it or `--ui-drawer-handle-inline-size` shows the handle with every pointer, not only on touch screens.",
          what: "Thickness of the grab handle of a `Drawer` at the block start or end",
        },
        fallback: "var(--ui-space-1)",
        part: "handle",
        presence: true,
        property: "size",
      },
      {
        description: {
          what: "Color of the grab handle of a `Drawer` at the block start or end",
        },
        fallback: "var(--ui-border-color)",
        part: "handle",
        property: "border-color",
      },
      {
        axis: "inline",
        description: {
          note: "Setting it or `--ui-drawer-handle-block-size` shows the handle with every pointer, not only on touch screens.",
          what: "Length of the grab handle of a `Drawer` at the block start or end",
        },
        fallback: "var(--ui-space-8)",
        part: "handle",
        presence: true,
        property: "size",
      },
      {
        description: {
          note: "Drawers at the block start or end take `--ui-drawer-radius`.",
          what: "Radius of the inner corners of a `Drawer` at the inline start or end",
        },
        fallback: "0px",
        property: "radius",
        state: "inline",
      },
      {
        axis: "inline",
        description: {
          what: "Width of a `Drawer` at the inline start or end, capped to the screen",
        },
        fallback: "375px",
        property: "size",
      },
      {
        description: {
          what: "Padding of the header, content and footer of a `Drawer`",
        },
        extends: "dialog-padding",
        property: "padding",
      },
      {
        description: {
          note: "Drawers at the inline start or end stay square.",
          what: "Corner radius of the inner corners of a `Drawer` at the block start or end",
        },
        fallback: "0px",
        property: "radius",
      },
      {
        description: { what: "Shadow of `Drawer`" },
        extends: "dialog-shadow",
        property: "shadow",
      },
      {
        description: { what: "Font size of a heading in a `Drawer` header" },
        extends: "dialog-title-font-size",
        part: "title",
        property: "font-size",
        sheet: "card",
      },
    ],
  },
} satisfies ComponentApi
