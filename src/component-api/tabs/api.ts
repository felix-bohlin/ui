import type { ComponentApi } from "../types"

export default {
  component: "Tabs",
  keyboard: [
    {
      description:
        "Moves focus to the selected tab, then to the focusable elements in its panel, then out of the tabs. The other tabs aren't tab stops.",
      keys: ["Tab"],
    },
    {
      description:
        "Moves focus to the previous or next tab and selects it, wrapping around at the ends (Safari stops at the first and the last). Left and Right follow the reading direction in Chromium and Firefox; Safari always takes Left as the previous tab.",
      keys: ["Up Arrow", "Down Arrow", "Left Arrow", "Right Arrow"],
    },
  ],
  model: {
    description: "The `value` of the selected tab.",
    prop: "value",
    type: "string",
  },
  notes: {
    astro:
      "`value` selects the item whose `value` matches on the server. After that the selection lives in the inputs: read it from the form, or listen for `change` in a script.",
    html: 'Each tab is three elements, in this order: `input.ui-input[type="radio"]`, `label.ui-label` and `.ui-panel`.',
    nunjucks:
      "`value` selects the item whose `value` matches on the server. After that the selection lives in the inputs: read it from the form, or listen for `change` in a script.",
    react:
      "Use `value` with `onValueChange`, or `defaultValue`. Without them the items keep their own state, and `onValueChange` still reports changes.",
    solid:
      "Use `value` with `onValueChange`, or `defaultValue`. Without them the items keep their own state, and `onValueChange` still reports changes.",
    svelte:
      "Bind `value` to control the selection. Bound to `undefined`, it takes the tab that starts checked. A `value` passed without `bind:` is a starting value: the tabs keep the selection themselves until you pass another.",
    vue: "Bind `v-model` to control the selection: each item binds its radio with `v-model`, like a set of native radios. Without it, the items keep their own state.",
  },
  options: [
    {
      description:
        "The `value` of the tab selected at the start, when `value` is omitted.",
      frameworks: ["react", "solid"],
      prop: "defaultValue",
    },
    {
      attribute: "[name]",
      description: "The name shared by the tab inputs. Generated when omitted.",
      group: "Group",
      htmlDescription: "The name shared by the tab inputs.",
      part: ".ui-input",
      prop: "name",
    },
    {
      description: "Called with the `value` of the tab when one is selected.",
      frameworks: ["react", "solid"],
      prop: "onValueChange",
      type: "(value: string) => void",
    },
    {
      default: '"horizontal"',
      description:
        "The orientation of the tabs. `vertical` stacks them in a column at the inline start, with the panel beside them.",
      group: "Orientation",
      prop: "orientation",
      values: { horizontal: null, vertical: ".ui-vertical" },
    },
    {
      default: '"scroll"',
      description:
        "What the tabs do when they don't fit. `scroll` keeps them on one row and scrolls it sideways, and `wrap` wraps them onto more rows. Vertical tabs ignore it: long labels wrap within the column.",
      group: "Overflow",
      prop: "overflow",
      values: { scroll: null, wrap: ".ui-overflow-wrap" },
    },
    {
      attribute: '[role="radiogroup"]',
      description:
        "Makes tabs without panels a radio group, which `aria-label` names. Tabs with panels take no role: the root holds the panels, and a radio group holds only radios.",
      group: "Role",
      inherited: true,
      prop: "role",
      type: "string",
    },
    {
      class: ".ui-stretch",
      default: "false",
      description:
        "Shares the width of the tabs between the labels, so they fill the row in equal columns, or wider ones where a label needs more. Vertical tabs ignore it.",
      group: "Stretch",
      prop: "stretch",
    },
    {
      default: '"tonal"',
      description:
        "The variant to use. The default `tonal` tabs sit on a tonal track and the selected tab is a raised pill.",
      group: "Variants",
      prop: "variant",
      values: {
        filled: ".ui-filled",
        line: ".ui-line",
        outlined: ".ui-outlined",
        tonal: null,
      },
    },
    {
      description:
        "The `value` of the selected tab. The item whose `value` matches is checked, and the items' own `checked` is ignored.",
      frameworks: ["astro", "nunjucks", "react", "solid"],
      prop: "value",
    },
  ],
  parts: [
    {
      code: ".ui-input",
      component: "TabsItem",
      description:
        "A visually hidden radio input that holds a tab's state. The tab is its label and covers it, so in a browser test click the label, or the input with `{ force: true }` in Playwright.",
      selector: ".ui-input:not(:checked) + .ui-label",
    },
    {
      code: ".ui-label",
      component: "TabsLabel",
      description: "A tab.",
      selector: ".ui-input:checked + .ui-label",
    },
    {
      code: ".ui-panel",
      component: "TabsPanel",
      description: "The panel of the selected tab.",
      selector: ".ui-input:checked + .ui-label + .ui-panel",
    },
  ],
  root: {
    description: "Container element.",
    selector: ".ui-tabs",
  },
  slots: [
    {
      description: "The tab items.",
      name: "default",
    },
  ],
  source: "Tabs",
} satisfies ComponentApi
