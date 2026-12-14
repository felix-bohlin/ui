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
    html: 'To show on hover, give `.ui-floating` `popover="hint"` and an id. Add `interestfor` with that id to the trigger.',
    react:
      "Unsetting `positionArea` after a render leaves an empty `style` attribute on the root, which React never removes. Nothing on screen changes.",
  },
  options: [
    {
      description:
        'The id of the root. With `trigger="hover"`, the id of `AnchorContent`. Add `interestfor` with the same id to the trigger. Required with `trigger="hover"`.',
      prop: "id",
    },
    {
      cssVar: "--ui-anchor-position-area",
      default: '"self-start self-end"',
      description:
        "Any valid `position-area` value. Controls where the floating content is placed. The `self-` keywords follow the content's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.",
      group: "Position",
      prop: "positionArea",
    },
    {
      description:
        'Shows the floating content on hover and focus with `popover="hint"`. Without it, the content always shows.',
      group: "Trigger",
      part: ".ui-floating",
      prop: "trigger",
      values: { hover: '[popover="hint"]' },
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
      description:
        'The floating content. With `trigger="hover"`, it takes the anchor\'s `id` and `popover="hint"` over its own, so the trigger\'s `interestfor` always reaches it. In an anchor that always shows it, its own `id` and `popover` stay.',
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
