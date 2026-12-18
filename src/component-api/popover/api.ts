import type { ComponentApi } from "../types"

export default {
  component: "Popover",
  keyboard: [
    {
      description:
        "From the trigger, moves into the open popover, because the browser puts a popover opened with `commandfor` right after its trigger in the focus order. After its last focusable element, moves on to the element after the trigger. The popover stays open.",
      keys: ["Tab"],
    },
    {
      description:
        "Moves back through the popover to the trigger. The popover stays open.",
      keys: ["Shift + Tab"],
    },
    {
      description:
        "On the trigger, opens or closes the popover, and focus stays on the trigger.",
      keys: ["Enter"],
    },
    {
      description: "Works like Enter on the trigger.",
      keys: ["Space"],
    },
    {
      description:
        'Closes the popover, and returns focus to the trigger when it was in the popover. A popover with `popover="manual"` stays open.',
      keys: ["Esc"],
    },
  ],
  notes: {
    html: 'Open the popover with a button that has `commandfor` set to the popover id and `command="toggle-popover"`.',
  },
  options: [
    {
      default: '"start"',
      description:
        "Which edge of the trigger the popover lines up with. `center` centers it on the trigger.",
      group: "Alignment",
      prop: "align",
      values: { center: ".ui-align-center", end: ".ui-align-end", start: null },
    },
    {
      cssVar: "--ui-anchor-position-area",
      default: '"self-block-end span-self-inline-end"',
      description:
        "Any valid `position-area` value. Overrides the side and alignment classes. The `self-` keywords follow the popover's own direction, so the placement mirrors in a right-to-left part of a left-to-right page.",
      frameworks: ["html"],
      group: "Anchor position area",
      prop: "anchorPositionArea",
    },
    {
      description:
        "The id of the popover, which the trigger's `commandfor` points at. Required.",
      prop: "id",
    },
    {
      class: ".ui-match-width",
      default: "false",
      description:
        "Makes the popover as wide as its trigger, for a popover above or below it.",
      group: "Match width",
      prop: "matchWidth",
    },
    {
      default: '"auto"',
      description:
        "The popover type. With `manual`, Esc and a click outside don't close the popover, and opening another popover doesn't either.",
      group: "Behavior",
      prop: "popover",
      values: { auto: null, manual: '[popover="manual"]' },
    },
    {
      default: '"block-end"',
      description: "The side of the trigger the popover opens on.",
      group: "Position",
      prop: "side",
      values: {
        "block-end": null,
        "block-start": ".ui-block-start",
        "inline-end": ".ui-inline-end",
        "inline-start": ".ui-inline-start",
      },
    },
    {
      attribute: '[commandfor][command="toggle-popover"]',
      description: "Opens the popover. `commandfor` is the popover id.",
      frameworks: ["html"],
      group: "Trigger",
      part: "button",
      prop: "trigger",
    },
  ],
  parts: [],
  root: {
    description: "The popover surface, anchored to its trigger.",
    selector: "div.ui-popover[popover]",
  },
  slots: [
    {
      description: "The content, such as text, a form or a list.",
      name: "default",
    },
  ],
  source: "Popover",
} satisfies ComponentApi
