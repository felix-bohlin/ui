import type { ComponentApi } from "../types"

export default {
  component: "ControlGroup",
  css: ["button", "control-group", "field"],
  keyboard: [
    {
      description:
        'Moves focus to each control in turn. In Chromium, a [toolbar](#toolbar), a group with `role="toolbar"`, is one tab stop, through the `focusgroup` it renders: Tab moves to the control focused last, or the first one, and the next Tab moves out of the group. From a split button\'s trigger, Tab moves into its open menu.',
      keys: ["Tab"],
    },
    {
      description: "Activates the focused button, or follows its link.",
      keys: ["Enter"],
    },
    {
      description: "Activates the focused button. A link ignores it.",
      keys: ["Space"],
    },
    {
      description:
        'In a toolbar, Chromium moves focus to the previous or next control, skipping disabled ones and stopping at the ends, with Left Arrow and Right Arrow, or Up Arrow and Down Arrow in a vertical toolbar. Elsewhere they don\'t move focus between the controls: they move the caret in a field, change or open a select, and scroll a group with `overflow="scroll"` sideways.',
      keys: ["Up Arrow", "Down Arrow", "Left Arrow", "Right Arrow"],
    },
    {
      description:
        "In Chromium, move to the first or the last control of a toolbar. Firefox and Safari don't move focus.",
      keys: ["Home", "End"],
    },
    {
      description:
        "Closes a split button's menu and returns focus to its trigger. See [Menu](/components/menu#keyboard-support).",
      keys: ["Esc"],
    },
  ],
  notes: {
    html: 'The root needs `role="group"` and a name. A toolbar takes `role="toolbar"` and `focusgroup="toolbar inline"`, or `"toolbar block"` with `.ui-vertical`, for the arrow keys in Chromium.',
  },
  options: [
    {
      description: "Optional colors for the buttons.",
      group: "Colors",
      prop: "color",
      values: { critical: ".ui-critical", primary: ".ui-primary" },
    },
    {
      default: '"horizontal"',
      description: "The orientation of the element.",
      group: "Orientation",
      prop: "orientation",
      values: { horizontal: null, vertical: ".ui-vertical" },
    },
    {
      default: '"wrap"',
      description:
        "What the controls do when they don't fit. `wrap` wraps them onto more rows, spread evenly over the rows in Chromium, `scroll` keeps them on one row and scrolls it sideways, and `shrink` keeps them on one row, shrinks the fields and truncates button labels with an ellipsis. Icon-only buttons keep their size.",
      group: "Overflow",
      prop: "overflow",
      values: {
        scroll: ".ui-overflow-scroll",
        shrink: ".ui-overflow-shrink",
        wrap: null,
      },
    },
    {
      default: '"group"',
      description:
        'The `role` of the root, such as `toolbar`. A passed role replaces `group`, and `toolbar` also renders `focusgroup="toolbar inline"` (`"toolbar block"` when vertical), so in Chromium the toolbar is one tab stop with arrow keys.',
      inherited: true,
      prop: "role",
      type: "string",
    },
    {
      default: '"medium"',
      description: "The size of the buttons and fields.",
      group: "Sizes",
      prop: "size",
      values: {
        large: ".ui-large",
        medium: null,
        small: ".ui-small",
        "x-small": ".ui-x-small",
      },
    },
    {
      default: '"transparent"',
      description: "The variant of the buttons.",
      group: "Variants",
      prop: "variant",
      values: {
        filled: ".ui-filled",
        outlined: ".ui-outlined",
        tonal: ".ui-tonal",
        transparent: null,
      },
    },
  ],
  parts: [
    {
      code: "& > .ui-field",
      component: "Field",
      description:
        "A `Field` with an input, a select or a textarea (a textarea only in a vertical group). Its `.ui-field-container` joins the controls next to it.",
      selector: ".ui-control-group > .ui-field",
    },
    {
      code: "& > .ui-button",
      component: "Button",
      description: "A button or button link.",
      selector: ".ui-control-group > .ui-button",
    },
  ],
  root: {
    description: "Container element.",
    selector: ".ui-control-group",
  },
  slots: [
    {
      description: "The buttons and fields.",
      name: "default",
    },
  ],
  source: "ControlGroup",
} satisfies ComponentApi
