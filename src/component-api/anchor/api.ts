import type { ComponentApi } from "../types"

export default {
  component: "Anchor",
  keyboard: [
    {
      description:
        "Moving focus to a trigger with `interestfor` shows the floating content after a short delay. The next Tab moves into it when it holds links or buttons, and it hides once focus leaves both.",
      keys: ["Tab"],
    },
    {
      description:
        "Hides the floating content and returns focus to the trigger. In browsers without interest invokers, it stays until the pointer and focus leave the anchor and its content.",
      keys: ["Esc"],
    },
  ],
  notes: {
    react:
      "Unsetting `positionArea` after a render leaves an empty `style` attribute on the root, which React never removes. Nothing on screen changes.",
  },
  options: [
    {
      default: '"div"',
      description:
        'The element to render. Use `"span"` in a paragraph, a button or a label, which only hold inline content, with an `AnchorContent` that is a `"span"` too.',
      htmlDescription:
        "The anchor classes work on any element: use a `span` in a paragraph, a button or a label, which only hold inline content, with a `span` for the floating content too.",
      prop: "as",
    },
    {
      cssVar: "--ui-anchor-position-area",
      default: '"self-start self-end"',
      description:
        "Any valid `position-area` value. Controls where the floating content is placed. The `self-` keywords follow the content's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.",
      group: "Position",
      prop: "positionArea",
    },
  ],
  parts: [
    {
      code: "& > :first-child",
      description: "The content the floating content is anchored to.",
      selector: ".ui-anchor > :first-child",
    },
    {
      component: "AnchorContent",
      description: "The floating content.",
      selector: ".ui-floating",
    },
  ],
  root: {
    anchorName: "--anchor",
    description: "Container element. Scopes the anchor to its content.",
    selector: ".ui-anchor",
  },
  slots: [
    {
      description: "The content to anchor to, followed by `AnchorContent`.",
      name: "default",
    },
  ],
  source: "Anchor",
} satisfies ComponentApi
